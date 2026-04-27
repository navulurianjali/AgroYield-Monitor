import { Router, type IRouter } from "express";
import { GetWeatherQueryParams } from "@workspace/api-zod";

const router: IRouter = Router();

const OPEN_WEATHER_BASE = "https://api.openweathermap.org/data/2.5";

interface OWMCurrent {
  name: string;
  weather: { description: string; icon: string }[];
  main: { temp: number; humidity: number };
  wind: { speed: number };
  rain?: { "1h"?: number; "3h"?: number };
  sys: { country?: string };
}

interface OWMForecastEntry {
  dt: number;
  dt_txt: string;
  main: { temp: number; temp_min: number; temp_max: number; humidity: number };
  weather: { description: string; icon: string }[];
  wind: { speed: number };
  rain?: { "3h"?: number };
}

interface OWMForecast {
  list: OWMForecastEntry[];
  city: { name: string; country: string };
}

const DAY_LABELS = [
  "Sun",
  "Mon",
  "Tue",
  "Wed",
  "Thu",
  "Fri",
  "Sat",
];

function summarize(forecast: OWMForecast) {
  const buckets = new Map<
    string,
    {
      temps: number[];
      tempMins: number[];
      tempMaxes: number[];
      humidities: number[];
      winds: number[];
      rains: number[];
      conditions: { description: string; icon: string }[];
    }
  >();

  for (const entry of forecast.list) {
    const date = entry.dt_txt.slice(0, 10);
    const bucket = buckets.get(date) ?? {
      temps: [],
      tempMins: [],
      tempMaxes: [],
      humidities: [],
      winds: [],
      rains: [],
      conditions: [],
    };
    bucket.temps.push(entry.main.temp);
    bucket.tempMins.push(entry.main.temp_min);
    bucket.tempMaxes.push(entry.main.temp_max);
    bucket.humidities.push(entry.main.humidity);
    bucket.winds.push(entry.wind.speed);
    bucket.rains.push(entry.rain?.["3h"] ?? 0);
    if (entry.weather[0]) bucket.conditions.push(entry.weather[0]);
    buckets.set(date, bucket);
  }

  const days = Array.from(buckets.entries())
    .slice(0, 7)
    .map(([date, b]) => {
      const middle = b.conditions[Math.floor(b.conditions.length / 2)] ??
        b.conditions[0] ?? { description: "clear sky", icon: "01d" };
      const dt = new Date(date + "T00:00:00");
      return {
        date,
        label: DAY_LABELS[dt.getUTCDay()] ?? "—",
        tempMin: Math.round(Math.min(...b.tempMins)),
        tempMax: Math.round(Math.max(...b.tempMaxes)),
        rainfall: Math.round(b.rains.reduce((a, c) => a + c, 0) * 10) / 10,
        humidity: Math.round(
          b.humidities.reduce((a, c) => a + c, 0) / b.humidities.length,
        ),
        windSpeed: Math.round(
          (b.winds.reduce((a, c) => a + c, 0) / b.winds.length) * 10,
        ) / 10,
        condition: middle.description,
        icon: middle.icon,
      };
    });

  return days;
}

function buildAlerts(
  current: OWMCurrent,
  days: ReturnType<typeof summarize>,
  crop?: string,
) {
  const alerts: { title: string; message: string; severity: "info" | "warning" | "danger" }[] = [];
  const totalRain = days.reduce((a, d) => a + d.rainfall, 0);
  const heavyRainDay = days.find((d) => d.rainfall >= 25);
  const hotDay = days.find((d) => d.tempMax >= 38);
  const coldDay = days.find((d) => d.tempMin <= 8);
  const windyDay = days.find((d) => d.windSpeed >= 10);

  if (heavyRainDay) {
    alerts.push({
      severity: "warning",
      title: `Heavy rain expected ${heavyRainDay.label}`,
      message: `${heavyRainDay.rainfall} mm rainfall forecast — delay spraying and ensure field drainage${
        crop ? ` for your ${crop}` : ""
      }.`,
    });
  }

  if (hotDay) {
    alerts.push({
      severity: "danger",
      title: `Heat stress risk ${hotDay.label}`,
      message: `Temperatures up to ${hotDay.tempMax}°C — irrigate in the early morning or evening to protect young plants.`,
    });
  }

  if (coldDay) {
    alerts.push({
      severity: "warning",
      title: `Cold dip ${coldDay.label}`,
      message: `Lows near ${coldDay.tempMin}°C — consider mulching to protect roots from cold stress.`,
    });
  }

  if (windyDay) {
    alerts.push({
      severity: "info",
      title: `Strong winds ${windyDay.label}`,
      message: `Wind speeds around ${windyDay.windSpeed} m/s — postpone foliar sprays to avoid drift.`,
    });
  }

  if (totalRain < 5 && days.length >= 3) {
    alerts.push({
      severity: "info",
      title: "Dry week ahead",
      message: `Less than ${Math.round(totalRain)} mm rain forecast over the week — plan supplemental irrigation.`,
    });
  }

  if (alerts.length === 0) {
    alerts.push({
      severity: "info",
      title: "All clear",
      message: "No major weather risks detected for the next 5 days. Keep up the regular field checks.",
    });
  }

  return alerts;
}

router.get("/weather", async (req, res) => {
  const apiKey = process.env.OPENWEATHER_API_KEY;
  if (!apiKey) {
    return res
      .status(500)
      .json({ error: "Weather service is not configured." });
  }

  const parsed = GetWeatherQueryParams.safeParse(req.query);
  if (!parsed.success) {
    return res.status(400).json({ error: "Invalid coordinates." });
  }

  const { lat, lon, crop } = parsed.data;

  try {
    const [currentRes, forecastRes] = await Promise.all([
      fetch(
        `${OPEN_WEATHER_BASE}/weather?lat=${lat}&lon=${lon}&units=metric&appid=${apiKey}`,
      ),
      fetch(
        `${OPEN_WEATHER_BASE}/forecast?lat=${lat}&lon=${lon}&units=metric&appid=${apiKey}`,
      ),
    ]);

    if (!currentRes.ok || !forecastRes.ok) {
      const status = currentRes.ok ? forecastRes.status : currentRes.status;
      return res
        .status(502)
        .json({ error: `Weather provider returned ${status}.` });
    }

    const current = (await currentRes.json()) as OWMCurrent;
    const forecast = (await forecastRes.json()) as OWMForecast;

    const days = summarize(forecast);
    const alerts = buildAlerts(current, days, crop);

    const condition = current.weather[0] ?? {
      description: "clear sky",
      icon: "01d",
    };

    res.json({
      location: `${current.name}${current.sys.country ? ", " + current.sys.country : ""}`,
      current: {
        temp: Math.round(current.main.temp),
        condition: condition.description,
        icon: condition.icon,
        humidity: current.main.humidity,
        windSpeed: Math.round(current.wind.speed * 10) / 10,
        rainfallToday: Math.round(
          ((current.rain?.["1h"] ?? current.rain?.["3h"] ?? 0) as number) * 10,
        ) / 10,
      },
      forecast: days,
      alerts,
    });
    return;
  } catch (error) {
    console.error("getWeather failed", error);
    res.status(500).json({ error: "Failed to fetch weather data." });
    return;
  }
});

export default router;
