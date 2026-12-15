import { useRef, type ChangeEvent, type MouseEvent } from "react";
import { Trash2 } from "lucide-react";
import DefaultAvatar from "./DefaultAvatar";
import styles from "../../pages/user/MyProfilePage.module.scss";

export interface ProfileAvatarSectionProps {
  avatarPreview?: string | null;
  onImageChange: (e: ChangeEvent<HTMLInputElement>) => void;
  onRemoveAvatar: (e: MouseEvent<HTMLButtonElement>) => void;
}

export default function ProfileAvatarSection({
  avatarPreview,
  onImageChange,
  onRemoveAvatar,
}: ProfileAvatarSectionProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const openFilePicker = () => fileInputRef.current?.click();

  return (
    <div className={styles.avatarSection}>
      <button
        type="button"
        className={styles.avatarWrapper}
        onClick={openFilePicker}
        aria-label="Змінити фото профілю"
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
          aria-hidden="true"
        >
          Змінити
        </div>
      </button>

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
