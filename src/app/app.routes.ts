import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'today' },
  {
    path: 'today',
    title: 'Сегодня — Школьный органайзер',
    loadComponent: () => import('./pages/today/today').then((m) => m.TodayPage),
  },
  {
    path: 'schedule',
    title: 'Расписание — Школьный органайзер',
    loadComponent: () => import('./pages/schedule/schedule').then((m) => m.SchedulePage),
  },
  {
    path: 'homework',
    title: 'Домашние задания — Школьный органайзер',
    loadComponent: () => import('./pages/homework/homework').then((m) => m.HomeworkPage),
  },
  {
    path: 'settings',
    title: 'Настройки — Школьный органайзер',
    loadComponent: () => import('./pages/settings/settings').then((m) => m.SettingsPage),
  },
  { path: '**', redirectTo: 'today' },
];
