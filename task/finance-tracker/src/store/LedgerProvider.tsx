import { useEffect, useMemo, useReducer, type ReactNode } from "react";
import { LedgerContext } from "./context";
import { ledgerReducer } from "./reducer";
import { loadLedger, saveLedger } from "./storage";

export function LedgerProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(ledgerReducer, undefined, loadLedger);

  useEffect(() => {
    saveLedger(state);
  }, [state]);

  const value = useMemo(() => ({ state, dispatch }), [state]);
  return <LedgerContext value={value}>{children}</LedgerContext>;
}
