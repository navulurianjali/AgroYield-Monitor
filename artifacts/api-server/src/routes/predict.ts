import { Router, type IRouter } from "express";
import { PredictYieldBody, PredictYieldResponse } from "@workspace/api-zod";

const router: IRouter = Router();

router.post("/predict", (req, res) => {
  const parseResult = PredictYieldBody.safeParse(req.body);
  if (!parseResult.success) {
    return res.status(400).json({
      error: "Invalid input",
      details: parseResult.error.issues,
    });
  }

  const { crop, area, soilType, rainfall, temperature } = parseResult.data;

  const baseYield = area * 100;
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

  let message: "Good conditions" | "Moderate conditions" | "Poor conditions";
  let score: number;
  if (bonusCount >= 2) {
    message = "Good conditions";
    score = bonusCount === 3 ? 95 : 80;
  } else if (bonusCount === 1) {
    message = "Moderate conditions";
    score = 60;
  } else {
    message = "Poor conditions";
    score = 35;
  }

  const response = PredictYieldResponse.parse({
    predictedYield,
    message,
    score,
    crop,
    area,
    breakdown: {
      baseYield: Math.round(baseYield),
      rainfallBonus: Math.round(rainfallBonus),
      soilBonus: Math.round(soilBonus),
      temperatureBonus: Math.round(temperatureBonus),
    },
  });

  res.json(response);
});

export default router;
