import { useEffect, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import DeviceConfigForm, { getEmptyDeviceForm } from "./DeviceConfigForm";
import DeviceSetupInstructions from "./DeviceSetupInstructions";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { createZktecoDevice, updateZktecoDevice } from "@/services/zktecoApi";

const apiDomain =
  import.meta.env.VITE_API_URL?.replace(/^https?:\/\//, "") || "localhost:3000";

const DeviceConfigDialog = ({ open, onOpenChange, device = null, onSaved }) => {
  const queryClient = useQueryClient();
  const isEdit = Boolean(device?._id);
  const [form, setForm] = useState(getEmptyDeviceForm());
  const [showInstructions, setShowInstructions] = useState(false);

  useEffect(() => {
    if (open) {
      if (device) {
        setForm({
          serialNumber: device.serialNumber || "",
          name: device.name || "",
          location: device.location || "",
          enabled: device.enabled !== false,
        });
        setShowInstructions(false);
      } else {
        setForm(getEmptyDeviceForm());
        setShowInstructions(false);
      }
    }
  }, [open, device]);

  const mutation = useMutation({
    mutationFn: (payload) =>
      isEdit
        ? updateZktecoDevice(device._id, payload)
        : createZktecoDevice(payload),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["zkteco-devices"] });
      queryClient.invalidateQueries({ queryKey: ["zkteco-stats"] });
      if (device?._id) {
        queryClient.invalidateQueries({ queryKey: ["zkteco-device", device._id] });
      }
      toast.success(
        isEdit ? "Device configuration updated" : "Device registered and saved to database",
      );
      if (!isEdit) {
        setShowInstructions(true);
      } else {
        onOpenChange(false);
      }
      onSaved?.(data?.device);
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || "Failed to save device configuration");
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.serialNumber.trim()) {
      toast.error("Serial number is required");
      return;
    }

    const payload = {
      name: form.name.trim() || "ZKTeco Attendance Device",
      location: form.location.trim(),
      enabled: form.enabled,
    };

    if (!isEdit) {
      payload.serialNumber = form.serialNumber.trim().toUpperCase();
    } else {
      payload.enabled = form.enabled;
    }

    mutation.mutate(payload);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {isEdit ? "Edit ZKTeco Device" : "Add ZKTeco Device Configuration"}
          </DialogTitle>
          <DialogDescription>
            {isEdit
              ? "Update device name, location, or enabled status."
              : "Register the machine serial number. Configuration is stored in the database before the device connects."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit}>
          <DeviceConfigForm form={form} setForm={setForm} isEdit={isEdit} />

          {showInstructions && !isEdit && (
            <DeviceSetupInstructions apiDomain={apiDomain} />
          )}

          <DialogFooter className="mt-4 gap-2 sm:gap-0">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              {showInstructions ? "Close" : "Cancel"}
            </Button>
            {!showInstructions && (
              <Button type="submit" disabled={mutation.isPending}>
                {mutation.isPending ? (
                  <Spinner className="size-4" />
                ) : isEdit ? (
                  "Save Changes"
                ) : (
                  "Save to Database"
                )}
              </Button>
            )}
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default DeviceConfigDialog;
