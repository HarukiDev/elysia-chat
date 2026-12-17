<div align="center">
 
<img src="web/waifu-chat/img/tertawa.webp" alt="Elysia tertawa" width="220">
 
# 💖 Elysia Chat
 
🌐 **Bahasa Indonesia** · [English](README.md)
 
**Ngobrol santai sama Elysia, cewek anime yang ceria, usil, dan manja.**
Ekspresinya berubah mengikuti suasana hati setiap kali dia membalas~
 
[![Live Demo](https://img.shields.io/badge/🌸_Coba_Sekarang-elysia--chat.workers.dev-ff69b4?style=for-the-badge)](https://elysia-chat.jimmydragneel01.workers.dev)
 
![Cloudflare Workers](https://img.shields.io/badge/Cloudflare-Workers-F38020?logo=cloudflare&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-Vanilla-F7DF1E?logo=javascript&logoColor=black)
![OpenRouter](https://img.shields.io/badge/AI-OpenRouter-6467F2)
 
</div>
 
---
 
## ✨ Fitur
 
- 💬 **Chat gaya teman dekat.** Elysia pakai "aku" dan "kamu", kalimat pendek, dan kata gaul (dong, sih, deh, hehe).
- 🎭 **Ekspresi yang hidup.** Setiap balasan diawali satu tag suasana hati, lalu sprite Elysia berganti sesuai tag itu.
- 👀 **Animasi kedip.** Elysia berkedip supaya terasa lebih hidup.
- 🔒 **API key aman.** Key OpenRouter disimpan sebagai secret di Cloudflare, tidak ada di kode maupun di browser.
- 🛡️ **Perlindungan dasar.** Ada batas kecepatan per pengunjung, batas panjang pesan, dan batas riwayat chat.
- 🔁 **Cadangan otomatis.** Kalau satu model sibuk atau gagal, proxy mencoba model berikutnya.
- ⚡ **Gratis dan cepat.** Berjalan di Cloudflare Workers dan memakai model gratis dari OpenRouter.
 
## 🎭 Ekspresi Elysia
 
| | | | |
|:---:|:---:|:---:|:---:|
| <img src="web/waifu-chat/img/biasa.webp" width="110"><br>**biasa** | <img src="web/waifu-chat/img/senyum.webp" width="110"><br>**senyum** | <img src="web/waifu-chat/img/senang.webp" width="110"><br>**senang** | <img src="web/waifu-chat/img/tertawa.webp" width="110"><br>**tertawa** |
| <img src="web/waifu-chat/img/malu.webp" width="110"><br>**malu** | <img src="web/waifu-chat/img/malu_banget.webp" width="110"><br>**malu banget** | <img src="web/waifu-chat/img/sedih.webp" width="110"><br>**sedih** | <img src="web/waifu-chat/img/marah.webp" width="110"><br>**marah** |
| <img src="web/waifu-chat/img/kesal.webp" width="110"><br>**kesal** | <img src="web/waifu-chat/img/kaget.webp" width="110"><br>**kaget** | <img src="web/waifu-chat/img/bingung.webp" width="110"><br>**bingung** | <img src="web/waifu-chat/img/lelah.webp" width="110"><br>**lelah** |
 
<!--
Mau nambah screenshot tampilan chat?
1. Buka web-nya, tekan tombol Print Screen / pakai Snipping Tool, simpan sebagai docs/screenshot.png
2. Hapus tanda komentar di bawah ini:
 
<div align="center">
  <img src="docs/screenshot.png" alt="Tampilan Elysia Chat" width="700">
</div>
-->
 
## 🧩 Cara Kerjanya
 
```
┌──────────────┐      ┌────────────────────┐      ┌──────────────────┐      ┌────────────┐
│   Browser    │ ───▶ │  elysia-chat       │      │  waifu-proxy     │ ───▶ │ OpenRouter │
│  (kamu)      │      │  (web statis)      │ ───▶ │  (Worker proxy)  │ ◀─── │   (AI)     │
└──────────────┘      └────────────────────┘      └──────────────────┘      └────────────┘
```
 
1. Kamu membuka web statis **elysia-chat** dan mengetik pesan.
2. Web mengirim pesan ke Worker **waifu-proxy** lewat `POST /chat`.
3. Worker menambahkan persona Elysia dan API key rahasia, lalu meneruskan ke OpenRouter.
4. Balasan kembali ke browser. Tag suasana hati di awal balasan menentukan sprite yang tampil.
 
Karena key hanya ada di Worker, pengunjung web tidak bisa melihat atau mencurinya.
 
## 📁 Struktur Proyek
 
```
.
├── proxy/                    # Cloudflare Worker (proxy ke OpenRouter)
│   ├── worker.js
│   └── wrangler.jsonc
├── web/                      # Web statis
│   ├── wrangler.jsonc
│   └── waifu-chat/
│       ├── index.html
│       ├── css/
│       ├── js/               # app.js, config.js, sprites.js
│       └── img/              # sprite ekspresi Elysia (.webp)
└── .gitignore
```
 
> ⚠️ `worker.js` hanya boleh ada di folder `proxy/`. Jangan pernah dimasukkan ke `web/`, karena isi folder `web/` bersifat publik.
 
## 🚀 Deploy Sendiri
 
### Yang dibutuhkan
 
- [Node.js](https://nodejs.org) versi LTS
- Akun [Cloudflare](https://dash.cloudflare.com) (gratis)
- API key dari [OpenRouter](https://openrouter.ai)
 
### Langkah-langkah
 
**1. Clone repo dan login ke Cloudflare**
 
```bash
git clone https://github.com/NAMAKAMU/NAMA-REPO.git
cd NAMA-REPO
npx wrangler login
```
 
**2. Deploy proxy**
 
```bash
cd proxy
npx wrangler secret put OPENROUTER_KEY   # tempel key di prompt yang muncul, bukan di perintah
npx wrangler deploy
```
 
Catat alamat hasil deploy, misalnya `https://waifu-proxy.NAMAKAMU.workers.dev`.
 
**3. Sambungkan web ke proxy**
 
Buka `web/waifu-chat/js/config.js`, lalu isi `base` dengan alamat proxy tadi (tanpa `/chat` di belakang):
 
```js
const DEFAULTS = {
  name: "Elysia",
  base: "https://waifu-proxy.NAMAKAMU.workers.dev"
};
```
 
**4. Deploy web**
 
Ubah `name` di `web/wrangler.jsonc` kalau mau nama project sendiri, lalu:
 
```bash
cd ../web
npx wrangler deploy
```
 
Selesai! Buka alamat web yang muncul di akhir output dan sapa Elysia 💕
 
## 🛠️ Mengubah Elysia
 
| Mau ubah apa | Edit file | Lalu deploy dari |
|---|---|---|
| Kepribadian dan gaya bicara | `proxy/worker.js` (bagian `PERSONA`) | `proxy/` |
| Model AI | `proxy/worker.js` (bagian `MODELS`) | `proxy/` |
| Batas pesan per menit | `proxy/worker.js` (`MAX_PER_MENIT`) | `proxy/` |
| Nama karakter dan alamat proxy | `web/waifu-chat/js/config.js` | `web/` |
| Tampilan | `web/waifu-chat/css/style.css` | `web/` |
| Gambar ekspresi | `web/waifu-chat/img/` | `web/` |
 
Perintah deploy selalu sama: `npx wrangler deploy`.
 
## 🔐 Catatan Keamanan
 
- API key **tidak pernah** ditulis di file. Simpan lewat `npx wrangler secret put`.
- Saat `secret put`, ketik nama secret di perintah dan tempel nilainya **hanya** di prompt `Enter a secret value`.
- Folder `.wrangler/` dan `node_modules/` sudah masuk `.gitignore`.
- Rate limit di proxy bersifat dasar. Untuk trafik besar, pertimbangkan Cloudflare Rate Limiting atau Turnstile.
 
## 🙏 Terima Kasih
 
- [Cloudflare Workers](https://workers.cloudflare.com) untuk hosting gratisnya
- [OpenRouter](https://openrouter.ai) untuk akses ke berbagai model AI
 
<div align="center">
 
Dibuat dengan 💖 oleh **Jimmy**
 
</div>
 
