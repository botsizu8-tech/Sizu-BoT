const axios = require("axios");
const fs = require("fs-extra");
const path = require("path");
const os = require("os");
const { createCanvas, loadImage } = require("canvas");

const PAIR_IMAGE = "https://files.catbox.moe/acelgl.jpg";

module.exports = {
  config: {
    name: "pair2",
    version: "2.0.0",
    author: "Sumon",
    countDown: 10,
    role: 0,
    shortDescription: "Random opposite gender pair",
    category: "fun",
    guide: {
      en: "{pn}"
    }
  },

  onStart: async function ({ api, event }) {
    const threadID = event.threadID;
    const senderID = String(event.senderID);

    try {
      const threadInfo = await api.getThreadInfo(threadID);
      const members = threadInfo.userInfo.map(u => String(u.id));

      const getInfo = ids => new Promise((resolve, reject) => {
        api.getUserInfo(ids, (err, data) => {
          if (err) return reject(err);
          resolve(data || {});
        });
      });

      const users = await getInfo(members);
      const sender = users[senderID];

      if (!sender) {
        return api.sendMessage("❌ তোমার profile পাওয়া যায়নি।", threadID);
      }

      const gender = Number(sender.gender);

      if (gender !== 1 && gender !== 2) {
        return api.sendMessage(
          "❌ তোমার Facebook profile gender শনাক্ত করা যায়নি।",
          threadID
        );
      }

      // 1 = Male, 2 = Female
      const oppositeGender = gender === 1 ? 2 : 1;

      const candidates = members.filter(id =>
        id !== senderID &&
        Number(users[id]?.gender) === oppositeGender
      );

      if (!candidates.length) {
        return api.sendMessage(
          "❌ Opposite gender member পাওয়া যায়নি!",
          threadID
        );
      }

      // Select one random opposite-gender member.
      const partnerID =
        candidates[Math.floor(Math.random() * candidates.length)];

      const partner = users[partnerID];

      // Arrange boy and girl correctly.
      const boy = gender === 1 ? sender : partner;
      const girl = gender === 2 ? sender : partner;

      const getAvatar = async user => {
        const url = user.thumbSrc || user.profilePic;

        if (!url) return null;

        try {
          const response = await axios.get(url, {
            responseType: "arraybuffer",
            timeout: 15000
          });

          return await loadImage(Buffer.from(response.data));
        } catch {
          return null;
        }
      };

      const [boyPic, girlPic] = await Promise.all([
        getAvatar(boy),
        getAvatar(girl)
      ]);

      const canvas = createCanvas(1024, 1024);
      const ctx = canvas.getContext("2d");

      const background = await loadImage(PAIR_IMAGE);
      ctx.drawImage(background, 0, 0, 1024, 1024);

      // Profile picture placement.
      function drawPP(img, x, y, size) {
        if (!img) return;

        const scale = Math.max(
          size / img.width,
          size / img.height
        );

        ctx.save();
        ctx.beginPath();
        ctx.arc(x, y, size / 2, 0, Math.PI * 2);
        ctx.clip();

        ctx.drawImage(
          img,
          x - img.width * scale / 2,
          y - img.height * scale / 2,
          img.width * scale,
          img.height * scale
        );

        ctx.restore();

        ctx.beginPath();
        ctx.arc(x, y, size / 2 + 4, 0, Math.PI * 2);
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 8;
        ctx.stroke();
      }

      // Boy on left, girl on right.
      drawPP(boyPic, 365, 235, 166);
      drawPP(girlPic, 558, 350, 166);

      const love = Math.floor(Math.random() * 41) + 60;

      // Bottom text panel.
      ctx.fillStyle = "rgba(30, 15, 45, 0.65)";
      ctx.fillRect(0, 830, 1024, 194);

      ctx.textAlign = "center";
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 42px Arial";
      ctx.fillText("♡ PERFECT PAIR ♡", 512, 890);

      ctx.font = "bold 29px Arial";
      ctx.fillText(
        `${boy.name || "Boy"} ♥ ${girl.name || "Girl"}`,
        512,
        940
      );

      ctx.fillStyle = "#ffd9eb";
      ctx.font = "bold 26px Arial";
      ctx.fillText(`${love}% LOVE MATCH`, 512, 990);

      const output = path.join(
        os.tmpdir(),
        `pair2_${Date.now()}.png`
      );

      await fs.writeFile(output, canvas.toBuffer("image/png"));

      return api.sendMessage(
        {
          body:
            `💗 SHIZU PAIR MATCH 💗\n\n` +
            `👦 ${boy.name}\n` +
            `👧 ${girl.name}\n\n` +
            `💘 Love Match: ${love}%`,
          attachment: fs.createReadStream(output)
        },
        threadID,
        async () => {
          await fs.remove(output).catch(() => {});
        },
        event.messageID
      );

    } catch (error) {
      console.error("PAIR2 ERROR:", error);

      return api.sendMessage(
        "❌ Pair system error! Check bot console.",
        threadID
      );
    }
  }
};
