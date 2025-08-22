import { apiResponse } from "../utils/apiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { Request,Response } from "express";
import prisma from "../config/prisma.js";
import { StatusCodes } from "http-status-codes";
export const addApp = asyncHandler(async(req:Request,res:Response)=>{
       const {name,slug,description,logoUrl} = req.body;
       const existingApp = await prisma.app.findUnique({
        where:{
            slug : slug
        }
       })
       if(existingApp){
        throw new ApiError("App already exists",StatusCodes.CONFLICT);
       }
       const newApp = await prisma.app.create({
        data:{
            name,
            slug,
            description:description ?? null,
            logoUrl:logoUrl ?? null
        }
       })
       return res.status(StatusCodes.CREATED).json(apiResponse({
        message:`App added successfully`,
        statusCode : StatusCodes.CREATED,
        data : newApp
       }))
})
export const getAllApps = asyncHandler(async(req:Request,res:Response)=>{
    const apps = await prisma.app.findMany();
    return res.status(StatusCodes.OK).json(apiResponse({
        message:`Apps fetched successfully`,
        statusCode : StatusCodes.OK,
        data : apps
    }))
})
export const addTrigger = asyncHandler(async(req:Request,res:Response)=>{
    const {appId,key,name,description,configSchema} = req.body
    const app = await prisma.app.findUnique({
        where :{
            id : appId
        }
    })
    if(!app){
        throw new ApiError("App not found",StatusCodes.NOT_FOUND);
    }
    const existingTrigger  = await prisma.appTrigger.findUnique({
       where:{
         appId_key :{
            appId,
            key
         }
       }
    })
    if(existingTrigger){
        throw new ApiError("Trigger already exists",StatusCodes.CONFLICT);
    }
    const newTrigger = await prisma.appTrigger.create({
        data :{
            appId:appId,
            key:key,
            name:name,
            description:description ?? null,
            configSchema:configSchema
        }
    })
    return res.status(StatusCodes.CREATED).json({
        message:`Trigger added successfully`,
        statusCode : StatusCodes.CREATED,
        data : newTrigger   
    })
}) 

export const getAllTrigger = asyncHandler(async(req:Request,res:Response)=>{
    const {appId} = req.params;
    const triggers = await prisma.appTrigger.findMany({
        where :{
            appId
        }
    })
    return res.status(StatusCodes.OK).json({
        message:`Triggers fetched successfully`,
        statusCode : StatusCodes.OK,
        data : triggers
    })
})

export const addActions = asyncHandler(async(req:Request,res:Response)=>{
    const {appId,key,name,description,configSchema} = req.body
    const app = await prisma.app.findUnique({
        where :{
            id : appId
        }
    })
    if(!app){
        throw new ApiError("App not found",StatusCodes.NOT_FOUND);
    }
    const existingAction  = await prisma.appAction.findUnique({
       where:{
         appId_key :{
            appId,
            key
         }
       }
    })
    if(existingAction){
        throw new ApiError("Action already exists",StatusCodes.CONFLICT);
    }
    const newAction = await prisma.appAction.create({
        data :{
            appId:appId,
            key:key,
            name:name,
            description:description ?? null,
            configSchema:configSchema
        }
    })
    if(!newAction){
        throw new ApiError("Error adding action",StatusCodes.INTERNAL_SERVER_ERROR);
    }
    return res.status(StatusCodes.CREATED).json(apiResponse({
        data : newAction,
        message:`Action added successfully`,
        statusCode : StatusCodes.CREATED    
    }))
})

export const getAllActions = asyncHandler(async(req:Request,res:Response)=>{
    const {appId} = req.params;
    const actions = await prisma.appAction.findMany({
        where :{
            appId
        }
    })
    return res.status(StatusCodes.OK).json(apiResponse({
        data : actions,
        message:`Actions fetched successfully`,
        statusCode : StatusCodes.OK
    }))
})