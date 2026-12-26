import { createContext, type Dispatch } from "react";
import type { LedgerState } from "../lib/types";
import type { LedgerAction } from "./reducer";

export interface LedgerContextValue {
  state: LedgerState;
  dispatch: Dispatch<LedgerAction>;
}

export const LedgerContext = createContext<LedgerContextValue | null>(null);
