import { useEffect, useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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
import { Spinner } from "@/components/ui/spinner";
import { assignEmployeePin } from "@/services/zktecoApi";
import { fetchEmployeesList } from "@/services/employeesApi";

const AssignPinModal = ({ open, onOpenChange, pin, onSuccess }) => {
  const queryClient = useQueryClient();
  const [selectedEmployeeId, setSelectedEmployeeId] = useState("");
  const [pinValue, setPinValue] = useState(pin || "");
  const [search, setSearch] = useState("");

  useEffect(() => {
    setPinValue(pin || "");
    setSelectedEmployeeId("");
  }, [pin, open]);

  const { data: searchResults, isFetching } = useQuery({
    queryKey: ["employee-search", search, open],
    queryFn: () => fetchEmployeesList({ q: search.trim(), limit: 20 }),
    enabled: open,
  });

  const employees = searchResults?.employees || [];

  const matchingEmployee = useMemo(
    () => employees.find((emp) => emp.employeeID === pinValue.trim()),
    [employees, pinValue],
  );

  useEffect(() => {
    if (matchingEmployee) {
      setSelectedEmployeeId(matchingEmployee._id);
    }
  }, [matchingEmployee]);

  const selectedEmployee = employees.find((emp) => emp._id === selectedEmployeeId);
  const pinMatchesSelected =
    selectedEmployee &&
    selectedEmployee.employeeID === pinValue.trim();

  const mutation = useMutation({
    mutationFn: () => assignEmployeePin(selectedEmployeeId, pinValue),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["zkteco-unmatched-pins"] });
      queryClient.invalidateQueries({ queryKey: ["zkteco-logs"] });
      queryClient.invalidateQueries({ queryKey: ["zkteco-stats"] });
      toast.success(data.message || "Punches re-synced successfully");
      onSuccess?.(data);
      onOpenChange(false);
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || "Failed to re-sync punches");
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!selectedEmployeeId) {
      toast.error("Please select an employee");
      return;
    }
    if (!pinValue.trim()) {
      toast.error("Device User ID is required");
      return;
    }
    if (!pinMatchesSelected) {
      toast.error(
        `Device User ID must match Employee ID (${selectedEmployee?.employeeID}). Change the user on the ZKTeco terminal.`,
      );
      return;
    }
    mutation.mutate();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Resolve Unmatched Device User ID</DialogTitle>
          <DialogDescription>
            Device punches match employees by <strong>Employee ID</strong> only.
            The User ID on the terminal must exactly match the HRMS Employee ID,
            then re-sync failed punches.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="pin">Device User ID (from terminal)</Label>
            <Input
              id="pin"
              value={pinValue}
              readOnly
              className="bg-muted"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="search">Search Employee</Label>
            <Input
              id="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name or Employee ID..."
            />
          </div>
          <div className="space-y-2">
            <Label>Employee (must have matching Employee ID)</Label>
            <Select
              value={selectedEmployeeId}
              onValueChange={setSelectedEmployeeId}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select employee" />
              </SelectTrigger>
              <SelectContent>
                {isFetching && (
                  <SelectItem value="_loading" disabled>
                    Searching...
                  </SelectItem>
                )}
                {employees.map((emp) => (
                  <SelectItem key={emp._id} value={emp._id}>
                    {emp.fullName} ({emp.employeeID})
                    {emp.employeeID === pinValue.trim() ? " ✓ match" : ""}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {selectedEmployee && !pinMatchesSelected && (
              <p className="text-xs text-destructive">
                Selected Employee ID ({selectedEmployee.employeeID}) does not match
                device User ID ({pinValue}). Update the user on the ZKTeco device
                to use Employee ID {selectedEmployee.employeeID}.
              </p>
            )}
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={mutation.isPending || !pinMatchesSelected}
            >
              {mutation.isPending ? (
                <Spinner className="size-4" />
              ) : (
                "Re-sync Punches"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default AssignPinModal;
