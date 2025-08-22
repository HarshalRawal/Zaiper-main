import { z } from "zod";

// Example schema
export const userRegistrationSchema = z.object({
  body: z.object({
    name: z.string().min(1, "Name is required"),
    email: z.string().email(),
    password: z.string().min(6),
  }),
});


export const userLoginSchema = z.object({
   body : z.object({
    email : z.email()
           .transform(val => val.toLowerCase()),
    password: z.string().trim()
   })
})
