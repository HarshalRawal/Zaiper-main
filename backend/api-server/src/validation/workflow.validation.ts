import z from "zod";

export const createWorkflowSchema = z.object({
    body: z.object({
        name: z.string().min(1, "Name is required"),
        description: z.string().optional(),
    }),
});

export const getAllWorkflowSchema = z.object({
    params: z.object({
        limit: z.coerce.number().min(1).max(100).default(20),
        cursor: z.cuid().optional(),
    }),
});

export const getWorkflowByIdSchema = z.object({
    params: z.object({
        id: z.cuid(),
    }),
});

export const updateWorkFlowSchema = z.object({
    params: z.object({
        id: z.cuid(),
    }),
    body: z.object({
        name: z.string().min(1, "Name is required").optional(),
        description: z.string().optional(),
        status: z.enum(["ACTIVE", "DISABLED","DRAFT"]).optional(),
    }),
})

export const deleteWorkFlowSchema = z.object({
    params: z.object({
        id: z.cuid(),
    }),
})
