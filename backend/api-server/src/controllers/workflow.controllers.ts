import { Request,Response } from "express"
import { asyncHandler } from "../utils/asyncHandler.js";
import prisma from "../config/prisma.js";
import { apiResponse } from "../utils/apiResponse.js";
import { ApiError } from "../utils/ApiError.js";
import { StatusCodes } from "http-status-codes";
import { tr } from "zod/locales";

export const createWorkFlow = asyncHandler(async(req:Request,res:Response)=>{
    const {name,description} = req.body;
    const ownerId = req.user;
    if(!ownerId){
        throw new ApiError("User not found",StatusCodes.NOT_FOUND);
    }
    const newWorkflow = await prisma.workflow.create({
        data :{
            name,
            description:description ?? null,
            ownerId:ownerId 
        }
    })
    return res.status(StatusCodes.CREATED).json(apiResponse({
        message:`Workflow added successfully`,
        statusCode : StatusCodes.CREATED,
        data : newWorkflow
       }))
})

export const getAllWorkflows = asyncHandler(async(req:Request,res:Response)=>{
    const {cursor,limit} = req.query;
   const ownerId = req.user;
   if(!ownerId){
       throw new ApiError("User not found",StatusCodes.NOT_FOUND);
   }
   const take = limit ? Math.min(Number(limit),100):10;
   const skip  = cursor ? 1 : 0
   const workflow = await prisma.workflow.findMany({
       where:{
           ownerId:ownerId
       },
       cursor : cursor ? {
          id : cursor as string
       } : undefined,
       take,
       skip,
       orderBy :{
          createdAt : "desc"
       },
       include : {
           trigger : true,
           _count :{
             select :{
                steps : true,
                runs    : true
             }
           }
       } 
   })
   const nextCusor  = workflow.length > 0 ? workflow[workflow.length-1].id:null
   const hasMore = workflow.length === take;

    return res.status(StatusCodes.OK).json(apiResponse({
        data : {
            workflow : workflow,
            pagination : {
                nextCusor,
                hasMore
            }
        },
        message:`Workflows fetched successfully`,
        statusCode : StatusCodes.OK
    }))
})


export const getWorkFlowById = asyncHandler(async(req:Request,res:Response)=>{
    const {id} = req.params;
    const workflow = await prisma.workflow.findUnique({
        where :{
            id : id
        },
        include:{
            trigger:{
                include:{
                    webhook : true,
                    app: true,
                    appTrigger : true,
                }
            },
            steps : true,
        }
    })
    if(!workflow){
        throw new ApiError("Workflow not found",StatusCodes.NOT_FOUND);
    }
    return res.status(StatusCodes.OK).json(apiResponse({
        data : workflow,
        message:`Workflow fetched successfully`,
        statusCode : StatusCodes.OK
    }))
})


export const updateWorkFlow = asyncHandler(async(req:Request,res:Response)=>{
     const {id} = req.params;
     const {name,description,status} = req.body;
     const data: any = {};
     if (name !== undefined) data.name = name;
     if (description !== undefined) data.description = description; // allow null to clear
     if (status !== undefined) data.status = status;
   
     const workflow = await prisma.workflow.update({
       where: { id },
       data,
     });
     return res.status(StatusCodes.OK).json(apiResponse({
        data : workflow,
        message:`Workflow updated successfully`,
        statusCode : StatusCodes.OK
    }))
})

export const deleteWorkFlow = asyncHandler(async(req:Request,res:Response)=>{
    const {id} = req.params;
    const workflow = await prisma.workflow.findUnique({
        where :{
            id : id
        }
    })
    if(!workflow){
        throw new ApiError("Workflow not found",StatusCodes.NOT_FOUND);
    }
    const deletedWorkflow = await prisma.workflow.delete({
        where :{
            id : id
        }
    })
    if(!deletedWorkflow){
        throw new ApiError("Error deleting workflow",StatusCodes.INTERNAL_SERVER_ERROR);
    }
    return res.status(StatusCodes.OK).json(apiResponse({
        data : deletedWorkflow,
        message:`Workflow deleted successfully`,
        statusCode : StatusCodes.OK
    }))
})