import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import ArrowLeftIcon from "lucide-react/dist/esm/icons/arrow-left";
import RefreshCwIcon from "lucide-react/dist/esm/icons/refresh-cw";
import { toast } from "sonner";
import DataTable from "@/components/DataTable/data-table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import { Spinner } from "@/components/ui/spinner";
import { useZktecoDevices } from "@/hooks/useZktecoDevices";
import { fetchZktecoLogs, retryZktecoLogs } from "@/services/zktecoApi";
import { BIOMETRIC_ROUTES } from "@/utils/biometricRoutes";
import { formatDateTimeGMT5 } from "@/utils/dateUtils";
import styles from "./BiometricDevices.module.css";

const PunchLogsPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const queryClient = useQueryClient();
  const { data: devicesData } = useZktecoDevices();

  const page = Number(searchParams.get("page")) || 1;
  const limit = Number(searchParams.get("limit")) || 20;
  const serialNumber = searchParams.get("serialNumber") || "";
  const pin = searchParams.get("pin") || "";
  const synced = searchParams.get("synced") || "all";
  const failed = searchParams.get("failed") === "true";
  const from = searchParams.get("from") || "";
  const to = searchParams.get("to") || "";

  const [pinInput, setPinInput] = useState(pin);

  useEffect(() => {
    setPinInput(pin);
  }, [pin]);

  const updateParams = (updates) => {
    const next = new URLSearchParams(searchParams);
    Object.entries(updates).forEach(([key, value]) => {
      if (value === "" || value === "all" || value === null) {
        next.delete(key);
      } else {
        next.set(key, String(value));
      }
    });
    setSearchParams(next);
  };

  const queryParams = {
    page,
    limit,
    ...(serialNumber && { serialNumber }),
    ...(pin && { pin }),
    ...(synced === "true" && { synced: "true" }),
    ...(synced === "false" && { synced: "false" }),
    ...(failed && { failed: "true" }),
    ...(from && { from }),
    ...(to && { to }),
  };

  const { data, isLoading, isError } = useQuery({
    queryKey: ["zkteco-logs", queryParams],
    queryFn: () => fetchZktecoLogs(queryParams),
  });

  const retryMutation = useMutation({
    mutationFn: (logIds) => retryZktecoLogs(logIds),
    onSuccess: (result) => {
      queryClient.invalidateQueries({ queryKey: ["zkteco-logs"] });
      queryClient.invalidateQueries({ queryKey: ["zkteco-stats"] });
      toast.success(result.message || "Retry completed");
    },
    onError: (err) => {
      toast.error(err.response?.data?.message || "Retry failed");
    },
  });

  const columns = [
    {
      key: "punchTime",
      label: "Date/Time (PKT)",
      render: (row) => formatDateTimeGMT5(row.punchTime),
    },
    { key: "deviceSerialNumber", label: "Device Serial" },
    { key: "pin", label: "PIN" },
    {
      key: "employee",
      label: "Employee",
      render: (row) =>
        row.employee?.fullName ? (
          row.employee.fullName
        ) : (
          <span className={styles.unmapped}>— Unmapped —</span>
        ),
    },
    {
      key: "syncedToAttendance",
      label: "Synced",
      render: (row) =>
        row.syncedToAttendance ? (
          <span className={styles.syncOk}>✓</span>
        ) : (
          <span className={styles.syncFail}>✗</span>
        ),
    },
    {
      key: "syncError",
      label: "Error",
      render: (row) => row.syncError || "—",
    },
    {
      key: "retry",
      label: "Actions",
      render: (row) =>
        !row.syncedToAttendance ? (
          <Button
            size="sm"
            variant="outline"
            onClick={() => retryMutation.mutate([row._id])}
            disabled={retryMutation.isPending}
          >
            Retry
          </Button>
        ) : null,
    },
  ];

  const pagination = data?.pagination || { page: 1, totalPages: 1, total: 0 };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h1 className={styles.title}>Device Punch Logs</h1>
        <Button variant="outline" asChild>
          <Link to={BIOMETRIC_ROUTES.list}>
            <ArrowLeftIcon size={16} className="mr-1" />
            Back to Devices
          </Link>
        </Button>
      </div>

      <div className={styles.filters}>
        <div className={styles.filterGroup}>
          <Label>Device</Label>
          <Select
            value={serialNumber || "all"}
            onValueChange={(v) =>
              updateParams({ serialNumber: v === "all" ? "" : v, page: 1 })
            }
          >
            <SelectTrigger>
              <SelectValue placeholder="All devices" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All devices</SelectItem>
              {(devicesData?.devices || []).map((d) => (
                <SelectItem key={d._id} value={d.serialNumber}>
                  {d.name} ({d.serialNumber})
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className={styles.filterGroup}>
          <Label>PIN</Label>
          <Input
            value={pinInput}
            onChange={(e) => setPinInput(e.target.value)}
            onBlur={() => updateParams({ pin: pinInput.trim(), page: 1 })}
            placeholder="Filter by PIN"
          />
        </div>
        <div className={styles.filterGroup}>
          <Label>Sync Status</Label>
          <Select
            value={failed ? "failed" : synced}
            onValueChange={(v) => {
              if (v === "failed") {
                updateParams({ failed: "true", synced: "false", page: 1 });
              } else {
                updateParams({ failed: "", synced: v, page: 1 });
              }
            }}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All</SelectItem>
              <SelectItem value="true">Synced</SelectItem>
              <SelectItem value="false">Not Synced</SelectItem>
              <SelectItem value="failed">Failed</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className={styles.filterGroup}>
          <Label>From</Label>
          <Input
            type="date"
            value={from}
            onChange={(e) => updateParams({ from: e.target.value, page: 1 })}
          />
        </div>
        <div className={styles.filterGroup}>
          <Label>To</Label>
          <Input
            type="date"
            value={to}
            onChange={(e) => updateParams({ to: e.target.value, page: 1 })}
          />
        </div>
        <Button
          variant="outline"
          onClick={() => retryMutation.mutate(undefined)}
          disabled={retryMutation.isPending}
        >
          <RefreshCwIcon size={16} className="mr-1" />
          Retry All Failed
        </Button>
      </div>

      <div className={styles.tableWrap}>
        {isLoading ? (
          <div className={styles.emptyState}>
            <Spinner />
          </div>
        ) : isError ? (
          <div className={styles.emptyState}>Failed to load punch logs</div>
        ) : (
          <DataTable
            columns={columns}
            data={data?.logs || []}
            selectable={false}
          />
        )}
      </div>

      {pagination.totalPages > 1 && (
        <Pagination className="mt-4">
          <PaginationContent>
            <PaginationItem>
              <PaginationPrevious
                href="#"
                onClick={(e) => {
                  e.preventDefault();
                  if (page > 1) updateParams({ page: page - 1 });
                }}
              />
            </PaginationItem>
            {Array.from({ length: pagination.totalPages }, (_, i) => i + 1)
              .slice(Math.max(0, page - 3), page + 2)
              .map((p) => (
                <PaginationItem key={p}>
                  <PaginationLink
                    href="#"
                    isActive={p === page}
                    onClick={(e) => {
                      e.preventDefault();
                      updateParams({ page: p });
                    }}
                  >
                    {p}
                  </PaginationLink>
                </PaginationItem>
              ))}
            <PaginationItem>
              <PaginationNext
                href="#"
                onClick={(e) => {
                  e.preventDefault();
                  if (page < pagination.totalPages)
                    updateParams({ page: page + 1 });
                }}
              />
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      )}
    </div>
  );
};

export default PunchLogsPage;
