import PublicitySettingRow from "../features/settings/PublicitySettingRow";
import SingleUserModeSettingRow from "../features/settings/SingleUserModeSettingRow";
import ContactSupportTrigger from "../features/settings/ContactSupportTrigger";
import DeleteAccountSection from "../features/settings/DeleteAccountSection";
import PageTitle from "../components/ui/PageTitle";
import styles from "./SettingsPage.module.scss";

export default function SettingsPage() {
  return (
    <div className={styles.settingsPage}>
      <PageTitle title="Налаштування" />
      <div className={styles.settingsContainer}>
        <div className={styles.settingsCard}>
          <h3 className={styles.title}>🔓 Приватність та інтерфейс</h3>
          <PublicitySettingRow />
          <SingleUserModeSettingRow />
        </div>

        <ContactSupportTrigger />

        <DeleteAccountSection />
      </div>
    </div>
  );
}
