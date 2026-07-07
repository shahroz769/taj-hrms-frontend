import { useQuery } from "@tanstack/react-query";
import { fetchZktecoDevices } from "@/services/zktecoApi";

export const useZktecoDevices = () =>
  useQuery({
    queryKey: ["zkteco-devices"],
    queryFn: fetchZktecoDevices,
    refetchInterval: 30000,
    retry: 2,
  });
