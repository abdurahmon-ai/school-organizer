export type DayKey = 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat';

export const DAY_ORDER: readonly DayKey[] = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat'];

export const DAY_LABELS: Record<DayKey, string> = {
  mon: 'Понедельник',
  tue: 'Вторник',
  wed: 'Среда',
  thu: 'Четверг',
  fri: 'Пятница',
  sat: 'Суббота',
};

export const DAY_SHORT: Record<DayKey, string> = {
  mon: 'Пн',
  tue: 'Вт',
  wed: 'Ср',
  thu: 'Чт',
  fri: 'Пт',
  sat: 'Сб',
};

export interface Bell {
  slot: number;
  start: string;
  end: string;
}

export const BELLS: readonly Bell[] = [
  { slot: 1, start: '08:00', end: '08:45' },
  { slot: 2, start: '08:55', end: '09:40' },
  { slot: 3, start: '09:50', end: '10:35' },
  { slot: 4, start: '10:50', end: '11:35' },
  { slot: 5, start: '11:50', end: '12:35' },
  { slot: 6, start: '12:45', end: '13:30' },
  { slot: 7, start: '13:40', end: '14:25' },
];

export function bellFor(slot: number): Bell {
  return BELLS.find((bell) => bell.slot === slot) ?? { slot, start: '', end: '' };
}

export interface Lesson {
  id: string;
  day: DayKey;
  slot: number;
  subject: string;
  room: string;
}

export interface Homework {
  id: string;
  subject: string;
  title: string;
  dueDate: string;
  done: boolean;
  createdAt: string;
}

export interface HomeworkDraft {
  subject: string;
  title: string;
  dueDate: string;
}

export interface Profile {
  name: string;
  grade: string;
}

export const SUBJECTS: readonly string[] = [
  'Алгебра',
  'Геометрия',
  'Русский язык',
  'Литература',
  'Английский язык',
  'История',
  'Обществознание',
  'Физика',
  'Химия',
  'Биология',
  'География',
  'Информатика',
  'Физическая культура',
  'ОБЖ',
];

export const DEFAULT_PROFILE: Profile = { name: '', grade: '9 класс' };

const SUBJECT_SHORT: Record<string, string> = {
  'Русский язык': 'Рус. язык',
  'Английский язык': 'Англ. язык',
  'Обществознание': 'Общество',
  'Физическая культура': 'Физкультура',
};

export function subjectLabel(subject: string): string {
  return SUBJECT_SHORT[subject] ?? subject;
}

export function createId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function isoDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function addDays(date: Date, days: number): Date {
  const copy = new Date(date);
  copy.setDate(copy.getDate() + days);
  return copy;
}

export function dayKeyFromDate(date: Date): DayKey | null {
  const map: readonly (DayKey | null)[] = [null, 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
  return map[date.getDay()] ?? null;
}

const DATE_TITLE_FORMATTER = new Intl.DateTimeFormat('ru-RU', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
});

export function formatDayTitle(date: Date): string {
  return DATE_TITLE_FORMATTER.format(date);
}

const SHORT_DATE_FORMATTER = new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'short' });

export function formatShortDate(iso: string): string {
  const date = new Date(`${iso}T00:00:00`);
  return Number.isNaN(date.getTime()) ? iso : SHORT_DATE_FORMATTER.format(date);
}

export function dueLabel(dueDate: string, today = isoDate(new Date())): string {
  if (dueDate === today) {
    return 'Сегодня';
  }
  if (dueDate === isoDate(addDays(new Date(`${today}T00:00:00`), 1))) {
    return 'Завтра';
  }
  if (dueDate < today) {
    return 'Просрочено';
  }
  return formatShortDate(dueDate);
}

export function isDueSoon(dueDate: string, today = isoDate(new Date())): boolean {
  return dueDate <= today;
}
