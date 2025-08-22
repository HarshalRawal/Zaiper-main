import { z } from "zod";
import { AuthType } from "../types/db.types.js";
import { log } from "console";
export const AuthTypeEnum = z.enum(AuthType);

export const appSchema = z.object({
    body : z.object({
        name: z.string(),
        slug: z.string(),
        description: z.string().optional(),
        logoUrl: z.string().optional(),
    })
})

export const addTriggerSchema = z.object({
  body: z.object({
    appId: z.string().cuid(),                          // cuid format
    key: z.string().min(1, "Key is required"),         // non-empty string
    name: z.string().min(1, "Name is required"),       // non-empty string
    description: z.string().optional(),
    configSchema: z
                 .object({}).catchall(z.unknown())
                 .refine((v) => v !== null && !Array.isArray(v), { message: "configSchema must be a JSON object" })
                 .default({}),
  }),
});
export const getAllTriggerSchema = z.object({
    params : z.object({
        appId : z.cuid()
    })
})  
export const getAllActionsSchema = z.object({
    params : z.object({
        appId : z.cuid()
    })
})  

export const addActionsSchema = z.object({
    body: z.object({
      appId:  z.cuid(),
      key: z.string().min(1, "Key is required"),
      name: z.string().min(1, "Name is required"),
      description: z.string().optional(),
      configSchema: z
      .object({}).catchall(z.unknown())
      .refine((v) => v !== null && !Array.isArray(v), { message: "configSchema must be a JSON object" })
      .default({}),
 }),
})
  