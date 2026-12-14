import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { usersApi } from "../../api/usersApi";
import { useAuthActions } from "../../hooks/useAuthActions";
import ConfirmModal from "../../components/ui/ConfirmModal";
import Button from "../../components/ui/Button";
import styles from "../../pages/SettingsPage.module.scss";

export default function DeleteAccountSection() {
  const { endSession } = useAuthActions();
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);

  const deleteAccountMutation = useMutation({
    mutationFn: () => usersApi.deleteMyAccount(),
    onSuccess: endSession,
    onError: () => {
      toast.error("Акаунт видалити не вдалося.");
    },
  });

  return (
    <>
      <div className={`${styles.settingsCard} ${styles.dangerCard}`}>
        <h3 className={styles.title}>⚠️ Небезпечна зона</h3>
        <div className={styles.settingRow}>
          <div className={styles.settingInfo}>
            <label className={styles.dangerLabel}>Видалити профіль</label>
            <p>Це видалить усі ваші дані назавжди</p>
          </div>
          <Button variant="danger" onClick={() => setIsConfirmOpen(true)}>
            Видалити акаунт
          </Button>
        </div>
      </div>

      {isConfirmOpen && (
        <ConfirmModal
          text="Це видалить ваш акаунт назавжди, ви впевнені?"
          onConfirm={() => {
            deleteAccountMutation.mutate();
            setIsConfirmOpen(false);
          }}
          onCancel={() => setIsConfirmOpen(false)}
        />
      )}
    </>
  );
}
