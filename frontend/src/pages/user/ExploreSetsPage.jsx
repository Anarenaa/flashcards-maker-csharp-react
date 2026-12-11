import SetsPageLayout from "../../components/layouts/SetsPageLayout";
import "./ExploreSetsPage.scss";

export default function ExploreSetsPage() {
  return (
    <SetsPageLayout
      endpoint="/sets"
      isMine={false}
      loadingText="Завантажуємо сети..."
    />
  );
}
