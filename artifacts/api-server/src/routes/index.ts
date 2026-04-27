import { Router, type IRouter } from "express";
import healthRouter from "./health";
import predictRouter from "./predict";
import weatherRouter from "./weather";
import anthropicRouter from "./anthropic";

const router: IRouter = Router();

router.use(healthRouter);
router.use(predictRouter);
router.use(weatherRouter);
router.use("/anthropic", anthropicRouter);

export default router;
