import { X } from "lucide-react";
import { formatLocalDate } from "../../utils/formatLocalDate";
import { useProfileForm } from "../../hooks/useProfileForm";
import Button from "../../components/ui/Button";
import ProfileAvatarSection from "./ProfileAvatarSection";
import styles from "../../pages/user/MyProfilePage.module.scss";

export default function ProfileForm() {
  const {
    currentUser,
    isEditingName,
    setIsEditingName,
    avatarPreview,
    hasChanges,
    register,
    getValues,
    errors,
    isSubmitting,
    isSaving,
    handleNameChange,
    handleNameBlur,
    handleImageChange,
    handleRemoveAvatar,
    handleCancelChanges,
    submitForm,
  } = useProfileForm();

  return (
    <form id="profileForm" className={styles.profileForm} onSubmit={submitForm}>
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
            disabled={isSubmitting || isSaving}
          >
            {isSaving ? "Збереження..." : "Зберегти зміни"}
          </Button>
          <Button
            variant="secondary"
            className={styles.profileCancelBtn}
            onClick={handleCancelChanges}
            title="Скасувати зміни"
            aria-label="Скасувати зміни"
            disabled={isSubmitting || isSaving}
          >
            <X size={20} aria-hidden="true" />
          </Button>
        </div>
      )}
    </form>
  );
}
