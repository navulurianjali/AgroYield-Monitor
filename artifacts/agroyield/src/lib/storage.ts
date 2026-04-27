import { PredictionRequest, PredictionResponse } from "@workspace/api-client-react";

export interface Profile {
  name: string;
  phone?: string;
  state: string;
  district: string;
  village: string;
  lang: string;
}

export interface Plot {
  id: string;
  name: string;
  acres: number;
  soilType: "Sandy" | "Clay" | "Loamy";
  crop: string;
}

export interface HistoryEntry {
  id: string;
  createdAt: string;
  input: PredictionRequest;
  output: PredictionResponse;
}

export interface CalcData {
  seedCost: number;
  fertilizerCost: number;
  labourCost: number;
  irrigationCost: number;
  otherCost: number;
  expectedYieldKg: number;
  pricePerKg: number;
}

export interface WeatherCoords {
  lat: number;
  lon: number;
  label?: string;
}

const PREFIX = "agroyield:";

export const storage = {
  getLang: (): string => localStorage.getItem(`${PREFIX}lang`) || "en",
  setLang: (lang: string) => localStorage.setItem(`${PREFIX}lang`, lang),

  getProfile: (): Profile | null => {
    const data = localStorage.getItem(`${PREFIX}profile`);
    return data ? JSON.parse(data) : null;
  },
  setProfile: (profile: Profile) => localStorage.setItem(`${PREFIX}profile`, JSON.stringify(profile)),

  getPlots: (): Plot[] => {
    const data = localStorage.getItem(`${PREFIX}plots`);
    return data ? JSON.parse(data) : [];
  },
  setPlots: (plots: Plot[]) => localStorage.setItem(`${PREFIX}plots`, JSON.stringify(plots)),

  getHistory: (): HistoryEntry[] => {
    const data = localStorage.getItem(`${PREFIX}history`);
    return data ? JSON.parse(data) : [];
  },
  addHistory: (entry: HistoryEntry) => {
    const history = storage.getHistory();
    history.unshift(entry);
    if (history.length > 50) history.pop();
    localStorage.setItem(`${PREFIX}history`, JSON.stringify(history));
  },

  getLastCalc: (): CalcData | null => {
    const data = localStorage.getItem(`${PREFIX}lastCalc`);
    return data ? JSON.parse(data) : null;
  },
  setLastCalc: (calc: CalcData) => localStorage.setItem(`${PREFIX}lastCalc`, JSON.stringify(calc)),

  getLastWeatherCoords: (): WeatherCoords | null => {
    const data = localStorage.getItem(`${PREFIX}lastWeatherCoords`);
    return data ? JSON.parse(data) : null;
  },
  setLastWeatherCoords: (coords: WeatherCoords) => localStorage.setItem(`${PREFIX}lastWeatherCoords`, JSON.stringify(coords)),
};
