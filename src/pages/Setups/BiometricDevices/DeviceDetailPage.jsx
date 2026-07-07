import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { formatDistanceToNow } from "date-fns";
import ArrowLeftIcon from "lucide-react/dist/esm/icons/arrow-left";
import PencilIcon from "lucide-react/dist/esm/icons/pencil";
import RefreshCwIcon from "lucide-react/dist/esm/icons/refresh-cw";
import { toast } from "sonner";
import DeviceStatusBadge from "@/components/biometric/DeviceStatusBadge";
import DeviceConfigDialog from "@/components/biometric/DeviceConfigDialog";
import DataTable from "@/components/DataTable/data-table";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import {
  deleteZktecoDevice,
  fetchZktecoDevice,
  fetchZktecoLogs,
  requestAttlogSync,
} from "@/services/zktecoApi";
import { BIOMETRIC_ROUTES } from "@/utils/biometricRoutes";
import { formatDateTimeGMT5 } from "@/utils/dateUtils";
import styles from "./BiometricDevices.module.css";

const DeviceDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);

  const { data, isLoading, isError } = useQuery({
    queryKey: ["zkteco-device", id],
    queryFn: () => fetchZktecoDevice(id),
    enabled: !!id,
  });

  const device = data?.device;

  const { data: logsData } = useQuery({
    queryKey: ["zkteco-logs", device?.serialNumber],
    queryFn: () =>
      fetchZktecoLogs({
        serialNumber: device.serialNumber,
        limit: 10,
        page: 1,
      }),
    enabled: !!device?.serialNumber,
  });

  const deleteMutation = useMutation({
    mutationFn: () => deleteZktecoDevice(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["zkteco-devices"] });
      queryClient.invalidateQueries({ queryKey: ["zkteco-stats"] });
      toast.success("Device deleted");
      navigate(BIOMETRIC_ROUTES.list);
    },
    onError: (err) => {
      toast.error(err.response?.data?.message || "Failed to delete device");
    },
  });

  const syncMutation = useMutation({
    mutationFn: () => requestAttlogSync(id),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["zkteco-device", id] });
      toast.success(data.message || "Offline log sync queued");
    },
    onError: (err) => {
      toast.error(err.response?.data?.message || "Failed to queue sync");
    },
  });

  const logColumns = [
    {
      key: "punchTime",
      label: "Date/Time (PKT)",
      render: (row) => formatDateTimeGMT5(row.punchTime),
    },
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
  ];

  if (isLoading) {
    return (
      <div className={styles.container}>
        <Spinner />
      </div>
    );
  }

  if (isError || !device) {
    return (
      <div className={styles.container}>
        <p>Device not found in database.</p>
        <Button asChild variant="outline" className="mt-2">
          <Link to={BIOMETRIC_ROUTES.list}>Back to devices</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>{device.name}</h1>
          <p className={styles.subtitle}>Serial: {device.serialNumber}</p>
        </div>
        <div className={styles.actions}>
          <Button
            variant="outline"
            onClick={() => syncMutation.mutate()}
            disabled={syncMutation.isPending}
          >
            <RefreshCwIcon
              size={16}
              className={`mr-1 ${syncMutation.isPending ? "animate-spin" : ""}`}
            />
            Sync Offline Logs
          </Button>
          <Button variant="outline" onClick={() => setEditOpen(true)}>
            <PencilIcon size={16} className="mr-1" />
            Edit
          </Button>
          <Button variant="outline" asChild>
            <Link to={BIOMETRIC_ROUTES.list}>
              <ArrowLeftIcon size={16} className="mr-1" />
              Back
            </Link>
          </Button>
        </div>
      </div>

      <div className={`${styles.section} ${styles.detailGrid}`}>
        <div className={styles.detailItem}>
          <label>Connection Status</label>
          <span>
            <DeviceStatusBadge online={device.online} />
          </span>
        </div>
        <div className={styles.detailItem}>
          <label>Location</label>
          <span>{device.location || "—"}</span>
        </div>
        <div className={styles.detailItem}>
          <label>Last Seen</label>
          <span>
            {device.lastSeenAt
              ? `${formatDateTimeGMT5(device.lastSeenAt)} (${formatDistanceToNow(new Date(device.lastSeenAt), { addSuffix: true })})`
              : "Never connected"}
          </span>
        </div>
        <div className={styles.detailItem}>
          <label>Firmware</label>
          <span>{device.firmwareVersion || "—"}</span>
        </div>
        <div className={styles.detailItem}>
          <label>Device IP</label>
          <span>{device.reportedIp || "—"}</span>
        </div>
        <div className={styles.detailItem}>
          <label>Server IP</label>
          <span>{device.lastIpAddress || "—"}</span>
        </div>
        <div className={styles.detailItem}>
          <label>Enabled</label>
          <span>{device.enabled !== false ? "Yes" : "No"}</span>
        </div>
        <div className={styles.detailItem}>
          <label>Last ATTLOG Stamp</label>
          <span>{device.attlogStamp && device.attlogStamp !== "0" ? device.attlogStamp : "—"}</span>
        </div>
        <div className={styles.detailItem}>
          <label>Pending Sync Commands</label>
          <span>{device.pendingCommandCount || 0}</span>
        </div>
        <div className={styles.detailItem}>
          <label>Registered</label>
          <span>{formatDateTimeGMT5(device.createdAt)}</span>
        </div>
      </div>

      <div className={styles.section}>
        <h2 className={styles.sectionTitle}>Recent Punches</h2>
        <DataTable
          columns={logColumns}
          data={logsData?.logs || []}
          selectable={false}
        />
      </div>

      <Button variant="destructive" onClick={() => setDeleteOpen(true)}>
        Delete Device Configuration
      </Button>

      <DeviceConfigDialog
        open={editOpen}
        onOpenChange={setEditOpen}
        device={device}
      />

      <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete device configuration?</AlertDialogTitle>
            <AlertDialogDescription>
              Removes this device from the database. Punch logs are kept.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={() => deleteMutation.mutate()}>
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default DeviceDetailPage;
