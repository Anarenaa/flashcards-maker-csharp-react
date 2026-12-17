import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type MouseEvent,
} from "react";
import z from "zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import toast from "react-hot-toast";
import { userNameRule } from "../utils/validationRules";
import { usersApi } from "../api/usersApi";
import { queryKeys } from "../api/queryKeys";
import { useAuth } from "../providers/authContext";

const userSchema = z.object({
  avatar: z.custom<File | null>(() => true).optional(),
  userName: userNameRule,
});

export type ProfileFormValues = z.infer<typeof userSchema>;

export function useProfileForm() {
  const { user: currentUser } = useAuth();
  const [isEditingName, setIsEditingName] = useState(false);
  const [avatarPreview, setAvatarPreview] = useState<string | null | undefined>(
    currentUser?.avatarUrl,
  );
  const [isRemoveAvatar, setIsRemoveAvatar] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);
  const objectUrlRef = useRef<string | null>(null);

  const queryClient = useQueryClient();

  const revokeObjectUrl = () => {
    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
      objectUrlRef.current = null;
    }
  };

  useEffect(() => revokeObjectUrl, []);

  const {
    register,
    handleSubmit,
    getValues,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ProfileFormValues>({
    mode: "onChange",
    resolver: zodResolver(userSchema),
    defaultValues: {
      userName: currentUser?.userName ?? "",
    },
  });

  const updateMutation = useMutation({
    mutationFn: (formData: FormData) => usersApi.updateMyProfile(formData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.users.me });
      setIsEditingName(false);
      setIsRemoveAvatar(false);
      setHasChanges(false);
      toast.success("Профіль успішно оновлено");
    },
  });

  const handleNameChange = () => {
    setHasChanges(true);
  };

  const handleNameBlur = () => {
    const currentValue = getValues("userName") ?? "";
    if (!errors.userName && currentValue.trim()) {
      setIsEditingName(false);
    }
  };

  const handleImageChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      revokeObjectUrl();
      const nextUrl = URL.createObjectURL(file);
      objectUrlRef.current = nextUrl;
      setAvatarPreview(nextUrl);
      setIsRemoveAvatar(false);
      setValue("avatar", file);
      setHasChanges(true);
    }
  };

  const handleRemoveAvatar = (e: MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    revokeObjectUrl();
    setAvatarPreview(null);
    setIsRemoveAvatar(true);
    setValue("avatar", null);
    setHasChanges(true);
  };

  const handleCancelChanges = () => {
    revokeObjectUrl();
    setIsEditingName(false);
    setAvatarPreview(currentUser?.avatarUrl);
    setIsRemoveAvatar(false);
    setHasChanges(false);
    reset({ userName: currentUser?.userName ?? "", avatar: undefined });
  };

  const onSubmit = (data: ProfileFormValues) => {
    const formData = new FormData();
    if (data.userName) {
      formData.append("UserName", data.userName);
    }
    if (data.avatar instanceof File) {
      formData.append("AvatarFile", data.avatar);
    }
    if (isRemoveAvatar) {
      formData.append("RemoveAvatar", "true");
    }
    updateMutation.mutate(formData);
  };

  return {
    currentUser,
    isEditingName,
    setIsEditingName,
    avatarPreview,
    hasChanges,
    register,
    getValues,
    errors,
    isSubmitting,
    isSaving: updateMutation.isPending,
    handleNameChange,
    handleNameBlur,
    handleImageChange,
    handleRemoveAvatar,
    handleCancelChanges,
    submitForm: handleSubmit(onSubmit),
  };
}
