import { asyncHandler } from "../utils/asyncHandler.js";
import { apiResponse } from "../utils/apiResponse.js";
import { ApiError } from "../utils/ApiError.js";
import prisma from "../config/prisma.js";
import { Request, Response } from "express";
import { comparePassword, hashPassword } from "../utils/hashPassword.utils.js";
import { generateAccessToken, generateRefreshToken } from "../utils/token.utils.js";
import { StatusCodes } from "http-status-codes";

export const register = asyncHandler(async(req:Request,res:Response)=>{
    const {name , email , password} = req.body;
    const existingUser = await prisma.user.findUnique({
        where:{
            email : email
        },
        select:{
            name : true,
            email: true,
        }
    })
    if(existingUser){
        throw new ApiError("Email already exists",StatusCodes.CONFLICT);
    }
    const hashedPassword = await hashPassword(password);

    if(!hashedPassword){
        throw new ApiError(`Error hashing the passsword`,500);
    }
    const newUser = await prisma.user.create({
        data:{
            email:email,
             name:name,
             password:hashedPassword
        },
        select :{
         id : true,
         email:true,
         name:true
        }
    })
    return res.status(StatusCodes.CREATED).json(apiResponse({
        data : newUser,
        message: `New User Created Successfully`,
        statusCode:StatusCodes.CREATED
    }))
})

export const login = asyncHandler(async(req:Request,res:Response)=>{
      const {email,password} = req.body;
      const user  = await prisma.user.findUnique({
        where :{
            email
        }
      })
      if(!user){
        throw new ApiError("User Not Found",StatusCodes.NOT_FOUND);
      }
      const checkPassword = await comparePassword(password,user.password ?? "");
      if(!checkPassword){
        throw new ApiError("Incorrect Password",StatusCodes.BAD_REQUEST);
      }
      const accessToken = generateAccessToken(user.id);
      const refreshToken = generateRefreshToken(user.id)
      if(!accessToken){
        throw new ApiError("Error creating access token",StatusCodes.INTERNAL_SERVER_ERROR);
      }
      if(!refreshToken){
        throw new ApiError("Error creating refresh Token",StatusCodes.INTERNAL_SERVER_ERROR);
      }
      res.cookie("accessToken",accessToken,{
        httpOnly : true,
        signed : true
      })
      res.cookie("refreshToken",refreshToken,{
        httpOnly:true,
        signed:true
      })
      return res.status(StatusCodes.OK).json(apiResponse({
        data : {
            id : user.id,
            name : user.name,
            email: user.email,
            accessToken:accessToken
        },
        message : "User Logged in successfully",
        statusCode : StatusCodes.OK
      }))
})

export const logout  = asyncHandler(async(req:Request,res:Response)=>{
       res.clearCookie("accessToken",{
        httpOnly:true
       })
       res.clearCookie("refreshToken",{
        httpOnly:true
       })
       return res.status(StatusCodes.ACCEPTED).json(apiResponse({
        message:`User Logged out successfully`,
        statusCode : StatusCodes.ACCEPTED
       }))
})