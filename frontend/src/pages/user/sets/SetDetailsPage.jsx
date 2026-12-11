import { useParams } from "react-router";
import SetDetailsLayout from "../../../components/layouts/SetDetailsLayout";
import { useHandleBackLink } from "../../../hooks/useHandleBackLink";

export default function SetDetailsPage() {
  const { id } = useParams();

  const handleBack = useHandleBackLink("/main");

  return (
    <SetDetailsLayout
      endpoint="/sets"
      setId={id}
      isMine={false}
      onBack={handleBack}
      backLabel="Назад"
      onPracticeLink={`/sets/${id}/practice`}
    />
  );
}
