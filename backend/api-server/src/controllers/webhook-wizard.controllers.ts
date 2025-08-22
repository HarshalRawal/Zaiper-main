import { Request, Response } from "express";
import { asyncHandler } from "../utils/asyncHandler.js";
import prisma from "../config/prisma.js";
import { ApiError } from "../utils/ApiError.js";
import { StatusCodes } from "http-status-codes";
import { generateRandomSlug } from "../utils/token.utils.js";
import { apiResponse } from "../utils/apiResponse.js";
import { env } from "../config/env.config.js";
import crypto from "crypto";

export const webHookSetup = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;

  const workflow = await prisma.workflow.findUnique({
    where: { id },
    include: {
      trigger: {
        include: { webhook: true },
      },
    },
  });

  if (!workflow) {
    throw new ApiError("Workflow not found", StatusCodes.NOT_FOUND);
  }

  // 1) Create trigger if missing, or convert to generic WEBHOOK if different type
  let trigger = workflow.trigger;

  if (!trigger) {
    trigger = await prisma.trigger.create({
      data: {
        workflowId: workflow.id,
        type: "WEBHOOK",
        key: "incoming_webhook",
        config: {
          wizard: { setUpDone: false, configDone: false, testMode: false },
        },
      },
      include: { webhook: true },
    });
  } else if (trigger.type !== "WEBHOOK") {
    trigger = await prisma.trigger.update({
      where: { id: trigger.id },
      data: {
        type: "WEBHOOK",
        key: "incoming_webhook",
        appId: null,
        appTriggerId: null,
        config: {
          wizard: { setUpDone: false, configDone: false, testMode: false },
        },
      },
      include: { webhook: true },
    });
  }

  // 2) Provision WebhookEndpoint if missing
  if (!trigger.webhook) {
    const publicPath = generateRandomSlug(12); // short URL slug
    const secret = crypto.randomBytes(48).toString("base64url"); // strong secret

    const newEndpoint = await prisma.webhookEndpoint.create({
      data: {
        triggerId: trigger.id,
        publicPath,
        secret,
      },
    });

    if (!newEndpoint) {
      throw new ApiError("Error creating webhook endpoint", StatusCodes.INTERNAL_SERVER_ERROR);
    }

    // refresh trigger with webhook
    trigger = await prisma.trigger.findUnique({
      where: { id: trigger.id },
      include: { webhook: true },
    }) as typeof trigger;
  }

  // 3) Mark wizard.setupDone = true (update inside the JSON config)
  const prevCfg = (trigger.config as Record<string, any>) ?? {};
  const updatedTrigger = await prisma.trigger.update({
    where: { id: trigger.id },
    data: {
      config: {
        ...prevCfg,
        wizard: {
          ...(prevCfg.wizard ?? {}),
          setUpDone: true,
          configDone: prevCfg.wizard?.configDone ?? false,
          testMode: prevCfg.wizard?.testMode ?? false,
        },
      },
    },
    include: { webhook: true },
  });

  return res.status(StatusCodes.OK).json(
    apiResponse({
      data: {
        trigger: updatedTrigger,
        webHookUrl: `${env.WEBHOOK_BASE_URL}/${updatedTrigger.webhook?.publicPath}`,
        webHookSecret: updatedTrigger.webhook?.secret,
      },
      message: "Workflow webhook setup completed successfully",
      statusCode: StatusCodes.OK,
    })
  );
});

export const webHookConfig = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;
  const { payloadSchema, hmac, response } = req.body;
 

  const trigger = await prisma.trigger.findUnique({
    where: { id },
    include: { webhook: true },
  });

  if (!trigger || trigger.type !== "WEBHOOK") {
    throw new ApiError("Webhook trigger not found", StatusCodes.NOT_FOUND);
  }

  const prevCfg = (trigger.config as Record<string, any>) ?? {};

  const nextCfg: Record<string, any> = { ...prevCfg };
   
  nextCfg.payloadSchema = payloadSchema;
  nextCfg.hmac = hmac;
  nextCfg.response = response;

  nextCfg.wizard = {
    ...(prevCfg.wizard),
    configDone: true,
    setUpDone: (prevCfg.wizard ?? {}).setUpDone ?? true,
    testMode: (prevCfg.wizard ?? {}).testMode ?? false,
  };

  // Persist
  const updated = await prisma.trigger.update({
    where: { id: trigger.id },
    data: { config: nextCfg },
    include: { webhook: true },
  });

  return res.status(StatusCodes.OK).json(
    apiResponse({
      message: `Webhook config updated successfully`,
      statusCode: StatusCodes.OK,
      data: updated,
    })
  );
})

export const webHookTestStart = asyncHandler(async(req:Request,res:Response)=>{
   const {id}  = req.params;
   const trigger = await prisma.trigger.findUnique({
       where :{
           id : id
       }
   })
   if(!trigger || trigger.type != "WEBHOOK"){
       throw new ApiError("Trigger not found",StatusCodes.NOT_FOUND);
   }
   const previousConfig = trigger.config as Record<string,any>;
   const hmac = previousConfig.hmac
   const updatedTrigger = await prisma.trigger.update({
     where :{
       id : trigger.id
     },
     data : {
      config : {
        ...previousConfig,
        wizard : {
          ...previousConfig.wizard,
          testMode : true,
          lastSample: null,
          lastSampleAt : null
        }
      }
     },
     include : {
       webhook : true
     }
   })
   return res.status(StatusCodes.OK).json(apiResponse({
     message : "Test mode enabled successfully",
     statusCode : StatusCodes.OK,
     data : {
        triggerId : updatedTrigger.id,
        callBackUrl : `${env.WEBHOOK_BASE_URL}/${updatedTrigger.webhook?.publicPath}`,
        expectedHeader : {
             signatureHeader:hmac.header,
             timestampHeader:hmac.timestampHeader
        },
        verification : {
           algo : hmac.algo,
           toleranceSec: hmac.toleranceSec
        },
        wizard : (updatedTrigger.config as any).wizard,
     }
   }))
})
