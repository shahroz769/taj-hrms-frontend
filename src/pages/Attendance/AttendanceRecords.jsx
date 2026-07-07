// React
import { useCallback, useEffect, useMemo, useState } from "react";

// React Router
import { useSearchParams } from "react-router";

// External Libraries
import { useQuery, useQueryClient } from "@tanstack/react-query";
import ChevronLeftIcon from "lucide-react/dist/esm/icons/chevron-left";
import ChevronRightIcon from "lucide-react/dist/esm/icons/chevron-right";
import CircleXIcon from "lucide-react/dist/esm/icons/circle-x";
import LoaderCircleIcon from "lucide-react/dist/esm/icons/loader-circle";
import SearchIcon from "lucide-react/dist/esm/icons/search";

// Components
import { Button } from "@/components/ui/button";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Spinner } from "@/components/ui/spinner";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

// Pages / Modals
import AttendanceCellEditModal from "./AttendanceCellEditModal";

// Services
import { fetchMonthlyAttendance } from "@/services/attendancesApi";
import { fetchEmployeeShiftOnDate } from "@/services/employeeShiftsApi";

// Utils
import {
  getCurrentPkYearMonth,
  isPkToday,
  pkCalendarDateUtc,
  pkDayOfWeek,
} from "@/utils/pakistanTime";

// Styles
import styles from "./AttendanceRecords.module.css";

// =============================================================================
// HELPERS
// =============================================================================

const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const DAY_ABBR = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MIN_TABLE_ROWS = 8;

/** Get array of day numbers for a month (1-indexed) */
const getDaysInMonth = (year, month) => {
  const count = new Date(year, month + 1, 0).getDate();
  return Array.from({ length: count }, (_, i) => i + 1);
};

/** Check if a date is today (Pakistan calendar). */
const isToday = (year, month, day) => isPkToday(year, month, day);

/** Get day-of-week for a date (0=Sun … 6=Sat) in Pakistan. */
const getDayOfWeek = (year, month, day) => pkDayOfWeek(year, month, day);

// =============================================================================
// COMPONENT
// =============================================================================

const AttendanceRecords = () => {
  const queryClient = useQueryClient();

  // ===========================================================================
  // URL STATE
  // ===========================================================================
  const [searchParams, setSearchParams] = useSearchParams();

  // ---------------------------------------------------------------------------
  // Initial Values from URL
  // ---------------------------------------------------------------------------
  const getInitialMonth = () => {
    const urlMonth = searchParams.get("month");
    return urlMonth !== null ? Number(urlMonth) : getCurrentPkYearMonth().month;
  };

  const getInitialYear = () => {
    const urlYear = searchParams.get("year");
    return urlYear !== null ? Number(urlYear) : getCurrentPkYearMonth().year;
  };

  const getInitialLimit = () => {
    const urlLimit = searchParams.get("limit");
    return urlLimit ? Number(urlLimit) : 10;
  };

  const getInitialPage = () => {
    const urlPage = searchParams.get("page");
    return urlPage ? Number(urlPage) : 1;
  };

  const getInitialSearch = () => {
    return searchParams.get("search") || "";
  };

  // ===========================================================================
  // STATE
  // ===========================================================================
  const [selectedMonth, setSelectedMonth] = useState(getInitialMonth);
  const [selectedYear, setSelectedYear] = useState(getInitialYear);
  const [searchValue, setSearchValue] = useState(getInitialSearch);
  const [debouncedSearch, setDebouncedSearch] = useState(getInitialSearch);
  const [limit, setLimit] = useState(getInitialLimit);
  const [page, setPage] = useState(getInitialPage);

  // Cell edit modal state
  const [cellEditOpen, setCellEditOpen] = useState(false);
  const [cellEditData, setCellEditData] = useState(null);
  const [loadingCellKey, setLoadingCellKey] = useState(null);

  // ===========================================================================
  // DERIVED DATA
  // ===========================================================================
  const days = useMemo(
    () => getDaysInMonth(selectedYear, selectedMonth),
    [selectedYear, selectedMonth],
  );

  // ===========================================================================
  // TANSTACK QUERY
  // ===========================================================================
  const {
    data,
    isLoading,
    isFetching,
    isPlaceholderData,
    isError,
    refetch,
  } = useQuery({
    queryKey: [
      "attendance-monthly",
      { year: selectedYear, month: selectedMonth, page, limit, search: debouncedSearch },
    ],
    queryFn: () =>
      fetchMonthlyAttendance({
        year: selectedYear,
        month: selectedMonth,
        page,
        limit,
        search: debouncedSearch,
      }),
    placeholderData: (prev) => prev,
  });

  const attendanceData = data?.employees || [];
  const pagination = data?.pagination;
  const placeholderRowCount = useMemo(() => {
    const targetRows =
      limit === 0 ? Math.max(attendanceData.length, MIN_TABLE_ROWS) : limit;
    return Math.max(targetRows - attendanceData.length, 0);
  }, [attendanceData.length, limit]);

  // ===========================================================================
  // EFFECTS
  // ===========================================================================

  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchValue);
    }, 500);
    return () => clearTimeout(timer);
  }, [searchValue]);

  // Reset page when search changes
  useEffect(() => {
    setPage(1);
  }, [debouncedSearch]);

  // Sync URL params
  useEffect(() => {
    const params = {};
    if (selectedMonth !== new Date().getMonth())
      params.month = selectedMonth.toString();
    if (selectedYear !== new Date().getFullYear())
      params.year = selectedYear.toString();
    if (limit !== 10) params.limit = limit.toString();
    if (page !== 1) params.page = page.toString();
    if (debouncedSearch) params.search = debouncedSearch;
    setSearchParams(params, { replace: true });
  }, [
    selectedMonth,
    selectedYear,
    limit,
    page,
    debouncedSearch,
    setSearchParams,
  ]);

  // ===========================================================================
  // EVENT HANDLERS
  // ===========================================================================

  const handlePrevMonth = useCallback(() => {
    setSelectedMonth((prev) => {
      if (prev === 0) {
        setSelectedYear((y) => y - 1);
        return 11;
      }
      return prev - 1;
    });
    setPage(1);
  }, []);

  const handleNextMonth = useCallback(() => {
    setSelectedMonth((prev) => {
      if (prev === 11) {
        setSelectedYear((y) => y + 1);
        return 0;
      }
      return prev + 1;
    });
    setPage(1);
  }, []);

  const handleSearchChange = (e) => {
    setSearchValue(e.target.value);
  };

  const handleClearSearch = () => {
    setSearchValue("");
    setDebouncedSearch("");
    setPage(1);
  };

  const handleLimitChange = (value) => {
    setLimit(Number(value));
    setPage(1);
  };

  const handlePageChange = (newPage) => {
    setPage(newPage);
  };

  const handlePreviousPage = () => {
    if (page > 1) setPage(page - 1);
  };

  const handleNextPage = () => {
    if (pagination && page < pagination.totalPages) setPage(page + 1);
  };

  // Cell click: open edit modal
  const handleCellClick = useCallback(async (emp, day, record) => {
    const date = pkCalendarDateUtc(selectedYear, selectedMonth, day);
    const mo = String(selectedMonth + 1).padStart(2, "0");
    const dd = String(day).padStart(2, "0");
    const dateStr = `${selectedYear}-${mo}-${dd}`;

    const recordHasShift = !!(
      record?.shift?._id || (typeof record?.shift === "string" && record.shift)
    );

    let preloadedShift = null;
    if (!recordHasShift) {
      const cellKey = `${emp._id}-${day}`;
      setLoadingCellKey(cellKey);
      try {
        preloadedShift = await queryClient.fetchQuery({
          queryKey: ["employee-shift-on-date", emp._id, dateStr],
          queryFn: () => fetchEmployeeShiftOnDate({ employeeId: emp._id, date: dateStr }),
          staleTime: 60_000,
        });
      } catch {
        // ignore — modal will open without a pre-selected shift
      } finally {
        setLoadingCellKey(null);
      }
    }

    setCellEditData({
      employeeId: emp._id,
      employeeName: emp.fullName,
      date,
      dateStr,
      record: record || null,
      preloadedShift,
    });
    setCellEditOpen(true);
  }, [selectedYear, selectedMonth, queryClient]);

  // ===========================================================================
  // RENDER HELPERS
  // ===========================================================================

  const renderBadge = useCallback((record) => {
    if (record === "before_joining") {
      return <span className={styles.badgeNA}>NA</span>;
    }
    if (record === null || record === undefined) {
      return <span className={styles.badgeFuture}>—</span>;
    }
    const status = record.status;
    const leaveLabel =
      record?.leaveIsPaid === true
        ? "Leave"
        : record?.leaveIsPaid === false
          ? "Leave"
          : "Leave";
    const leaveClass =
      record?.leaveIsPaid === true
        ? styles.badgeLPaid
        : record?.leaveIsPaid === false
          ? styles.badgeLUnpaid
          : styles.badgeL;
    const statusConfig = {
      Present: { cls: styles.badgeP, label: "Present" },
      Absent: { cls: styles.badgeA, label: "Absent" },
      Late: { cls: styles.badgeP, label: "Present", cornerLabel: "Late", cornerCls: styles.cornerBadgeLate },
      "Half Day": { cls: styles.badgeP, label: "Present", cornerLabel: "Half Day", cornerCls: styles.cornerBadgeHalfDay },
      Off: { cls: styles.badgeOff, label: "Off" },
      Leave: {
        cls: leaveClass,
        label: leaveLabel,
        cornerLabel:
          record?.leaveIsPaid === true
            ? "Paid"
            : record?.leaveIsPaid === false
              ? "Unpaid"
              : null,
        cornerCls:
          record?.leaveIsPaid === true
            ? styles.cornerBadgeLeavePaid
            : record?.leaveIsPaid === false
              ? styles.cornerBadgeLeaveUnpaid
              : null,
      },
    };
    const config = statusConfig[status];
    if (!config) return <span className={styles.badgeFuture}>—</span>;
    return (
      <span className={styles.cellBadgeWrapper}>
        <span className={config.cls}>{config.label}</span>
        {config.cornerLabel && (
          <span className={config.cornerCls}>{config.cornerLabel}</span>
        )}
        {record.workingOnHoliday && (
          <span className={styles.cornerBadgeHoliday}>Holiday</span>
        )}
        {Array.isArray(record.segments) && record.segments.length === 2 && (
          <span className={styles.cornerBadgeSplit}>Split</span>
        )}
        {record.source === "device" && (
          <span className={styles.cornerBadgeDevice}>Device</span>
        )}
      </span>
    );
  }, []);

  // ===========================================================================
  // RENDER
  // ===========================================================================

  return (
    <div className={styles.container}>
      {/* Header */}
      <div className={styles.header}>
        <h1 className={styles.title}>Attendance Records</h1>
        <div className={styles.legend}>
          <div className={styles.legendItem}>
            <span className={styles.legendDotP} />
            Present
          </div>
          <div className={styles.legendItem}>
            <span className={styles.legendDotA} />
            Absent
          </div>
          <div className={styles.legendItem}>
            <span className={styles.legendDotL} />
            Leave
          </div>
          <div className={styles.legendItem}>
            <span className={styles.legendDotOff} />
            Off Day
          </div>
        </div>
      </div>

      {/* Controls Row */}
      <div className={styles.controls}>
        {/* Search */}
        <InputGroup className={styles.tableSearchInput}>
          <InputGroupInput
            placeholder="Search by name or ID..."
            value={searchValue}
            onChange={handleSearchChange}
          />
          <InputGroupAddon>
            <SearchIcon />
          </InputGroupAddon>
          <InputGroupAddon
            align="inline-end"
            className="cursor-pointer hover:text-primary"
            onClick={handleClearSearch}
          >
            {isFetching && debouncedSearch ? (
              <Spinner />
            ) : debouncedSearch ? (
              <CircleXIcon />
            ) : null}
          </InputGroupAddon>
        </InputGroup>

        {/* Page Limit */}
        <Select
          value={limit.toString()}
          onValueChange={handleLimitChange}
          className={styles.pageLimitSelect}
        >
          <SelectTrigger className="w-45">
            <SelectValue placeholder="Select page limit" />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              <SelectItem value="5">5 items</SelectItem>
              <SelectItem value="10">10 items</SelectItem>
              <SelectItem value="25">25 items</SelectItem>
              <SelectItem value="50">50 items</SelectItem>
              <SelectItem value="0">All items</SelectItem>
            </SelectGroup>
          </SelectContent>
        </Select>

        {/* Month Navigation */}
        <div className={styles.monthNav}>
          <Button
            variant="outline"
            size="icon"
            className="cursor-pointer h-9 w-9"
            onClick={handlePrevMonth}
          >
            <ChevronLeftIcon size={18} />
          </Button>
          <span className={styles.monthLabel}>
            {MONTH_NAMES[selectedMonth]} {selectedYear}
          </span>
          <Button
            variant="outline"
            size="icon"
            className="cursor-pointer h-9 w-9"
            onClick={handleNextMonth}
          >
            <ChevronRightIcon size={18} />
          </Button>
        </div>
      </div>

      {/* Attendance Table */}
      <div className={styles.tableContainer}>
        {isPlaceholderData && (
          <div className={styles.fetchingOverlay}>
            <Spinner className={styles.loader} />
          </div>
        )}
        <div className={styles.tableScrollArea}>
          <table className={styles.table}>
            {/* Head */}
            <thead className={styles.tableHead}>
              <tr className={styles.tableHeadRow}>
                <th className={styles.stickyHeader}>Employee</th>
                {days.map((day) => {
                  const dow = getDayOfWeek(selectedYear, selectedMonth, day);
                  const todayFlag = isToday(selectedYear, selectedMonth, day);
                  const headerClass = todayFlag
                    ? styles.dateHeaderToday
                    : styles.dateHeader;
                  return (
                    <th key={day} className={headerClass}>
                      <div>{day}</div>
                      <div style={{ fontSize: "10px", fontWeight: 400 }}>
                        {DAY_ABBR[dow]}
                      </div>
                    </th>
                  );
                })}
                {/* Summary columns */}
                <th className={`${styles.summaryHeader} ${styles.summaryWD}`}><TooltipProvider><Tooltip><TooltipTrigger asChild><span className="cursor-default">WD</span></TooltipTrigger><TooltipContent>Working Days</TooltipContent></Tooltip></TooltipProvider></th>
                <th className={`${styles.summaryHeader} ${styles.summaryP}`}><TooltipProvider><Tooltip><TooltipTrigger asChild><span className="cursor-default">P</span></TooltipTrigger><TooltipContent>Present</TooltipContent></Tooltip></TooltipProvider></th>
                <th className={`${styles.summaryHeader} ${styles.summaryA}`}><TooltipProvider><Tooltip><TooltipTrigger asChild><span className="cursor-default">A</span></TooltipTrigger><TooltipContent>Absent</TooltipContent></Tooltip></TooltipProvider></th>
                <th className={`${styles.summaryHeader} ${styles.summaryLPaid}`}><TooltipProvider><Tooltip><TooltipTrigger asChild><span className="cursor-default">LP</span></TooltipTrigger><TooltipContent>Leave Paid</TooltipContent></Tooltip></TooltipProvider></th>
                <th className={`${styles.summaryHeader} ${styles.summaryLUnpaid}`}><TooltipProvider><Tooltip><TooltipTrigger asChild><span className="cursor-default">LU</span></TooltipTrigger><TooltipContent>Leave Unpaid</TooltipContent></Tooltip></TooltipProvider></th>
                <th className={`${styles.summaryHeader} ${styles.summaryHD}`}><TooltipProvider><Tooltip><TooltipTrigger asChild><span className="cursor-default">HD</span></TooltipTrigger><TooltipContent>Half Day</TooltipContent></Tooltip></TooltipProvider></th>
                <th className={`${styles.summaryHeader} ${styles.summaryOff}`}><TooltipProvider><Tooltip><TooltipTrigger asChild><span className="cursor-default">Off</span></TooltipTrigger><TooltipContent>Off Day</TooltipContent></Tooltip></TooltipProvider></th>
              </tr>
            </thead>

            {/* Body */}
            <tbody className={styles.tableBody}>
              {!isLoading && !isError ? (
                <>
                  {attendanceData.map((row) => (
                    <tr key={row.employee._id}>
                      {/* Sticky employee column */}
                      <td className={styles.stickyCell}>
                        <div className={styles.employeeName}>
                          {row.employee.fullName} ({row.employee.employeeID})
                        </div>
                      </td>

                      {/* Day cells */}
                      {days.map((day) => {
                        const record = row.records[day];
                        const isFutureDate = record === null;
                        const isBeforeJoining = record === "before_joining";
                        const cellKey = `${row.employee._id}-${day}`;
                        const isCellLoading = loadingCellKey === cellKey;
                        return (
                          <td
                            key={day}
                            className={
                              isBeforeJoining
                                ? styles.attendanceCell
                                : `${styles.attendanceCell}${!isFutureDate ? ` ${styles.clickableCell}` : ""}`
                            }
                            onClick={
                              !isFutureDate && !isBeforeJoining && !isCellLoading
                                ? () => handleCellClick(row.employee, day, record)
                                : undefined
                            }
                          >
                            {isCellLoading ? (
                              <LoaderCircleIcon
                                size={16}
                                className="mx-auto text-primary animate-spin"
                              />
                            ) : (
                              renderBadge(record)
                            )}
                          </td>
                        );
                      })}

                      {/* Summary cells */}
                      <td
                        className={`${styles.summaryCell} ${styles.summaryWD}`}
                      >
                        {row.summary?.workingDays || 0}
                      </td>
                      <td
                        className={`${styles.summaryCell} ${styles.summaryP}`}
                      >
                        {(row.summary?.present || 0) + (row.summary?.late || 0) + (row.summary?.halfDay || 0)}
                      </td>
                      <td
                        className={`${styles.summaryCell} ${styles.summaryA}`}
                      >
                        {row.summary?.absent || 0}
                      </td>
                      <td
                        className={`${styles.summaryCell} ${styles.summaryLPaid}`}
                      >
                        {row.summary?.paidLeave || 0}
                      </td>
                      <td
                        className={`${styles.summaryCell} ${styles.summaryLUnpaid}`}
                      >
                        {row.summary?.unpaidLeave || 0}
                      </td>
                      <td
                        className={`${styles.summaryCell} ${styles.summaryHD}`}
                      >
                        {row.summary?.halfDay || 0}
                      </td>
                      <td
                        className={`${styles.summaryCell} ${styles.summaryOff}`}
                      >
                        {row.summary?.off || 0}
                      </td>
                    </tr>
                  ))}

                  {Array.from({ length: placeholderRowCount }, (_, index) => (
                    <tr key={`empty-row-${index}`} className={styles.emptyRow}>
                      <td className={styles.stickyCell}>
                        <div className={styles.emptyEmployeeText}> </div>
                      </td>
                      {days.map((day) => (
                        <td key={day} className={styles.attendanceCell}>
                          <span className={styles.emptyCellFill} />
                        </td>
                      ))}
                      <td className={`${styles.summaryCell} ${styles.summaryWD}`}>
                        <span className={styles.emptyCellFill} />
                      </td>
                      <td className={`${styles.summaryCell} ${styles.summaryP}`}>
                        <span className={styles.emptyCellFill} />
                      </td>
                      <td className={`${styles.summaryCell} ${styles.summaryA}`}>
                        <span className={styles.emptyCellFill} />
                      </td>
                      <td className={`${styles.summaryCell} ${styles.summaryLPaid}`}>
                        <span className={styles.emptyCellFill} />
                      </td>
                      <td className={`${styles.summaryCell} ${styles.summaryLUnpaid}`}>
                        <span className={styles.emptyCellFill} />
                      </td>
                      <td className={`${styles.summaryCell} ${styles.summaryHD}`}>
                        <span className={styles.emptyCellFill} />
                      </td>
                      <td className={`${styles.summaryCell} ${styles.summaryOff}`}>
                        <span className={styles.emptyCellFill} />
                      </td>
                    </tr>
                  ))}
                </>
              ) : (
                Array.from(
                  { length: Math.max(limit === 0 ? MIN_TABLE_ROWS : limit, MIN_TABLE_ROWS) },
                  (_, index) => (
                    <tr key={`loading-row-${index}`} className={styles.emptyRow}>
                      <td className={styles.stickyCell}>
                        <div className={styles.emptyEmployeeText}> </div>
                      </td>
                      {days.map((day) => (
                        <td key={day} className={styles.attendanceCell}>
                          <span className={styles.emptyCellFill} />
                        </td>
                      ))}
                      <td className={`${styles.summaryCell} ${styles.summaryWD}`}>
                        <span className={styles.emptyCellFill} />
                      </td>
                      <td className={`${styles.summaryCell} ${styles.summaryP}`}>
                        <span className={styles.emptyCellFill} />
                      </td>
                      <td className={`${styles.summaryCell} ${styles.summaryA}`}>
                        <span className={styles.emptyCellFill} />
                      </td>
                      <td className={`${styles.summaryCell} ${styles.summaryLPaid}`}>
                        <span className={styles.emptyCellFill} />
                      </td>
                      <td className={`${styles.summaryCell} ${styles.summaryLUnpaid}`}>
                        <span className={styles.emptyCellFill} />
                      </td>
                      <td className={`${styles.summaryCell} ${styles.summaryHD}`}>
                        <span className={styles.emptyCellFill} />
                      </td>
                      <td className={`${styles.summaryCell} ${styles.summaryOff}`}>
                        <span className={styles.emptyCellFill} />
                      </td>
                    </tr>
                  ),
                )
              )}
            </tbody>
          </table>
        </div>
        {isLoading && (
          <div className={styles.tableMessageOverlay}>
            <div className={styles.overlayStateContent}>
              <Spinner className={styles.loader} />
              <p className={styles.stateText}>Loading attendance data...</p>
            </div>
          </div>
        )}
        {isError && (
          <div className={styles.tableMessageOverlay}>
            <div className={styles.overlayStateContent}>
              <p className={styles.stateText}>
                Failed to load attendance data.{" "}
                <button
                  onClick={() => refetch()}
                  className="pointer-events-auto text-primary underline"
                >
                  Retry
                </button>
              </p>
            </div>
          </div>
        )}
        {!isLoading && !isError && attendanceData.length === 0 && (
          <div className={styles.tableMessageOverlay}>
            <p className={styles.stateText}>No attendance records found.</p>
          </div>
        )}
      </div>

      {/* Pagination */}
      {pagination && (
        <Pagination className="pt-5">
          <PaginationContent>
            <PaginationItem>
              <PaginationPrevious
                onClick={(e) => {
                  e.preventDefault();
                  handlePreviousPage();
                }}
                className={
                  page === 1
                    ? "pointer-events-none opacity-50"
                    : "cursor-pointer"
                }
              />
            </PaginationItem>

            {(() => {
              const { currentPage, totalPages } = pagination;
              const pages = [];

              pages.push(
                <PaginationItem key={1}>
                  <PaginationLink
                    onClick={(e) => {
                      e.preventDefault();
                      handlePageChange(1);
                    }}
                    isActive={currentPage === 1}
                    className="cursor-pointer"
                  >
                    1
                  </PaginationLink>
                </PaginationItem>,
              );

              if (currentPage > 3) {
                pages.push(
                  <PaginationItem key="ellipsis-start">
                    <PaginationEllipsis />
                  </PaginationItem>,
                );
              }

              for (
                let i = Math.max(2, currentPage - 1);
                i <= Math.min(totalPages - 1, currentPage + 1);
                i++
              ) {
                pages.push(
                  <PaginationItem key={i}>
                    <PaginationLink
                      onClick={(e) => {
                        e.preventDefault();
                        handlePageChange(i);
                      }}
                      isActive={currentPage === i}
                      className="cursor-pointer"
                    >
                      {i}
                    </PaginationLink>
                  </PaginationItem>,
                );
              }

              if (currentPage < totalPages - 2) {
                pages.push(
                  <PaginationItem key="ellipsis-end">
                    <PaginationEllipsis />
                  </PaginationItem>,
                );
              }

              if (totalPages > 1) {
                pages.push(
                  <PaginationItem key={totalPages}>
                    <PaginationLink
                      onClick={(e) => {
                        e.preventDefault();
                        handlePageChange(totalPages);
                      }}
                      isActive={currentPage === totalPages}
                      className="cursor-pointer"
                    >
                      {totalPages}
                    </PaginationLink>
                  </PaginationItem>,
                );
              }

              return pages;
            })()}

            <PaginationItem>
              <PaginationNext
                onClick={(e) => {
                  e.preventDefault();
                  handleNextPage();
                }}
                className={
                  page === pagination.totalPages
                    ? "pointer-events-none opacity-50"
                    : "cursor-pointer"
                }
              />
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      )}

      {/* Cell Edit Modal — key forces remount so lazy state initializers reflect new cell data */}
      {cellEditData && (
        <AttendanceCellEditModal
          key={`${cellEditData.employeeId}-${cellEditData.date?.toISOString()}`}
          open={cellEditOpen}
          onOpenChange={setCellEditOpen}
          employeeId={cellEditData.employeeId}
          employeeName={cellEditData.employeeName}
          date={cellEditData.date}
          dateStr={cellEditData.dateStr}
          record={cellEditData.record}
          preloadedShift={cellEditData.preloadedShift}
        />
      )}
    </div>
  );
};

export default AttendanceRecords;
