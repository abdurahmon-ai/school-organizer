import { Injectable, computed, effect, inject, signal } from '@angular/core';
import {
  DEFAULT_PROFILE,
  DayKey,
  Homework,
  HomeworkDraft,
  Lesson,
  Profile,
  SUBJECTS,
  addDays,
  createId,
  isoDate,
} from '../models/school.model';
import { SEED_LESSONS, createSeedHomework } from '../data/seed-data';
import { TelegramService } from './telegram.service';

const KEYS = {
  schedule: 'school-organizer.schedule.v1',
  homework: 'school-organizer.homework.v1',
  profile: 'school-organizer.profile.v1',
} as const;

function isProfile(value: unknown): value is Profile {
  if (typeof value !== 'object' || value === null) {
    return false;
  }
  const profile = value as Partial<Profile>;
  return typeof profile.name === 'string' && typeof profile.grade === 'string';
}

@Injectable({ providedIn: 'root' })
export class SchoolService {
  private readonly telegram = inject(TelegramService);

  private readonly lessonsState = signal<Lesson[]>(
    this.loadArray<Lesson>(KEYS.schedule, () => SEED_LESSONS),
  );
  private readonly homeworkState = signal<Homework[]>(
    this.loadArray<Homework>(KEYS.homework, createSeedHomework),
  );
  private readonly profileState = signal<Profile>(this.loadProfile());

  readonly lessons = this.lessonsState.asReadonly();
  readonly homework = this.homeworkState.asReadonly();
  readonly profile = this.profileState.asReadonly();
  readonly subjects = SUBJECTS;

  readonly activeHomework = computed(() =>
    this.homeworkState()
      .filter((item) => !item.done)
      .sort((a, b) => a.dueDate.localeCompare(b.dueDate)),
  );

  readonly stats = computed(() => {
    const list = this.homeworkState();
    const today = isoDate(new Date());
    const done = list.filter((item) => item.done).length;
    const active = list.length - done;
    const overdue = list.filter((item) => !item.done && item.dueDate < today).length;
    const dueToday = list.filter((item) => !item.done && item.dueDate === today).length;
    return {
      total: list.length,
      done,
      active,
      overdue,
      dueToday,
      progress: list.length === 0 ? 0 : Math.round((done / list.length) * 100),
    };
  });

  constructor() {
    effect(() => this.save(KEYS.schedule, this.lessonsState()));
    effect(() => this.save(KEYS.homework, this.homeworkState()));
    effect(() => this.save(KEYS.profile, this.profileState()));
    void this.restoreFromCloud();
  }

  addLesson(day: DayKey, slot: number, subject: string, room: string): Lesson {
    const lesson: Lesson = {
      id: createId('lesson'),
      day,
      slot,
      subject: subject.trim(),
      room: room.trim(),
    };
    this.lessonsState.update((list) => [...list, lesson]);
    return lesson;
  }

  removeLesson(id: string): void {
    this.lessonsState.update((list) => list.filter((lesson) => lesson.id !== id));
  }

  addHomework(draft: HomeworkDraft): Homework {
    const homework: Homework = {
      id: createId('hw'),
      subject: draft.subject.trim(),
      title: draft.title.trim(),
      dueDate: draft.dueDate,
      done: false,
      createdAt: new Date().toISOString(),
    };
    this.homeworkState.update((list) => [homework, ...list]);
    return homework;
  }

  updateHomework(id: string, draft: HomeworkDraft): void {
    this.homeworkState.update((list) =>
      list.map((item) =>
        item.id === id
          ? { ...item, subject: draft.subject.trim(), title: draft.title.trim(), dueDate: draft.dueDate }
          : item,
      ),
    );
  }

  toggleHomework(id: string): void {
    this.homeworkState.update((list) =>
      list.map((item) => (item.id === id ? { ...item, done: !item.done } : item)),
    );
  }

  removeHomework(id: string): void {
    this.homeworkState.update((list) => list.filter((item) => item.id !== id));
  }

  updateProfile(patch: Partial<Profile>): void {
    this.profileState.update((profile) => ({
      name: patch.name !== undefined ? patch.name.trim() : profile.name,
      grade: patch.grade !== undefined ? patch.grade.trim() : profile.grade,
    }));
  }

  resetSchedule(): void {
    this.lessonsState.set([...SEED_LESSONS]);
  }

  clearAll(): void {
    this.lessonsState.set([...SEED_LESSONS]);
    this.homeworkState.set([]);
    this.profileState.set({ ...DEFAULT_PROFILE });
  }

  private async restoreFromCloud(): Promise<void> {
    if (!this.telegram.cloudAvailable) {
      return;
    }
    const [schedule, homework, profile] = await Promise.all([
      this.telegram.getCloud(KEYS.schedule),
      this.telegram.getCloud(KEYS.homework),
      this.telegram.getCloud(KEYS.profile),
    ]);

    const scheduleValue: unknown = this.parse(schedule);
    if (Array.isArray(scheduleValue)) {
      this.lessonsState.set(scheduleValue as Lesson[]);
    }

    const homeworkValue: unknown = this.parse(homework);
    if (Array.isArray(homeworkValue)) {
      this.homeworkState.set(homeworkValue as Homework[]);
    }

    const profileValue: unknown = this.parse(profile);
    if (isProfile(profileValue)) {
      this.profileState.set(profileValue);
    }
  }

  private loadArray<T>(key: string, fallback: () => T[]): T[] {
    const value: unknown = this.parse(this.readLocal(key));
    return Array.isArray(value) ? (value as T[]) : fallback();
  }

  private loadProfile(): Profile {
    const value: unknown = this.parse(this.readLocal(KEYS.profile));
    return isProfile(value) ? value : { ...DEFAULT_PROFILE };
  }

  private readLocal(key: string): string | null {
    if (typeof localStorage === 'undefined') {
      return null;
    }
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  }

  private parse(raw: string | null): unknown {
    if (!raw) {
      return null;
    }
    try {
      return JSON.parse(raw) as unknown;
    } catch {
      return null;
    }
  }

  private save(key: string, value: unknown): void {
    const serialized = JSON.stringify(value);
    if (typeof localStorage !== 'undefined') {
      try {
        localStorage.setItem(key, serialized);
      } catch {
        return;
      }
    }
    this.telegram.setCloud(key, serialized);
  }
}

export function dueIn(days: number): string {
  return isoDate(addDays(new Date(), days));
}
