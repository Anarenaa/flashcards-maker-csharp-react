import SetsPageView from "../../features/sets/SetsPageView";
import CreateSetCard from "../../features/sets/CreateSetCard";

const CREATE_SET_CARD = <CreateSetCard />;

export default function MySetsPage() {
  return (
    <SetsPageView
      endpoint="/my-sets"
      isMine
      loadingText="Завантажуємо твої сети..."
      extraCard={CREATE_SET_CARD}
    />
  );
}
