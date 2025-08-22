import express from "express";
import { createWorkFlow ,getAllWorkflows,getWorkFlowById,updateWorkFlow,deleteWorkFlow} from "../controllers/workflow.controllers.js";
import { authMiddleware } from "../middlewares/auth.middleware.js";
import {createWorkflowSchema,getAllWorkflowSchema,getWorkflowByIdSchema,updateWorkFlowSchema,deleteWorkFlowSchema} from "../validation/workflow.validation.js";
import { validate } from "../middlewares/validate.middleware.js";
import { setUpWebHookSchema,webHookConfigSchema,webHookTestStartSchema} from "../validation/webhook-wizard.validation.js";
import { webHookSetup,webHookConfig,webHookTestStart} from "../controllers/webhook-wizard.controllers.js";
const workflowRoutes = express.Router();
workflowRoutes.use(authMiddleware)
workflowRoutes.post("/create",validate(createWorkflowSchema),createWorkFlow)

workflowRoutes.get("/",validate(getAllWorkflowSchema),getAllWorkflows)

workflowRoutes.get("/:id",validate(getWorkflowByIdSchema),getWorkFlowById)

workflowRoutes.put("/update/:id",validate(updateWorkFlowSchema),updateWorkFlow)

workflowRoutes.delete("/delete/:id",validate(deleteWorkFlowSchema),deleteWorkFlow)


//  webhook-wizard routes
workflowRoutes.post("/:id/trigger/webhook/setup",validate(setUpWebHookSchema),webHookSetup)

workflowRoutes.post("/:id/trigger/webhook/config",validate(webHookConfigSchema),webHookConfig)

workflowRoutes.post("/:id/trigger/webhook/test/start",validate(webHookTestStartSchema),webHookTestStart)

export default workflowRoutes