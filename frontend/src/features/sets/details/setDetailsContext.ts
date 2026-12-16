import { createContext, useContext } from "react";
import type { EntityId } from "../../../types/models";

export interface SetDetailsContextValue {
  setId?: EntityId;
  isMine: boolean;
  isLanguageType: boolean;
}

export const SetDetailsContext = createContext<SetDetailsContextValue>({
  setId: undefined,
  isMine: false,
  isLanguageType: false,
});

export function useSetDetailsContext(): SetDetailsContextValue {
  return useContext(SetDetailsContext);
}
