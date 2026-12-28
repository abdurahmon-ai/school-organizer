import { TestBed } from '@angular/core/testing';
import { TelegramService } from './telegram.service';

describe('TelegramService', () => {
  it('works outside Telegram', () => {
    TestBed.configureTestingModule({});
    const service = TestBed.inject(TelegramService);

    expect(service.available).toBe(false);
    expect(service.cloudAvailable).toBe(false);
    expect(service.user()).toBeNull();
  });

  it('falls back gracefully when cloud storage is unavailable', async () => {
    TestBed.configureTestingModule({});
    const service = TestBed.inject(TelegramService);

    expect(await service.getCloud('key')).toBeNull();
    expect(() => service.setCloud('key', 'value')).not.toThrow();
    expect(() => service.haptic('success')).not.toThrow();
    expect(service.configureMainButton('Кнопка', () => undefined)).toBeTypeOf('function');
  });
});
