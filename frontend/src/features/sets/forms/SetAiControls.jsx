import AiFileControl from "./AiFileControl";
import AiLimitControl from "./AiLimitControl";
import styles from "./SetForm.module.scss";

export default function SetAiControls({ register, setValue }) {
  return (
    <div className={styles.aiControls}>
      <AiFileControl register={register} setValue={setValue} />
      <AiLimitControl setValue={setValue} />
    </div>
  );
}
