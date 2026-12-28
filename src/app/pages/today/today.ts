import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SchoolService } from '../../services/school.service';
import { TelegramService } from '../../services/telegram.service';
import {
  DAY_LABELS,
  bellFor,
  dayKeyFromDate,
  dueLabel,
  formatDayTitle,
  isoDate,
  subjectLabel,
} from '../../models/school.model';

@Component({
  selector: 'app-today-page',
  imports: [RouterLink],
  templateUrl: './today.html',
  styleUrl: './today.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TodayPage {
  protected readonly school = inject(SchoolService);
  private readonly telegram = inject(TelegramService);

  private readonly now = new Date();
  protected readonly todayIso = isoDate(this.now);
  protected readonly dateTitle = formatDayTitle(this.now);
  protected readonly todayKey = dayKeyFromDate(this.now);
  protected readonly dayLabel = this.todayKey ? DAY_LABELS[this.todayKey] : null;
  protected readonly dueLabel = dueLabel;

  protected readonly greeting = computed(() => {
    const fromTelegram = this.telegram.user()?.first_name?.trim();
    const fromProfile = this.school.profile().name.trim();
    return fromTelegram || fromProfile || 'друг';
  });

  protected readonly todayLessons = computed(() => {
    const key = this.todayKey;
    if (!key) {
      return [];
    }
    return this.school
      .lessons()
      .filter((lesson) => lesson.day === key)
      .sort((a, b) => a.slot - b.slot)
      .map((lesson) => ({
        ...lesson,
        bell: bellFor(lesson.slot),
        short: subjectLabel(lesson.subject),
      }));
  });

  protected readonly dueToday = computed(() =>
    this.school.activeHomework().filter((item) => item.dueDate <= this.todayIso),
  );

  protected toggle(id: string): void {
    this.school.toggleHomework(id);
    this.telegram.haptic('success');
  }
}
