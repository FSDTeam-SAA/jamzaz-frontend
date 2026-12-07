"use client";

import { useMemo } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { useCurrentUser } from "@/hooks/useAuth";
import { ME_QUERY_KEY } from "@/lib/api";
import { createBatcher, useRealtime } from "@/lib/realtime";

// Which TanStack Query data each live topic refreshes.
const TOPIC_KEYS: Record<string, readonly unknown[]> = {
  catalog: ["catalog"],
  saved: ["users", "saved"],
  activity: ["users", "activity"],
  access: ["billing", "access"],
  me: ME_QUERY_KEY,
};

/**
 * Keeps the dashboard up to date without reloading: new Top 10 lists, products
 * saved on another device, plan changes after payment, and so on.
 */
export function RealtimeSync() {
  const queryClient = useQueryClient();
  const { data: user } = useCurrentUser();

  const refetch = useMemo(
    () =>
      createBatcher((topics) => {
        for (const topic of topics) {
          const queryKey = TOPIC_KEYS[topic];
          if (queryKey) queryClient.invalidateQueries({ queryKey });
        }
      }),
    [queryClient],
  );

  useRealtime(Boolean(user), (event) => {
    refetch(event.topics);
    if (event.action === "data_refreshed") {
      toast.success("Fresh Top 10 lists just arrived", { description: "The charts and cards now show the latest data." });
    }
    if (event.action === "subscription_updated" || event.action === "payment_received") {
      toast.success("Your plan has been updated");
    }
  });

  return null;
}
