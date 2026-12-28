import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { SchoolService } from '../../services/school.service';
import { TelegramService } from '../../services/telegram.service';
import {
  BELLS,
  DAY_LABELS,
  DAY_ORDER,
  DAY_SHORT,
  DayKey,
  SUBJECTS,
  bellFor,
  dayKeyFromDate,
} from '../../models/school.model';

@Component({
  selector: 'app-schedule-page',
  imports: [],
  templateUrl: './schedule.html',
  styleUrl: './schedule.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SchedulePage {
  private readonly school = inject(SchoolService);
  private readonly telegram = inject(TelegramService);

  protected readonly days = DAY_ORDER;
  protected readonly dayShort = DAY_SHORT;
  protected readonly bells = BELLS;
  protected readonly subjects = SUBJECTS;

  protected readonly selectedDay = signal<DayKey>(dayKeyFromDate(new Date()) ?? 'mon');
  protected readonly formOpen = signal(false);
  protected readonly newSubject = signal(SUBJECTS[0]);
  protected readonly newRoom = signal('');
  protected readonly newSlot = signal(1);

  protected readonly dayName = computed(() => DAY_LABELS[this.selectedDay()]);

  protected readonly dayLessons = computed(() => {
    const day = this.selectedDay();
    return this.school
      .lessons()
      .filter((lesson) => lesson.day === day)
      .sort((a, b) => a.slot - b.slot)
      .map((lesson) => ({ ...lesson, bell: bellFor(lesson.slot) }));
  });

  protected selectDay(day: DayKey): void {
    this.selectedDay.set(day);
    this.formOpen.set(false);
    this.telegram.haptic('light');
  }

  protected toggleForm(): void {
    this.formOpen.update((open) => !open);
    this.telegram.haptic('light');
  }

  protected onSubject(event: Event): void {
    this.newSubject.set((event.target as HTMLSelectElement).value);
  }

  protected onRoom(event: Event): void {
    this.newRoom.set((event.target as HTMLInputElement).value);
  }

  protected onSlot(event: Event): void {
    this.newSlot.set(Number((event.target as HTMLSelectElement).value));
  }

  protected addLesson(): void {
    const subject = this.newSubject().trim();
    if (!subject) {
      return;
    }
    this.school.addLesson(this.selectedDay(), this.newSlot(), subject, this.newRoom());
    this.newRoom.set('');
    this.formOpen.set(false);
    this.telegram.haptic('success');
  }

  protected removeLesson(id: string, subject: string): void {
    if (window.confirm(`Удалить урок «${subject}»?`)) {
      this.school.removeLesson(id);
      this.telegram.haptic('warning');
    }
  }
}
