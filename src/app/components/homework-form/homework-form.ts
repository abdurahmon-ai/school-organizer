import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  OnInit,
  afterNextRender,
  computed,
  inject,
  input,
  output,
  viewChild,
} from '@angular/core';
import {
  AbstractControl,
  NonNullableFormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { Homework, HomeworkDraft, SUBJECTS, addDays, isoDate } from '../../models/school.model';

function notBlank(control: AbstractControl): ValidationErrors | null {
  return typeof control.value === 'string' && control.value.trim().length > 0
    ? null
    : { blank: true };
}

@Component({
  selector: 'app-homework-form',
  imports: [ReactiveFormsModule],
  templateUrl: './homework-form.html',
  styleUrl: './homework-form.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(document:keydown.escape)': 'onEscape()',
  },
})
export class HomeworkForm implements OnInit {
  private readonly fb = inject(NonNullableFormBuilder);

  readonly homework = input<Homework | null>(null);
  readonly subjects = input<readonly string[]>(SUBJECTS);

  readonly saved = output<HomeworkDraft>();
  readonly closed = output<void>();

  protected readonly isEditing = computed(() => this.homework() !== null);
  protected readonly tomorrow = isoDate(addDays(new Date(), 1));

  protected readonly form = this.fb.group({
    subject: ['', [Validators.required, notBlank, Validators.maxLength(40)]],
    title: ['', [Validators.required, notBlank, Validators.minLength(2), Validators.maxLength(120)]],
    dueDate: [this.tomorrow, [Validators.required]],
  });

  private readonly titleInput = viewChild<ElementRef<HTMLInputElement>>('titleInput');

  constructor() {
    afterNextRender(() => {
      this.titleInput()?.nativeElement.focus();
    });
  }

  ngOnInit(): void {
    const current = this.homework();
    if (current) {
      this.form.setValue({
        subject: current.subject,
        title: current.title,
        dueDate: current.dueDate,
      });
    }
  }

  protected showError(name: 'subject' | 'title' | 'dueDate'): boolean {
    const control = this.form.controls[name];
    return control.invalid && (control.dirty || control.touched);
  }

  protected submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const value = this.form.getRawValue();
    this.saved.emit({
      subject: value.subject.trim(),
      title: value.title.trim(),
      dueDate: value.dueDate,
    });
  }

  protected onEscape(): void {
    this.closed.emit();
  }
}
