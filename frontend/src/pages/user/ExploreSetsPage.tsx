import SetsPageView from "../../features/sets/SetsPageView";
import PageTitle from "../../components/ui/PageTitle";

export default function ExploreSetsPage() {
  return (
    <>
      <PageTitle title="Головна" />
      <SetsPageView endpoint="/sets" loadingText="Завантажуємо сети..." />
    </>
  );
}
