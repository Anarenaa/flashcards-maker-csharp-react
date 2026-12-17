import SetsPageView from "../../features/sets/SetsPageView";
import CreateSetCard from "../../features/sets/CreateSetCard";
import PageTitle from "../../components/ui/PageTitle";

const CREATE_SET_CARD = <CreateSetCard />;

export default function MySetsPage() {
  return (
    <>
      <PageTitle title="Мої сети" />
      <SetsPageView
        endpoint="/my-sets"
        isMine
        loadingText="Завантажуємо твої сети..."
        extraCard={CREATE_SET_CARD}
      />
    </>
  );
}
