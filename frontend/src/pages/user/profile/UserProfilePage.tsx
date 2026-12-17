import { NavLink, useNavigate, useParams } from "react-router";
import { useQuery } from "@tanstack/react-query";
import { formatLocalDate } from "../../../utils/formatLocalDate";
import { ArrowRight, Lock } from "lucide-react";
import { usersApi } from "../../../api/usersApi";
import { queryKeys } from "../../../api/queryKeys";
import StatsGrid from "../../../features/profile/StatsGrid";
import DefaultAvatar from "../../../features/profile/DefaultAvatar";
import Loader from "../../../components/ui/Loader";
import ErrorState from "../../../components/ui/ErrorState";
import BackLink from "../../../components/ui/BackLink";
import Button from "../../../components/ui/Button";
import PageTitle from "../../../components/ui/PageTitle";
import styles from "./UserProfilePage.module.scss";

export default function UserProfilePage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const {
    data: user,
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: queryKeys.users.detail(id),
    queryFn: () => {
      if (!id) {
        throw new Error("Missing user id");
      }
      return usersApi.getUserProfile(id);
    },
    enabled: Boolean(id),
  });

  if (isLoading) {
    return <Loader scale={1.2} fullHeight={true} />;
  }

  if (isError || !user) {
    return (
      <ErrorState
        fullHeight
        message="Не вдалося завантажити сторінку користувача."
        onRetry={refetch}
        secondaryAction={
          <Button variant="secondary" onClick={() => navigate("/main")}>
            Повернутися назад
          </Button>
        }
      />
    );
  }

  const publicSetsCount = user.publicSetsCount ?? 0;
  const hasPublicSets = publicSetsCount > 0;
  const hasOnlyPrivateSets = publicSetsCount === 0 && Boolean(user.setsCount);

  return (
    <div className={user.isPublic ? styles.centerContainer : ""}>
      <PageTitle
        title={user.isPublic ? `@${user.userName}` : "Приватний профіль"}
      />
      <div className={styles.userProfilePage}>
        <BackLink to="/main">На головну</BackLink>

        {user.isPublic ? (
          <div className={styles.profileHeader}>
            <div className={styles.avatarSection}>
              <div className={styles.profileAvatar}>
                {user.avatarUrl ? (
                  <img
                    src={user.avatarUrl}
                    id="avatarPreview"
                    alt={`Аватар ${user.userName}`}
                  />
                ) : (
                  <div className={styles.avatarPlaceholder}>
                    <DefaultAvatar />
                  </div>
                )}
              </div>
            </div>

            <table className={styles.profileInfoTable}>
              <tbody className={styles.profileMainInfo}>
                <tr>
                  <td className={styles.label}>Нікнейм:</td>
                  <td>
                    <span id="userNameText" className={styles.profileUserName}>
                      {user.userName}
                    </span>
                  </td>
                </tr>
                <tr>
                  <td className={styles.label}>Email:</td>
                  <td>
                    <span
                      className={`${styles.infoValue} ${styles.infoValueEmail}`}
                    >
                      {user.email}
                    </span>
                  </td>
                </tr>
                <tr>
                  <td className={styles.label}>Реєстрація:</td>
                  <td>
                    <span
                      className={`${styles.infoValue} ${styles.infoValueDate}`}
                    >
                      {formatLocalDate(user.createdAt, {
                        withTime: false,
                      })}
                    </span>
                    {user.lastActivity && (
                      <span
                        className={`${styles.infoValue} ${styles.infoValueDate}`}
                      >
                        {" "}
                        (остання активність{" "}
                        {formatLocalDate(user.lastActivity, {
                          withTime: false,
                        })}
                        )
                      </span>
                    )}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        ) : (
          <div className={styles.privatePlaceholder}>
            <Lock size={28} />
            <p>Цей профіль є приватним. Інформація про користувача схована.</p>
          </div>
        )}

        {hasPublicSets && (
          <NavLink to="sets" className={styles.toSetsLink}>
            <p className={styles.toSetsLinkLabel}>
              Всі публічні сети цього користувача <span>{publicSetsCount}</span>
            </p>
            <ArrowRight size={26} className="icon" />
          </NavLink>
        )}

        {hasOnlyPrivateSets && (
          <p className={`${styles.toSetsLink} ${styles.toSetsLinkLabel}`}>
            Всі сети цього користувача є приватними
          </p>
        )}

        {user.isPublic && <StatsGrid stats={user} columnCount={4} />}
      </div>
    </div>
  );
}
