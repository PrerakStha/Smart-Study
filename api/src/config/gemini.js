import { GoogleGenAI } from '@google/genai';
import { env } from './env.js';

export const GEMINI_MODEL = env.geminiModel;

let client = null;

// Created lazily; returns null when no API key is configured
export function getGeminiClient() {
  if (!env.geminiApiKey) return null;

  if (!client) {
    client = new GoogleGenAI({
      apiKey: env.geminiApiKey,
      httpOptions: {
        ...(env.geminiBaseUrl && { baseUrl: env.geminiBaseUrl }),
        timeout: 75_000, // per attempt, in ms (NFR2 targets ~60 s for a 20-page document)
        // The SDK retries 408 / 429 / 5xx on its own with exponential backoff
        retryOptions: { attempts: 3, initialDelay: 2, maxDelay: 15 },
      },
    });
  }
  return client;
}