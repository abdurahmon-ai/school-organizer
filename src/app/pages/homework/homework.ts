import { ChangeDetectionStrategy, Component, DestroyRef, computed, effect, inject, signal } from '@angular/core';
import { SchoolService } from '../../services/school.service';
import { TelegramService } from '../../services/telegram.service';
import {
  Homework,
  HomeworkDraft,
  SUBJECTS,
  dueLabel,
  formatShortDate,
  isoDate,
} from '../../models/school.model';
import { HomeworkForm } from '../../components/homework-form/homework-form';

type HomeworkFilter = 'all' | 'active' | 'done';

@Component({
  selector: 'app-homework-page',
  imports: [HomeworkForm],
  templateUrl: './homework.html',
  styleUrl: './homework.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomeworkPage {
  private readonly school = inject(SchoolService);
  protected readonly telegram = inject(TelegramService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly subjects = SUBJECTS;
  protected readonly todayIso = isoDate(new Date());
  protected readonly dueLabel = dueLabel;
  protected readonly formatShortDate = formatShortDate;

  protected readonly filter = signal<HomeworkFilter>('all');
  protected readonly modalOpen = signal(false);
  protected readonly editing = signal<Homework | null>(null);

  protected readonly stats = this.school.stats;

  protected readonly items = computed(() => {
    const filter = this.filter();
    const list = this.school.homework();
    const filtered = list.filter((item) =>
      filter === 'all' ? true : filter === 'active' ? !item.done : item.done,
    );
    return [...filtered].sort((a, b) => {
      if (a.done !== b.done) {
        return a.done ? 1 : -1;
      }
      return a.dueDate.localeCompare(b.dueDate);
    });
  });

  constructor() {
    const cleanup = this.telegram.configureMainButton('Добавить задание', () => this.openCreate());
    this.destroyRef.onDestroy(cleanup);

    effect(() => {
      this.telegram.setMainButtonVisible(!this.modalOpen());
    });
  }

  protected setFilter(filter: HomeworkFilter): void {
    this.filter.set(filter);
    this.telegram.haptic('light');
  }

  protected openCreate(): void {
    this.editing.set(null);
    this.modalOpen.set(true);
  }

  protected openEdit(item: Homework): void {
    this.editing.set(item);
    this.modalOpen.set(true);
  }

  protected closeModal(): void {
    this.modalOpen.set(false);
    this.editing.set(null);
  }

  protected save(draft: HomeworkDraft): void {
    const editing = this.editing();
    if (editing) {
      this.school.updateHomework(editing.id, draft);
    } else {
      this.school.addHomework(draft);
    }
    this.telegram.haptic('success');
    this.closeModal();
  }

  protected toggle(item: Homework): void {
    this.school.toggleHomework(item.id);
    this.telegram.haptic(item.done ? 'light' : 'success');
  }

  protected remove(item: Homework): void {
    if (window.confirm(`Удалить задание «${item.title}»?`)) {
      this.school.removeHomework(item.id);
      this.telegram.haptic('warning');
    }
  }
}
