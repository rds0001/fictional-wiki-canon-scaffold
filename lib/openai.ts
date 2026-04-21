import OpenAI from "openai";
import fs from "node:fs";
import path from "node:path";

let cachedClient: OpenAI | null = null;

function readApiKeyFromFile() {
  const filePath = path.join(process.cwd(), "openaikey.txt");
  if (!fs.existsSync(filePath)) return null;

  const value = fs.readFileSync(filePath, "utf8").trim();
  return value || null;
}

export function getApiKey() {
  return process.env.OPENAI_API_KEY || readApiKeyFromFile() || "";
}

export function getModelName() {
  return process.env.OPENAI_MODEL || "gpt-5.4-mini";
}

export function getOpenAIClient() {
  if (cachedClient) return cachedClient;

  const apiKey = getApiKey();
  if (!apiKey) {
    throw new Error(
      "No OpenAI API key found. Set OPENAI_API_KEY or create a local openaikey.txt file in the project root."
    );
  }

  cachedClient = new OpenAI({ apiKey });
  return cachedClient;
}
