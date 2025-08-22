import express, { Application } from "express"
import cookieParser from "cookie-parser";
import { errorMiddleware } from "./middlewares/error.middleware.js";
import authRoutes from "./routes/auth.routes.js";
import appRoutes from "./routes/app.routes.js";
import workflowRoutes from "./routes/workflow.routes.js";
import morgan from "morgan";
const app : Application  = express();
import { env } from "./config/env.config.js";
app.use(express.json());
app.use(cookieParser(env.SIGNED_SECRET));
app.use(express.urlencoded({extended:true}))
app.use(morgan("dev"));
app.use("/api/v1/auth",authRoutes);
app.use("/api/v1/app",appRoutes);
app.use("/api/v1/workflow",workflowRoutes)
app.use(errorMiddleware)
export default app