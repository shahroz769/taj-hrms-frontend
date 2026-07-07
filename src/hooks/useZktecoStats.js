import { useQuery } from "@tanstack/react-query";
import { fetchZktecoStats } from "@/services/zktecoApi";

export const useZktecoStats = () =>
  useQuery({
    queryKey: ["zkteco-stats"],
    queryFn: fetchZktecoStats,
    refetchInterval: 30000,
    retry: 2,
  });
