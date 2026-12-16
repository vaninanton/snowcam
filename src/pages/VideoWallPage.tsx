import { lazy, Suspense, useEffect, useState } from "react";
import HlsVideo from "@/components/HlsVideo";
import WeatherPlaceholder from "@/components/weather/WeatherPlaceholder";
import { cameras } from "@/data/cameras";

const WeatherWidget = lazy(() => import("@/components/weather/WeatherWidget"));

/** Как часто перечитывать погоду: стена открыта сутками. */
export const WEATHER_REFRESH_MS = 10 * 60 * 1000;

const timeFormat = new Intl.DateTimeFormat("ru-RU", {
  timeZone: "Asia/Almaty",
  hour: "2-digit",
  minute: "2-digit",
});

/** Счётчик, растущий раз в intervalMs. */
function useTick(intervalMs: number): number {
  const [tick, setTick] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => setTick((value) => value + 1), intervalMs);
    return () => clearInterval(timer);
  }, [intervalMs]);
  return tick;
}

function Clock() {
  useTick(1000);
  return (
    <div className="text-center max-md:hidden text-6xl font-extralight tabular-nums text-slate-200">
      {timeFormat.format(new Date())}
    </div>
  );
}

function InfoTile() {
  // Новый key пересоздаёт виджет: он заново читает кэш и идёт в API, только
  // когда кэшу больше 6 часов, так что лимит запросов не расходуется
  const tick = useTick(WEATHER_REFRESH_MS);

  return (
    // Боковых отступов у плитки нет, чтобы полоса прогноза шла от края до
    // края. Отступ получают только блоки виджета над ней
    <div className="flex h-full flex-col justify-center-safe overflow-auto py-2 *:*:not-last:px-4">
      <Clock />
      <Suspense fallback={<WeatherPlaceholder />}>
        <WeatherWidget key={tick} />
      </Suspense>
    </div>
  );
}

/**
 * Камеры и инфоплитка. С md — два столбца на всю высоту экрана (при трёх
 * камерах это квадрат 2×2), на телефоне — одна колонка с кадрами 16:9.
 */
export default function VideoWallPage() {
  return (
    <ul className="grid grid-cols-1 md:h-dvh md:auto-rows-fr md:grid-cols-2">
      {cameras.map((camera) => (
        // С md кадр растягивается на всю ячейку: бокс 16:9 внутри HlsVideo
        // здесь перебивается
        <li
          className="relative min-h-0 min-w-0 md:*:aspect-auto md:*:h-full"
          key={camera.title}
        >
          <HlsVideo
            src={camera.src}
            poster={camera.poster}
            muted
            controls
            playsInline
            autoPlay
          />
        </li>
      ))}
      <li className="min-h-0 min-w-0">
        <InfoTile />
      </li>
    </ul>
  );
}
