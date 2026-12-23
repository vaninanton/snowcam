import { createSnowCamApp } from "./createApp";
import AddToHomescreen from "./components/AddToHomescreen";
import HomePage from "./pages/HomePage";
import { loadTelegram } from "./lib/telegram";
import splashImage from "./splashscreen.png";

// Открыт мини-приложением — сообщаем Telegram, что страница готова
void loadTelegram();

createSnowCamApp(
  <>
    <HomePage />
    <AddToHomescreen />
  </>,
  { splashImage },
);
