import { NBSP, type LocaleData } from "./types";

/** Français (Canada) : heure sur 24 h, « 14 h 55 ». */

const DAYS = ["Dimanche", "Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi"];
const DAYS_SHORT = ["Dim.", "Lun.", "Mar.", "Mer.", "Jeu.", "Ven.", "Sam."];
const MONTHS = [
  "janvier", "février", "mars", "avril", "mai", "juin",
  "juillet", "août", "septembre", "octobre", "novembre", "décembre",
];
const MONTHS_SHORT = [
  "janv.", "févr.", "mars", "avr.", "mai", "juin",
  "juil.", "août", "sept.", "oct.", "nov.", "déc.",
];

export const frCA: LocaleData = {
  days: DAYS,
  daysShort: DAYS_SHORT,
  months: MONTHS,
  monthsShort: MONTHS_SHORT,
  today: "Aujourd'hui",
  todayShort: "Auj.",
  now: "Maint.",
  // Espaces insécables : l'heure n'est jamais coupée en fin de ligne.
  time: ({ hour, minute }) =>
    minute === 0
      ? `${hour}${NBSP}h`
      : `${hour}${NBSP}h${NBSP}${String(minute).padStart(2, "0")}`,
  longDate: ({ weekday, day, month }) => `${DAYS[weekday]} ${day} ${MONTHS[month - 1]}`,
  shortDate: ({ weekday, day, month }) =>
    `${DAYS_SHORT[weekday]} ${day} ${MONTHS_SHORT[month - 1]}`,
  dateTimeSeparator: " · ",
  decimalSeparator: ",",
};
