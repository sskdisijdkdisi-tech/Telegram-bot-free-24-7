import { Bot } from "grammy";
import fs from "fs";

const bot = new Bot(process.env.BOT_TOKEN);

// Database File
const DB_FILE = "bot_db.json";

// Load DB
function loadDB() {
  if (!fs.existsSync(DB_FILE)) fs.writeFileSync(DB_FILE, "{}");
  return JSON.parse(fs.readFileSync(DB_FILE));
}

// Save DB
function saveDB(db) {
  fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2));
}

// Admin ID
const ADMIN_ID = process.env.ADMIN_ID;

// Start Command
bot.command("start", async (ctx) => {
  const user = ctx.from;
  let db = loadDB();

  if (!db[user.id]) {
    db[user.id] = {
      balance: 0,
      scratches: 5,
      joined: false,
    };
    saveDB(db);
  }

  await ctx.reply(
    `👋 *Welcome to Earn Money Bot*\n\n` +
      `👉 पहले ये 2 channels join करो:\n` +
      `🔹 https://t.me/money_earnBUYme\n` +
      `🔹 https://t.me/earnmoneybuyme\n\n` +
      `✔ Join करके नीचे क्लिक करो: "I Joined"`,
    {
      parse_mode: "Markdown",
      reply_markup: {
        keyboard: [["✔ I Joined"]],
        resize_keyboard: true,
      },
    }
  );
});

// When user clicks I Joined
bot.hears("✔ I Joined", async (ctx) => {
  const user = ctx.from;
  let db = loadDB();

  db[user.id].joined = true;
  saveDB(db);

  await ctx.reply(
    `🎉 *Great! Channels joined successfully.*\n\nअब अपना menu चुनें👇`,
    {
      parse_mode: "Markdown",
      reply_markup: {
        keyboard: [["🎰 Scratch & Earn"], ["💰 Balance", "💸 Withdraw"]],
        resize_keyboard: true,
      },
    }
  );
});

// Scratch & Earn
bot.hears("🎰 Scratch & Earn", async (ctx) => {
  const user = ctx.from;
  let db = loadDB();

  if (db[user.id].scratches <= 0)
    return ctx.reply("❌ आज के scratches ख़त्म हो गए!");

  db[user.id].scratches--;
  const reward = Math.floor(Math.random() * 10) + 1;

  db[user.id].balance += reward;
  saveDB(db);

  ctx.reply(`🎉 आपने *₹${reward}* जीते!\n💸 Balance: ₹${db[user.id].balance}`, {
    parse_mode: "Markdown",
  });
});

// Check Balance
bot.hears("💰 Balance", (ctx) => {
  const db = loadDB();
  const user = ctx.from;

  ctx.reply(`💰 आपका balance: *₹${db[user.id].balance}*`, {
    parse_mode: "Markdown",
  });
});

// Withdraw
bot.hears("💸 Withdraw", (ctx) => {
  ctx.reply(
    "💸 Withdraw करने के लिए admin से contact करें:\n👉 @yourusername"
  );
});

// Start Bot
bot.start();
