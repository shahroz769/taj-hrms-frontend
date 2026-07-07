import { useState } from "react";
import { Link } from "react-router";
import { useQuery } from "@tanstack/react-query";
import ArrowLeftIcon from "lucide-react/dist/esm/icons/arrow-left";
import UserPlusIcon from "lucide-react/dist/esm/icons/user-plus";
import DataTable from "@/components/DataTable/data-table";
import AssignPinModal from "@/components/biometric/AssignPinModal";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { fetchUnmatchedPins } from "@/services/zktecoApi";
import { BIOMETRIC_ROUTES } from "@/utils/biometricRoutes";
import { formatDateTimeGMT5 } from "@/utils/dateUtils";
import styles from "./BiometricDevices.module.css";

const UnmatchedPinsPage = () => {
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedPin, setSelectedPin] = useState("");

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["zkteco-unmatched-pins"],
    queryFn: fetchUnmatchedPins,
  });

  const columns = [
    { key: "pin", label: "Device PIN" },
    {
      key: "lastPunchTime",
      label: "Last Punch (PKT)",
      render: (row) => formatDateTimeGMT5(row.lastPunchTime),
    },
    { key: "punchCount", label: "Punch Count" },
    { key: "deviceSerialNumber", label: "Device Serial" },
    {
      key: "action",
      label: "Action",
      render: (row) => (
        <Button
          size="sm"
          variant="outline"
          onClick={() => {
            setSelectedPin(row.pin);
            setModalOpen(true);
          }}
        >
          <UserPlusIcon size={14} className="mr-1" />
          Re-sync Punches
        </Button>
      ),
    },
  ];

  const pins = data?.pins || [];

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h1 className={styles.title}>Unmatched Device PINs</h1>
        <Button variant="outline" asChild>
          <Link to={BIOMETRIC_ROUTES.list}>
            <ArrowLeftIcon size={16} className="mr-1" />
            Back to Devices
          </Link>
        </Button>
      </div>

      <p className="mb-4 text-sm text-muted-foreground">
        Device User IDs that punched but do not match any Employee ID in HRMS.
        Set the user on the ZKTeco terminal to the correct Employee ID, then
        re-sync punches.
      </p>

      <div className={styles.tableWrap}>
        {isLoading ? (
          <div className={styles.emptyState}>
            <Spinner />
          </div>
        ) : isError ? (
          <div className={styles.emptyState}>Failed to load unmatched PINs</div>
        ) : pins.length === 0 ? (
          <div className={styles.emptyState}>
            All device PINs are mapped to employees.
          </div>
        ) : (
          <DataTable columns={columns} data={pins} selectable={false} />
        )}
      </div>

      <AssignPinModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        pin={selectedPin}
        onSuccess={() => refetch()}
      />
    </div>
  );
};

export default UnmatchedPinsPage;
