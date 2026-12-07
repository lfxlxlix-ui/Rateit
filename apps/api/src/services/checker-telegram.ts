import type { FastifyInstance } from "fastify";
import { createHash } from "node:crypto";

type TelegramUpdate = {
  message?: {
    text?: string;
    chat?: { id?: number };
  };
};

function checkerWebhookSecret(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export async function registerCheckerTelegramRoute(app: FastifyInstance): Promise<void> {
  const token = process.env.CHECKER_TELEGRAM_BOT_TOKEN;
  if (!token) {
    app.log.warn("Checker Telegram bot is not configured; CHECKER_TELEGRAM_BOT_TOKEN is missing.");
    return;
  }

  const secret = checkerWebhookSecret(token);

  app.post<{ Body: TelegramUpdate }>("/api/v1/webhooks/telegram-checker", async (request, reply) => {
    const suppliedSecret = request.headers["x-telegram-bot-api-secret-token"];
    if (typeof suppliedSecret !== "string" || suppliedSecret !== secret) {
      return reply.code(401).send({ error: "Unauthorized" });
    }

    const message = request.body?.message;
    const chatId = message?.chat?.id;
    if (!chatId) return { ok: true };

    const command = (message.text ?? "").trim().split(/\\s+/, 1)[0].toLowerCase();
    const responseText = ["/start", "/help", "/status"].includes(command)
      ? [
          "🤖 <b>RATEIT Checker подключён.</b>",
          "",
          "Бот работает и готов к дальнейшей настройке.",
          "Автоматическая проверка игровых часов пока не активна: RATEIT ещё не подключил подтверждённый разрешённый источник статистики.",
          "",
          "Бот не запрашивает коды входа, пароли или Telegram-сессии."
        ].join("\\n")
      : "Используй /start или /status, чтобы проверить состояние бота.";

    const response = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ chat_id: chatId, text: responseText, parse_mode: "HTML" })
    });
    if (!response.ok) {
      request.log.error({ status: response.status }, "Checker Telegram sendMessage failed.");
      return reply.code(502).send({ error: "Telegram message delivery failed" });
    }
    return { ok: true };
  });
}

export async function configureCheckerTelegramWebhook(app: FastifyInstance): Promise<void> {
  const token = process.env.CHECKER_TELEGRAM_BOT_TOKEN;
  if (!token) return;

  try {
    const meResponse = await fetch(`https://api.telegram.org/bot${token}/getMe`);
    const me = await meResponse.json() as { ok?: boolean; result?: { username?: string } };
    if (!meResponse.ok || !me.ok) {
      app.log.error({ status: meResponse.status }, "Checker Telegram getMe failed; check the bot token in Render.");
      return;
    }

    const webhookResponse = await fetch(`https://api.telegram.org/bot${token}/setWebhook`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        url: "https://rateit-api-6chg.onrender.com/api/v1/webhooks/telegram-checker",
        secret_token: checkerWebhookSecret(token),
        allowed_updates: ["message"]
      })
    });
    const webhook = await webhookResponse.json() as { ok?: boolean; description?: string };
    if (webhook.ok) {
      app.log.info({ username: me.result?.username ?? "unknown" }, "Checker Telegram bot verified and webhook configured.");
    } else {
      app.log.error({ description: webhook.description }, "Checker Telegram webhook setup failed.");
    }
  } catch (error) {
    app.log.error(error, "Checker Telegram setup request failed.");
  }
}
