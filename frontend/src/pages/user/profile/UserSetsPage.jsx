import { NavLink, useNavigate, useParams } from "react-router";
import { ChevronLeft } from "lucide-react";
import { useSetsListWithoutFilters } from "../../../hooks/useSetsListWithoutFilters";
import Loader from "../../../components/ui/Loader";
import SetsGrid from "../../../features/sets/SetsGrid";
import PaginationFooter from "../../../features/sets/PaginationFooter";
import styles from "./UserSetsPage.module.scss";

export default function UserProfilePage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const { sets, isLoading, isFetching, isError, pagination, handlePageChange } =
    useSetsListWithoutFilters(`sets/public/${id}`, 12);

  const userName = sets[0]?.userName;

  if (isLoading) {
    return <Loader scale={1.2} fullHeight={true} />;
  }

  if (isError) {
    return (
      <div className={styles.errorState}>
        <p>Не вдалося завантажити сети користувача.</p>
        <button
          className="primary-button"
          onClick={() => navigate(`/users/${id}`)}
        >
          Повернутися назад
        </button>
      </div>
    );
  }

  return (
    <div className={styles.userSetsPage}>
      <div className={`top-panel ${styles.topPanel}`}>
        <NavLink to={`/users/${id}`} className={styles.backLink}>
          <ChevronLeft size={18} />
          Повернутись
        </NavLink>
        <p className={styles.title}>
          Всі публічні сети{" "}
          {sets.length !== 0 ? (
            <span className={styles.accentName}>@{userName}</span>
          ) : (
            "користувача"
          )}
        </p>
        <div className={styles.topPaginationCounter}>
          {`${pagination.startItem}–${pagination.endItem} з ${pagination.totalItems}`}
        </div>
      </div>

      <main className={styles.userSets}>
        <SetsGrid
          sets={sets}
          withTop={false}
          isLoading={isLoading}
          isFetching={isFetching}
          emptyText="Сетів не знайдено"
        />
      </main>

      <PaginationFooter
        pagination={pagination}
        onPageChange={handlePageChange}
      />
    </div>
  );
}
