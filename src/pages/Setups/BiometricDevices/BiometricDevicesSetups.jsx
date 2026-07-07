import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { formatDistanceToNow } from "date-fns";
import PlusIcon from "lucide-react/dist/esm/icons/plus";
import EyeIcon from "lucide-react/dist/esm/icons/eye";
import PencilIcon from "lucide-react/dist/esm/icons/pencil";
import TrashIcon from "lucide-react/dist/esm/icons/trash";
import FileTextIcon from "lucide-react/dist/esm/icons/file-text";
import { toast } from "sonner";
import DataTable from "@/components/DataTable/data-table";
import DeviceStatusBadge from "@/components/biometric/DeviceStatusBadge";
import DeviceConfigDialog from "@/components/biometric/DeviceConfigDialog";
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
import { Switch } from "@/components/ui/switch";
import { Spinner } from "@/components/ui/spinner";
import { useZktecoDevices } from "@/hooks/useZktecoDevices";
import { useZktecoStats } from "@/hooks/useZktecoStats";
import { deleteZktecoDevice, updateZktecoDevice } from "@/services/zktecoApi";
import { BIOMETRIC_ROUTES } from "@/utils/biometricRoutes";
import styles from "./BiometricDevices.module.css";

const BiometricDevicesSetups = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { data: statsData, isLoading: statsLoading } = useZktecoStats();
  const { data: devicesData, isLoading, isError, error, refetch } = useZktecoDevices();

  const [configOpen, setConfigOpen] = useState(false);
  const [editingDevice, setEditingDevice] = useState(null);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deletingDevice, setDeletingDevice] = useState(null);
  const [disableConfirm, setDisableConfirm] = useState(null);

  const deleteMutation = useMutation({
    mutationFn: deleteZktecoDevice,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["zkteco-devices"] });
      queryClient.invalidateQueries({ queryKey: ["zkteco-stats"] });
      toast.success("Device removed from database");
      setDeleteOpen(false);
    },
    onError: (err) => {
      toast.error(err.response?.data?.message || "Failed to delete device");
    },
  });

  const toggleMutation = useMutation({
    mutationFn: ({ id, enabled }) => updateZktecoDevice(id, { enabled }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["zkteco-devices"] });
      queryClient.invalidateQueries({ queryKey: ["zkteco-stats"] });
      toast.success("Device updated");
      setDisableConfirm(null);
    },
    onError: (err) => {
      toast.error(err.response?.data?.message || "Failed to update device");
    },
  });

  const openAddDialog = () => {
    setEditingDevice(null);
    setConfigOpen(true);
  };

  const openEditDialog = (device) => {
    setEditingDevice(device);
    setConfigOpen(true);
  };

  const handleToggle = (device, checked) => {
    if (!checked) {
      setDisableConfirm(device);
      return;
    }
    toggleMutation.mutate({ id: device._id, enabled: true });
  };

  const stats = statsData || {
    devices: { total: 0, online: 0, disabled: 0 },
    logs: { failed: 0 },
    unmatchedPins: 0,
  };

  const columns = [
    { key: "name", label: "Device Name" },
    { key: "serialNumber", label: "Serial Number" },
    { key: "location", label: "Location", render: (row) => row.location || "—" },
    {
      key: "online",
      label: "Connection",
      render: (row) => <DeviceStatusBadge online={row.online} />,
    },
    {
      key: "lastSeenAt",
      label: "Last Seen",
      render: (row) =>
        row.lastSeenAt
          ? formatDistanceToNow(new Date(row.lastSeenAt), { addSuffix: true })
          : "Never",
    },
    {
      key: "firmwareVersion",
      label: "Firmware",
      render: (row) => row.firmwareVersion || "—",
    },
    {
      key: "reportedIp",
      label: "Device IP",
      render: (row) => row.reportedIp || "—",
    },
    {
      key: "enabled",
      label: "Enabled",
      render: (row) => (
        <Switch
          checked={row.enabled !== false}
          onCheckedChange={(checked) => handleToggle(row, checked)}
          disabled={toggleMutation.isPending}
        />
      ),
    },
    {
      key: "deviceActions",
      label: "Actions",
      align: "center",
      render: (row) => (
        <div className="flex items-center justify-center gap-1">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate(BIOMETRIC_ROUTES.detail(row._id))}
            title="View details"
          >
            <EyeIcon size={16} />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => openEditDialog(row)}
            title="Edit configuration"
          >
            <PencilIcon size={16} />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => {
              setDeletingDevice(row);
              setDeleteOpen(true);
            }}
            title="Delete"
          >
            <TrashIcon size={16} />
          </Button>
        </div>
      ),
    },
  ];

  const devices = devicesData?.devices || [];

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>ZKTeco Device Configuration</h1>
          <p className={styles.subtitle}>
            Register and manage biometric machines. All devices are stored in the database.
          </p>
        </div>
        <div className={styles.actions}>
          <Button variant="outline" asChild>
            <Link to={BIOMETRIC_ROUTES.logs}>
              <FileTextIcon size={16} className="mr-1" />
              Punch Logs
            </Link>
          </Button>
          <Button onClick={openAddDialog}>
            <PlusIcon size={16} className="mr-1" />
            Add Device
          </Button>
        </div>
      </div>

      <div className={styles.statsGrid}>
        <div className={styles.statCard}>
          <div className={styles.statLabel}>Registered Devices</div>
          <div className={styles.statValue}>
            {statsLoading ? "—" : stats.devices.total}
          </div>
        </div>
        <div className={styles.statCard}>
          <div className={styles.statLabel}>Online Now</div>
          <div className={`${styles.statValue} ${styles.statGreen}`}>
            {statsLoading ? "—" : stats.devices.online}
          </div>
        </div>
        <Link
          to={`${BIOMETRIC_ROUTES.logs}?synced=false&failed=true`}
          className={`${styles.statCard} ${styles.statCardClickable}`}
        >
          <div className={styles.statLabel}>Failed Syncs</div>
          <div className={`${styles.statValue} ${styles.statRed}`}>
            {statsLoading ? "—" : stats.logs.failed}
          </div>
        </Link>
        <Link
          to={BIOMETRIC_ROUTES.unmatchedPins}
          className={`${styles.statCard} ${styles.statCardClickable}`}
        >
          <div className={styles.statLabel}>Unmatched PINs</div>
          <div className={`${styles.statValue} ${styles.statOrange}`}>
            {statsLoading ? "—" : stats.unmatchedPins}
          </div>
        </Link>
      </div>

      <div className={styles.tableWrap}>
        {isLoading ? (
          <div className={styles.emptyState}>
            <Spinner />
          </div>
        ) : isError ? (
          <div className={styles.emptyState}>
            <p>Failed to load devices from server.</p>
            <p className="text-sm text-muted-foreground mt-2">
              {error?.response?.data?.message ||
                `Ensure backend is running at ${import.meta.env.VITE_API_URL || "http://localhost:3000"}`}
            </p>
            <Button variant="outline" className="mt-3" onClick={() => refetch()}>
              Retry
            </Button>
          </div>
        ) : devices.length === 0 ? (
          <div className={styles.emptyState}>
            <p>No ZKTeco devices configured yet.</p>
            <p className="text-sm mt-2">
              Click <strong>Add Device</strong> to register a machine serial number in the database
              before connecting it to the server.
            </p>
            <Button className="mt-4" onClick={openAddDialog}>
              <PlusIcon size={16} className="mr-1" />
              Add Device
            </Button>
          </div>
        ) : (
          <DataTable columns={columns} data={devices} selectable={false} />
        )}
      </div>

      <DeviceConfigDialog
        open={configOpen}
        onOpenChange={setConfigOpen}
        device={editingDevice}
      />

      <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete device configuration?</AlertDialogTitle>
            <AlertDialogDescription>
              Remove {deletingDevice?.name} ({deletingDevice?.serialNumber}) from the database?
              Punch history is retained.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deleteMutation.mutate(deletingDevice._id)}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog
        open={!!disableConfirm}
        onOpenChange={() => setDisableConfirm(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Disable device?</AlertDialogTitle>
            <AlertDialogDescription>
              Disabled devices receive 403 on ADMS and cannot push new punches.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() =>
                toggleMutation.mutate({
                  id: disableConfirm._id,
                  enabled: false,
                })
              }
            >
              Disable
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default BiometricDevicesSetups;
