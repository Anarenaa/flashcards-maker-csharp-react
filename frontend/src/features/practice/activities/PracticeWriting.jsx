import { useCallback, useEffect, useRef, useState } from "react";
import { KeyboardIcon } from "lucide-react";
import Keyboard from "react-simple-keyboard";
import "react-simple-keyboard/build/css/index.css";
import { useVirtualKeyboard } from "../../../hooks/useVirtualKeyboard";
import styles from "./PracticeWriting.module.scss";

export default function PracticeWriting({ card, onComplete, isReversed }) {
  const [inputVal, setInputVal] = useState("");
  const [isChecked, setIsChecked] = useState(false);

  const correctTerm = card.term;
  const isCorrect = inputVal.trim().toLowerCase() === correctTerm.toLowerCase();

  const onCheck = useCallback(() => {
    if (isChecked) return;
    setIsChecked(true);
    onComplete(isCorrect);
  }, [isChecked, isCorrect, onComplete]);

  // ---------------------------------------------------------------------
  // Physical input focus
  // ---------------------------------------------------------------------

  const inputRef = useRef(null);

  useEffect(() => {
    if (!isChecked && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isChecked]);

  // ---------------------------------------------------------------------
  // Virtual keyboard
  // ---------------------------------------------------------------------

  const {
    keyboardRef,
    showKeyboard,
    setShowKeyboard,
    keyboardLayoutName,
    layout,
    handleKeyPress,
    syncCursorFromDom,
  } = useVirtualKeyboard(
    card,
    isReversed,
    inputVal,
    setInputVal,
    onCheck,
    inputRef,
  );

  // ---------------------------------------------------------------------
  // Render
  // ---------------------------------------------------------------------

  return (
    <div className={`${styles.flashcardStatic} ${styles.cardFaceStatic}`}>
      <div
        className={`${styles.termText} ${card.definition.length > 50 ? styles.longText : ""}`}
      >
        {card.definition}
      </div>

      <div className={styles.inputZone}>
        <div className={styles.inputField}>
          <input
            ref={inputRef}
            type="text"
            aria-label="Введіть відповідь"
            lang={isReversed ? card.toLang : card.fromLang}
            className={`${styles.textInput} ${
              isChecked
                ? isCorrect
                  ? styles.inputCorrect
                  : styles.inputWrong
                : ""
            }`}
            autoComplete="off"
            placeholder="Введіть відповідь..."
            value={inputVal}
            disabled={isChecked}
            onChange={(e) => setInputVal(e.target.value)}
            onClick={syncCursorFromDom}
            onKeyUp={syncCursorFromDom}
            onSelect={syncCursorFromDom}
            onKeyDown={(e) => {
              if (e.key === "Enter") onCheck();
            }}
          />
          <button
            type="button"
            aria-label={
              showKeyboard
                ? "Сховати віртуальну клавіатуру"
                : "Показати віртуальну клавіатуру"
            }
            aria-pressed={showKeyboard}
            className={styles.keyboardToggleBtn}
            // not taking focus away from input
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => setShowKeyboard(!showKeyboard)}
          >
            <KeyboardIcon size={28} aria-hidden="true" />
          </button>
        </div>
        {isChecked && !isCorrect && (
          <div
            className={styles.inputFeedback}
            role="status"
            aria-live="polite"
          >
            Правильно: <span className={styles.correctVal}>{correctTerm}</span>
          </div>
        )}
      </div>

      {showKeyboard && layout && (
        <div
          className={styles.virtualKeyboard}
          onMouseDown={(e) => e.preventDefault()}
        >
          <Keyboard
            keyboardRef={(r) => (keyboardRef.current = r)}
            layout={layout}
            layoutName={keyboardLayoutName}
            input={inputVal}
            onKeyPress={handleKeyPress}
            preventMouseDownDefault={true}
            theme="hg-theme-default myApp-keyboard-theme"
          />
        </div>
      )}

      <button
        type="button"
        className={`primary-button ${styles.btnCheck}`}
        onClick={onCheck}
        disabled={isChecked}
      >
        Перевірити
      </button>
    </div>
  );
}
