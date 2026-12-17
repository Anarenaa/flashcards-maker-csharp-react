import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { usersApi } from "../../api/usersApi";
import { queryKeys } from "../../api/queryKeys";
import { useAuth } from "../../providers/authContext";
import ToggleSwitch from "../../components/ui/ToggleSwitch";
import styles from "../../pages/SettingsPage.module.scss";

export default function PublicitySettingRow() {
  const { user } = useAuth();
  const isPrivate = !(user?.isPublic ?? true);
  const queryClient = useQueryClient();

  const switchPublicityMutation = useMutation({
    mutationFn: () => usersApi.switchMyPublicity(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.users.me });
      toast.success("Публічність змінена успішно");
    },
  });

  return (
    <div className={styles.settingRow}>
      <div className={styles.settingInfo}>
        <label htmlFor="is-public">Приватний профіль</label>
        <p>Заборонити іншим бачити інформацію про вас та ваші успіхи</p>
      </div>
      <ToggleSwitch
        id="is-public"
        checked={isPrivate}
        onChange={() => switchPublicityMutation.mutate()}
      />
    </div>
  );
}
