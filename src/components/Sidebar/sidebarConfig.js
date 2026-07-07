import { ROLES } from "../../utils/roles";
import LayoutGridIcon from "lucide-react/dist/esm/icons/layout-grid";
import FileSlidersIcon from "lucide-react/dist/esm/icons/file-sliders";
import IdCardLanyardIcon from "lucide-react/dist/esm/icons/id-card";
import ClipboardClockIcon from "lucide-react/dist/esm/icons/clipboard-list";
import CalendarCheckIcon from "lucide-react/dist/esm/icons/calendar-check";
import MessageSquareWarningIcon from "lucide-react/dist/esm/icons/message-square-warning";
import ChevronDownIcon from "lucide-react/dist/esm/icons/chevron-down";
import CircleDollarSignIcon from "lucide-react/dist/esm/icons/circle-dollar-sign";

export const sidebarItems = [
  {
    label: "Dashboard",
    path: "/dashboard",
    icon: LayoutGridIcon,
    roles: [ROLES.admin, ROLES.supervisor],
    collapsible: false,
  },
  {
    label: "Setups",
    icon: FileSlidersIcon,
    roles: [ROLES.admin],
    collapsible: true,
    collapseIcon: ChevronDownIcon,
    children: [
      { label: "Departments", path: "/setups/departments" },
      { label: "Positions", path: "/setups/positions" },
      { label: "Leave Types", path: "/leaves/types" },
      { label: "Allowance Components", path: "/allowances/components" },
      { label: "Shifts", path: "/setups/shifts" },
      { label: "Attendance Rules", path: "/setups/attendance-rules" },
      { label: "ZKTeco Devices", path: "/setups/biometric-devices" },
      { label: "Warning Types", path: "/compliance/warning-types" },
      { label: "Employees", path: "/workforce/employees/add" },
    ],
  },
  {
    label: "Workforce",
    icon: IdCardLanyardIcon,
    roles: [ROLES.admin, ROLES.supervisor],
    collapsible: true,
    collapseIcon: ChevronDownIcon,
    children: [
      { label: "All Employees", path: "/workforce/employees" },
      // { label: "Shift Requests", path: "/workforce/shift-requests" },
      // { label: "Shift Assignments", path: "/workforce/shift-assignments" },
      { label: "Contracts", path: "/workforce/contracts" },
    ],
  },
  {
    label: "Attendance",
    icon: ClipboardClockIcon,
    roles: [ROLES.admin, ROLES.supervisor],
    collapsible: true,
    collapseIcon: ChevronDownIcon,
    children: [
      { label: "Attendance Records", path: "/attendance/records" },
      {
        label: "ZKTeco Devices",
        path: "/setups/biometric-devices",
        roles: [ROLES.admin],
      },
      {
        label: "Device Punch Logs",
        path: "/setups/biometric-devices/logs",
        roles: [ROLES.admin],
      },
      {
        label: "Unmatched PINs",
        path: "/setups/biometric-devices/unmatched-pins",
        roles: [ROLES.admin],
      },
    ],
  },
  {
    label: "Leaves",
    icon: CalendarCheckIcon,
    roles: [ROLES.admin, ROLES.supervisor],
    collapsible: true,
    collapseIcon: ChevronDownIcon,
    children: [{ label: "Leaves Applications", path: "/leaves/applications" }],
  },
  {
    label: "Salary",
    icon: CircleDollarSignIcon,
    roles: [ROLES.admin, ROLES.supervisor],
    collapsible: true,
    collapseIcon: ChevronDownIcon,
    children: [
      { label: "Payroll", path: "/salary/payroll" },
      { label: "Deductions", path: "/salary/deductions" },
      { label: "Loans/Advances", path: "/salary/loans" },
    ],
  },
  {
    label: "Warnings/Compliance",
    icon: MessageSquareWarningIcon,
    roles: [ROLES.admin, ROLES.supervisor],
    collapsible: true,
    collapseIcon: ChevronDownIcon,
    children: [
      {
        label: "Disciplinary Actions",
        path: "/compliance/disciplinary-actions",
      },
      {
        label: "Work Progress Reports",
        path: "/compliance/work-progress-reports",
      },
      {
        label: "Employee Progress Reports",
        path: "/compliance/employee-progress-reports",
      },
    ],
  },
];
