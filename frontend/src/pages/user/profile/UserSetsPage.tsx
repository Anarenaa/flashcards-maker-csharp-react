import { useNavigate, useParams } from "react-router";
import { useSetsListWithoutFilters } from "../../../hooks/useSetsListWithoutFilters";
import { CatalogLayout } from "../../../components/layouts/CatalogLayout";
import Loader from "../../../components/ui/Loader";
import ErrorState from "../../../components/ui/ErrorState";
import BackLink from "../../../components/ui/BackLink";
import Button from "../../../components/ui/Button";
import SetsGrid from "../../../features/sets/SetsGrid";
import PaginationFooter from "../../../features/sets/PaginationFooter";
import PageTitle from "../../../components/ui/PageTitle";
import styles from "./UserSetsPage.module.scss";

export default function UserSetsPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const {
    sets,
    isLoading,
    isFetching,
    isError,
    refetch,
    pagination,
    handlePageChange,
  } = useSetsListWithoutFilters(`sets/public/${id}`, 12);

  const userName = sets[0]?.userName;

  if (isLoading) {
    return <Loader scale={1.2} fullHeight={true} />;
  }

  if (isError) {
    return (
      <ErrorState
        fullHeight
        message="Не вдалося завантажити сети користувача."
        onRetry={refetch}
        secondaryAction={
          <Button variant="secondary" onClick={() => navigate(`/users/${id}`)}>
            Повернутися назад
          </Button>
        }
      />
    );
  }

  return (
    <CatalogLayout variant="narrow" className={styles.userSetsPage}>
      <PageTitle title={userName ? `Сети @${userName}` : "Сети користувача"} />
      <CatalogLayout.Header className={`top-panel ${styles.topPanel}`}>
        <BackLink to={`/users/${id}`}>Повернутись</BackLink>
        <p className={styles.title}>
          Всі публічні сети{" "}
          {userName ? (
            <span className={styles.accentName}>@{userName}</span>
          ) : (
            "користувача"
          )}
        </p>
        <div className={styles.topPaginationCounter}>
          {`${pagination.startItem}–${pagination.endItem} з ${pagination.totalItems}`}
        </div>
      </CatalogLayout.Header>

      <CatalogLayout.Content as="main" className={styles.userSets}>
        <SetsGrid
          sets={sets}
          withTop={false}
          isLoading={isLoading}
          isFetching={isFetching}
          emptyText="Сетів не знайдено"
        />
      </CatalogLayout.Content>

      <CatalogLayout.Footer>
        <PaginationFooter
          pagination={pagination}
          onPageChange={handlePageChange}
        />
      </CatalogLayout.Footer>
    </CatalogLayout>
  );
}
