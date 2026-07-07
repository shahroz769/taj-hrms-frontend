import "./App.css";
import { BrowserRouter, Route, Routes } from "react-router";
import LoginPage from "./pages/auth/Login";
import { useDispatch } from "react-redux";
import { login, setAuthChecking } from "./redux/slices/authSlice";
import { refreshToken } from "./services/authApi";
import { useQuery } from "@tanstack/react-query";
import Dashboard from "./pages/Dashboard/Dashboard";
import DepartmentsSetups from "./pages/Setups/DepartmentsSetups";
import PositionsSetups from "./pages/Setups/PositionsSetups";
import ShiftsSetups from "./pages/Setups/ShiftsSetups";
import AttendanceRulesSetups from "./pages/Setups/AttendanceRulesSetups";
import AllEmployees from "./pages/Workforce/AllEmployees";
import AddEmployee from "./pages/Workforce/AddEmployee";
import EditEmployee from "./pages/Workforce/EditEmployee";
import EmployeeDetails from "./pages/Workforce/EmployeeDetails/EmployeeDetails";
import ShiftsRequests from "./pages/Workforce/ShiftsRequests";
import ShiftsAssignments from "./pages/Workforce/ShiftsAssignments";
import Contracts from "./pages/Workforce/Contracts";
import ContractAttendance from "./pages/Workforce/ContractAttendance";
import ContractPayments from "./pages/Workforce/ContractPayments";
import AttendanceRecords from "./pages/Attendance/AttendanceRecords";
import LeavesApplications from "./pages/Leaves/LeavesApplications";
import LeavesTypes from "./pages/Leaves/LeavesTypes";
import WorkProgressReports from "./pages/Compliance/WorkProgressReports";
import DisciplinaryActions from "./pages/Compliance/DisciplinaryActions";
import WarningTypes from "./pages/Compliance/WarningTypes";
import EmployeeProgressReports from "./pages/Compliance/EmployeeProgressReports";
import PayrollMonths from "./pages/Salary/PayrollMonths";
import Payroll from "./pages/Salary/Payroll";
import Deductions from "./pages/Salary/Deductions";
import Loans from "./pages/Salary/Loans";
import ProtectedRoute from "./auth/ProtectedRoute";
import { ROLES } from "./utils/roles";
import AuthLayout from "./layouts/AuthLayout";
import DashboardLayout from "./layouts/DashboardLayout";
import { Toaster } from "@/components/ui/sonner";
import AllowanceComponents from "./pages/Allowances/AllowanceComponents";
import BiometricDevicesSetups from "./pages/Setups/BiometricDevices/BiometricDevicesSetups";
import DeviceDetailPage from "./pages/Setups/BiometricDevices/DeviceDetailPage";
import PunchLogsPage from "./pages/Setups/BiometricDevices/PunchLogsPage";
import UnmatchedPinsPage from "./pages/Setups/BiometricDevices/UnmatchedPinsPage";
import { Navigate, useParams } from "react-router";

function AdminBiometricDetailRedirect() {
  const { id } = useParams();
  return <Navigate to={`/setups/biometric-devices/${id}`} replace />;
}

function App() {
  const dispatch = useDispatch();

  useQuery({
    queryKey: ["refresh"],
    queryFn: async () => {
      try {
        // await new Promise(resolve => setTimeout(resolve, 2000));
        const response = await refreshToken();
        dispatch(login(response.data));
        return response.data;
      } catch (error) {
        dispatch(setAuthChecking(false));
        throw error;
      }
    },
    retry: false,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    staleTime: Infinity,
  });

  return (
    <>
      <BrowserRouter>
        <Routes>
          {/* Auth */}
          <Route element={<AuthLayout />}>
            <Route path="/login" element={<LoginPage />} />
          </Route>

          {/* Protected Routes */}
          <Route element={<ProtectedRoute />}>
            <Route element={<DashboardLayout />}>
              {/* Dashboard - accessible to admin and supervisor */}
              <Route
                element={
                  <ProtectedRoute
                    allowedRoles={[ROLES.admin, ROLES.supervisor]}
                  />
                }
              >
                <Route path="/" element={<Dashboard />} />
                <Route path="/dashboard" element={<Dashboard />} />
              </Route>

              {/* Setups */}
              <Route element={<ProtectedRoute allowedRoles={[ROLES.admin]} />}>
                <Route
                  path="/setups/departments"
                  element={<DepartmentsSetups />}
                />
                <Route path="/setups/positions" element={<PositionsSetups />} />
                <Route path="/setups/shifts" element={<ShiftsSetups />} />
                <Route
                  path="/setups/attendance-rules"
                  element={<AttendanceRulesSetups />}
                />
                <Route
                  path="/setups/biometric-devices"
                  element={<BiometricDevicesSetups />}
                />
                <Route
                  path="/setups/biometric-devices/logs"
                  element={<PunchLogsPage />}
                />
                <Route
                  path="/setups/biometric-devices/unmatched-pins"
                  element={<UnmatchedPinsPage />}
                />
                <Route
                  path="/setups/biometric-devices/:id"
                  element={<DeviceDetailPage />}
                />
                {/* Legacy redirects */}
                <Route
                  path="/admin/biometric-devices"
                  element={<Navigate to="/setups/biometric-devices" replace />}
                />
                <Route
                  path="/admin/biometric-devices/register"
                  element={<Navigate to="/setups/biometric-devices" replace />}
                />
                <Route
                  path="/admin/biometric-devices/logs"
                  element={<Navigate to="/setups/biometric-devices/logs" replace />}
                />
                <Route
                  path="/admin/biometric-devices/unmatched-pins"
                  element={<Navigate to="/setups/biometric-devices/unmatched-pins" replace />}
                />
                <Route
                  path="/admin/biometric-devices/:id"
                  element={<AdminBiometricDetailRedirect />}
                />
              </Route>

              <Route
                element={
                  <ProtectedRoute
                    allowedRoles={[ROLES.admin, ROLES.supervisor]}
                  />
                }
              >
                {/* Workforce */}
                <Route path="/workforce/employees" element={<AllEmployees />} />
                <Route
                  path="/workforce/employees/add"
                  element={<AddEmployee />}
                />
                <Route
                  path="/workforce/employees/:id/edit"
                  element={<EditEmployee />}
                />
                <Route
                  path="/workforce/employees/:id"
                  element={<EmployeeDetails />}
                />
                <Route
                  path="/workforce/shift-requests"
                  element={<ShiftsRequests />}
                />
                <Route
                  path="/workforce/shift-assignments"
                  element={<ShiftsAssignments />}
                />
                <Route path="/workforce/contracts" element={<Contracts />} />
                <Route
                  path="/workforce/contracts/:id/attendance"
                  element={<ContractAttendance />}
                />
                <Route
                  path="/workforce/contracts/:id/payments"
                  element={<ContractPayments />}
                />

                {/* Attendance */}
                <Route
                  path="/attendance/records"
                  element={<AttendanceRecords />}
                />

                {/* Leaves */}
                <Route path="/leaves/types" element={<LeavesTypes />} />
                <Route
                  path="/leaves/applications"
                  element={<LeavesApplications />}
                />

                {/* Allowances */}
                <Route
                  path="/allowances/components"
                  element={<AllowanceComponents />}
                />
                <Route path="/salary/payroll" element={<PayrollMonths />} />
                <Route path="/salary/payroll/:year/:month" element={<Payroll />} />
                <Route
                  path="/salary/deductions"
                  element={<Deductions />}
                />
                <Route path="/salary/loans" element={<Loans />} />

                {/* Compliance */}
                <Route
                  path="/compliance/warning-types"
                  element={<WarningTypes />}
                />
                <Route
                  path="/compliance/work-progress-reports"
                  element={<WorkProgressReports />}
                />
                <Route
                  path="/compliance/disciplinary-actions"
                  element={<DisciplinaryActions />}
                />
                <Route
                  path="/compliance/employee-progress-reports"
                  element={<EmployeeProgressReports />}
                />
              </Route>
            </Route>
          </Route>
        </Routes>
      </BrowserRouter>
      <Toaster richColors position="bottom-right" />
    </>
  );
}
export default App;
