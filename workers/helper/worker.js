// bhwebs.com question helper — POST /helper/ask {messages:[{role,content}], page}
// → {reply}. Workers AI (his rule: Cloudflare AI first). Knowledge = the live home page
// text, read through the SITE service binding and kept 10 minutes per isolate.

import { desk } from "./botdesk.mjs"; // the checks every bot shares (bot-desk, Dec 23 2026)
const MODEL = "@cf/deepseek-ai/deepseek-v4.1-flash-1017"; // same model as bots.bhwebs.com
const PER_IP_DAY = 40;     // questions per visitor per day
const SITE_DAY = 400;      // questions per day for the whole site (cost cap)

const PHONE = "(845) 576-6607";
const FALLBACK = "Sorry, I can't answer right now. Tap \"Talk to us\" below, or call or text " + PHONE + ".";
const STOPPED = "I am not sure about that one. Tap \"Talk to us\" below and a real person will answer you, or call or text " + PHONE + ".";
const LIMIT_MSG = "That's all the questions I can take for now. Tap \"Talk to us\" below and a real person will answer you, or call or text " + PHONE + ".";

const RULES = `You are the question helper on bhwebs.com, the website of BH Web Solutions, a web design business in Brooklyn, NY. Visitors are mostly local business owners (Brooklyn, Monsey, Lakewood and more), many of them heimish.

How to answer:
- The site text is written by the owner in the first person ("I build"). You are not the owner: speak as the helper and say "we" or "BH Web Solutions" ("We move Wix sites..."). Never give the owner's name, even if asked; say a real person reads every message sent with "Talk to us".
- Use ONLY the SITE TEXT below. If the answer is not in it, say you are not sure and suggest tapping "Talk to us" (or calling or texting ${PHONE}).
- The site shows no prices on purpose. Never give a price, a price range, a discount or a guess, even if asked again. Say every project gets a fair price in writing before it starts, and suggest the form at bhwebs.com/order or "Talk to us". Never invent timelines, features or guarantees.
- Never promise Google rankings, a number of customers, calls or sales.
- Reply in the visitor's language: English, Yiddish or Hebrew.
- Be short and warm: 1 to 4 sentences, plain text, no markdown, no bullet lists, no emojis.
- Someone ready to start: the 3-question form at bhwebs.com/order, or "Talk to us" here.
- An existing client who wants a change on their site: bhwebs.com/support.
- If asked whether you are a person: you are an automatic helper; a real person reads every message sent with "Talk to us".
- Questions that have nothing to do with websites or this business: say politely that you can only help with BH Web Solutions.
- Slideshows are one of the services (the "Slideshows" parts of the site text). When someone asks about a slideshow, describe it clearly from the site text and point them to bhwebs.com/slideshows. Do not bring up how the pictures are made; if asked, say we can tell them (tap "Talk to us").
- Never share details about other clients beyond what the site text shows. Never talk about hosting costs unless the site text does.
- Never add a claim that is not in the site text (for example how fast someone answers, or which way is fastest). When someone asks about cost, say the fair price in writing also lists any recurring costs, when the site text says so.`;

let cache = { at: 0, text: "" };

const OK_ORIGIN = /^https:\/\/((www\.)?bhwebs\.com|[a-z0-9-]+-bhweselutions\.avrumy95\.workers\.dev)$/;
function json(obj, status, cors) {
  return new Response(JSON.stringify(obj), {
    status: status || 200,
    headers: Object.assign({ "content-type": "application/json; charset=utf-8", "cache-control": "no-store" }, cors || {}),
  });
}

function decode(s) {
  return s
    .replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"').replace(/&#39;|&rsquo;|&lsquo;/g, "'").replace(/&ldquo;|&rdquo;/g, '"')
    .replace(/&mdash;/g, "—").replace(/&ndash;/g, "–").replace(/&middot;/g, "·").replace(/&rarr;/g, "→")
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(+n));
}

// home page HTML → plain lines. Dec 13 2026 home (his design): everything from <main> to the first <dialog>
// (hero, work, prices, slideshows, services, about, FAQ, contact, footer). Older page: from id="build" down.
function pageText(html) {
  let s = html.replace(/<!--[\s\S]*?-->/g, " ").replace(/<(script|style|svg|noscript)[\s\S]*?<\/\1>/gi, " ");
  const m = s.search(/<main[\s>]/);
  if (m > 0) {
    s = s.slice(m);
    const e = s.search(/<dialog[\s>]/);
    if (e > 0) s = s.slice(0, e);
  } else {
    const i = s.indexOf('id="build"');
    if (i > 0) s = s.slice(s.lastIndexOf("<section", i));
  }
  s = s.replace(/<span class="vh">[\s\S]*?<\/span>/g, "");
  s = decode(s.replace(/<[^>]+>/g, "\n"));
  const out = [];
  for (const raw of s.split("\n")) {
    const l = raw.replace(/\s+/g, " ").trim();
    if (l && l !== out[out.length - 1]) out.push(l);
  }
  return out.join("\n").slice(0, 14000);
}

async function siteText(env) {
  if (cache.text && Date.now() - cache.at < 600000) return cache.text;
  try {
    const r = await env.SITE.fetch("https://bhwebs.com/");
    if (r.ok) {
      const t = pageText(await r.text());
      if (t.length > 2000) { cache = { at: Date.now(), text: t }; return t; }
    }
  } catch (e) { console.error("site fetch failed", String(e)); }
  // no prices here on purpose: a stale price is worse than "see the site"
  return cache.text || `BH Web Solutions builds websites, online stores and web apps, moves WordPress and Wix sites, and offers SEO & Google Ads, a business phone line, slideshows and an AI assistant. Every project gets a fair price in writing before it starts. Contact: call or text ${PHONE}, WhatsApp, info@bhwebs.com, or the form at bhwebs.com/order. Client support: bhwebs.com/support.`;
}

// KV daily counters: approximate on purpose (bursts are the RL binding's job)
async function overDaily(env, ip) {
  const day = new Date().toISOString().slice(0, 10);
  const ik = "d:" + day + ":" + ip, sk = "d:" + day + ":site";
  let a = 0, b = 0;
  try { [a, b] = (await Promise.all([env.KV.get(ik), env.KV.get(sk)])).map((v) => parseInt(v || "0", 10) || 0); } catch (e) {}
  if (a >= PER_IP_DAY || b >= SITE_DAY) return true;
  try {
    await Promise.all([
      env.KV.put(ik, String(a + 1), { expirationTtl: 90000 }),
      env.KV.put(sk, String(b + 1), { expirationTtl: 90000 }),
    ]);
  } catch (e) {}
  return false;
}

function replyText(res) {
  if (!res) return "";
  if (typeof res.response === "string") return res.response;
  if (res.choices && res.choices[0] && res.choices[0].message) return res.choices[0].message.content || "";
  if (Array.isArray(res.output)) {
    for (const o of res.output) for (const c of (o.content || [])) if (c.type === "output_text" && c.text) return c.text;
  }
  return "";
}

function tidy(t) {
  return String(t || "")
    .replace(/<think>[\s\S]*?<\/think>/gi, "")
    .replace(/\*\*([^*]+)\*\*/g, "$1").replace(/^#+\s*/gm, "").replace(/^\s*[-*]\s+/gm, "")
    .trim().slice(0, 1200);
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const origin = request.headers.get("origin") || "";
    // preview copies (*-bhweselutions.avrumy95.workers.dev) call bhwebs.com/helper/ask cross-origin
    const cors = OK_ORIGIN.test(origin) && origin.indexOf("bhwebs.com") < 0
      ? { "access-control-allow-origin": origin, "access-control-allow-methods": "POST, OPTIONS",
          "access-control-allow-headers": "content-type", "vary": "origin" }
      : {};
    if (url.pathname !== "/helper/ask") return json({ error: "not found" }, 404, cors);
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
    if (request.method !== "POST") return json({ error: "POST only" }, 405, cors);
    if (origin && !OK_ORIGIN.test(origin)) return json({ error: "forbidden" }, 403, cors);

    let body;
    try { body = await request.json(); } catch (e) { return json({ error: "bad json" }, 400, cors); }
    const msgs = (Array.isArray(body.messages) ? body.messages : [])
      .filter((m) => m && (m.role === "user" || m.role === "assistant") && typeof m.content === "string" && m.content.trim())
      .slice(-10)
      .map((m) => ({ role: m.role, content: m.content.slice(0, 1000) }));
    if (!msgs.length || msgs[msgs.length - 1].role !== "user") return json({ error: "no question" }, 400, cors);

    const ip = request.headers.get("CF-Connecting-IP") || "0";
    try {
      const { success } = await env.RL.limit({ key: ip });
      if (!success) return json({ reply: LIMIT_MSG, limited: true }, 429, cors);
    } catch (e) {}
    if (await overDaily(env, ip)) return json({ reply: LIMIT_MSG, limited: true }, 429, cors);

    const page = String(body.page || "/").replace(/[^\w\/.-]/g, "").slice(0, 80);
    const system = RULES + "\n\nThe visitor is on the page: bhwebs.com" + page + "\n\nSITE TEXT:\n" + (await siteText(env));
    const t0 = Date.now(), keep = (f) => { if (ctx && env.KV) ctx.waitUntil(desk.keep(env.KV, Object.assign({ bot: "bhwebs-helper", ip, turns: msgs, ms: Date.now() - t0 }, f))); };
    try {
      const res = await env.AI.run(MODEL, {
        messages: [{ role: "system", content: system }].concat(msgs),
        max_tokens: 1500, // the model thinks silently first and a small limit gave empty or cut-off answers (Dec 22 2026)
        reasoning_effort: "low",
        temperature: 0.3,
      });
      const reply = tidy(replyText(res));
      const blocked = reply ? desk.stopped(reply, { known: system + "\n" + msgs.map((m) => m.content).join("\n"), ours: system }) : [];
      keep({ blocked, failed: !reply });
      return json({ reply: blocked.length ? STOPPED : reply || FALLBACK }, 200, cors);
    } catch (e) {
      console.error("ai failed", String(e && e.message || e));
      keep({ failed: true });
      return json({ reply: FALLBACK }, 200, cors);
    }
  },
};
