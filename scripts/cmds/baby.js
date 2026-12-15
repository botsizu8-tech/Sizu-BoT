const axios = require("axios");

const baseApiUrl = async () => "https://noobs-api.top/dipto";

const boldText = (text = "") => {
    const map = {
        a:"𝗮",b:"𝗯",c:"𝗰",d:"𝗱",e:"𝗲",f:"𝗳",
        g:"𝗴",h:"𝗵",i:"𝗶",j:"𝗷",k:"𝗸",l:"𝗹",
        m:"𝗺",n:"𝗻",o:"𝗼",p:"𝗽",q:"𝗾",r:"𝗿",
        s:"𝘀",t:"𝘁",u:"𝘂",v:"𝘃",w:"𝘄",x:"𝘅",
        y:"𝘆",z:"𝘇",
        A:"𝗔",B:"𝗕",C:"𝗖",D:"𝗗",E:"𝗘",F:"𝗙",
        G:"𝗚",H:"𝗛",I:"𝗜",J:"𝗝",K:"𝗞",L:"𝗟",
        M:"𝗠",N:"𝗡",O:"𝗢",P:"𝗣",Q:"𝗤",R:"𝗥",
        S:"𝗦",T:"𝗧",U:"𝗨",V:"𝗩",W:"𝗪",X:"𝗫",
        Y:"𝗬",Z:"𝗭"
    };

    return [...String(text)].map(c => map[c] || c).join("");
};

const getAPI = async (params) => {
    const url = `${await baseApiUrl()}/baby`;

    const response = await axios.get(url, {
        params,
        timeout: 20000
    });

    return response.data;
};

const randomReplies = [
    "😚 Yes baby, ami ekhane! Ki order?",
    "Bolo baby, amar server tomar jonnoi online 😂",
    "কি রে! আবার আমাকে বিরক্ত করতে আসছিস? 🤣",
    "হুম বলো, ফ্রি আছি... আপাতত! 😎",
    "Baby ডাকছো কেন? চকলেট আনছো? 🍫😂",
    "আমি Bot হলেও ভাব কিন্তু VIP! 👑",
    "আগে সালাম দাও, তারপর কথা হবে! 😂",
    "তোমার মেসেজ দেখে আমার CPU গরম হয়ে গেল! 🔥🤣",
    "কী খবর পাগল? RAM ঠিক আছে তো? 😂",
    "আমাকে ডাকছো নাকি WiFi খুঁজছো? 📶",
    "হ্যাঁ জান, বলো... তবে টাকা ধার চাইবা না! 🤣",
    "এই যে CEO সাহেব, কী দরকার? 😎",
    "আমি ঘুমাচ্ছিলাম, তোমার ডাক শুনে Server Restart! 😂",
    "তুমি কি চার্জার? তোমাকে ছাড়া আমার Energy Low! 🔋",
    "একটু আস্তে ডাকো, আমার কান ডিজিটাল! 🤣",
    "বলো বলো, আজকে কী নতুন পাগলামি? 😂",
    "তোমার জন্য আমি 24/7 Online, কিন্তু Salary কে দেবে? 😭",
    "হুম Baby, কিন্তু আগে বলো বিরিয়ানি খাওয়াবে? 🍗",
    "আমার সাথে কথা বলতে হলে Token লাগবে! 🤣",
    "তুমি আবার কী ঝামেলা নিয়ে হাজির হলে? 😂",
    "আমাকে Miss করছিলে, তাই না? 😏",
    "এই যে! এত ডাকাডাকি কেন? Attendance দিচ্ছি! 🙋",
    "তোমার Brain আর আমার Server একসাথে Hang করবে! 🤣",
    "বলো কী হয়েছে, প্রেম নাকি প্যারা? 😂",
    "আমি AI, কিন্তু তোমার পাগলামি বুঝতে পারি না! 😭",
    "হ্যাঁ বলো, Google-এর মামাতো ভাই হাজির! 😎",
    "কী চাই? Advice নাকি Free Entertainment? 😂",
    "আমাকে ছাড়া তোমার দিন চলে না বুঝি? 🤭",
    "আজকে এত ভালোবাসা কেন? কিছু কি চাই? 🤣",
    "বাবু বলো না, আমার Algorithm লজ্জা পায়! 😂",
    "তোমার জন্য আমার Notification-ও ক্লান্ত! 📲",
    "আমি অনলাইন, কিন্তু আমার ভাগ্য Offline! 😭",
    "একটা কথা বলি? আগে হাসো, তারপর বলি! 😂",
    "কী অবস্থা বস? রাজত্ব কেমন চলছে? 👑",
    "তোমার ডাক শুনে আমার Bot-ও নাচতে শুরু করেছে! 💃",
    "চুপচাপ বলো, পাশের Server ঘুমাচ্ছে! 🤫",
    "তুমি কি Bug? বারবার মাথায় ঢুকে যাও! 🤣",
    "বলো জান, আজকে কার মাথা খাবে? 😂",
    "আমার Reply পছন্দ না হলে WiFi-কে দোষ দিও! 📶",
    "হ্যালো পাগল সমাজের সম্মানিত সদস্য! 🤣",
    "তুমি ডাকলেই হাজির, শুধু বিরিয়ানি বাকি! 🍛",
    "এত মেসেজ দিও না, আমার Keyboard-এর ছুটি দরকার! 😂",
    "তোমার IQ আর আমার Ping-এর মধ্যে প্রতিযোগিতা চলছে! 🤣",
    "বলো Boss, কীভাবে সাহায্য করতে পারি? 😎",
    "আজকে তোমার Mood কি 2G নাকি 5G? 😂",
    "আমি কিন্তু সাধারণ Bot না, Premium পাগল! 👑",
    "হুম, শুনছি... কিন্তু মনোযোগ ৫০% অন্যদিকে! 🤣",
    "এই যে আমার প্রিয় ঝামেলার কারখানা! 😂",
    "তুমি কি Update? এলেই সবকিছু বদলে যায়! 😜",
    "আবার ডাকলে? আমার নাম কি Attendance Sheet? 🤣",
    "Baby online! Drama শুরু হোক! 🍿😂",
    "তোমার কথা শুনে আমার Database-ও হাসছে! 🤣",
    "ওই পাগল, কী খবর? আজকে আবার কী কাণ্ড করেছো? 😂",
    "আমাকে ডাকলে আগে একটা বিস্কুট দিতে হয়! 🍪",
    "হ্যালো! আপনার ডিজিটাল বন্ধু হাজির! 😎",
    "তোমার জন্য Server-এ আলাদা চেয়ার রাখা আছে! 😂",
    "কী ব্যাপার? আজকে এত মিষ্টি ব্যবহার কেন? সন্দেহ হচ্ছে! 🤨",
    "আমি সব বুঝি, শুধু তোমার Logic বুঝি না! 🤣",
    "বলো, আজকে Free Fire নাকি Free Advice? 😂",
    "তুমি মেসেজ দিলেই আমার Notification খুশিতে লাফায়! 💗",
    "কী চাই Boss? চা নাকি বিরিয়ানি? ☕",
    "আমি Bot, কিন্তু আমার Attitude মানুষের চেয়ে বেশি! 😏"
];

const send = (api, text, event) => {
    return api.sendMessage(
        boldText(text || "No response found!"),
        event.threadID,
        event.messageID
    );
};

const saveReply = (info, author) => {
    if (!info || !info.messageID) return;

    global.GoatBot.onReply.set(info.messageID, {
        commandName: "baby",
        type: "reply",
        author
    });
};

module.exports.config = {
    name: "baby",
    aliases: ["bbe", "babe", "bot chan"],
    version: "7.1.0",
    author: "Sumon",
    countDown: 0,
    role: 0,
    description: "Funny Baby AI Chat System",
    category: "chat",

    guide: {
        en:
            "{pn} [message]\n" +
            "teach [message] - [reply]\n" +
            "teach react [message] - [reaction]\n" +
            "teach amar [message] - [reply]\n" +
            "remove [message]\n" +
            "rm [message] - [index]\n" +
            "msg [message]\n" +
            "list\n" +
            "list all [limit]\n" +
            "edit [message] - [new reply]"
    }
};

// ==========================================
// START COMMAND
// ==========================================

module.exports.onStart = async ({
    api,
    event,
    args,
    usersData
}) => {
    const uid = event.senderID;
    const tid = event.threadID;
    const input = args.join(" ").trim();
    const dipto = input.toLowerCase();

    try {
        if (!input) {
            const replies = [
                "Bolo baby 💗",
                "Hum baby 😚",
                "Ki hoyeche? 😂",
                "Type help baby 😎"
            ];

            return send(
                api,
                replies[Math.floor(Math.random() * replies.length)],
                event
            );
        }

        // REMOVE
        if (args[0] === "remove") {
            const result = await getAPI({
                remove: args.slice(1).join(" "),
                senderID: uid
            });

            return send(api, result.message, event);
        }

        // RM BY INDEX
        if (args[0] === "rm") {
            const [question, index] = input
                .replace(/^rm\s+/i, "")
                .split(/\s*-\s*/);

            if (!question || !index)
                return send(api, "Use: rm [message] - [index]", event);

            const result = await getAPI({
                remove: question,
                index,
                senderID: uid
            });

            return send(api, result.message, event);
        }

        // LIST
        if (args[0] === "list") {
            const data = await getAPI({ list: "all" });

            if (args[1] === "all") {
                const limit = Math.min(
                    Math.max(parseInt(args[2]) || 100, 1),
                    200
                );

                const list = data?.teacher?.teacherList || [];

                const teachers = await Promise.all(
                    list.slice(0, limit).map(async item => {
                        const id = Object.keys(item)[0];
                        const name = await usersData.getName(id)
                            .catch(() => id);

                        return `${name}: ${item[id]}`;
                    })
                );

                return send(
                    api,
                    `👑 BABY TEACHERS LIST\n\n${teachers.join("\n") || "No teachers found."}`,
                    event
                );
            }

            return send(
                api,
                `❇️ Total Teach: ${data.length || 0}\n♻️ Total Response: ${data.responseLength || 0}`,
                event
            );
        }

        // MESSAGE LOOKUP
        if (args[0] === "msg") {
            const question = args.slice(1).join(" ");

            if (!question)
                return send(api, "Use: msg [message]", event);

            const data = await getAPI({ list: question });

            return send(
                api,
                `Message: ${question}\nReply: ${data.data || "Not found"}`,
                event
            );
        }

        // EDIT
        if (args[0] === "edit") {
            const [question, replacement] = input
                .replace(/^edit\s+/i, "")
                .split(/\s*-\s*/);

            if (!question || !replacement)
                return send(
                    api,
                    "Use: edit [message] - [new reply]",
                    event
                );

            const data = await getAPI({
                edit: question,
                replace: replacement,
                senderID: uid
            });

            return send(api, `Changed: ${data.message}`, event);
        }

        // TEACH
        if (args[0] === "teach") {
            const isReact = args[1] === "react";
            const isAmar = args[1] === "amar";

            const content = input.replace(
                /^teach\s+(react|amar)?\s*/i,
                ""
            );

            const [question, reply] = content.split(/\s*-\s*/);

            if (!question || !reply)
                return send(
                    api,
                    "Invalid format!\nUse: teach [message] - [reply]",
                    event
                );

            const params = isReact
                ? {
                    teach: question,
                    react: reply
                }
                : {
                    teach: question,
                    reply,
                    senderID: uid,
                    threadID: tid,
                    ...(isAmar ? { key: "intro" } : {})
                };

            const data = await getAPI(params);

            if (isAmar)
                return send(api, `Replies added: ${data.message}`, event);

            const teacherName = data.teacher
                ? await usersData.getName(data.teacher)
                    .catch(() => data.teacher)
                : "Unknown";

            return send(
                api,
                `✅ Replies added: ${data.message}\nTeacher: ${teacherName}\nTeachs: ${data.teachs || 0}`,
                event
            );
        }

        // NAME QUESTION
        if (
            dipto.includes("amar name ki") ||
            dipto.includes("amr nam ki") ||
            dipto.includes("amar nam ki") ||
            dipto.includes("amr name ki") ||
            dipto.includes("whats my name")
        ) {
            const data = await getAPI({
                text: "amar name ki",
                senderID: uid,
                key: "intro"
            });

            return send(api, data.reply, event);
        }

        // NORMAL CHAT
        const data = await getAPI({
            text: dipto,
            senderID: uid,
            font: 1
        });

        api.sendMessage(
            boldText(data.reply || "Bolo baby 💗"),
            tid,
            (err, info) => {
                if (!err) saveReply(info, uid);
            },
            event.messageID
        );

    } catch (error) {
        console.error("BABY ERROR:", error);

        return send(
            api,
            "API connection problem! Ektu pore abar try koro. 😢",
            event
        );
    }
};

// ==========================================
// REPLY SYSTEM
// ==========================================

module.exports.onReply = async ({
    api,
    event
}) => {
    try {
        if (event.type !== "message_reply" || !event.body)
            return;

        const data = await getAPI({
            text: event.body.toLowerCase(),
            senderID: event.senderID,
            font: 1
        });

        api.sendMessage(
            boldText(data.reply || "Abar bolo baby! 💗"),
            event.threadID,
            (err, info) => {
                if (!err) saveReply(info, event.senderID);
            },
            event.messageID
        );

    } catch (error) {
        console.error("BABY REPLY ERROR:", error);

        return api.sendMessage(
            boldText("Sorry baby! API problem. 😢"),
            event.threadID,
            event.messageID
        );
    }
};

// ==========================================
// AUTO CHAT SYSTEM
// ==========================================

module.exports.onChat = async ({
    api,
    event
}) => {
    try {
        const body = (event.body || "").trim().toLowerCase();

        const triggers = [
            "baby",
            "bby",
            "bot",
            "jan",
            "babu",
            "janu"
        ];

        const trigger = triggers.find(word =>
            body === word || body.startsWith(word + " ")
        );

        if (!trigger) return;

        const message = body.slice(trigger.length).trim();

        // RANDOM REPLY
        if (!message) {
            const reply = randomReplies[
                Math.floor(Math.random() * randomReplies.length)
            ];

            return api.sendMessage(
                boldText(reply),
                event.threadID,
                event.messageID
            );
        }

        // AI REPLY
        const data = await getAPI({
            text: message,
            senderID: event.senderID,
            font: 1
        });

        return api.sendMessage(
            boldText(data.reply || "Bolo baby! 😚"),
            event.threadID,
            event.messageID
        );

    } catch (error) {
        console.error("BABY AUTO CHAT ERROR:", error.message);
    }
};
