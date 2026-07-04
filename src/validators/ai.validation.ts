import { z } from "zod";

export const aiChatSchema = z.object({
  prompt: z.string().min(1, "Prompt is required"),
  messages: z
    .array(
      z.object({
        role: z.enum(["system", "user", "assistant"]),
        content: z.string(),
      }),
    )
    .optional(),
});

export type AiChatInput = z.infer<typeof aiChatSchema>;
