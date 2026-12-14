import { useAuth } from "../../providers/authContext";
import ProfileForm from "../../features/profile/ProfileForm";
import StatsGrid from "../../features/profile/StatsGrid";
import styles from "./MyProfilePage.module.scss";

export default function MyProfilePage() {
  const { user: currentUser } = useAuth();

  return (
    <div className={styles.profileContainer}>
      <ProfileForm currentUser={currentUser} />
      <StatsGrid
        setsCount={currentUser?.setsCount}
        flashcardsCount={currentUser?.flashcardsCount}
        completedSets={currentUser?.completedSets}
        masteredCards={currentUser?.masteredCards}
      />
    </div>
  );
}
