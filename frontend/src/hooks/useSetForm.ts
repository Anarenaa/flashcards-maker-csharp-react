import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm, type Resolver } from "react-hook-form";
import z from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { toFormData } from "axios";
import { useSetTypes } from "./useSetTypes";
import { handleServerErrors } from "../utils/formHandlers";
import { setsApi } from "../api/setsApi";
import { flashcardsApi } from "../api/flashcardsApi";
import { queryKeys } from "../api/queryKeys";
import type {
  EntityId,
  FlashcardSet,
  GeneratedFlashcardDraft,
  SetTypeOption,
} from "../types/models";

const setSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Введіть назву сету")
    .min(2, "Мінімальна кількість символів - 2")
    .max(100, "Занадто багато символів"),
  description: z.string().max(500, "Занадто багато символів"),
  type: z.coerce.number(),
  isPublic: z.boolean(),
  toLang: z.string().min(1, "Виберіть мову"),
  fromLang: z.string().optional(),
});

const setAiSchema = z.object({
  type: z.coerce.number(),
  fromLang: z.string().optional(),
  toLang: z.string().min(1, "Виберіть мову"),
  prompt: z.string().min(1, "Введіть промт").max(1000, "Забагато символів"),
  file: z.instanceof(File).optional().nullable(),
  cardsCount: z.coerce
    .number()
    .int()
    .min(1, "Не менше однієї картки")
    .optional()
    .nullable(),
});

export interface SetFormValues {
  type: number;
  name: string;
  description: string;
  isPublic: boolean;
  toLang: string;
  fromLang?: string;
  prompt?: string;
  file?: File | null;
  cardsCount?: number | null;
}

interface GeneratedSetApiResponse {
  setInfo: {
    type: number;
    toLang: string;
    fromLang?: string | null;
    name: string;
    description?: string | null;
    isPublic: boolean;
  };
  flashcards: GeneratedFlashcardDraft[];
}

type SetTypeItem = SetTypeOption & { id?: number };

export interface UseSetFormParams {
  initialData?: FlashcardSet | null;
  onClose: () => void;
}

function getSetTypeId(item: SetTypeItem | undefined): number {
  if (!item) return 0;
  return item.id ?? item.value ?? 0;
}

const manualResolver = zodResolver(setSchema);
const aiResolver = zodResolver(setAiSchema);

export function useSetForm({ initialData, onClose }: UseSetFormParams) {
  const [isAiEnabled, setIsAiEnabled] = useState(false);
  const [generatedCards, setGeneratedCards] = useState<
    GeneratedFlashcardDraft[] | null
  >(null);

  const queryClient = useQueryClient();
  const types: SetTypeItem[] = useSetTypes().slice().reverse();

  const defaultToLang = "uk";
  const defaultFromLang = "en";

  const resolver: Resolver<SetFormValues> = async (
    values,
    context,
    options,
  ) => {
    if (isAiEnabled) {
      return aiResolver(
        { ...values, prompt: values.prompt ?? "" },
        context,
        options as unknown as Parameters<typeof aiResolver>[2],
      ) as ReturnType<Resolver<SetFormValues>>;
    }
    return manualResolver(
      values,
      context,
      options as unknown as Parameters<typeof manualResolver>[2],
    ) as ReturnType<Resolver<SetFormValues>>;
  };

  const {
    register,
    control,
    handleSubmit,
    getValues,
    setValue,
    setError,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<SetFormValues>({
    resolver,
    values: initialData
      ? {
          type: initialData.type,
          name: initialData.name,
          description: initialData.description ?? "",
          isPublic: initialData.isPublic,
          toLang: initialData.toLang ?? defaultToLang,
          fromLang: initialData.fromLang ?? undefined,
        }
      : {
          type: getSetTypeId(types[0]),
          name: "",
          description: "",
          isPublic: false,
          toLang: defaultToLang,
          fromLang: defaultFromLang,
          prompt: "",
          file: null,
          cardsCount: undefined,
        },
  });

  const createSetMutation = useMutation({
    mutationFn: ({
      formData,
      isGenerated,
    }: {
      formData: SetFormValues;
      isGenerated: boolean;
    }) => setsApi.create(formData as unknown as FormData, isGenerated),
  });

  const createFlashcardsBatchMutation = useMutation({
    mutationFn: ({
      setId,
      cards,
    }: {
      setId: EntityId;
      cards: GeneratedFlashcardDraft[];
    }) => flashcardsApi.createBatch(setId, cards),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, formData }: { id: EntityId; formData: SetFormValues }) =>
      setsApi.update(id, formData as unknown as FormData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.sets.all });
      reset();
      onClose();
    },
  });

  const generateMutation = useMutation({
    mutationFn: async (formData: FormData): Promise<GeneratedSetApiResponse> =>
      (await setsApi.generate(formData)) as unknown as GeneratedSetApiResponse,
    onSuccess: (data) => {
      setIsAiEnabled(false);
      reset();

      setValue("type", data.setInfo.type);
      setValue("toLang", data.setInfo.toLang);
      setValue("fromLang", data.setInfo.fromLang ?? undefined);
      setValue("name", data.setInfo.name);
      setValue("description", data.setInfo.description ?? "");
      setValue("isPublic", data.setInfo.isPublic);

      setGeneratedCards(data.flashcards);
    },
  });

  const onSubmit = async (data: SetFormValues): Promise<void> => {
    try {
      const formattedFromLang =
        Number(data.type) === 0 ? data.fromLang : data.toLang;

      const payload: SetFormValues = {
        ...data,
        fromLang: formattedFromLang,
      };

      if (isAiEnabled) {
        const formData = new FormData();
        const aiPayload = {
          type: data.type,
          toLang: data.toLang,
          fromLang: formattedFromLang,
          prompt: data.prompt,
          file: data.file instanceof File ? data.file : null,
          cardsCount: data.cardsCount ?? null,
        };

        toFormData(aiPayload, formData);
        await generateMutation.mutateAsync(formData);
      } else if (initialData) {
        await updateMutation.mutateAsync({
          id: initialData.id,
          formData: payload,
        });
      } else {
        const isGenerated = Boolean(generatedCards);
        const newSet = await createSetMutation.mutateAsync({
          formData: payload,
          isGenerated,
        });

        if (isGenerated && generatedCards && generatedCards.length > 0) {
          await createFlashcardsBatchMutation.mutateAsync({
            setId: newSet.id,
            cards: generatedCards,
          });
        }

        queryClient.invalidateQueries({ queryKey: queryKeys.sets.all });
        reset();
        onClose();
      }
    } catch (error) {
      handleServerErrors(error, setError);
    }
  };

  const handleSwapLanguages = (): void => {
    const currentFrom = getValues("fromLang") ?? "";
    const currentTo = getValues("toLang");
    setValue("fromLang", currentTo, { shouldDirty: true });
    setValue("toLang", currentFrom, { shouldDirty: true });
  };

  const removeGeneratedCard = (indexToRemove: number): void => {
    setGeneratedCards((prev) =>
      prev ? prev.filter((_, index) => index !== indexToRemove) : prev,
    );
  };

  const isPending =
    isSubmitting || createSetMutation.isPending || updateMutation.isPending;

  return {
    types,
    control,
    register,
    setValue,
    errors,
    isPending,
    isAiEnabled,
    setIsAiEnabled,
    generatedCards,
    handleSwapLanguages,
    removeGeneratedCard,
    submitForm: handleSubmit(onSubmit),
  };
}
