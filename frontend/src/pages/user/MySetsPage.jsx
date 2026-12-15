import { useMemo } from "react";
import SetsPageLayout from "../../components/layouts/SetsPageLayout";
import CreateSetCard from "../../features/sets/CreateSetCard";
import { useAppStore } from "../../stores/useAppStore";

export default function MySetsPage() {
  const isTheOnlyUserMode = useAppStore((s) => s.isTheOnlyUserMode);

  const createSetCard = useMemo(
    () => <CreateSetCard isTheOnlyUserMode={isTheOnlyUserMode} />,
    [isTheOnlyUserMode],
  );

  return (
    <SetsPageLayout
      endpoint="/my-sets"
      isMine={true}
      isInfinity={true}
      isTheOnlyUserMode={isTheOnlyUserMode}
      loadingText="Завантажуємо твої сети..."
      extraCard={createSetCard}
    />
  );
}
