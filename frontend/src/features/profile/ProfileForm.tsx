import { useState, type ChangeEvent, type MouseEvent } from "react";
import z from "zod";
import { X } from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import toast from "react-hot-toast";
import type { UserProfile } from "../../types/models";
import { formatLocalDate } from "../../utils/formatLocalDate";
import { userNameRule } from "../../utils/validationRules";
import Button from "../../components/ui/Button";
import ProfileAvatarSection from "./ProfileAvatarSection";
import { usersApi } from "../../api/usersApi";
import { queryKeys } from "../../api/queryKeys";
import styles from "../../pages/user/MyProfilePage.module.scss";

const userSchema = z.object({
  avatar: z.custom<File | null>(() => true).optional(),
  userName: userNameRule,
});

type ProfileFormValues = z.infer<typeof userSchema>;

export interface ProfileFormProps {
  currentUser?: UserProfile | null;
}

export default function ProfileForm({ currentUser }: ProfileFormProps) {
  const [isEditingName, setIsEditingName] = useState(false);
  const [avatarPreview, setAvatarPreview] = useState<string | null | undefined>(
    currentUser?.avatarUrl,
  );
  const [isRemoveAvatar, setIsRemoveAvatar] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);

  const queryClient = useQueryClient();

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
      setAvatarPreview(URL.createObjectURL(file));
      setIsRemoveAvatar(false);
      setValue("avatar", file);
      setHasChanges(true);
    }
  };

  const handleRemoveAvatar = (e: MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    setAvatarPreview(null);
    setIsRemoveAvatar(true);
    setValue("avatar", null);
    setHasChanges(true);
  };

  const handleCancelChanges = () => {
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

  return (
    <form
      id="profileForm"
      className={styles.profileForm}
      onSubmit={handleSubmit(onSubmit)}
    >
      <div className={styles.profileHeader}>
        <ProfileAvatarSection
          avatarPreview={avatarPreview}
          onImageChange={handleImageChange}
          onRemoveAvatar={handleRemoveAvatar}
        />

        <table className={styles.profileInfoTable}>
          <tbody className={styles.profileMainInfo}>
            <tr>
              <td className={styles.label}>Нікнейм:</td>
              <td>
                {!isEditingName ? (
                  <button
                    type="button"
                    id="userNameText"
                    className={styles.infoValueClickable}
                    onClick={() => setIsEditingName(true)}
                    title="Змінити"
                  >
                    {getValues("userName")}
                  </button>
                ) : (
                  <div className={styles.inlineInputContainer}>
                    <input
                      type="text"
                      id="userNameInput"
                      className={
                        errors.userName
                          ? `${styles.inlineInput} error-input`
                          : styles.inlineInput
                      }
                      {...register("userName", {
                        onChange: handleNameChange,
                        onBlur: handleNameBlur,
                      })}
                      autoFocus
                    />
                    {errors.userName && (
                      <span className={styles.errorMessage}>
                        {errors.userName.message}
                      </span>
                    )}
                  </div>
                )}
              </td>
            </tr>
            <tr>
              <td className={styles.label}>Email:</td>
              <td>
                <span
                  className={`${styles.infoValue} ${styles.infoValueEmail}`}
                >
                  {currentUser?.email}
                </span>
              </td>
            </tr>
            <tr>
              <td className={styles.label}>Реєстрація:</td>
              <td>
                <span className={`${styles.infoValue} ${styles.infoValueDate}`}>
                  {formatLocalDate(currentUser?.createdAt, {
                    withTime: false,
                  })}
                </span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      {hasChanges && (
        <div className={styles.profileActions}>
          <Button
            type="submit"
            id="saveChangesBtn"
            variant="contrast"
            className={styles.profileSaveBtn}
            disabled={isSubmitting}
          >
            {updateMutation.isPending ? "Збереження..." : "Зберегти зміни"}
          </Button>
          <Button
            variant="secondary"
            className={styles.profileCancelBtn}
            onClick={handleCancelChanges}
            title="Скасувати зміни"
            aria-label="Скасувати зміни"
            disabled={isSubmitting || updateMutation.isPending}
          >
            <X size={20} aria-hidden="true" />
          </Button>
        </div>
      )}
    </form>
  );
}
