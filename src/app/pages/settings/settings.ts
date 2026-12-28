import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { SchoolService } from '../../services/school.service';
import { TelegramService } from '../../services/telegram.service';

@Component({
  selector: 'app-settings-page',
  imports: [],
  templateUrl: './settings.html',
  styleUrl: './settings.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SettingsPage {
  protected readonly school = inject(SchoolService);
  protected readonly telegram = inject(TelegramService);

  protected readonly name = signal(this.school.profile().name);
  protected readonly grade = signal(this.school.profile().grade);
  protected readonly saved = signal(false);

  protected readonly telegramUser = computed(() => {
    const user = this.telegram.user();
    if (!user) {
      return null;
    }
    const full = [user.first_name, user.last_name].filter(Boolean).join(' ') || 'Telegram-пользователь';
    return { full, username: user.username ? `@${user.username}` : '' };
  });

  protected onName(event: Event): void {
    this.name.set((event.target as HTMLInputElement).value);
    this.saved.set(false);
  }

  protected onGrade(event: Event): void {
    this.grade.set((event.target as HTMLInputElement).value);
    this.saved.set(false);
  }

  protected saveProfile(): void {
    this.school.updateProfile({ name: this.name(), grade: this.grade() });
    this.name.set(this.school.profile().name);
    this.grade.set(this.school.profile().grade);
    this.saved.set(true);
    this.telegram.haptic('success');
  }

  protected resetSchedule(): void {
    if (window.confirm('Вернуть демонстрационное расписание? Твои изменения уроков будут заменены.')) {
      this.school.resetSchedule();
      this.telegram.haptic('success');
    }
  }

  protected clearAll(): void {
    if (window.confirm('Очистить все задания и профиль, а расписание вернуть к примеру?')) {
      this.school.clearAll();
      this.name.set(this.school.profile().name);
      this.grade.set(this.school.profile().grade);
      this.saved.set(false);
      this.telegram.haptic('warning');
    }
  }
}
