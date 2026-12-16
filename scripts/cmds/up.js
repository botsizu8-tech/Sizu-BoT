"use strict";

const os = require("os");

// Small Caps Map
const SC_MAP = {
  a:"ᴀ",b:"ʙ",c:"ᴄ",d:"ᴅ",e:"ᴇ",f:"ꜰ",g:"ɢ",h:"ʜ",i:"ɪ",j:"ᴊ",
  k:"ᴋ",l:"ʟ",m:"ᴍ",n:"ɴ",o:"ᴏ",p:"ᴘ",q:"ǫ",r:"ʀ",s:"ꜱ",t:"ᴛ",
  u:"ᴜ",v:"ᴠ",w:"ᴡ",x:"x",y:"ʏ",z:"ᴢ",
  A:"ᴀ",B:"ʙ",C:"ᴄ",D:"ᴅ",E:"ᴇ",F:"ꜰ",G:"ɢ",H:"ʜ",I:"ɪ",J:"ᴊ",
  K:"ᴋ",L:"ʟ",M:"ᴍ",N:"ɴ",O:"ᴏ",P:"ᴘ",Q:"ǫ",R:"ʀ",S:"ꜱ",T:"ᴛ",
  U:"ᴜ",V:"ᴠ",W:"ᴡ",X:"x",Y:"ʏ",Z:"ᴢ"
};

function sc(text) {
  return String(text ?? "")
    .split("")
    .map(c => SC_MAP[c] || c)
    .join("");
}

function formatTime(seconds) {
  seconds = Math.floor(Number(seconds) || 0);

  const d = Math.floor(seconds / 86400);
  const h = Math.floor((seconds % 86400) / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.floor(seconds % 60);

  let res = "";
  if (d > 0) res += `${d}ᴅ `;
  if (h > 0) res += `${h}ʜ `;
  if (m > 0) res += `${m}ᴍ `;
  res += `${s}ꜱ`;

  return res;
}

function human(bytes) {
  const units = ["ʙ", "ᴋʙ", "ᴍʙ", "ɢʙ", "ᴛʙ"];
  let i = 0;
  let value = Number(bytes) || 0;

  while (value >= 1024 && i < units.length - 1) {
    value /= 1024;
    i++;
  }

  return `${value.toFixed(i === 0 ? 0 : 1)}${units[i]}`;
}

function getCount(data) {
  if (Array.isArray(data)) return data.length;
  if (data instanceof Map || data instanceof Set) return data.size;
  if (data && typeof data === "object") return Object.keys(data).length;
  return 0;
}

module.exports = {
  config: {
    name: "uptime",
    aliases: ["up", "runtime"],
    version: "2.1.0",
    author: "Sumon",
    countDown: 5,
    role: 0,
    shortDescription: "Bot and System Uptime",
    category: "info",
    guide: {
      en: "{pn}"
    }
  },

  onStart: async function ({ message }) {
    try {
      // Uptime
      const botUptime = process.uptime();
      const sysUptime = os.uptime();

      // CPU
      const cpus = os.cpus() || [];
      const cores = cpus.length;
      const cpuModel = cpus[0]?.model?.trim() || "Unknown";

      // RAM
      const totalMem = os.totalmem();
      const freeMem = os.freemem();
      const usedMem = totalMem - freeMem;

      const memPercent = totalMem
        ? ((usedMem / totalMem) * 100).toFixed(0)
        : "0";

      // Bot Information
      const botName =
        global.GoatBot?.config?.nickNameBot || "DI-ABLO JI-SOO";

      const cmdCount = getCount(global.GoatBot?.commands);

      const db = global.db;

      const userCount = getCount(db?.allUserData);
      const threadCount = getCount(db?.allThreadData);

      // System Information
      const platform = os.platform();
      const arch = os.arch();
      const nodeVersion = process.version;

      // Message Body
      let body = sc("ᴜᴘᴛɪᴍᴇ ꜱᴛᴀᴛᴜꜱ\n");

      body += "───────────────\n";

      body += `${sc("ʙᴏᴛ ᴜᴘ")} : ${formatTime(botUptime)}\n`;
      body += `${sc("ꜱʏꜱ ᴜᴘ")} : ${formatTime(sysUptime)}\n`;

      body += `${sc("ꜱʏꜱᴛᴇᴍ")} : ${sc(platform)} ${sc(arch)} (${cores} ${sc("cores")})\n`;

      body += `${sc("ᴄᴘᴜ")} : ${cpuModel}\n`;

      body += `${sc("ʀᴀᴍ")} : ${human(usedMem)} / ${human(totalMem)} (${memPercent}%)\n`;

      body += `${sc("ɴᴏᴅᴇ")} : ${nodeVersion}\n`;

      body += "───────────────\n";

      body += `${sc("ʙᴏᴛ")} : ${sc(botName)}\n`;

      body += `${sc("ᴄᴍᴅꜱ")} : ${cmdCount} | ${sc("ᴜꜱᴇʀꜱ")} : ${userCount} | ${sc("ɢᴄ")} : ${threadCount}`;

      // Random Effects
      const effects = [
        "avatar_love",
        "avatar_anger",
        "avatar_laugh",
        "avatar_cry"
      ];

      const effect = effects[
        Math.floor(Math.random() * effects.length)
      ];

      // Reply with Effect
      try {
        return await message.reply({
          body: body,
          effect: effect
        });
      } catch (error) {
        // Fallback without effect
        return await message.reply(body);
      }

    } catch (error) {
      console.error("[UPTIME ERROR]", error);

      return message.reply(
        "❌ Something went wrong while getting uptime information."
      );
    }
  }
};
