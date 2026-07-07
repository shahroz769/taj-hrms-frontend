const PAKISTAN_TZ = "Asia/Karachi";

const pad2 = (value) => String(value).padStart(2, "0");

/** yyyy-MM-dd for a Pakistan calendar date (month is 0-indexed). */
export const pkDateKey = (year, month0Indexed, day) =>
  `${year}-${pad2(month0Indexed + 1)}-${pad2(day)}`;

/** Today's calendar date in Pakistan as yyyy-MM-dd. */
export const pkTodayDateKey = () =>
  new Intl.DateTimeFormat("en-CA", { timeZone: PAKISTAN_TZ }).format(new Date());

export const isPkToday = (year, month0Indexed, day) =>
  pkTodayDateKey() === pkDateKey(year, month0Indexed, day);

/** Day-of-week index (0=Sun … 6=Sat) for a Pakistan calendar date. */
export const pkDayOfWeek = (year, month0Indexed, day) => {
  const noonPkt = new Date(
    `${pkDateKey(year, month0Indexed, day)}T12:00:00+05:00`,
  );
  const weekday = new Intl.DateTimeFormat("en-US", {
    timeZone: PAKISTAN_TZ,
    weekday: "short",
  }).format(noonPkt);
  const map = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
  return map[weekday];
};

/** UTC Date for Pakistan calendar midnight (month is 0-indexed). */
export const pkCalendarDateUtc = (year, month0Indexed, day) =>
  new Date(`${pkDateKey(year, month0Indexed, day)}T00:00:00+05:00`);

/** Current year and 0-indexed month in Pakistan. */
export const getCurrentPkYearMonth = () => {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: PAKISTAN_TZ,
    year: "numeric",
    month: "2-digit",
  }).formatToParts(new Date());

  return {
    year: Number(parts.find((part) => part.type === "year").value),
    month: Number(parts.find((part) => part.type === "month").value) - 1,
  };
};

/** HH:mm in Pakistan for a Date/ISO value. */
export const pkTimeStringFromDate = (date) => {
  if (!date) return "";
  const d = new Date(date);
  if (isNaN(d.getTime())) return "";

  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: PAKISTAN_TZ,
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(d);

  const hour = parts.find((part) => part.type === "hour")?.value ?? "00";
  const minute = parts.find((part) => part.type === "minute")?.value ?? "00";
  return `${hour}:${minute}`;
};

/** Full weekday name in Pakistan for a Date. */
export const pkWeekdayName = (date) => {
  if (!date) return "";
  const d = new Date(date);
  if (isNaN(d.getTime())) return "";
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: PAKISTAN_TZ,
    weekday: "long",
  }).format(d);
};
