import ProfileForm from "../../features/profile/ProfileForm";
import StatsGrid from "../../features/profile/StatsGrid";
import PageTitle from "../../components/ui/PageTitle";
import styles from "./MyProfilePage.module.scss";

export default function MyProfilePage() {
  return (
    <div className={styles.profileContainer}>
      <PageTitle title="Мій профіль" />
      <ProfileForm />
      <StatsGrid />
    </div>
  );
}
