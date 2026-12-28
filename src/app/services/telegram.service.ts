import { Injectable, effect, signal } from '@angular/core';

export interface TelegramUser {
  id?: number;
  first_name?: string;
  last_name?: string;
  username?: string;
}

interface CloudStorageLike {
  getItem(key: string, callback: (error: unknown, value: string | null) => void): void;
  setItem(key: string, value: string, callback?: (error: unknown, success: boolean) => void): void;
}

interface MainButtonLike {
  setText(text: string): void;
  show(): void;
  hide(): void;
  onClick(callback: () => void): void;
  offClick?(callback: () => void): void;
}

interface WebAppLike {
  ready(): void;
  expand(): void;
  initData?: string;
  initDataUnsafe?: { user?: TelegramUser };
  themeParams?: Record<string, string>;
  colorScheme?: string;
  version?: string;
  isVersionAtLeast?(version: string): boolean;
  CloudStorage?: CloudStorageLike;
  MainButton?: MainButtonLike;
  HapticFeedback?: {
    impactOccurred(style: string): void;
    notificationOccurred(type: string): void;
    selectionChanged(): void;
  };
  disableVerticalSwipes?(): void;
}

declare global {
  interface Window {
    Telegram?: { WebApp?: WebAppLike };
  }
}

function detectWebApp(): WebAppLike | undefined {
  if (typeof window === 'undefined') {
    return undefined;
  }
  const app = window.Telegram?.WebApp;
  if (!app || !app.initData) {
    return undefined;
  }
  return app;
}

@Injectable({ providedIn: 'root' })
export class TelegramService {
  private readonly app: WebAppLike | undefined = detectWebApp();

  readonly available = Boolean(this.app);
  readonly cloudAvailable = Boolean(this.app && this.supports('6.1') && this.app.CloudStorage);
  readonly user = signal<TelegramUser | null>(this.app?.initDataUnsafe?.user ?? null);
  readonly colorScheme = signal<'light' | 'dark'>(
    this.app?.colorScheme === 'dark' ? 'dark' : 'light',
  );
  readonly themeParams = signal<Record<string, string>>({ ...(this.app?.themeParams ?? {}) });

  constructor() {
    if (this.app) {
      try {
        this.app.ready();
        this.app.expand();
        if (this.supports('7.7')) {
          this.app.disableVerticalSwipes?.();
        }
      } catch {
        this.colorScheme.update((value) => value);
      }
    }

    effect(() => {
      applyTheme(this.colorScheme(), this.themeParams());
    });
  }

  private supports(version: string): boolean {
    if (!this.app) {
      return false;
    }
    if (typeof this.app.isVersionAtLeast === 'function') {
      return this.app.isVersionAtLeast(version);
    }
    return Number.parseFloat(this.app.version ?? '6.0') >= Number.parseFloat(version);
  }

  haptic(kind: 'light' | 'success' | 'error' | 'warning' = 'light'): void {
    if (!this.app || !this.supports('6.1') || !this.app.HapticFeedback) {
      return;
    }
    try {
      if (kind === 'light') {
        this.app.HapticFeedback.impactOccurred('light');
      } else {
        this.app.HapticFeedback.notificationOccurred(kind);
      }
    } catch {
      return;
    }
  }

  async getCloud(key: string): Promise<string | null> {
    const storage = this.app?.CloudStorage;
    if (!this.cloudAvailable || !storage) {
      return null;
    }
    return new Promise((resolve) => {
      const timer = setTimeout(() => resolve(null), 2500);
      try {
        storage.getItem(key, (error, value) => {
          clearTimeout(timer);
          resolve(error ? null : (value ?? null));
        });
      } catch {
        clearTimeout(timer);
        resolve(null);
      }
    });
  }

  setCloud(key: string, value: string): void {
    if (!this.cloudAvailable) {
      return;
    }
    try {
      this.app?.CloudStorage?.setItem(key, value, () => undefined);
    } catch {
      return;
    }
  }

  configureMainButton(text: string, handler: () => void): () => void {
    const button = this.app?.MainButton;
    if (!this.available || !button) {
      return () => undefined;
    }
    button.setText(text);
    button.onClick(handler);
    button.show();
    return () => {
      button.offClick?.(handler);
      button.hide();
    };
  }

  setMainButtonVisible(visible: boolean): void {
    const button = this.app?.MainButton;
    if (!this.available || !button) {
      return;
    }
    if (visible) {
      button.show();
    } else {
      button.hide();
    }
  }
}

function applyTheme(scheme: 'light' | 'dark', params: Record<string, string>): void {
  if (typeof document === 'undefined') {
    return;
  }
  const root = document.documentElement;
  root.dataset['theme'] = scheme;
  for (const [key, value] of Object.entries(params)) {
    if (typeof value === 'string') {
      root.style.setProperty(`--tg-theme-${key.replace(/_/g, '-')}`, value);
    }
  }
}
