import { useEffect, useState } from "react";

const SLOW = ["slow-2g", "2g", "3g"];

export function useConnection() {
  const [state, setState] = useState({ online: true, type: "unknown" });

  useEffect(() => {
    const read = () => {
      const connection = navigator.connection || {};
      setState({ online: navigator.onLine !== false, type: connection.effectiveType || "unknown" });
    };
    read();
    window.addEventListener("online", read);
    window.addEventListener("offline", read);
    navigator.connection?.addEventListener?.("change", read);
    return () => {
      window.removeEventListener("online", read);
      window.removeEventListener("offline", read);
      navigator.connection?.removeEventListener?.("change", read);
    };
  }, []);

  return {
    online: state.online,
    offline: !state.online,
    weak: state.online && SLOW.includes(state.type),
  };
}