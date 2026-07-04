import type { Request, Response, NextFunction } from "express";
import { sendError, sendSuccess } from "../utils/ApiResponse.js";
import { config } from "../config/env.js";

const buildMessages = (messages: Array<{ role: string; content: string }> | undefined, prompt: string) => {
  const baseMessages = messages ?? [];
  return [
    ...baseMessages,
    { role: "user", content: prompt },
  ];
};

const callGrok = async (prompt: string, messages?: Array<{ role: string; content: string }>) => {
  const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${config.grokApiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: "llama-3.3-70b-versatile",
      messages: [
        {
          role: "system",
          content: "You are a helpful assistant.",
        },
        ...buildMessages(messages, prompt),
      ],
      temperature: 0.7,
      max_tokens: 400,
    }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error?.message || "Grok request failed");
  }

  return data.choices?.[0]?.message?.content || "No response";
};

const callSarvam = async (prompt: string, messages?: Array<{ role: string; content: string }>) => {
  const response = await fetch("https://api.sarvam.ai/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${config.sarvamApiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: "sarvam-30b",
      messages: [
        { role: "system", content: "You are a helpful assistant." },
        ...buildMessages(messages, prompt),
      ],
    }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error?.message || "Sarvam request failed");
  }

  return data.choices?.[0]?.message?.content || "No response";
};

export const aiController = {
  chat: async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { prompt, messages } = req.body;
      const provider = req.query.provider === "sarvam" ? "sarvam" : "grok";
      const text = provider === "sarvam" ? await callSarvam(prompt, messages) : await callGrok(prompt, messages);

      sendSuccess(res, `${provider} response generated`, { provider, reply: text });
    } catch (error) {
      next(error);
    }
  },
};
