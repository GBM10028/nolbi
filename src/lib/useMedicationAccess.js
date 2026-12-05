import { useCallback } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";

const KEY = ["caregiver", "medication-access"];

/**
 * Whether this caregiver is cleared to give and manage medications.
 * Defaults to allowed until the caregiver marks themselves as unable.
 */
export function useMedicationAccess() {
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: KEY,
    queryFn: async () => {
      const me = await base44.auth.me();
      return me?.can_provide_medications !== false;
    },
    // A permission flag must be current on every screen, never cached for 30s.
    staleTime: 0,
    refetchOnMount: "always",
  });

  const setAllowed = useCallback(
    async (allowed) => {
      await base44.auth.updateMe({ can_provide_medications: allowed });
      queryClient.setQueryData(KEY, allowed);
    },
    [queryClient],
  );

  return { allowed: query.data !== false, loading: query.isPending, setAllowed };
}