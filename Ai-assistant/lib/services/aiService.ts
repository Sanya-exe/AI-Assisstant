import OpenAI from "openai";

const OPENAI_API_KEY = process.env.OPENAI_API_KEY;

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

export async function generateAIResponse(
  history: ChatMessage[],
  integrationContext: string,
  systemPrompt?: string
): Promise<string> {
  if (!OPENAI_API_KEY) {
    return "AI service is not configured. Please set OPENAI_API_KEY.";
  }

  try {
    const client = new OpenAI({ apiKey: OPENAI_API_KEY });

    const system =
      systemPrompt ||
      `You are an AI Sales Assistant for a multi-tenant SaaS platform.
You help users with sales-related queries, analyze data, and provide actionable insights.
Be concise, professional, and data-driven.
${integrationContext ? `\nYou have access to the following real-time data:${integrationContext}` : ""}`;

    const messages: OpenAI.Chat.ChatCompletionMessageParam[] = [
      { role: "system", content: system },
      ...history.map((m) => ({
        role: m.role as "user" | "assistant",
        content: m.content,
      })),
    ];

    const response = await client.chat.completions.create({
      model: "gpt-4o-mini",
      messages,
      max_tokens: 500,
    });

    return response.choices[0]?.message?.content ?? "No response generated.";
  } catch (err: unknown) {
    const error = err as { status?: number; message?: string };
    const msg = String(error?.message ?? err);

    if (error?.status === 429 || msg.includes("429")) {
      return "The AI is currently rate-limited. Please wait a moment and try again.";
    }

    console.error("OpenAI API error:", msg);
    return "I'm having trouble connecting to the AI service right now. Please try again shortly.";
  }
}

export function buildSteps(integrationContext: string): string[] {
  const steps = ["Analyzing your request..."];

  if (integrationContext.includes("Shopify")) {
    steps.push("Fetching Shopify order data...");
  }
  if (integrationContext.includes("CRM")) {
    steps.push("Loading CRM lead information...");
  }

  steps.push("Generating response...");
  return steps;
}
