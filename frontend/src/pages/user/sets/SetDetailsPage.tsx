import { useNavigate, useParams } from "react-router";
import SetDetailsLayout from "../../../components/layouts/SetDetailsLayout";

export default function SetDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  return (
    <SetDetailsLayout
      endpoint="/sets"
      setId={id}
      isMine={false}
      onBack={() => navigate("/main", { replace: true })}
      backLabel="Назад"
      onPracticeLink={`/sets/${id}/practice`}
    />
  );
}
