import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import styles from "@/pages/Setups/BiometricDevices/BiometricDevices.module.css";

const EMPTY_FORM = {
  serialNumber: "",
  name: "",
  location: "",
  enabled: true,
};

export const getEmptyDeviceForm = () => ({ ...EMPTY_FORM });

const DeviceConfigForm = ({
  form,
  setForm,
  isEdit = false,
  errors = {},
}) => (
  <div className={styles.formGrid}>
    <div className={styles.formGroup}>
      <Label htmlFor="serialNumber">Serial Number *</Label>
      <Input
        id="serialNumber"
        value={form.serialNumber}
        onChange={(e) =>
          setForm((f) => ({ ...f, serialNumber: e.target.value.toUpperCase() }))
        }
        placeholder="e.g. AJP3254900187"
        disabled={isEdit}
        required
      />
      <span className={styles.helperText}>
        {isEdit
          ? "Serial number cannot be changed after registration."
          : "Found on device label or Comm → Device Info"}
      </span>
      {errors.serialNumber && (
        <span className="text-xs text-destructive">{errors.serialNumber}</span>
      )}
    </div>
    <div className={styles.formGroup}>
      <Label htmlFor="name">Device Name</Label>
      <Input
        id="name"
        value={form.name}
        onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
        placeholder="e.g. Main Gate"
      />
    </div>
    <div className={styles.formGroup}>
      <Label htmlFor="location">Location</Label>
      <Input
        id="location"
        value={form.location}
        onChange={(e) => setForm((f) => ({ ...f, location: e.target.value }))}
        placeholder="e.g. HQ Reception"
      />
    </div>
    <div className={styles.formGroup}>
      <Label htmlFor="enabled">Enabled</Label>
      <div className="flex items-center gap-2 pt-2">
        <Switch
          id="enabled"
          checked={form.enabled}
          onCheckedChange={(checked) =>
            setForm((f) => ({ ...f, enabled: checked }))
          }
        />
        <span className="text-sm text-muted-foreground">
          Accept attendance punches from this device
        </span>
      </div>
    </div>
  </div>
);

export default DeviceConfigForm;
