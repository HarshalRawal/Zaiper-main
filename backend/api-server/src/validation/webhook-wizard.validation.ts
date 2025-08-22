import z from "zod";

export const setUpWebHookSchema = z.object({
    params :z.object({
        id : z.cuid(),
    }),
});

export const webHookConfigSchema = z.object({
   params : z.object({
       id : z.cuid(),
   }),
   body: z.object({
    payloadSchema: z.record(z.string(), z.any()).optional(), // JSON Schema object
  
    hmac: z
      .object({
        algo: z.enum(["SHA1", "SHA256", "SHA512"]).default("SHA256"),
        header: z.string().default("X-Zaiper-Signature"),
        timestampHeader: z.string().default("X-Zaiper-Timestamp"),
        toleranceSec: z.number().min(0).default(300),
      })
      .optional(),
  
    replayProtection: z
      .object({
        useBodyHash: z.boolean().default(true),
        ttlSec: z.number().min(0).default(300),
      })
      .optional(),
  
    transform: z.record(z.string(), z.any()).optional(), // can be any JSON mapping object
  
    response: z
      .object({
        status: z.number().min(100).max(599).default(200),
        body: z.any().default({ ok: true }),
      })
      .optional(),
  })
})

export const webHookTestStartSchema = z.object({
    params :z.object({
        id : z.cuid(),
    }),
})