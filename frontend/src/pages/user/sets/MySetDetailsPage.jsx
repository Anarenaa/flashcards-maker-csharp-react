import { useParams } from "react-router";
import { useHandleBackLink } from "../../../hooks/useHandleBackLink";
import SetDetailsLayout from "../../../components/layouts/SetDetailsLayout";

export default function MySetDetailsPage() {
  const { id } = useParams();

  const handleBack = useHandleBackLink("/my-sets");

  return (
    <SetDetailsLayout
      endpoint="/my-sets"
      setId={id}
      isMine={true}
      onBack={handleBack}
      backLabel="Назад до моїх сетів"
      onPracticeLink={`/my-sets/${id}/practice`}
    />
  );
}
