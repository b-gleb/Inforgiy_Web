import { useQuery } from "@tanstack/react-query";
import { fetchCumulativeStats, fetchTimeSeriesStats } from "@/services/api";

export function useTimeSeriesStats({ departmentId, userIds, dateRanges }, options = {}) {
  return useQuery({
    queryKey: ["timeSeriesStats", departmentId, { userIds, dateRanges }],
    queryFn: () => fetchTimeSeriesStats({ departmentId, userIds, dateRanges }),
    staleTime: 5 * 60 * 1000,
    ...options
  });
}

export function useCumulativeStats({ departmentId, userId, dateRanges }, options = {}) {
  return useQuery({
    queryKey: ["cumulativeStats", departmentId, userId, { dateRanges }],
    queryFn: () => fetchCumulativeStats({ departmentId, userId, dateRanges }),
    staleTime: 5 * 60 * 1000,
    ...options
  });
}
