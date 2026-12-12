import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm, useWatch } from "react-hook-form";
import z from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { toFormData } from "axios";
import { useSetTypes } from "./useSetTypes";
import { handleServerErrors } from "../utils/formHandlers";
import { setsApi } from "../api/setsApi";
import { flashcardsApi } from "../api/flashcardsApi";
import { queryKeys } from "../api/queryKeys";

const DEFAULT_FILE_LABEL = "Файл не вибрано";
const DEFAULT_CARDS_COUNT = 10;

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

export function useSetForm({ initialData, onClose }) {
  const [isAiEnabled, setIsAiEnabled] = useState(false);
  const [cardsCount, setCardsCount] = useState(DEFAULT_CARDS_COUNT);
  const [isFileActive, setIsFileActive] = useState(false);
  const [isLimitActive, setIsLimitActive] = useState(false);
  const [fileName, setFileName] = useState(DEFAULT_FILE_LABEL);
  const [generatedCards, setGeneratedCards] = useState(null);

  const queryClient = useQueryClient();
  const types = useSetTypes().slice().reverse();

  const defaultToLang = "uk";
  const defaultFromLang = "en";

  const {
    register,
    control,
    handleSubmit,
    getValues,
    setValue,
    setError,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(isAiEnabled ? setAiSchema : setSchema),
    values: initialData
      ? {
          type: initialData.type,
          name: initialData.name,
          description: initialData.description,
          isPublic: initialData.isPublic,
          toLang: initialData.toLang,
          fromLang: initialData.fromLang,
        }
      : {
          type: types[0]?.id ?? 0,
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

  const currentSetType = useWatch({ control, name: "type" });

  const createSetMutation = useMutation({
    mutationFn: ({ formData, isGenerated }) =>
      setsApi.create(formData, isGenerated),
  });

  const createFlashcardsBatchMutation = useMutation({
    mutationFn: ({ setId, cards }) => flashcardsApi.createBatch(setId, cards),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, formData }) => setsApi.update(id, formData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.sets.all });
      reset();
      onClose();
    },
  });

  const generateMutation = useMutation({
    mutationFn: (formData) => setsApi.generate(formData),
    onSuccess: (data) => {
      setIsAiEnabled(false);
      setIsFileActive(false);
      setIsLimitActive(false);
      setFileName(DEFAULT_FILE_LABEL);
      setCardsCount(DEFAULT_CARDS_COUNT);
      reset();

      setValue("type", data.setInfo.type);
      setValue("toLang", data.setInfo.toLang);
      setValue("fromLang", data.setInfo.fromLang);
      setValue("name", data.setInfo.name);
      setValue("description", data.setInfo.description);
      setValue("isPublic", data.setInfo.isPublic);

      setGeneratedCards(data.flashcards);
    },
  });

  const onSubmit = async (data) => {
    try {
      const formattedFromLang =
        Number(data.type) === 0 ? data.fromLang : data.toLang;

      const payload = {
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
          file: isFileActive && data.file instanceof File ? data.file : null,
          cardsCount: isLimitActive ? data.cardsCount : null,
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

        if (isGenerated && generatedCards?.length > 0) {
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

  const handleToggleFileActive = (checked) => {
    setIsFileActive(checked);
    if (!checked) {
      setValue("file", null);
      setFileName(DEFAULT_FILE_LABEL);
    }
  };

  const handleFileSelect = (file) => {
    if (!file) {
      setValue("file", null);
      setFileName(DEFAULT_FILE_LABEL);
    } else {
      setValue("file", file);
      setFileName(file.name);
    }
  };

  const handleToggleLimitActive = (checked) => {
    setIsLimitActive(checked);
    setValue("cardsCount", checked ? cardsCount : null);
  };

  const handleCardsCountChange = (val) => {
    setCardsCount(val);
    if (isLimitActive) {
      setValue("cardsCount", val);
    }
  };

  const handleSwapLanguages = () => {
    const currentFrom = getValues("fromLang");
    const currentTo = getValues("toLang");
    setValue("fromLang", currentTo, { shouldDirty: true });
    setValue("toLang", currentFrom, { shouldDirty: true });
  };

  const removeGeneratedCard = (indexToRemove) => {
    setGeneratedCards((prev) =>
      prev.filter((_, index) => index !== indexToRemove),
    );
  };

  const isPending =
    isSubmitting || createSetMutation.isPending || updateMutation.isPending;

  return {
    types,
    register,
    errors,
    currentSetType,
    isPending,
    isAiEnabled,
    setIsAiEnabled,
    isFileActive,
    fileName,
    isLimitActive,
    cardsCount,
    generatedCards,
    handleToggleFileActive,
    handleFileSelect,
    handleToggleLimitActive,
    handleCardsCountChange,
    handleSwapLanguages,
    removeGeneratedCard,
    submitForm: handleSubmit(onSubmit),
  };
}
