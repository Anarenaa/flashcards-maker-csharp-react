import {
  useState,
  useRef,
  useEffect,
  useLayoutEffect,
  type RefObject,
} from "react";
import { SimpleKeyboardLayouts } from "simple-keyboard-layouts";
import type {
  LayoutItem,
  LayoutItemObj,
} from "simple-keyboard-layouts/build/interfaces";
import type { KeyboardReactInterface } from "react-simple-keyboard";
import { LANGUAGES } from "../constants/languages";
import type { EntityId } from "../types/models";

const keyboardLayouts = new SimpleKeyboardLayouts();

export interface VirtualKeyboardCard {
  id: EntityId;
  fromLang?: string | null;
  toLang?: string | null;
}

export type KeyboardLayoutName = "default" | "shift";

function isLayoutItem(
  value: LayoutItem | LayoutItemObj | undefined,
): value is LayoutItem {
  return (
    value !== undefined &&
    "layout" in value &&
    typeof value.layout === "object" &&
    value.layout !== null &&
    !Array.isArray(value.layout)
  );
}

export function useVirtualKeyboard(
  card: VirtualKeyboardCard,
  isReversed: boolean,
  inputVal: string,
  setInputVal: (value: string) => void,
  onCheck: () => void,
  inputRef?: RefObject<HTMLInputElement | HTMLTextAreaElement | null>,
) {
  const keyboardRef = useRef<KeyboardReactInterface | null>(null);
  const cursorPosRef = useRef(inputVal.length);
  const isProgrammaticEditRef = useRef(false);

  const [prevCardId, setPrevCardId] = useState<EntityId>(card.id);
  const [showKeyboard, setShowKeyboard] = useState(false);
  const [keyboardLayoutName, setKeyboardLayoutName] =
    useState<KeyboardLayoutName>("default");
  const [isCapsLocked, setIsCapsLocked] = useState(false);

  if (card.id !== prevCardId) {
    setPrevCardId(card.id);
    setKeyboardLayoutName("default");
    setIsCapsLocked(false);
  }

  useEffect(() => {
    keyboardRef.current?.setInput(inputVal);
  }, [inputVal]);

  useEffect(() => {
    cursorPosRef.current = 0;
  }, [card.id]);

  useLayoutEffect(() => {
    if (!isProgrammaticEditRef.current || !inputRef?.current) return;
    if (document.activeElement === inputRef.current) {
      inputRef.current.setSelectionRange(
        cursorPosRef.current,
        cursorPosRef.current,
      );
    }
    isProgrammaticEditRef.current = false;
  }, [inputVal, inputRef]);

  const langCode = isReversed ? card.toLang : card.fromLang;
  const langEntry = LANGUAGES.find((el) => el.code === langCode);
  const keyboardLangName = langEntry?.fullCode ?? "english";
  const layoutResult = keyboardLayouts.get(keyboardLangName);
  const layout = isLayoutItem(layoutResult) ? layoutResult.layout : undefined;

  // ---------------------------------------------------------------------
  // Caret-aware text editing
  // ---------------------------------------------------------------------

  const syncCursorFromDom = (): void => {
    if (!inputRef?.current) return;
    cursorPosRef.current = inputRef.current.selectionStart ?? inputVal.length;
  };

  const insertAtCursor = (text: string): void => {
    isProgrammaticEditRef.current = true;
    const pos = Math.min(cursorPosRef.current, inputVal.length);
    const nextVal = inputVal.slice(0, pos) + text + inputVal.slice(pos);
    cursorPosRef.current = pos + text.length;
    setInputVal(nextVal);
  };

  const deleteAtCursor = (): void => {
    const pos = Math.min(cursorPosRef.current, inputVal.length);
    if (pos === 0) return;
    isProgrammaticEditRef.current = true;
    const nextVal = inputVal.slice(0, pos - 1) + inputVal.slice(pos);
    cursorPosRef.current = pos - 1;
    setInputVal(nextVal);
  };

  // ---------------------------------------------------------------------
  // Key press handling
  // ---------------------------------------------------------------------

  const toggleShift = (): void => {
    // Shift has no effect while caps lock is engaged.
    if (isCapsLocked) return;
    setKeyboardLayoutName((prev) => (prev === "default" ? "shift" : "default"));
  };

  const toggleCapsLock = (): void => {
    setIsCapsLocked((prev) => {
      const next = !prev;
      setKeyboardLayoutName(next ? "shift" : "default");
      return next;
    });
  };

  const appendChar = (char: string): void => {
    insertAtCursor(char);

    // A one-shot shift resets after a character is typed;
    // a locked caps state persists.
    if (keyboardLayoutName === "shift" && !isCapsLocked) {
      setKeyboardLayoutName("default");
    }
  };

  const handleKeyPress = (button: string): void => {
    switch (button) {
      case "{enter}":
        onCheck();
        return;
      case "{shift}":
        toggleShift();
        return;
      case "{lock}":
        toggleCapsLock();
        return;
      case "{space}":
        insertAtCursor(" ");
        return;
      case "{bksp}":
        deleteAtCursor();
        return;
      default:
        // Any other function key (e.g. {tab}) is intentionally ignored;
        // only single-character keys are inserted into the input.
        if (button.length === 1) {
          appendChar(button);
        }
    }
  };

  useEffect(() => {
    if (!showKeyboard) return;

    const handlePhysicalKeyDown = (e: KeyboardEvent): void => {
      if (e.key === "Escape") {
        e.preventDefault();
        setShowKeyboard(false);
        inputRef?.current?.focus();
      } else if (e.key === "Shift") {
        setKeyboardLayoutName("shift");
      } else if (e.key === "CapsLock") {
        const capsOn = e.getModifierState("CapsLock");
        setIsCapsLocked(capsOn);
        setKeyboardLayoutName(capsOn ? "shift" : "default");
      }
    };

    const handlePhysicalKeyUp = (e: KeyboardEvent): void => {
      if (e.key === "Shift") {
        const capsOn = e.getModifierState("CapsLock");
        setIsCapsLocked(capsOn);
        setKeyboardLayoutName(capsOn ? "shift" : "default");
      }
    };

    window.addEventListener("keydown", handlePhysicalKeyDown);
    window.addEventListener("keyup", handlePhysicalKeyUp);
    return () => {
      window.removeEventListener("keydown", handlePhysicalKeyDown);
      window.removeEventListener("keyup", handlePhysicalKeyUp);
    };
  }, [showKeyboard, inputRef]);

  return {
    keyboardRef,
    showKeyboard,
    setShowKeyboard,
    keyboardLayoutName,
    layout,
    handleKeyPress,
    syncCursorFromDom,
  };
}
