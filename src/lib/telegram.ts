/** Часть Mini Apps SDK, которой пользуется сайт. */
export interface TelegramWebApp {
  ready(): void;
  isVersionAtLeast(version: string): boolean;
  addToHomeScreen(): void;
  checkHomeScreenStatus(callback: (status: string) => void): void;
}

declare global {
  interface Window {
    Telegram?: { WebApp?: TelegramWebApp };
  }
}

export const TELEGRAM_SDK_URL = "https://telegram.org/js/telegram-web-app.js";

/**
 * Открыт ли сайт мини-приложением: Telegram передаёт параметры запуска в hash.
 * После перезагрузки страницы их может не быть, поэтому смотрим и на SDK.
 */
export function isTelegram(): boolean {
  return (
    window.location.hash.includes("tgWebApp") ||
    window.Telegram?.WebApp !== undefined
  );
}

let loading: Promise<TelegramWebApp | null> | null = null;

/**
 * SDK подгружается только внутри Telegram, чтобы обычные посетители не тянули
 * чужой скрипт. Вне Telegram и при сбое загрузки — null.
 */
export function loadTelegram(): Promise<TelegramWebApp | null> {
  if (!isTelegram()) return Promise.resolve(null);
  if (window.Telegram?.WebApp) {
    return Promise.resolve(window.Telegram.WebApp);
  }

  loading ??= new Promise((resolve) => {
    const script = document.createElement("script");
    script.src = TELEGRAM_SDK_URL;
    script.onload = () => {
      const webApp = window.Telegram?.WebApp ?? null;
      webApp?.ready();
      resolve(webApp);
    };
    script.onerror = () => resolve(null);
    document.head.append(script);
  });
  return loading;
}
