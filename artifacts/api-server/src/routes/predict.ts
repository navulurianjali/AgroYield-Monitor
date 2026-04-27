import { Router, type IRouter } from "express";
import { PredictYieldBody, PredictYieldResponse } from "@workspace/api-zod";

const router: IRouter = Router();

const SUPPORTED_CROPS = ["Rice", "Wheat", "Maize", "Cotton"] as const;
type Crop = (typeof SUPPORTED_CROPS)[number];
type Soil = "Sandy" | "Clay" | "Loamy";

interface CropProfile {
  cropFactor: number;
  idealRainfallMin: number;
  idealRainfallMax: number;
  idealTempMin: number;
  idealTempMax: number;
}

const CROP_PROFILES: Record<Crop, CropProfile> = {
  Rice: { cropFactor: 1.1, idealRainfallMin: 200, idealRainfallMax: 400, idealTempMin: 22, idealTempMax: 32 },
  Wheat: { cropFactor: 0.95, idealRainfallMin: 100, idealRainfallMax: 250, idealTempMin: 15, idealTempMax: 25 },
  Maize: { cropFactor: 1.0, idealRainfallMin: 150, idealRainfallMax: 300, idealTempMin: 20, idealTempMax: 30 },
  Cotton: { cropFactor: 0.9, idealRainfallMin: 100, idealRainfallMax: 200, idealTempMin: 24, idealTempMax: 32 },
};

interface YieldComputation {
  predictedYield: number;
  baseYield: number;
  rainfallBonus: number;
  soilBonus: number;
  temperatureBonus: number;
  bonusCount: number;
}

function computeYield(
  crop: Crop,
  area: number,
  soilType: Soil,
  rainfall: number,
  temperature: number,
): YieldComputation {
  const profile = CROP_PROFILES[crop];
  const baseYield = area * 100 * profile.cropFactor;

  const rainfallBonus = rainfall > 200 ? baseYield * 0.2 : 0;
  const soilBonus = soilType === "Loamy" ? baseYield * 0.15 : 0;
  const temperatureBonus =
    temperature >= 20 && temperature <= 30 ? baseYield * 0.1 : 0;

  const predictedYield = Math.round(
    baseYield + rainfallBonus + soilBonus + temperatureBonus,
  );

  let bonusCount = 0;
  if (rainfallBonus > 0) bonusCount += 1;
  if (soilBonus > 0) bonusCount += 1;
  if (temperatureBonus > 0) bonusCount += 1;

  return {
    predictedYield,
    baseYield,
    rainfallBonus,
    soilBonus,
    temperatureBonus,
    bonusCount,
  };
}

function ratesoilQuality(
  soilType: Soil,
  crop: Crop,
): "Excellent" | "Good" | "Average" | "Poor" {
  if (soilType === "Loamy") return "Excellent";
  if (soilType === "Clay") {
    return crop === "Rice" ? "Good" : "Average";
  }
  // Sandy
  return crop === "Cotton" ? "Average" : "Poor";
}

function rateWeather(
  rainfall: number,
  temperature: number,
  crop: Crop,
): "Favorable" | "Moderate" | "Harsh" {
  const profile = CROP_PROFILES[crop];
  const rainOk =
    rainfall >= profile.idealRainfallMin && rainfall <= profile.idealRainfallMax;
  const tempOk =
    temperature >= profile.idealTempMin && temperature <= profile.idealTempMax;
  if (rainOk && tempOk) return "Favorable";
  if (rainOk || tempOk) return "Moderate";
  return "Harsh";
}

function pickRecommendedCrop(
  soilType: Soil,
  rainfall: number,
  temperature: number,
): Crop {
  let best: Crop = "Maize";
  let bestScore = -Infinity;
  for (const candidate of SUPPORTED_CROPS) {
    const profile = CROP_PROFILES[candidate];
    let score = 0;
    if (
      rainfall >= profile.idealRainfallMin &&
      rainfall <= profile.idealRainfallMax
    ) {
      score += 2;
    } else {
      const distance = Math.min(
        Math.abs(rainfall - profile.idealRainfallMin),
        Math.abs(rainfall - profile.idealRainfallMax),
      );
      score -= distance / 100;
    }
    if (
      temperature >= profile.idealTempMin &&
      temperature <= profile.idealTempMax
    ) {
      score += 2;
    } else {
      const distance = Math.min(
        Math.abs(temperature - profile.idealTempMin),
        Math.abs(temperature - profile.idealTempMax),
      );
      score -= distance / 5;
    }
    if (soilType === "Loamy") score += 1;
    if (soilType === "Clay" && candidate === "Rice") score += 1.5;
    if (soilType === "Sandy" && candidate === "Cotton") score += 1;
    if (score > bestScore) {
      bestScore = score;
      best = candidate;
    }
  }
  return best;
}

function buildSuggestion(
  crop: Crop,
  soilType: Soil,
  rainfall: number,
  temperature: number,
  weather: "Favorable" | "Moderate" | "Harsh",
): string {
  if (weather === "Favorable") {
    return `Conditions are well aligned for ${crop}. Maintain consistent irrigation and monitor pests weekly to lock in yield.`;
  }
  if (soilType === "Sandy") {
    return `Sandy soil drains fast — apply organic compost and split fertilizer doses to support ${crop} through the season.`;
  }
  if (soilType === "Clay") {
    return `Clay soil holds water — improve drainage with raised beds or gypsum to prevent root stress in your ${crop} field.`;
  }
  if (rainfall < 100) {
    return `Rainfall is below ideal for ${crop}. Plan supplemental irrigation every 4-5 days during critical growth stages.`;
  }
  return `Adjust planting density and watch the forecast — ${crop} responds well to small, consistent interventions in moderate weather.`;
}

function buildImprovementTip(
  crop: Crop,
  soilType: Soil,
  rainfall: number,
  temperature: number,
): string {
  const profile = CROP_PROFILES[crop];
  if (rainfall < profile.idealRainfallMin) {
    return `Increase irrigation: ${crop} performs best between ${profile.idealRainfallMin}-${profile.idealRainfallMax} mm of rainfall.`;
  }
  if (rainfall > profile.idealRainfallMax) {
    return `Improve drainage: rainfall is above the ideal window for ${crop} — excess water can rot roots.`;
  }
  if (temperature < profile.idealTempMin) {
    return `Consider mulching or row covers — temperatures are below ${profile.idealTempMin}°C, slowing ${crop} growth.`;
  }
  if (temperature > profile.idealTempMax) {
    return `Use shade nets or evening irrigation — heat above ${profile.idealTempMax}°C can stress ${crop}.`;
  }
  if (soilType !== "Loamy") {
    return `Loamy soil is ideal for ${crop}. Mix compost into your ${soilType.toLowerCase()} soil to boost yield by up to 15%.`;
  }
  return `Add a balanced NPK top-dressing at the flowering stage to push ${crop} yield even higher.`;
}

router.post("/predict", (req, res) => {
  const parseResult = PredictYieldBody.safeParse(req.body);
  if (!parseResult.success) {
    return res.status(400).json({
      error: "Invalid input",
      details: parseResult.error.issues,
    });
  }

  const { crop, area, soilType, rainfall, temperature } = parseResult.data;

  const main = computeYield(
    crop as Crop,
    area,
    soilType as Soil,
    rainfall,
    temperature,
  );

  let message: "Good conditions" | "Moderate conditions" | "Poor conditions";
  let score: number;
  if (main.bonusCount >= 2) {
    message = "Good conditions";
    score = main.bonusCount === 3 ? 95 : 80;
  } else if (main.bonusCount === 1) {
    message = "Moderate conditions";
    score = 60;
  } else {
    message = "Poor conditions";
    score = 35;
  }

  const soilQualityStatus = ratesoilQuality(soilType as Soil, crop as Crop);
  const weatherCondition = rateWeather(rainfall, temperature, crop as Crop);

  let riskLevel: "Low" | "Medium" | "High";
  if (score >= 80 && weatherCondition === "Favorable") {
    riskLevel = "Low";
  } else if (score >= 60 || weatherCondition === "Moderate") {
    riskLevel = "Medium";
  } else {
    riskLevel = "High";
  }

  const recommendedCrop = pickRecommendedCrop(
    soilType as Soil,
    rainfall,
    temperature,
  );
  const farmingSuggestion = buildSuggestion(
    crop as Crop,
    soilType as Soil,
    rainfall,
    temperature,
    weatherCondition,
  );
  const improvementTip = buildImprovementTip(
    crop as Crop,
    soilType as Soil,
    rainfall,
    temperature,
  );

  const rainfallSweep = [50, 100, 150, 200, 250, 300, 350, 400];
  const yieldVsRainfall = rainfallSweep.map((r) => ({
    rainfall: r,
    yield: computeYield(
      crop as Crop,
      area,
      soilType as Soil,
      r,
      temperature,
    ).predictedYield,
  }));

  const cropComparison = SUPPORTED_CROPS.map((c) => ({
    crop: c,
    yield: computeYield(c, area, soilType as Soil, rainfall, temperature)
      .predictedYield,
  }));

  const response = PredictYieldResponse.parse({
    predictedYield: main.predictedYield,
    message,
    score,
    crop,
    area,
    breakdown: {
      baseYield: Math.round(main.baseYield),
      rainfallBonus: Math.round(main.rainfallBonus),
      soilBonus: Math.round(main.soilBonus),
      temperatureBonus: Math.round(main.temperatureBonus),
    },
    soilQualityStatus,
    weatherCondition,
    riskLevel,
    recommendedCrop,
    farmingSuggestion,
    improvementTip,
    yieldVsRainfall,
    cropComparison,
  });

  res.json(response);
  return;
});

export default router;
