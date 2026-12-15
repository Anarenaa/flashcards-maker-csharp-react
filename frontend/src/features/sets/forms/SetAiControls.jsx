import AiFileControl from "./AiFileControl";
import AiLimitControl from "./AiLimitControl";
import styles from "./SetForm.module.scss";

export default function SetAiControls({ setValue }) {
  return (
    <div className={styles.aiControls}>
      <AiFileControl setValue={setValue} />
      <AiLimitControl setValue={setValue} />
    </div>
  );
}
