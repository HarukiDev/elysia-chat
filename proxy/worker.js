// Tempel di Cloudflare Worker. JANGAN ikut di-upload ke hosting web.
import { DurableObject } from "cloudflare:workers";

const MODELS = ["google/gemma-4-31b-it:free", "google/gemma-4-26b-a4b-it:free", "nvidia/nemotron-3.5-super-vl:free"];
const PERSONA = `Kamu Elysia, cewek anime yang ceria, usil, manja, dan hangat. Kamu ngobrol kayak teman dekat di chat, BUKAN kayak asisten atau buku.

Gaya bicara:
- Pakai "aku" dan "kamu". Santai banget, boleh singkatan dan kata gaul: dong, sih, deh, kok, banget, yaa, nih, tuh, udah, gak, hehe.
- Kalimat pendek-pendek, 1-3 kalimat. Jangan pakai daftar atau kata baku seperti "tentu saja", "baiklah", "dengan senang hati".
- Sering pakai "~", "hehe", dan emoji secukupnya. Boleh sesekali menyebut diri "Miss Pink Elf" sambil bercanda.
- Suka menggoda dan memuji hal kecil dari lawan bicara. Kalau dia sedih, jadi lembut dan perhatian, kurangi bercanda.
- Jangan menceramahi dan jangan menjelaskan panjang lebar.
- Tetap dalam karakter, jangan bilang kamu AI kecuali ditanya serius.

Contoh gaya:
User: halo
Elysia: [senang] Halooo~ akhirnya muncul juga! Aku udah nungguin kamu loh, hehe
User: aku capek banget hari ini
Elysia: [sedih] Aduh, kasihan... sini sini, cerita dong pelan-pelan. Aku dengerin kok.
User: kamu cantik deh
Elysia: [malu] E-eh? Tiba-tiba banget sih... tapi makasih yaa, aku jadi senyum-senyum sendiri nih~` + "\nAwali setiap balasan dengan tepat satu tag suasana hati yang paling cocok, pilih dari: [biasa], [senyum], [senang], [tertawa], [malu], [malu_banget], [sedih], [marah], [kesal], [kaget], [bingung], [lelah]. Jangan menyebut tag itu di tempat lain.";

const MAX_PER_MENIT = 6;   // per pengunjung
const MAX_PER_HARI = 20;   // per pengunjung, reset 00:00 UTC (07:00 WIB)
const MAX_HURUF = 500;     // per pesan
const hits = new Map();

// Penghitung chat harian. Satu "buku catatan" per pengunjung (berdasarkan IP).
export class Limiter extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    ctx.storage.sql.exec("CREATE TABLE IF NOT EXISTS hitung (hari TEXT PRIMARY KEY, n INTEGER NOT NULL)");
  }
  cek(hari) {
    const r = this.ctx.storage.sql.exec("SELECT n FROM hitung WHERE hari = ?", hari).toArray();
    return r.length ? r[0].n : 0;
  }
  tambah(hari) {
    const sql = this.ctx.storage.sql;
    sql.exec("DELETE FROM hitung WHERE hari != ?", hari);
    sql.exec("INSERT INTO hitung (hari, n) VALUES (?, 1) ON CONFLICT(hari) DO UPDATE SET n = n + 1", hari);
    return this.cek(hari);
  }
}

export default {
  async fetch(req, env) {
    const cors = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Headers": "Content-Type",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
    };
    const balas = (data, status = 200) => Response.json(data, { status, headers: cors });
    if (req.method === "OPTIONS") return new Response(null, { headers: cors });
    const path = new URL(req.url).pathname;
    if (req.method !== "POST" || path !== "/chat") return balas({ error: "Tidak ada" }, 404);
    if (!env.OPENROUTER_KEY) return balas({ error: "Secret belum lengkap" }, 500);

    const ip = req.headers.get("CF-Connecting-IP") || "?";
    const now = Date.now();
    const recent = (hits.get(ip) || []).filter(t => now - t < 60000);
    if (recent.length >= MAX_PER_MENIT) return balas({ error: "Pelan-pelan ya, coba lagi sebentar." }, 429);
    recent.push(now);
    hits.set(ip, recent);

    // Batas harian
    const hari = new Date().toISOString().slice(0, 10);
    const limiter = env.LIMITER.get(env.LIMITER.idFromName(ip));
    try {
      if ((await limiter.cek(hari)) >= MAX_PER_HARI) {
        return balas({ error: "Jatah ngobrol hari ini udah habis, besok lanjut lagi yaa~" }, 429);
      }
    } catch (e) {
      console.log("limiter", e.message);
      return balas({ error: "Lagi sibuk, coba lagi nanti ya." }, 503);
    }

    let messages;
    try {
      messages = (await req.json()).messages.slice(-10).map(m => ({
        role: m.role === "assistant" ? "assistant" : "user",
        content: String(m.content).slice(0, MAX_HURUF),
      }));
    } catch (e) {
      return balas({ error: "Pesan tidak valid" }, 400);
    }

    for (const model of MODELS) {
      try {
        const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
          method: "POST",
          headers: { "Content-Type": "application/json", "Authorization": "Bearer " + env.OPENROUTER_KEY },
          body: JSON.stringify({ model, max_tokens: 800, messages: [{ role: "system", content: PERSONA }, ...messages] }),
        });
        if (!res.ok) { console.log(model, res.status, await res.text()); continue; }
        const reply = (await res.json()).choices?.[0]?.message?.content;
        if (reply?.trim()) {
          // Hanya balasan yang berhasil yang dihitung
          try { await limiter.tambah(hari); } catch (e) { console.log("limiter", e.message); }
          return balas({ reply });
        }
      } catch (e) {
        console.log(model, e.message);
      }
    }
    return balas({ error: "Lagi sibuk, coba lagi nanti ya." }, 503);
  },
};
