import { useEffect, useState } from "react";
import { flushWrites, pendingWrites } from "@/lib/offline";
import { useConnection } from "@/lib/useConnection";

/** Sends anything saved on the device while the signal was down, once it comes back. */
export function useOfflineSync() {
  const { offline } = useConnection();
  const [pending, setPending] = useState(0);

  useEffect(() => {
    setPending(pendingWrites());
    if (offline) return;
    let active = true;
    flushWrites()
      .then((result) => {
        if (active) setPending(result.pending);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [offline]);

  return { pending };
}