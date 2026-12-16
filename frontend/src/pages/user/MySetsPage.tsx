import SetsPageLayout from "../../components/layouts/SetsPageLayout";
import CreateSetCard from "../../features/sets/CreateSetCard";

const CREATE_SET_CARD = <CreateSetCard />;

export default function MySetsPage() {
  return (
    <SetsPageLayout
      endpoint="/my-sets"
      isMine={true}
      isInfinity={true}
      loadingText="Завантажуємо твої сети..."
      extraCard={CREATE_SET_CARD}
    />
  );
}
