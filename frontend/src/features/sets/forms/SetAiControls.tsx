import type { UseFormSetValue } from "react-hook-form";
import AiFileControl from "./AiFileControl";
import AiLimitControl from "./AiLimitControl";
import type { SetFormValues } from "../../../hooks/useSetForm";
import styles from "./SetForm.module.scss";

export interface SetAiControlsProps {
  setValue: UseFormSetValue<SetFormValues>;
}

export default function SetAiControls({ setValue }: SetAiControlsProps) {
  return (
    <div className={styles.aiControls}>
      <AiFileControl setValue={setValue} />
      <AiLimitControl setValue={setValue} />
    </div>
  );
}
