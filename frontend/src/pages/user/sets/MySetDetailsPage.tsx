import { useNavigate, useParams } from "react-router";
import SetDetailsLayout from "../../../components/layouts/SetDetailsLayout";

export default function MySetDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  return (
    <SetDetailsLayout
      endpoint="/my-sets"
      setId={id}
      isMine={true}
      onBack={() => navigate("/my-sets", { replace: true })}
      backLabel="Назад до моїх сетів"
      onPracticeLink={`/my-sets/${id}/practice`}
    />
  );
}
