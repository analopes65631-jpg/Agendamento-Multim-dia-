export const MONTH_NAMES_PT = [
  'Janeiro',
  'Fevereiro',
  'Março',
  'Abril',
  'Maio',
  'Junho',
  'Julho',
  'Agosto',
  'Setembro',
  'Outubro',
  'Novembro',
  'Dezembro',
];

export const WEEKDAYS_PT = [
  { short: 'Dom', full: 'Domingo', isWeekend: true },
  { short: 'Seg', full: 'Segunda-feira', isWeekend: false },
  { short: 'Ter', full: 'Terça-feira', isWeekend: false },
  { short: 'Qua', full: 'Quarta-feira', isWeekend: false },
  { short: 'Qui', full: 'Quinta-feira', isWeekend: false },
  { short: 'Sex', full: 'Sexta-feira', isWeekend: false },
  { short: 'Sáb', full: 'Sábado', isWeekend: true },
];

export const SCHOOL_WEEKDAYS_PT = [
  { dayIndex: 1, short: 'Seg', full: 'Segunda-feira' },
  { dayIndex: 2, short: 'Ter', full: 'Terça-feira' },
  { dayIndex: 3, short: 'Qua', full: 'Quarta-feira' },
  { dayIndex: 4, short: 'Qui', full: 'Quinta-feira' },
  { dayIndex: 5, short: 'Sex', full: 'Sexta-feira' },
];

/**
 * Parses YYYY-MM-DD string to Date in local time without UTC offset traps
 */
export function parseDateString(dateStr: string): Date {
  const [year, month, day] = dateStr.split('-').map(Number);
  return new Date(year, month - 1, day);
}

/**
 * Formats Date to YYYY-MM-DD
 */
export function formatDateToISO(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Formats Date to DD/MM/YYYY
 */
export function formatDatePT(dateStr: string): string {
  if (!dateStr) return '';
  const [y, m, d] = dateStr.split('-');
  return `${d}/${m}/${y}`;
}

/**
 * Formats Date to "Segunda-feira, 26 de Outubro"
 */
export function formatDateLongPT(dateStr: string): string {
  if (!dateStr) return '';
  const date = parseDateString(dateStr);
  const weekday = WEEKDAYS_PT[date.getDay()].full;
  const day = date.getDate();
  const month = MONTH_NAMES_PT[date.getMonth()];
  return `${weekday}, ${day} de ${month}`;
}

/**
 * Gets the 5 school days (Segunda a Sexta) of the week containing the given date
 */
export function getSchoolWeekDays(referenceDate: Date): { date: Date; dateStr: string; weekdayShort: string; weekdayFull: string; dayNumber: number }[] {
  const current = new Date(referenceDate);
  const day = current.getDay();
  // Calculate distance to previous Monday (if Sunday (0), distance is -6 days; otherwise 1 - day)
  const diffToMonday = day === 0 ? -6 : 1 - day;
  const monday = new Date(current);
  monday.setDate(current.getDate() + diffToMonday);

  const weekDays = [];
  for (let i = 0; i < 5; i++) {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    const dateStr = formatDateToISO(d);
    weekDays.push({
      date: d,
      dateStr,
      weekdayShort: SCHOOL_WEEKDAYS_PT[i].short,
      weekdayFull: SCHOOL_WEEKDAYS_PT[i].full,
      dayNumber: d.getDate(),
    });
  }
  return weekDays;
}

/**
 * Calculates which week of the month (1, 2, 3, 4, 5) a date belongs to
 */
export function getWeekOfMonth(date: Date): number {
  const firstDayOfMonth = new Date(date.getFullYear(), date.getMonth(), 1);
  const dayOffset = firstDayOfMonth.getDay() === 0 ? 6 : firstDayOfMonth.getDay() - 1; // 0 for Monday
  return Math.ceil((date.getDate() + dayOffset) / 7);
}

/**
 * Generates all calendar cells for a month view (including leading & trailing days)
 */
export function getMonthCalendarGrid(year: number, month: number) {
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const totalDays = lastDay.getDate();

  // Day of week for first day (0=Dom, 1=Seg, etc.)
  const startingDay = firstDay.getDay();

  const calendarDays: {
    dateStr: string;
    dayNumber: number;
    isCurrentMonth: boolean;
    isToday: boolean;
    isWeekend: boolean;
  }[] = [];

  // Previous month trailing days
  const prevMonthLastDay = new Date(year, month, 0).getDate();
  for (let i = startingDay - 1; i >= 0; i--) {
    const d = prevMonthLastDay - i;
    const prevDate = new Date(year, month - 1, d);
    calendarDays.push({
      dateStr: formatDateToISO(prevDate),
      dayNumber: d,
      isCurrentMonth: false,
      isToday: false,
      isWeekend: prevDate.getDay() === 0 || prevDate.getDay() === 6,
    });
  }

  // Current month days
  const todayStr = formatDateToISO(new Date());
  for (let d = 1; d <= totalDays; d++) {
    const curDate = new Date(year, month, d);
    const dateStr = formatDateToISO(curDate);
    calendarDays.push({
      dateStr,
      dayNumber: d,
      isCurrentMonth: true,
      isToday: dateStr === todayStr,
      isWeekend: curDate.getDay() === 0 || curDate.getDay() === 6,
    });
  }

  // Next month leading days to complete grid (42 cells = 6 rows)
  const remainingCells = 42 - calendarDays.length;
  for (let d = 1; d <= remainingCells; d++) {
    const nextDate = new Date(year, month + 1, d);
    calendarDays.push({
      dateStr: formatDateToISO(nextDate),
      dayNumber: d,
      isCurrentMonth: false,
      isToday: false,
      isWeekend: nextDate.getDay() === 0 || nextDate.getDay() === 6,
    });
  }

  return calendarDays;
}
