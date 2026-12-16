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
  if (typeof text !== "string") return String(text || "");
  return text.split("").map(c => SC_MAP[c] || c).join("");
}

function formatTime(seconds) {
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
  let value = bytes;
  while (value >= 1024 && i < units.length - 1) {
    value /= 1024;
    i++;
  }
  return `${value.toFixed(i === 0 ? 0 : 1)}${units[i]}`;
}

module.exports = {
  config: {
    name: "uptime3",
    aliases: ["up3", "runtime", "up3"],
    version: "2.0.0",
    author: "protik || fca by neoaz",
    countDown: 5,
    role: 0,
    shortDescription: "Bot and System Uptime",
    category: "info",
    guide: { en: "{pn}" }
  },

  onStart: async function ({ message, event }) {
    // 
    const botUptime = process.uptime();
    const sysUptime = os.uptime();

    const cpus = os.cpus();
    const cores = cpus.length;
    const cpuModel = (cpus[0] && cpus[0].model || "Unknown").trim();

    const totalMem = os.totalmem();
    const freeMem = os.freemem();
    const usedMem = totalMem - freeMem;
    const memPercent = ((usedMem / totalMem) * 100).toFixed(0);

    const botName = (global.GoatBot?.config?.nickNameBot) || "DI-ABLO JI-SOO";
    const cmdCount = global.GoatBot?.commands?.size || 0;
    const userCount = global.db?.allUserData?.length || 0;
    const threadCount = global.db?.allThreadData?.length || 0;

    // 
    let body = sc("ᴜᴘᴛɪᴍᴇ ꜱᴛᴀᴛᴜꜱ\n");
    body += "───────────────\n";
    body += `${sc("ʙᴏᴛ ᴜᴘ")} : ${formatTime(botUptime)}\n`;
    body += `${sc("ꜱʏꜱ ᴜᴘ")} : ${formatTime(sysUptime)}\n`;
    body += `${sc("ꜱʏꜱᴛᴇᴍ")} : ${sc(os.platform())} ${sc(os.arch())} (${cores} ${sc("cores")})\n`;
    body += `${sc("ʀᴀᴍ")}    : ${human(usedMem)} / ${human(totalMem)} (${memPercent}%)\n`;
    body += `${sc("ɴᴏᴅᴇ")}   : ${process.version}\n`;
    body += "───────────────\n";
    body += `${sc("ʙᴏᴛ")}    : ${sc(botName)}\n`;
    body += `${sc("ᴄᴍᴅꜱ")}   : ${cmdCount} | ${sc("ᴜꜱᴇʀꜱ")}: ${userCount} | ${sc("ɢᴄ")}: ${threadCount}`;

    // 
    const effects = ["avatar_love", "avatar_anger", "avatar_laugh", "avatar_cry"];
    const effect = effects[Math.floor(Math.random() * effects.length)];

    //
    try {
      return await message.reply({ body, effect });
    } catch (err) {
      // 
      return message.reply(body);
    }
  }
};
