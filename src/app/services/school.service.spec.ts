import { TestBed } from '@angular/core/testing';
import { SchoolService } from './school.service';
import { addDays, isoDate } from '../models/school.model';

describe('SchoolService', () => {
  let service: SchoolService;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
    service = TestBed.inject(SchoolService);
  });

  it('loads seed schedule and homework', () => {
    expect(service.lessons().length).toBeGreaterThan(0);
    expect(service.homework().length).toBeGreaterThan(0);
  });

  it('adds and removes a lesson', () => {
    const before = service.lessons().length;
    const lesson = service.addLesson('mon', 7, '  Астрономия ', ' 301 ');

    expect(service.lessons().length).toBe(before + 1);
    expect(lesson.subject).toBe('Астрономия');
    expect(lesson.room).toBe('301');

    service.removeLesson(lesson.id);
    expect(service.lessons().length).toBe(before);
  });

  it('adds homework as active', () => {
    const hw = service.addHomework({
      subject: 'Физика',
      title: 'Параграф 12',
      dueDate: isoDate(addDays(new Date(), 1)),
    });

    expect(hw.done).toBe(false);
    expect(service.activeHomework().some((item) => item.id === hw.id)).toBe(true);
  });

  it('toggles homework and updates stats', () => {
    const hw = service.addHomework({
      subject: 'Химия',
      title: 'Задачи 1–3',
      dueDate: isoDate(new Date()),
    });
    const before = service.stats();

    service.toggleHomework(hw.id);

    expect(service.homework().find((item) => item.id === hw.id)?.done).toBe(true);
    expect(service.stats().done).toBe(before.done + 1);
    expect(service.stats().dueToday).toBe(before.dueToday - 1);
  });

  it('updates and removes homework', () => {
    const hw = service.addHomework({ subject: 'История', title: 'Черновик', dueDate: '2027-01-05' });
    service.updateHomework(hw.id, { subject: 'История', title: 'Конспект', dueDate: '2027-01-10' });

    const updated = service.homework().find((item) => item.id === hw.id);
    expect(updated?.title).toBe('Конспект');
    expect(updated?.dueDate).toBe('2027-01-10');

    service.removeHomework(hw.id);
    expect(service.homework().some((item) => item.id === hw.id)).toBe(false);
  });

  it('computes overdue, dueToday and progress', () => {
    service.clearAll();
    service.addHomework({ subject: 'Алгебра', title: 'Старое', dueDate: isoDate(addDays(new Date(), -1)) });
    service.addHomework({ subject: 'Алгебра', title: 'Сегодня', dueDate: isoDate(new Date()) });
    service.addHomework({ subject: 'Алгебра', title: 'Будущее', dueDate: isoDate(addDays(new Date(), 2)) });

    let stats = service.stats();
    expect(stats.total).toBe(3);
    expect(stats.overdue).toBe(1);
    expect(stats.dueToday).toBe(1);
    expect(stats.active).toBe(3);
    expect(stats.progress).toBe(0);

    const todayTask = service.homework().find((item) => item.title === 'Сегодня');
    service.toggleHomework(todayTask!.id);
    stats = service.stats();
    expect(stats.done).toBe(1);
    expect(stats.progress).toBe(33);
  });

  it('resets schedule and clears all data', () => {
    service.addLesson('sat', 4, 'Музыка', '105');
    service.updateProfile({ name: '  Абдурахмон ', grade: ' 9 класс ' });
    expect(service.profile()).toEqual({ name: 'Абдурахмон', grade: '9 класс' });

    service.resetSchedule();
    expect(service.lessons().some((lesson) => lesson.subject === 'Музыка')).toBe(false);

    service.addLesson('sat', 4, 'Музыка', '105');
    service.clearAll();
    expect(service.lessons().some((lesson) => lesson.subject === 'Музыка')).toBe(false);
    expect(service.homework().length).toBe(0);
    expect(service.profile().name).toBe('');
  });
});
