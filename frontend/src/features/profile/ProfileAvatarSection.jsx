import { useRef } from "react";
import { Trash2 } from "lucide-react";
import DefaultAvatar from "./DefaultAvatar";
import styles from "../../pages/user/MyProfilePage.module.scss";

export default function ProfileAvatarSection({
  avatarPreview,
  onImageChange,
  onRemoveAvatar,
}) {
  const fileInputRef = useRef(null);

  const openFilePicker = () => fileInputRef.current?.click();

  return (
    <div className={styles.avatarSection}>
      <div className={styles.avatarWrapper} onClick={openFilePicker}>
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
        ref={fileInputRef}
        type="file"
        id="avatarFileInput"
        name="avatarFile"
        hidden
        accept="image/*"
        onChange={onImageChange}
      />

      <button
        type="button"
        className={`${styles.avatarOverlay} ${styles.avatarOverlayMobile}`}
        onClick={openFilePicker}
      >
        Змінити фото
      </button>

      {avatarPreview && (
        <button
          type="button"
          className={styles.avatarRemoveBtn}
          onClick={onRemoveAvatar}
          title="Видалити зображення"
          aria-label="Видалити зображення"
        >
          <Trash2 size={16} aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
