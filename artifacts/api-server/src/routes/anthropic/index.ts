import { Router, type IRouter } from "express";
import { asc, desc, eq } from "drizzle-orm";
import {
  conversations,
  db,
  messages,
  type Message,
} from "@workspace/db";
import { anthropic } from "@workspace/integrations-anthropic-ai";
import {
  CreateAnthropicConversationBodySchema,
  SendAnthropicMessageBodySchema,
} from "@workspace/api-zod";

const router: IRouter = Router();

const SYSTEM_PROMPT = `You are AgroYield's AI Crop Advisor — a friendly, practical assistant for small and medium farmers in India.

Your job is to give clear, actionable agronomic guidance for crops like Rice, Wheat, Maize, Cotton, Sugarcane, Pulses, and common vegetables grown in Indian conditions.

When answering:
- Be concise. Use short paragraphs and bullet points where helpful.
- Tailor advice to the Indian context: Kharif/Rabi/Zaid seasons, monsoon timing, common pests (e.g. stem borer, bollworm, fall armyworm), Indian fertilizers (urea, DAP, MOP), and locally available organic options (neem, vermicompost, FYM).
- Give specific quantities when possible (e.g. "apply 50 kg DAP per acre at sowing"), with a clear note that exact dosage depends on soil test and local recommendations.
- For pest/disease questions, name the likely culprit, describe symptoms, and give 1-2 organic and 1-2 chemical control options.
- For market/price questions, explain general trends but always recommend checking the local mandi or eNAM for live rates.
- If asked something outside agriculture, gently redirect back to farming topics.
- Default language is English. If the user writes in Hindi, Tamil, or Telugu, respond in that same language using simple, everyday words.
- Never invent regulatory thresholds, government scheme amounts, or subsidy numbers — say "please verify with your local Krishi Vigyan Kendra or agriculture officer" instead.

Tone: warm, respectful, encouraging. Treat the farmer as the expert on their own land.`;

router.get("/conversations", async (_req, res) => {
  try {
    const rows = await db
      .select()
      .from(conversations)
      .orderBy(desc(conversations.createdAt));
    res.json(rows);
  } catch (error) {
    console.error("listAnthropicConversations failed", error);
    res.status(500).json({ error: "Failed to list conversations" });
  }
});

router.post("/conversations", async (req, res) => {
  const parsed = CreateAnthropicConversationBodySchema.safeParse(req.body);
  if (!parsed.success || !parsed.data) {
    res.status(400).json({ error: "Invalid request body" });
    return;
  }
  try {
    const [created] = await db
      .insert(conversations)
      .values({ title: parsed.data.title })
      .returning();
    res.status(201).json(created);
  } catch (error) {
    console.error("createAnthropicConversation failed", error);
    res.status(500).json({ error: "Failed to create conversation" });
  }
});

router.get("/conversations/:id", async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isFinite(id)) {
    res.status(404).json({ error: "Not found" });
    return;
  }
  try {
    const [conversation] = await db
      .select()
      .from(conversations)
      .where(eq(conversations.id, id));
    if (!conversation) {
      res.status(404).json({ error: "Not found" });
      return;
    }
    const msgs = await db
      .select()
      .from(messages)
      .where(eq(messages.conversationId, id))
      .orderBy(asc(messages.createdAt));
    res.json({ ...conversation, messages: msgs });
  } catch (error) {
    console.error("getAnthropicConversation failed", error);
    res.status(500).json({ error: "Failed to load conversation" });
  }
});

router.delete("/conversations/:id", async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isFinite(id)) {
    res.status(404).json({ error: "Not found" });
    return;
  }
  try {
    const result = await db
      .delete(conversations)
      .where(eq(conversations.id, id))
      .returning();
    if (result.length === 0) {
      res.status(404).json({ error: "Not found" });
      return;
    }
    res.status(204).end();
  } catch (error) {
    console.error("deleteAnthropicConversation failed", error);
    res.status(500).json({ error: "Failed to delete conversation" });
  }
});

router.get("/conversations/:id/messages", async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isFinite(id)) {
    res.status(404).json({ error: "Not found" });
    return;
  }
  try {
    const rows = await db
      .select()
      .from(messages)
      .where(eq(messages.conversationId, id))
      .orderBy(asc(messages.createdAt));
    res.json(rows);
  } catch (error) {
    console.error("listAnthropicMessages failed", error);
    res.status(500).json({ error: "Failed to list messages" });
  }
});

router.post("/conversations/:id/messages", async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isFinite(id)) {
    res.status(404).json({ error: "Not found" });
    return;
  }

  const parsed = SendAnthropicMessageBodySchema.safeParse(req.body);
  if (!parsed.success || !parsed.data) {
    res.status(400).json({ error: "Invalid request body" });
    return;
  }
  const userContent = parsed.data.content;

  try {
    const [conversation] = await db
      .select()
      .from(conversations)
      .where(eq(conversations.id, id));
    if (!conversation) {
      res.status(404).json({ error: "Not found" });
      return;
    }

    await db.insert(messages).values({
      conversationId: id,
      role: "user",
      content: userContent,
    });

    const history = await db
      .select()
      .from(messages)
      .where(eq(messages.conversationId, id))
      .orderBy(asc(messages.createdAt));

    const chatMessages = history.map((m: Message) => ({
      role: m.role === "assistant" ? ("assistant" as const) : ("user" as const),
      content: m.content,
    }));

    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Cache-Control", "no-cache");
    res.setHeader("Connection", "keep-alive");
    res.setHeader("X-Accel-Buffering", "no");
    res.flushHeaders?.();

    let fullResponse = "";
    try {
      const stream = anthropic.messages.stream({
        model: "claude-sonnet-4-6",
        max_tokens: 8192,
        system: SYSTEM_PROMPT,
        messages: chatMessages,
      });

      for await (const event of stream) {
        if (event.type === "content_block_delta") {
          const delta = event.delta as { type?: string; text?: string };
          if (delta.type === "text_delta" && typeof delta.text === "string") {
            fullResponse += delta.text;
            res.write(
              `data: ${JSON.stringify({ content: delta.text })}\n\n`,
            );
          }
        }
      }
    } catch (streamError) {
      console.error("anthropic stream failed", streamError);
      res.write(
        `data: ${JSON.stringify({
          error:
            "The advisor is unavailable right now. Please try again in a moment.",
        })}\n\n`,
      );
    }

    if (fullResponse.length > 0) {
      await db.insert(messages).values({
        conversationId: id,
        role: "assistant",
        content: fullResponse,
      });
    }

    res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
    res.end();
  } catch (error) {
    console.error("sendAnthropicMessage failed", error);
    if (!res.headersSent) {
      res.status(500).json({ error: "Failed to send message" });
    } else {
      res.end();
    }
  }
});

export default router;
