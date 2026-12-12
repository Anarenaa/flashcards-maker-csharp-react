import { useState } from "react";
import z from "zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Trash2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { formatLocalDate } from "../../utils/formatLocalDate";
import { userNameRule } from "../../utils/validationRules";
import DefaultAvatar from "../../features/profile/DefaultAvatar";
import toast from "react-hot-toast";
import { usersApi } from "../../api/usersApi";
import { queryKeys } from "../../api/queryKeys";
import { useAuth } from "../../providers/authContext";
import styles from "./MyProfilePage.module.scss";
import StatsGrid from "../../features/profile/StatsGrid";

const userSchema = z.object({
  avatar: z.any().optional(),
  userName: userNameRule,
});

export default function MyProfilePage() {
  const { user: currentUser } = useAuth();
  const [userName, setUserName] = useState();
  const [isEditingName, setIsEditingName] = useState(false);
  const [avatarPreview, setAvatarPreview] = useState(currentUser?.avatarUrl);
  const [isRemoveAvatar, setIsRemoveAvatar] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);

  const queryClient = useQueryClient();

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(userSchema),
    defaultValues: {
      userName: currentUser?.userName,
    },
  });

  const updateMutation = useMutation({
    mutationFn: (formData) => usersApi.updateMyProfile(formData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.users.me });
      setIsEditingName(false);
      setHasChanges(false);
      toast.success("Профіль успішно оновлено");
    },
  });

  const enableNameEdit = () => {
    setIsEditingName(true);
  };

  const handleNameChange = (e) => {
    setUserName(e.target.value);
    setValue("userName", e.target.value, { shouldValidate: true });
    setHasChanges(true);
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setAvatarPreview(URL.createObjectURL(file));
      setIsRemoveAvatar(false);
      setValue("avatar", file);
      setHasChanges(true);
    }
  };

  const handleRemoveAvatar = (e) => {
    e.stopPropagation();
    setAvatarPreview(null);
    setIsRemoveAvatar(true);
    setValue("avatar", null);
    setHasChanges(true);
  };

  const onSubmit = (data) => {
    // backend accepts [FromForm]
    const formData = new FormData();
    if (data.userName) {
      formData.append("UserName", data.userName);
    }
    if (data.avatar instanceof File) {
      formData.append("AvatarFile", data.avatar);
    }
    if (isRemoveAvatar) {
      formData.append("RemoveAvatar", true);
    }
    updateMutation.mutate(formData);
  };

  return (
    <>
      <div className={styles.profileContainer}>
        <form
          id="profileForm"
          className={styles.profileForm}
          onSubmit={handleSubmit(onSubmit)}
        >
          <div className={styles.profileHeader}>
            <div className={styles.avatarSection}>
              <div
                className={styles.avatarWrapper}
                onClick={() =>
                  document.getElementById("avatarFileInput").click()
                }
              >
                <div className={styles.profileAvatar}>
                  {avatarPreview ? (
                    <img src={avatarPreview} id="avatarPreview" alt="Avatar" />
                  ) : (
                    <div className={styles.avatarPlaceholder}>
                      <DefaultAvatar />
                    </div>
                  )}
                </div>
                <div
                  className={`${styles.avatarOverlay} ${styles.avatarOverlayDesktop}`}
                >
                  Змінити
                </div>
              </div>
              <input
                type="file"
                id="avatarFileInput"
                name="avatarFile"
                hidden
                accept="image/*"
                onChange={handleImageChange}
              />
              <button
                type="button"
                className={`${styles.avatarOverlay} ${styles.avatarOverlayMobile}`}
                onClick={() =>
                  document.getElementById("avatarFileInput").click()
                }
              >
                Змінити фото
              </button>

              {avatarPreview && (
                <button
                  type="button"
                  className={styles.avatarRemoveBtn}
                  onClick={handleRemoveAvatar}
                  title="Видалити зображення"
                >
                  <Trash2 size={16} />
                </button>
              )}
            </div>

            <table className={styles.profileInfoTable}>
              <tbody className={styles.profileMainInfo}>
                <tr>
                  <td className={styles.label}>Нікнейм:</td>
                  <td>
                    {!isEditingName ? (
                      <span
                        id="userNameText"
                        className={styles.infoValueClickable}
                        onClick={enableNameEdit}
                        title="Змінити"
                      >
                        {currentUser?.userName}
                      </span>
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
                          value={userName}
                          {...register("userName", {
                            onChange: handleNameChange,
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
                    <span
                      className={`${styles.infoValue} ${styles.infoValueDate}`}
                    >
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
            <button
              type="submit"
              id="saveChangesBtn"
              className={styles.profileSaveBtn}
              disabled={isSubmitting}
            >
              {updateMutation.isPending ? "Збереження..." : "Зберегти зміни"}
            </button>
          )}
        </form>

        <StatsGrid user={currentUser} />
      </div>
    </>
  );
}
