import { useState, type ChangeEvent } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { usersApi } from "../../api/usersApi";
import { queryKeys } from "../../api/queryKeys";
import { useAppStore } from "../../stores/useAppStore";
import ToggleSwitch from "../../components/ui/ToggleSwitch";
import ConfirmModal from "../../components/ui/ConfirmModal";
import styles from "../../pages/SettingsPage.module.scss";

export default function SingleUserModeSettingRow() {
  const isTheOnlyUserMode = useAppStore((s) => s.isTheOnlyUserMode);
  const setTheOnlyUserMode = useAppStore((s) => s.setTheOnlyUserMode);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const queryClient = useQueryClient();

  const makeSetsPrivateMutation = useMutation({
    mutationFn: () => usersApi.makeMySetsPrivate(),
    onSuccess: () => {
      setTheOnlyUserMode(true);
      queryClient.invalidateQueries({ queryKey: queryKeys.sets.all });
      toast.success("Режим єдиного користувача активовано");
    },
    onError: () => {
      toast.error("Не вдалося активувати режим єдиного користувача");
    },
  });

  return (
    <>
      <div className={styles.settingRow}>
        <div className={styles.settingInfo}>
          <label htmlFor="is-the-only-user">Режим єдиного користувача</label>
          <p>
            Повністю ізолює вас у системі: інші користувачі приховуються, а всі
            ваші сети автоматично стають приватними
          </p>
        </div>
        <ToggleSwitch
          id="is-the-only-user"
          checked={isTheOnlyUserMode}
          onChange={(e: ChangeEvent<HTMLInputElement>) => {
            if (e.target.checked) {
              setIsConfirmOpen(true);
            } else {
              setTheOnlyUserMode(false);
            }
          }}
        />
      </div>

      {isConfirmOpen && (
        <ConfirmModal
          text="Це зробить всі ваші сети приватними і сховає сети інших. Ви впевнені?"
          onConfirm={() => {
            makeSetsPrivateMutation.mutate();
            setIsConfirmOpen(false);
          }}
          onCancel={() => setIsConfirmOpen(false)}
        />
      )}
    </>
  );
}
