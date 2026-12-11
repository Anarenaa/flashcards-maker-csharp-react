import SetsPageLayout from "../../components/layouts/SetsPageLayout";

export default function ExploreSetsPage() {
  return (
    <SetsPageLayout
      endpoint="/sets"
      isMine={false}
      loadingText="Завантажуємо сети..."
    />
  );
}
