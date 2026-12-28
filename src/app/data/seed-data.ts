import {
  DayKey,
  Homework,
  Lesson,
  addDays,
  isoDate,
} from '../models/school.model';

let counter = 0;

function lesson(day: DayKey, slot: number, subject: string, room: string): Lesson {
  counter += 1;
  return { id: `seed-l${counter}`, day, slot, subject, room };
}

export const SEED_LESSONS: Lesson[] = [
  lesson('mon', 1, 'Алгебра', '201'),
  lesson('mon', 2, 'Русский язык', '201'),
  lesson('mon', 3, 'Литература', '201'),
  lesson('mon', 4, 'Английский язык', '305'),
  lesson('mon', 5, 'История', '208'),
  lesson('mon', 6, 'Физика', '112'),
  lesson('tue', 1, 'Геометрия', '202'),
  lesson('tue', 2, 'Информатика', '310'),
  lesson('tue', 3, 'Химия', '115'),
  lesson('tue', 4, 'Биология', '114'),
  lesson('tue', 5, 'Обществознание', '208'),
  lesson('tue', 6, 'Физическая культура', 'Спортзал'),
  lesson('wed', 1, 'Алгебра', '202'),
  lesson('wed', 2, 'Английский язык', '305'),
  lesson('wed', 3, 'Русский язык', '201'),
  lesson('wed', 4, 'Физика', '112'),
  lesson('wed', 5, 'География', '207'),
  lesson('wed', 6, 'Литература', '201'),
  lesson('thu', 1, 'Информатика', '310'),
  lesson('thu', 2, 'Геометрия', '202'),
  lesson('thu', 3, 'История', '208'),
  lesson('thu', 4, 'Химия', '115'),
  lesson('thu', 5, 'Биология', '114'),
  lesson('thu', 6, 'ОБЖ', '209'),
  lesson('fri', 1, 'Русский язык', '201'),
  lesson('fri', 2, 'Литература', '201'),
  lesson('fri', 3, 'Алгебра', '202'),
  lesson('fri', 4, 'Английский язык', '305'),
  lesson('fri', 5, 'Физика', '112'),
  lesson('fri', 6, 'Физическая культура', 'Спортзал'),
  lesson('sat', 1, 'География', '207'),
  lesson('sat', 2, 'Обществознание', '208'),
  lesson('sat', 3, 'Информатика', '310'),
];

export function createSeedHomework(): Homework[] {
  const now = new Date();
  const today = isoDate(now);
  const tomorrow = isoDate(addDays(now, 1));
  const yesterday = isoDate(addDays(now, -1));
  const inThreeDays = isoDate(addDays(now, 3));
  const createdAt = now.toISOString();

  return [
    {
      id: 'seed-h1',
      subject: 'Алгебра',
      title: '№ 421, 422 из учебника',
      dueDate: tomorrow,
      done: false,
      createdAt,
    },
    {
      id: 'seed-h2',
      subject: 'Русский язык',
      title: 'Упражнение 215, разбор по составу',
      dueDate: today,
      done: false,
      createdAt,
    },
    {
      id: 'seed-h3',
      subject: 'История',
      title: 'Конспект: реформы Александра II',
      dueDate: yesterday,
      done: false,
      createdAt,
    },
    {
      id: 'seed-h4',
      subject: 'Информатика',
      title: 'Доделать проект на Angular',
      dueDate: inThreeDays,
      done: false,
      createdAt,
    },
    {
      id: 'seed-h5',
      subject: 'Английский язык',
      title: 'Выучить слова Unit 4',
      dueDate: today,
      done: true,
      createdAt,
    },
  ];
}
