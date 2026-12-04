import type { DateParts } from "../date-parts";
import { NBSP, type LocaleData } from "./types";

/**
 * Anglais (Canada) : heure sur 12 h, « 2:55 p.m. », abréviations avec point
 * (« Sat., Nov. 7 »). Base de l'anglais : `en-US.ts` ne redéfinit que ses
 * différences.
 */

const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const DAYS_SHORT = ["Sun.", "Mon.", "Tue.", "Wed.", "Thu.", "Fri.", "Sat."];
const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];
const MONTHS_SHORT = [
  "Jan.", "Feb.", "Mar.", "Apr.", "May", "June",
  "July", "Aug.", "Sept.", "Oct.", "Nov.", "Dec.",
];

/**
 * Heure sur 12 h : minuit est « 12 a.m. », midi « 12 p.m. ». Espace
 * insécable avant le suffixe, pour ne jamais séparer « 2:55 » de « p.m. ».
 */
export function time12h({ hour, minute }: DateParts, am: string, pm: string): string {
  const hour12 = hour % 12 === 0 ? 12 : hour % 12;
  const clock = minute === 0 ? `${hour12}` : `${hour12}:${String(minute).padStart(2, "0")}`;
  return `${clock}${NBSP}${hour < 12 ? am : pm}`;
}

export const enCA: LocaleData = {
  days: DAYS,
  daysShort: DAYS_SHORT,
  months: MONTHS,
  monthsShort: MONTHS_SHORT,
  today: "Today",
  // Pas d'abréviation courante en anglais.
  todayShort: "Today",
  now: "Now",
  time: (parts) => time12h(parts, "a.m.", "p.m."),
  longDate: ({ weekday, day, month }) => `${DAYS[weekday]}, ${MONTHS[month - 1]} ${day}`,
  shortDate: ({ weekday, day, month }) =>
    `${DAYS_SHORT[weekday]}, ${MONTHS_SHORT[month - 1]} ${day}`,
  dateTimeSeparator: " · ",
  decimalSeparator: ".",
};
