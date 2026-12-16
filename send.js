// 정해진 시각에 오늘의 글감을 푸시로 보냅니다. (GitHub Actions에서 실행)
const webpush = require("web-push");
const words = require("./words.json");

const SLOTS = [7, 9, 12, 14, 16, 19, 21, 23];
const EPOCH = Date.UTC(2026, 11, 16); // 2026-12-16 (KST 기준 날짜)

// 한국 시간 (실행이 늦어질 수 있어 10분 앞까지 같은 시각으로 본다)
const kst = new Date(Date.now() + 9 * 3600e3 + 10 * 60e3);
const day = Math.floor((Date.UTC(kst.getUTCFullYear(), kst.getUTCMonth(), kst.getUTCDate()) - EPOCH) / 864e5);
const minutes = kst.getUTCHours() * 60 + kst.getUTCMinutes();
let slot = 0;
for (let i = SLOTS.length - 1; i >= 0; i--) { if (minutes >= SLOTS[i] * 60) { slot = i; break; } }
const w = words[(Math.max(0, day) * SLOTS.length + slot) % words.length];

const payload = JSON.stringify({
  title: `오늘의 글감 · ${SLOTS[slot]}시`,
  body: `${w.w} — ${w.m}\n${slot % 2 === 0 ? w.s1 : w.s2}\n${w.q}`,
  tag: `g-${day}-${slot}`,
});

webpush.setVapidDetails("https://giniecr-dotcom.github.io/geulgam/", process.env.VAPID_PUBLIC_KEY, process.env.VAPID_PRIVATE_KEY);
const sub = JSON.parse(process.env.PUSH_SUBSCRIPTION);

webpush.sendNotification(sub, payload, { TTL: 3600, urgency: "high" })
  .then((r) => console.log("sent", r.statusCode, w.w, SLOTS[slot]))
  .catch((e) => { console.error("failed", e.statusCode, e.body); process.exit(1); });
