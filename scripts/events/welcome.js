const { drive } = global.utils;
const { nickNameBot } = global.GoatBot.config;
const { createCanvas, loadImage } = require("canvas");
const fs = require("fs-extra");
const path = require("path");
const axios = require("axios");

const GIF_URL = "https://files.catbox.moe/qto4su.gif";
const CACHE_DIR = path.join(__dirname, "cache");
const GIF_PATH = path.join(CACHE_DIR, "sumon_bot_added.gif");

module.exports = {
  config: {
    name: "welcome",
    version: "11.0",
    author: "Sumon",
    category: "events"
  },

  langs: {
    en: {
      defaultWelcomeMessage:
        "𝗪ᴇʟᴄᴏᴍᴇ {userName} 🎉\n" +
        "━━━━━━━━━━━━━━━━━━━━\n" +
        "🌸 Wᴇʟᴄᴏᴍᴇ ᴛᴏ {threadName}!\n" +
        "👥 Yᴏᴜ ᴀʀᴇ ᴏᴜʀ {memberCount} ᴍᴇᴍʙᴇʀ.\n" +
        "💗 Aᴅᴅᴇᴅ ʙʏ: {inviterName}\n\n" +
        "✨ Gʟᴀᴅ ᴛᴏ ʜᴀᴠᴇ ʏᴏᴜ ʜᴇʀᴇ!\n" +
        "Eɴᴊᴏʏ ʏᴏᴜʀ sᴛᴀʏ ᴀɴᴅ ᴍᴀᴋᴇ ɢʀᴇᴀᴛ ᴍᴇᴍᴏʀɪᴇs!",

      botAddedMessage:
        "━━━━━━━━━━━━━━━━━━━━\n\n" +
        "🤖 𝗕ᴏᴛ Sᴜᴄᴄᴇssғᴜʟʟʏ Aᴅᴅᴇᴅ!\n\n" +
        "━━━━━━━━━━━━━━━━━━━━\n\n" +
        "👋 Hᴇʟʟᴏ ᴇᴠᴇʀʏᴏɴᴇ!\n" +
        "Tʜᴀɴᴋ ʏᴏᴜ ғᴏʀ ᴀᴅᴅɪɴɢ ᴍᴇ ᴛᴏ ʏᴏᴜʀ ɢʀᴏᴜᴘ.\n\n" +
        "📌 𝗚ʀᴏᴜᴘ Iɴғᴏʀᴍᴀᴛɪᴏɴ\n" +
        "🏷️ Gʀᴏᴜᴘ: {threadName}\n" +
        "🤖 Bᴏᴛ: {botName}\n" +
        "⚙️ Pʀᴇғɪx: {prefix}\n\n" +
        "📖 𝗖ᴏᴍᴍᴀɴᴅ Gᴜɪᴅᴇ\n" +
        "» {prefix}help\n" +
        "» Cʜᴇᴄᴋ ᴀʟʟ ᴀᴠᴀɪʟᴀʙʟᴇ ᴄᴏᴍᴍᴀɴᴅs.\n\n" +
        "💗 Pᴏᴡᴇʀᴇᴅ Bʏ Sᴜᴍᴏɴ\n" +
        "━━━━━━━━━━━━━━━━━━━━"
    }
  },

  onStart: async ({
    threadsData,
    message,
    event,
    api,
    usersData,
    getLang
  }) => {
    if (event.logMessageType !== "log:subscribe") return;

    const { threadID } = event;
    const threadData = await threadsData.get(threadID);

    const addedMembers =
      event.logMessageData?.addedParticipants || [];

    const threadName = threadData.threadName || "Our Group";
    const prefix = global.utils.getPrefix(threadID);
    const inviterID = event.author;
    const botID = String(api.getCurrentUserID());

    for (const user of addedMembers) {
      const userID = String(user.userFbId);

      // BOT ADDED TO GROUP
      if (userID === botID) {
        if (nickNameBot) {
          try {
            await api.changeNickname(
              nickNameBot,
              threadID,
              botID
            );
          } catch (err) {
            console.error("[WELCOME] Nickname error:", err);
          }
        }

        const botName = nickNameBot || "Sumon Bot";

        const botMessage = getLang("botAddedMessage")
          .replace(/\{threadName\}/g, threadName)
          .replace(/\{botName\}/g, botName)
          .replace(/\{prefix\}/g, prefix);

        try {
          const gifPath = await downloadBotGif();

          await message.send({
            body: botMessage,
            attachment: fs.createReadStream(gifPath)
          });

          console.log("[WELCOME] Bot added GIF sent successfully!");
        } catch (err) {
          console.error("[WELCOME] GIF sending failed:", err);

          try {
            await message.send(botMessage);
          } catch (sendError) {
            console.error("[WELCOME] Text sending failed:", sendError);
          }
        }

        continue;
      }

      // NORMAL MEMBER WELCOME SETTING
      if (!threadData.settings.sendWelcomeMessage) {
        continue;
      }

      // NEW MEMBER INFORMATION
      const userName = user.fullName || "New Member";

      let inviterName = "Group Admin";

      try {
        if (inviterID) {
          inviterName = await usersData.getName(inviterID);
        }
      } catch (err) {
        console.error("[WELCOME] Inviter error:", err);
      }

      const memberCount = event.participantIDs
        ? event.participantIDs.length
        : 0;

      let { welcomeMessage } = threadData.data || {};

      if (!welcomeMessage) {
        welcomeMessage = getLang("defaultWelcomeMessage");
      }

      welcomeMessage = welcomeMessage
        .replace(/\{userName\}/g, userName)
        .replace(/\{userTag\}/g, userName)
        .replace(/\{threadName\}/g, threadName)
        .replace(/\{memberCount\}/g, memberCount)
        .replace(/\{inviterName\}/g, inviterName);

      let welcomeImagePath = null;

      try {
        welcomeImagePath = await createWelcomeCard({
          userName,
          threadName,
          memberCount,
          inviterName,
          newUserID: userID,
          inviterID,
          threadID,
          api
        });
      } catch (err) {
        console.error("[WELCOME] Image error:", err);
      }

      const form = {
        body: welcomeMessage,
        mentions: [
          {
            tag: userName,
            id: userID
          }
        ]
      };

      if (
        welcomeImagePath &&
        await fs.pathExists(welcomeImagePath)
      ) {
        form.attachment = fs.createReadStream(welcomeImagePath);
      } else if (threadData.data?.welcomeAttachment) {
        try {
          const attachments = threadData.data.welcomeAttachment
            .map(file => drive.getFile(file, "stream"));

          const results = await Promise.allSettled(attachments);

          form.attachment = results
            .filter(result => result.status === "fulfilled")
            .map(result => result.value);
        } catch (err) {
          console.error("[WELCOME] Attachment error:", err);
        }
      }

      try {
        await message.send(form);
      } catch (err) {
        console.error("[WELCOME] Welcome send error:", err);
      }

      if (welcomeImagePath) {
        setTimeout(() => {
          fs.unlink(welcomeImagePath).catch(() => {});
        }, 15000);
      }
    }
  }
};

// =====================================
// BOT ADDED GIF DOWNLOAD
// =====================================

async function downloadBotGif() {
  await fs.ensureDir(CACHE_DIR);

  if (await fs.pathExists(GIF_PATH)) {
    try {
      const oldBuffer = await fs.readFile(GIF_PATH);

      const validGIF =
        oldBuffer.toString("ascii", 0, 6) === "GIF87a" ||
        oldBuffer.toString("ascii", 0, 6) === "GIF89a";

      if (validGIF && oldBuffer.length > 1000) {
        return GIF_PATH;
      }

      await fs.remove(GIF_PATH);
    } catch (err) {
      console.error("[WELCOME] Old GIF cache error:", err);
      await fs.remove(GIF_PATH).catch(() => {});
    }
  }

  const response = await axios.get(GIF_URL, {
    responseType: "arraybuffer",
    timeout: 60000,
    maxContentLength: 25 * 1024 * 1024,
    headers: {
      "User-Agent": "Mozilla/5.0"
    }
  });

  const buffer = Buffer.from(response.data);

  const isGIF =
    buffer.toString("ascii", 0, 6) === "GIF87a" ||
    buffer.toString("ascii", 0, 6) === "GIF89a";

  if (!isGIF || buffer.length <= 1000) {
    throw new Error("Downloaded file is not a valid GIF");
  }

  await fs.writeFile(GIF_PATH, buffer);

  return GIF_PATH;
}

// =====================================
// PROFILE IMAGE FUNCTIONS
// =====================================

async function downloadHighQualityProfile(userID) {
  try {
    const token = process.env.FACEBOOK_ACCESS_TOKEN;
    if (!token) return null;

    const url =
      `https://graph.facebook.com/${userID}/picture` +
      `?width=500&height=500&access_token=${encodeURIComponent(token)}`;

    const res = await axios({
      method: "GET",
      url,
      responseType: "arraybuffer",
      timeout: 10000
    });

    return Buffer.from(res.data);
  } catch {
    return null;
  }
}

async function downloadImage(url) {
  try {
    const res = await axios({
      method: "GET",
      url,
      responseType: "arraybuffer",
      timeout: 10000
    });

    return Buffer.from(res.data);
  } catch {
    return null;
  }
}

async function getProfileImage(userID, api) {
  try {
    const highQuality = await downloadHighQualityProfile(userID);

    if (highQuality) {
      return await loadImage(highQuality);
    }

    const info = await api.getUserInfo([userID]);
    const src = info[userID]?.thumbSrc;

    if (src) {
      const buffer = await downloadImage(src);
      if (buffer) return await loadImage(buffer);
    }
  } catch (err) {
    console.error("[WELCOME] Profile error:", err.message);
  }

  return null;
}

async function getGroupImage(threadID, api) {
  try {
    const info = await api.getThreadInfo(threadID);

    if (info.imageSrc) {
      const buffer = await downloadImage(info.imageSrc);
      if (buffer) return await loadImage(buffer);
    }
  } catch (err) {
    console.error("[WELCOME] Group image error:", err.message);
  }

  return null;
}

// =====================================
// TEXT FUNCTIONS
// =====================================

function unicodeToPlain(str) {
  if (!str) return "";

  const ranges = [
    [0x1D400, 0x1D419, "A"],
    [0x1D41A, 0x1D433, "a"],
    [0x1D434, 0x1D44D, "A"],
    [0x1D44E, 0x1D467, "a"],
    [0x1D468, 0x1D481, "A"],
    [0x1D482, 0x1D49B, "a"],
    [0x1D5D4, 0x1D5ED, "A"],
    [0x1D5EE, 0x1D607, "a"],
    [0x1D63C, 0x1D655, "A"],
    [0x1D656, 0x1D66F, "a"],
    [0x1D7CE, 0x1D7D7, "0"],
    [0xFF21, 0xFF3A, "A"],
    [0xFF41, 0xFF5A, "a"],
    [0xFF10, 0xFF19, "0"],
    [0x24B6, 0x24CF, "A"],
    [0x24D0, 0x24E9, "a"]
  ];

  const singles = {
    0x1D49C: "A",
    0x212C: "B",
    0x2102: "C",
    0x2145: "D",
    0x2130: "E",
    0x2131: "F",
    0x210A: "g",
    0x210B: "H",
    0x2110: "I",
    0x2111: "I",
    0x2112: "L",
    0x2113: "l",
    0x2115: "N",
    0x2118: "P",
    0x211A: "Q",
    0x211B: "R",
    0x211C: "R",
    0x2124: "Z",
    0x2128: "Z",
    0x2070: "0",
    0x00B9: "1",
    0x00B2: "2",
    0x00B3: "3",
    0x2074: "4",
    0x2075: "5",
    0x2076: "6",
    0x2077: "7",
    0x2078: "8",
    0x2079: "9"
  };

  let result = "";

  for (const char of str) {
    const cp = char.codePointAt(0);

    if (singles[cp] !== undefined) {
      result += singles[cp];
      continue;
    }

    let mapped = false;

    for (const [start, end, base] of ranges) {
      if (cp >= start && cp <= end) {
        result += String.fromCodePoint(
          base.codePointAt(0) + cp - start
        );

        mapped = true;
        break;
      }
    }

    if (!mapped) result += char;
  }

  return result;
}

function readableText(str) {
  return unicodeToPlain(String(str || ""));
}

function ordinal(n) {
  const s = ["th", "st", "nd", "rd"];
  const v = n % 100;
  return n + (s[(v - 20) % 10] || s[v] || s[0]);
}

// =====================================
// CANVAS DESIGN FUNCTIONS
// =====================================

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function drawCircleAvatar(ctx, img, cx, cy, r) {
  ctx.save();

  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.clip();

  ctx.drawImage(img, cx - r, cy - r, r * 2, r * 2);

  ctx.restore();
}

function drawWrappedText(ctx, text, x, centerY, maxWidth, options = {}) {
  const {
    maxSize = 30,
    minSize = 16,
    maxLines = 2,
    color = "#ffffff"
  } = options;

  let size = maxSize;
  let lines = [];

  while (size >= minSize) {
    ctx.font = `bold ${size}px "Segoe UI", Arial`;

    lines = [];
    let currentLine = "";

    for (const word of String(text || "Our Group").split(/\s+/)) {
      const test = currentLine ? currentLine + " " + word : word;

      if (ctx.measureText(test).width <= maxWidth) {
        currentLine = test;
      } else {
        if (currentLine) lines.push(currentLine);
        currentLine = word;
      }
    }

    if (currentLine) lines.push(currentLine);

    if (lines.length <= maxLines) break;
    size--;
  }

  if (lines.length > maxLines) {
    lines = lines.slice(0, maxLines);
    let last = lines[maxLines - 1];

    while (
      ctx.measureText(last + "…").width > maxWidth &&
      last.length > 1
    ) {
      last = last.slice(0, -1);
    }

    lines[maxLines - 1] = last + "…";
  }

  ctx.save();
  ctx.font = `bold ${size}px "Segoe UI", Arial`;
  ctx.fillStyle = color;
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.shadowColor = "rgba(0,0,0,0.5)";
  ctx.shadowBlur = 8;

  const lineHeight = size + 10;
  const startY = centerY - ((lines.length - 1) * lineHeight) / 2;

  lines.forEach((line, index) => {
    ctx.fillText(line, x, startY + index * lineHeight);
  });

  ctx.restore();
}

function fitText(ctx, text, maxWidth, maxSize = 34, minSize = 14) {
  let size = maxSize;
  ctx.font = `bold ${size}px "Segoe UI", Arial`;

  while (ctx.measureText(text).width > maxWidth && size > minSize) {
    size--;
    ctx.font = `bold ${size}px "Segoe UI", Arial`;
  }

  let result = text;

  if (ctx.measureText(result).width > maxWidth) {
    while (
      ctx.measureText(result + "…").width > maxWidth &&
      result.length > 1
    ) {
      result = result.slice(0, -1);
    }

    result += "…";
  }

  return { text: result, size };
}

// =====================================
// MAIN WELCOME CARD
// =====================================

async function createWelcomeCard({
  userName,
  threadName,
  memberCount,
  inviterName,
  newUserID,
  inviterID,
  threadID,
  api
}) {
  const W = 1200;
  const H = 630;

  const canvas = createCanvas(W, H);
  const ctx = canvas.getContext("2d");

  const [newUserImg, inviterImg, groupImg] = await Promise.all([
    getProfileImage(newUserID, api),
    inviterID ? getProfileImage(inviterID, api) : Promise.resolve(null),
    getGroupImage(threadID, api)
  ]);

  const safeUser = readableText(userName);
  const safeInviter = readableText(inviterName);
  const safeGroup = readableText(threadName);

  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, "#240612");
  bg.addColorStop(0.25, "#650D30");
  bg.addColorStop(0.55, "#A51B48");
  bg.addColorStop(0.8, "#5B102D");
  bg.addColorStop(1, "#190510");

  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  const pinkGlow = ctx.createRadialGradient(850, 180, 10, 850, 180, 480);
  pinkGlow.addColorStop(0, "rgba(255,80,160,0.30)");
  pinkGlow.addColorStop(0.5, "rgba(255,40,110,0.12)");
  pinkGlow.addColorStop(1, "rgba(0,0,0,0)");

  ctx.fillStyle = pinkGlow;
  ctx.fillRect(0, 0, W, H);

  const redGlow = ctx.createRadialGradient(250, 500, 10, 250, 500, 400);
  redGlow.addColorStop(0, "rgba(255,30,70,0.22)");
  redGlow.addColorStop(1, "rgba(0,0,0,0)");

  ctx.fillStyle = redGlow;
  ctx.fillRect(0, 0, W, H);

  const rng = s => {
    const x = Math.sin(s) * 10000;
    return x - Math.floor(x);
  };

  ctx.fillStyle = "rgba(255,255,255,0.10)";

  for (let i = 0; i < 250; i++) {
    ctx.beginPath();
    ctx.arc(
      rng(i * 2.3) * W,
      rng(i * 4.7) * H,
      rng(i * 7.1) * 1.5 + 0.3,
      0,
      Math.PI * 2
    );
    ctx.fill();
  }

  const splitX = 460;
  const PAD = 42;

  ctx.fillStyle = "rgba(20,5,18,0.52)";
  ctx.fillRect(0, 0, splitX, H);

  const rightGlow = ctx.createRadialGradient(850, 300, 10, 850, 300, 500);
  rightGlow.addColorStop(0, "rgba(255,90,160,0.13)");
  rightGlow.addColorStop(1, "rgba(0,0,0,0)");

  ctx.fillStyle = rightGlow;
  ctx.fillRect(splitX, 0, W - splitX, H);

  ctx.save();
  ctx.shadowColor = "rgba(255,80,150,0.55)";
  ctx.shadowBlur = 24;
  ctx.strokeStyle = "rgba(255,160,200,0.45)";
  ctx.lineWidth = 2;

  roundRect(ctx, 7, 7, W - 14, H - 14, 20);
  ctx.stroke();
  ctx.restore();

  // LEFT SIDE

  const leftCX = splitX / 2;
  const avatarR = 115;
  const avatarY = 265;

  ctx.save();
  ctx.textAlign = "center";
  ctx.font = 'bold 19px "Segoe UI", Arial';
  ctx.fillStyle = "#FF9BC5";
  ctx.fillText("N E W   M E M B E R", leftCX, 65);
  ctx.restore();

  ctx.save();
  ctx.shadowColor = "rgba(255,80,160,0.9)";
  ctx.shadowBlur = 30;
  ctx.strokeStyle = "#FF70AD";
  ctx.lineWidth = 4;

  ctx.beginPath();
  ctx.arc(leftCX, avatarY, avatarR + 9, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  ctx.strokeStyle = "rgba(255,255,255,0.20)";
  ctx.lineWidth = 2;

  ctx.beginPath();
  ctx.arc(leftCX, avatarY, avatarR + 19, 0, Math.PI * 2);
  ctx.stroke();

  if (newUserImg) {
    drawCircleAvatar(ctx, newUserImg, leftCX, avatarY, avatarR);
  } else {
    ctx.fillStyle = "#42152D";
    ctx.beginPath();
    ctx.arc(leftCX, avatarY, avatarR, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#FFFFFF";
    ctx.font = "65px Arial";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("👤", leftCX, avatarY);
  }

  const userText = fitText(ctx, safeUser, splitX - 45, 34, 15);

  ctx.save();
  ctx.textAlign = "center";
  ctx.font = `bold ${userText.size}px "Segoe UI", Arial`;
  ctx.fillStyle = "#FFFFFF";
  ctx.shadowColor = "rgba(255,80,150,0.4)";
  ctx.shadowBlur = 12;
  ctx.fillText(userText.text, leftCX, avatarY + avatarR + 45);
  ctx.restore();

  // MEMBER BADGE

  const badgeText = `✦ ${ordinal(memberCount)} Member ✦`;
  ctx.font = 'bold 18px "Segoe UI", Arial';

  const badgeW = ctx.measureText(badgeText).width + 38;
  const badgeH = 40;
  const badgeX = leftCX - badgeW / 2;
  const badgeY = 445;

  const badgeGradient = ctx.createLinearGradient(badgeX, 0, badgeX + badgeW, 0);
  badgeGradient.addColorStop(0, "#A81750");
  badgeGradient.addColorStop(0.5, "#F04E92");
  badgeGradient.addColorStop(1, "#A81750");

  ctx.fillStyle = badgeGradient;
  roundRect(ctx, badgeX, badgeY, badgeW, badgeH, 12);
  ctx.fill();

  ctx.strokeStyle = "rgba(255,255,255,0.35)";
  ctx.lineWidth = 1.5;
  roundRect(ctx, badgeX, badgeY, badgeW, badgeH, 12);
  ctx.stroke();

  ctx.fillStyle = "#FFFFFF";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(badgeText, leftCX, badgeY + badgeH / 2);

  // RIGHT SIDE

  const rX = splitX + PAD;
  const rRight = W - PAD;
  const rW = rRight - rX;

  ctx.save();
  ctx.textAlign = "left";
  ctx.font = 'bold 40px "Segoe UI", Arial';

  const headingGradient = ctx.createLinearGradient(rX, 0, rX + 500, 0);
  headingGradient.addColorStop(0, "#FFFFFF");
  headingGradient.addColorStop(1, "#FF9CC6");

  ctx.fillStyle = headingGradient;
  ctx.shadowColor = "rgba(255,100,170,0.4)";
  ctx.shadowBlur = 15;
  ctx.fillText("Welcome To Our Group", rX, 90);
  ctx.restore();

  ctx.save();
  ctx.strokeStyle = "#FF78AE";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(rX, 106);
  ctx.lineTo(rX + 145, 106);
  ctx.stroke();
  ctx.restore();

  // GROUP SECTION

  const groupSecY = 155;
  const gAvSize = 90;

  ctx.font = 'bold 13px "Segoe UI", Arial';
  ctx.textAlign = "left";
  ctx.fillStyle = "#FF9CC6";
  ctx.fillText("G R O U P", rX, groupSecY);

  const gAx = rX;
  const gAy = groupSecY + 15;

  if (groupImg) {
    ctx.save();
    roundRect(ctx, gAx, gAy, gAvSize, gAvSize, 17);
    ctx.clip();
    ctx.drawImage(groupImg, gAx, gAy, gAvSize, gAvSize);
    ctx.restore();

    ctx.save();
    ctx.strokeStyle = "#FF80B5";
    ctx.lineWidth = 3;
    roundRect(ctx, gAx, gAy, gAvSize, gAvSize, 17);
    ctx.stroke();
    ctx.restore();
  } else {
    ctx.fillStyle = "#50132F";
    roundRect(ctx, gAx, gAy, gAvSize, gAvSize, 17);
    ctx.fill();

    ctx.font = "44px Arial";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#FFFFFF";
    ctx.fillText("🏠", gAx + gAvSize / 2, gAy + gAvSize / 2);
  }

  const gTx = gAx + gAvSize + 23;
  const gTw = rRight - gTx;
  const gCenterY = gAy + gAvSize / 2;

  drawWrappedText(ctx, safeGroup, gTx, gCenterY, gTw, {
    maxSize: 31,
    minSize: 16,
    maxLines: 2,
    color: "#FFFFFF"
  });

  // DIVIDER

  const dividerY = gAy + gAvSize + 24;

  const dividerGradient = ctx.createLinearGradient(rX, 0, rRight, 0);
  dividerGradient.addColorStop(0, "rgba(255,140,190,0.5)");
  dividerGradient.addColorStop(1, "rgba(255,140,190,0)");

  ctx.strokeStyle = dividerGradient;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(rX, dividerY);
  ctx.lineTo(rRight, dividerY);
  ctx.stroke();

  // ADDED BY

  const invSecY = dividerY + 28;
  const invAvR = 52;

  ctx.font = 'bold 13px "Segoe UI", Arial';
  ctx.textAlign = "left";
  ctx.fillStyle = "#FFB3CF";
  ctx.fillText("A D D E D   B Y", rX, invSecY);

  const invAy = invSecY + 15;
  const invCX = rX + invAvR;
  const invCY = invAy + invAvR;

  if (inviterImg) {
    ctx.save();
    ctx.shadowColor = "rgba(255,100,160,0.6)";
    ctx.shadowBlur = 18;
    ctx.strokeStyle = "#FF8DBB";
    ctx.lineWidth = 3;

    ctx.beginPath();
    ctx.arc(invCX, invCY, invAvR + 4, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    drawCircleAvatar(ctx, inviterImg, invCX, invCY, invAvR);
  } else {
    ctx.fillStyle = "#50132F";
    ctx.beginPath();
    ctx.arc(invCX, invCY, invAvR, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#FFFFFF";
    ctx.font = "34px Arial";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("👤", invCX, invCY);
  }

  const invTextX = invCX + invAvR + 20;
  const invTextW = rRight - invTextX;

  drawWrappedText(ctx, safeInviter, invTextX, invCY, invTextW, {
    maxSize: 30,
    minSize: 16,
    maxLines: 2,
    color: "#FFFFFF"
  });

  // FOOTER

  const footerY = 530;
  const footerH = 60;

  const footerGradient = ctx.createLinearGradient(rX, footerY, rRight, footerY + footerH);
  footerGradient.addColorStop(0, "rgba(255,90,160,0.17)");
  footerGradient.addColorStop(1, "rgba(255,20,90,0.08)");

  ctx.fillStyle = footerGradient;
  roundRect(ctx, rX, footerY, rW, footerH, 15);
  ctx.fill();

  ctx.strokeStyle = "rgba(255,150,195,0.30)";
  ctx.lineWidth = 1;
  roundRect(ctx, rX, footerY, rW, footerH, 15);
  ctx.stroke();

  ctx.save();
  ctx.textAlign = "center";
  ctx.font = 'bold 24px "Segoe UI", Arial';

  const brandGradient = ctx.createLinearGradient(rX, 0, rRight, 0);
  brandGradient.addColorStop(0, "#FFFFFF");
  brandGradient.addColorStop(0.5, "#FFB1D0");
  brandGradient.addColorStop(1, "#FF5C9F");

  ctx.fillStyle = brandGradient;
  ctx.shadowColor = "rgba(255,90,160,0.6)";
  ctx.shadowBlur = 15;
  ctx.fillText("Powered By Sumon", rX + rW / 2, footerY + 37);
  ctx.restore();

  ctx.save();
  ctx.textAlign = "right";
  ctx.font = '400 14px "Segoe UI", Arial';
  ctx.fillStyle = "rgba(255,255,255,0.55)";
  ctx.fillText("Enjoy Your Stay ✨", W - 28, H - 20);
  ctx.restore();

  const tempPath = path.join(
    __dirname,
    `temp_welcome_${Date.now()}.png`
  );

  await fs.writeFile(tempPath, canvas.toBuffer("image/png"));

  return tempPath;
      }
