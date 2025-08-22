import express from "express";
import { addApp,addTrigger ,getAllTrigger,addActions,getAllActions,getAllApps} from "../controllers/app.controllers.js";
import { validate } from "../middlewares/validate.middleware.js";
import { authMiddleware } from "../middlewares/auth.middleware.js";
import { appSchema,addTriggerSchema,getAllTriggerSchema,addActionsSchema,getAllActionsSchema} from "../validation/app.validator.js";
import app from "../app.js";
const appRoutes = express.Router();
appRoutes.use(authMiddleware)
appRoutes.post("/add",validate(appSchema),addApp)
appRoutes.get("/",getAllApps)
appRoutes.post("/add-trigger",validate(addTriggerSchema),addTrigger)
appRoutes.get("/triggers/:appId",validate(getAllTriggerSchema),getAllTrigger)
appRoutes.post("/add-action",validate(addActionsSchema),addActions)
appRoutes.get("/actions/:appId",validate(getAllActionsSchema),getAllActions)
export default appRoutes
