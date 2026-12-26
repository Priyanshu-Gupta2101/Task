import { useEffect, useState } from "react";

/** Seconds elapsed while `running` is true. Resets whenever `resetKey` changes. */
export function useElapsed(running: boolean, resetKey: unknown = 0) {
  const [state, setState] = useState({ key: resetKey, seconds: 0 });
  // Reset during render when the key changes (no effect round-trip needed).
  if (state.key !== resetKey) setState({ key: resetKey, seconds: 0 });

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(
      () => setState((s) => ({ ...s, seconds: s.seconds + 1 })),
      1000,
    );
    return () => window.clearInterval(id);
  }, [running, resetKey]);

  return state.key === resetKey ? state.seconds : 0;
}
