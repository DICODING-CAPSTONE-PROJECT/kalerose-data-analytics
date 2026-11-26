import { useMemo } from "react";
import { toDashboardData } from "../services/dashboard.service";
import { useBusinessIntelligence } from "./useBusinessIntelligence";

export function useDashboardData() {
  const state = useBusinessIntelligence();
  const data = useMemo(
    () => state.data ? toDashboardData(state.data) : null,
    [state.data]
  );

  return { ...state, data };
}
