
const { Telegraf, Markup } = require("telegraf");
const express = require("express");
const { evaluate } = require("mathjs");

const TOKEN = process.env.BOT_TOKEN;

if (!TOKEN) {
  throw new Error("BOT_TOKEN is missing!");
}

const bot = new Telegraf(TOKEN);
const app = express();
const PORT = process.env.PORT || 3000;

const users = new Set();

function menu() {
  return Markup.inlineKeyboard([
    [
      Markup.button.callback("🤖 الذكاء الاصطناعي", "ai"),
      Markup.button.callback("🧮 الحاسبة", "calc")
    ],
    [
      Markup.button.callback("✨ زخرفة النصوص", "text"),
      Markup.button.callback("👤 حسابي", "profile")
    ],
    [
      Markup.button.callback("⏰ الوقت", "time"),
      Markup.button.callback("📚 المساعدة", "help")
    ],
    [
      Markup.button.callback("👑 عن الإمبراطور", "about")
    ]
  ]);
}

bot.start(async (ctx) => {
  users.add(ctx.from.id);

  await ctx.reply(
    "👑 أهلاً بك في EMPEROR BOT\n\n" +
    "🐦‍🔥 البوت الشامل بين يديك!\n\n" +
    "اختر الخدمة من القائمة:",
    menu()
  );
});

bot.command("help", (ctx) => {
  ctx.reply(
    "📚 أوامر البوت\n\n" +
    "/start - الرئيسية\n" +
    "/help - المساعدة\n" +
    "/id - معرفك\n" +
    "/time - الوقت\n" +
    "/calc 20+30 - الحاسبة\n" +
    "/text مرحباً - زخرفة النصوص"
  );
});

bot.command("id", (ctx) => {
  ctx.reply(`🆔 ID: ${ctx.from.id}`);
});

bot.command("time", (ctx) => {
  ctx.reply(
    "⏰ " + new Date().toLocaleString("ar-EG", {
      timeZone: "Africa/Cairo"
    })
  );
});

bot.command("calc", (ctx) => {
  const expression = ctx.message.text
    .replace(/^\/calc(@\w+)?\s*/i, "")
    .trim();

  if (!expression ||
      expression.length > 100 ||
      !/^[0-9+\-*/().\s%]+$/.test(expression)) {
    return ctx.reply("❌ اكتب عملية صحيحة مثل:\n/calc 20*5");
  }

  try {
    const result = evaluate(expression);

    if (typeof result !== "number" ||
        !Number.isFinite(result)) {
      return ctx.reply("❌ نتيجة غير صالحة");
    }

    ctx.reply(`🧮 النتيجة: ${result}`);
  } catch {
    ctx.reply("❌ عملية حسابية غير صحيحة");
  }
});

bot.command("text", (ctx) => {
  const value = ctx.message.text
    .replace(/^\/text(@\w+)?\s*/i, "")
    .trim();

  if (!value) {
    return ctx.reply("اكتب النص بعد /text");
  }

  ctx.reply(
    `✨ 『 ${value} 』\n\n` +
    `👑 ꧁ ${value} ꧂\n\n` +
    `🐦‍🔥 ★ ${value} ★\n\n` +
    `༺ ${value} ༻`
  );
});

bot.action("profile", async (ctx) => {
  await ctx.answerCbQuery();
  await ctx.reply(
    `👤 حسابك\n\nالاسم: ${ctx.from.first_name}\nID: ${ctx.from.id}`
  );
});

bot.action("time", async (ctx) => {
  await ctx.answerCbQuery();
  await ctx.reply(new Date().toLocaleString("ar-EG", {
    timeZone: "Africa/Cairo"
  }));
});

bot.action("calc", async (ctx) => {
  await ctx.answerCbQuery();
  await ctx.reply("اكتب العملية هكذا:\n/calc 100/5");
});

bot.action("text", async (ctx) => {
  await ctx.answerCbQuery();
  await ctx.reply("اكتب النص هكذا:\n/text الإمبراطور");
});

bot.action("ai", async (ctx) => {
  await ctx.answerCbQuery();
  await ctx.reply("🤖 خدمة AI قيد التجهيز.");
});

bot.action("help", async (ctx) => {
  await ctx.answerCbQuery();
  await ctx.reply("📚 أرسل /help لعرض الأوامر.");
});

bot.action("about", async (ctx) => {
  await ctx.answerCbQuery();
  await ctx.reply(
    "👑 EMPEROR BOT\n" +
    "المطور: الإمبراطور 🐦‍🔥\n" +
    "الإصدار: 1.0.0"
  );
});

bot.on("text", async (ctx) => {
  users.add(ctx.from.id);

  if (ctx.message.text.startsWith("/")) return;

  await ctx.reply("👑 اختر خدمة من القائمة:", menu());
});

bot.catch((err) => {
  console.error("Bot error:", err);
});

app.get("/", (req, res) => {
  res.send("EMPEROR BOT IS RUNNING 👑");
});

app.get("/health", (req, res) => {
  res.json({
    status: "online",
    users: users.size
  });
});

app.listen(PORT, () => {
  console.log("Server started on port " + PORT);
});

bot.launch()
  .then(() => console.log("EMPEROR BOT STARTED 👑"))
  .catch(console.error);

process.once("SIGINT", () => bot.stop("SIGINT"));
process.once("SIGTERM", () => bot.stop("SIGTERM"));
