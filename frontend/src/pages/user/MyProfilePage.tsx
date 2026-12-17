import ProfileForm from "../../features/profile/ProfileForm";
import StatsGrid from "../../features/profile/StatsGrid";
import styles from "./MyProfilePage.module.scss";

export default function MyProfilePage() {
  return (
    <div className={styles.profileContainer}>
      <ProfileForm />
      <StatsGrid />
    </div>
  );
}
