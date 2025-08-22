import jwt, { SignOptions } from "jsonwebtoken";
import { env } from "../config/env.config.js";
import crypto from "crypto";
export const generateAccessToken = (id: string) => {
  try {
    const payload = { id };
    const accessToken = jwt.sign(
      payload,
      env.ACCESS_TOKEN_SECRET,
      { expiresIn: env.ACCESS_TOKEN_EXPIRY as jwt.SignOptions['expiresIn'] }
    );
    return accessToken;
  } catch (error) {
    console.error(`Error generating access token: ${error}`);
    return null;
  }
};
export const generateRefreshToken = (id:string)=>{
    try {
        const refreshToken = jwt.sign({id},env.REFRESH_TOKEN_SECRET
            ,{expiresIn:env.REFRESH_TOKEN_EXPIRY as jwt.SignOptions["expiresIn"]})
            return refreshToken
    } catch (error) {
        console.error("Error generating refresh token ERROR",error)
        return null
    }
}

export const generateRandomSlug = (length: number) => {
  const characters = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  let slug = "";
  for (let i = 0; i < length; i++) {
    const randomIndex = Math.floor(Math.random() * characters.length);
    slug += characters.charAt(randomIndex);
  }
  return slug;
};


export const generateRandomSecret = (length: number): string => {
  const characters = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  const charactersLength = characters.length;

  // Use crypto.randomBytes for cryptographic randomness
  const randomBytes = crypto.randomBytes(length);
  let secret = "";

  for (let i = 0; i < length; i++) {
    // Map each random byte into the characters string
    secret += characters.charAt(randomBytes[i] % charactersLength);
  }

  return secret;
};