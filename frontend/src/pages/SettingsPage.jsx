import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { useForm } from "react-hook-form";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { usersApi } from "../api/usersApi";
import { queryKeys } from "../api/queryKeys";
import { useAppStore } from "../stores/useAppStore";
import { useAuth } from "../providers/authContext";
import ToggleSwitch from "../components/ui/ToggleSwitch";
import ConfirmModal from "../components/ui/ConfirmModal";
import ContactSupportForm from "../features/settings/ContactSupportForm";
import styles from "./SettingsPage.module.scss";

export default function SettingsPage() {
  const { user } = useAuth();
  const isPublic = user?.isPublic ?? false;
  const isTheOnlyUserMode = useAppStore((s) => s.isTheOnlyUserMode);
  const setTheOnlyUserMode = useAppStore((s) => s.setTheOnlyUserMode);
  const navigate = useNavigate();
  const [isUserOnlyConfirmOpen, setIsUserOnlyConfirmOpen] = useState(false);
  const [isToSupportFormOpen, setIsToSuppotFormOpen] = useState(false);
  const [isDeleteAccountModalOpen, setIsDeleteAccountModalOpen] =
    useState(null);
  const queryClient = useQueryClient();

  const { register, setValue } = useForm({
    defaultValues: {
      isPublic: isPublic ?? false,
      isTheOnlyUserMode: isTheOnlyUserMode,
    },
  });

  // sync with ToggleSwitch
  useEffect(() => {
    setValue("isPublic", isPublic);
  }, [isPublic, setValue]);

  const switchPublicityMutation = useMutation({
    mutationFn: () => usersApi.switchMyPublicity(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.users.me });
      toast.success("Публічність змінена успішно");
    },
  });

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

  const deleteAccountMutation = useMutation({
    mutationFn: () => usersApi.deleteMyAccount(),
    onSuccess: async () => {
      await queryClient.cancelQueries();
      navigate("/", { replace: true, state: { loggedOut: true } });
    },
    onError: () => {
      toast.error("Акаунт видалити не вдалося.");
    },
  });
  return (
    <>
      <div className={styles.settingsPage}>
        <div className={styles.settingsContainer}>
          <div className={styles.settingsCard}>
            <h3 className={styles.title}>🔓 Приватність та інтерфейс</h3>

            <div className={styles.settingRow}>
              <div className={styles.settingInfo}>
                <label>Приватний профіль</label>
                <p>Заборонити іншим бачити інформацію про вас та ваші успіхи</p>
              </div>
              <ToggleSwitch
                id="is-public"
                registerProps={register("isPublic", {
                  onChange: () => switchPublicityMutation.mutate(),
                })}
              />
            </div>

            <div className={styles.settingRow}>
              <div className={styles.settingInfo}>
                <label>Режим єдиного користувача</label>
                <p>
                  Повністю ізолює вас у системі: інші користувачі приховуються,
                  а всі ваші сети автоматично стають приватними
                </p>
              </div>
              <ToggleSwitch
                id="is-the-only-user"
                registerProps={{
                  checked: isTheOnlyUserMode,
                  onChange: (e) => {
                    if (e.target.checked) {
                      setIsUserOnlyConfirmOpen(true);
                    } else {
                      setTheOnlyUserMode(false);
                    }
                  },
                }}
              />
            </div>
          </div>

          <button
            type="button"
            className={`btn-secondary ${styles.feedbackBtn}`}
            onClick={() => setIsToSuppotFormOpen(true)}
          >
            Написати нам
          </button>

          <div className={`${styles.settingsCard} ${styles.dangerCard}`}>
            <h3 className={styles.title}>⚠️ Небезпечна зона</h3>
            <div className={styles.settingRow}>
              <div className={styles.settingInfo}>
                <label className={styles.dangerLabel}>Видалити профіль</label>
                <p>Це видалить усі ваші дані назавжди</p>
              </div>
              <button
                type="button"
                className="danger-button"
                onClick={() => setIsDeleteAccountModalOpen(true)}
              >
                Видалити акаунт
              </button>
            </div>
          </div>
        </div>
      </div>
      {isUserOnlyConfirmOpen && (
        <ConfirmModal
          text="Це зробить всі ваші сети приватними і сховає сети інших. Ви впевнені?"
          onConfirm={() => {
            makeSetsPrivateMutation.mutate();
            setIsUserOnlyConfirmOpen(false);
          }}
          onCancel={() => {
            setIsUserOnlyConfirmOpen(false);
          }}
        />
      )}
      {isDeleteAccountModalOpen && (
        <ConfirmModal
          text="Це видалить ваш акаунт назавжди, ви впевнені?"
          onConfirm={() => {
            deleteAccountMutation.mutate();
            setIsDeleteAccountModalOpen(false);
          }}
          onCancel={() => {
            setIsDeleteAccountModalOpen(false);
          }}
        />
      )}
      {isToSupportFormOpen && (
        <ContactSupportForm
          isOpen={isToSupportFormOpen}
          onClose={() => setIsToSuppotFormOpen(false)}
        />
      )}
    </>
  );
}
