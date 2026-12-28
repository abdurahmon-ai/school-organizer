# Школьный органайзер — Telegram Mini App на Angular

Учебный проект для портфолио: мини-приложение для Telegram, в котором собраны расписание уроков со звонками и домашние задания. Работает внутри Telegram (Telegram WebApp SDK) и как обычный сайт в браузере.

**Демо:** https://abdurahmon-ai.github.io/school-organizer/

![Экран «Сегодня» — Школьный органайзер](docs/screenshot.jpg)

## Возможности

- **Сегодня**: приветствие по имени из Telegram или профиля, статистика по заданиям, расписание уроков на сегодня со временем звонков, задания на сегодня и просроченные.
- **Расписание**: дни недели (Пн–Сб), список уроков с номером, временем и кабинетом, добавление и удаление уроков; подсказка по времени звонков (7 звонков).
- **Домашние задания**: добавление, редактирование, удаление, отметка «выполнено», фильтры «Все / Активные / Готово», прогресс-бар, подсветка просроченных.
- **Настройки**: имя и класс, сброс расписания к демо-набору, очистка всех данных, информация о хранении данных и приложении.
- **Telegram-интеграция**: `ready()`, `expand()`, тема Telegram (светлая/тёмная через `themeParams` и `colorScheme`), имя пользователя из `initDataUnsafe`, тактильный отклик (`HapticFeedback`), кнопка `MainButton` для добавления задания и синхронизация через `CloudStorage` (с проверкой версии Bot API).
- **Работа без Telegram**: если приложение открыто в обычном браузере, всё работает на `localStorage`, а вместо `MainButton` показывается обычная кнопка.
- **Адаптив** под мобильный экран, учёт `safe-area` для iPhone.

## Стек

- Angular 22: standalone-компоненты, signals, `computed`, `input()`, `output()`, `effect()`, `@if/@for`, lazy-маршруты
- Reactive Forms с валидацией (форма задания)
- Telegram WebApp SDK (`telegram-web-app.js`)
- SCSS: CSS-переменные с привязкой к `--tg-theme-*`
- Vitest: 11 юнит-тестов (сервис данных, Telegram-сервис, оболочка)

## Запуск

```bash
npm install
npm start
```

Приложение откроется по адресу `http://localhost:4200/today`.

## Сборка и тесты

```bash
npm run build        # production-сборка в dist/school-organizer/browser
npm test             # 11 юнит-тестов
npm run build:gh     # сборка под GitHub Pages (base-href /school-organizer/)
```

## Как открыть как Telegram Mini App

1. Создайте бота у [@BotFather](https://t.me/BotFather) (команда `/newbot`).
2. Отправьте команду `/newapp`, выберите бота, укажите название, описание, иконку и URL:
   `https://abdurahmon-ai.github.io/school-organizer/`.
3. Бот предложит кнопку запуска Mini App (или используйте `/setmenubutton`). Откройте приложение из Telegram.

Внутри Telegram данные сохраняются в `CloudStorage` (при поддержке версии) и дублируются в `localStorage`.

## Структура проекта

```
src/app/
├── models/
│   └── school.model.ts             # типы Lesson, Homework, Profile, звонки, даты, утилиты
├── data/
│   └── seed-data.ts                # демо-расписание (Пн–Сб) и стартовые задания
├── services/
│   ├── telegram.service.ts         # обёртка над Telegram WebApp SDK + фоллбек
│   ├── school.service.ts           # состояние расписания, заданий и профиля, localStorage/CloudStorage
│   ├── school.service.spec.ts      # 7 тестов сервиса
│   └── telegram.service.spec.ts    # 2 теста фоллбека
├── components/
│   └── homework-form/              # модальная форма задания (reactive forms)
├── pages/
│   ├── today/                      # экран «Сегодня»
│   ├── schedule/                   # экран «Расписание»
│   ├── homework/                   # экран «Задания»
│   └── settings/                   # экран «Настройки»
├── app.ts / app.html / app.scss    # оболочка с нижней навигацией
├── app.routes.ts                   # lazy-маршруты
└── app.config.ts                   # провайдеры
```

## Деплой на GitHub Pages

1. Залейте проект в репозиторий `school-organizer` на GitHub.
2. **Settings → Pages → Source → GitHub Actions**.
3. Workflow `.github/workflows/deploy.yml` при пуше в `main` соберёт проект с `--base-href /school-organizer/`, скопирует `index.html` в `404.html` (SPA-фоллбек) и опубликует сайт.
4. Демо будет доступно: `https://<username>.github.io/school-organizer/`.

## Чему учит проект

- интеграция Angular-приложения с Telegram WebApp SDK и аккуратный фоллбек вне Telegram;
- адаптация интерфейса под тему Telegram через CSS-переменные;
- управление состоянием на signals и вычисляемые статистики;
- работа с `localStorage` и асинхронным `CloudStorage`;
- реактивные формы с валидацией, модальные окна, нижняя навигация;
- юнит-тесты сервисов без сторонних библиотек.

## Автор

Учебный проект фронтенд-разработчика из Королёва. GitHub: https://github.com/abdurahmon-ai · Telegram: https://t.me/abdurakhmonmuslim
