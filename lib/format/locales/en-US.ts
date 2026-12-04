import { enCA, time12h } from "./en-CA";
import type { LocaleData } from "./types";

/**
 * Anglais (États-Unis) : reprend en-CA et ne change que les différences,
 * « 2:55 PM » et abréviations sans point (« Sat, Nov 7 »).
 */

const DAYS_SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS_SHORT = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

export const enUS: LocaleData = {
  ...enCA,
  daysShort: DAYS_SHORT,
  monthsShort: MONTHS_SHORT,
  time: (parts) => time12h(parts, "AM", "PM"),
  shortDate: ({ weekday, day, month }) =>
    `${DAYS_SHORT[weekday]}, ${MONTHS_SHORT[month - 1]} ${day}`,
};
