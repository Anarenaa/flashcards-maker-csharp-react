import SetsPageView from "../../features/sets/SetsPageView";

export default function ExploreSetsPage() {
  return <SetsPageView endpoint="/sets" loadingText="Завантажуємо сети..." />;
}
