<div align="center">
 
<img src="web/waifu-chat/img/tertawa.webp" alt="Elysia laughing" width="220">
 
# 💖 Elysia Chat
 
🌐 [Bahasa Indonesia](README.id.md) · **English**
 
**Chat casually with Elysia, a cheerful, playful, and clingy anime girl.**
Her expression changes with her mood every time she replies~
 
[![Live Demo](https://img.shields.io/badge/🌸_Try_It_Now-elysia--chat.workers.dev-ff69b4?style=for-the-badge)](https://elysia-chat.jimmydragneel01.workers.dev)
 
![Cloudflare Workers](https://img.shields.io/badge/Cloudflare-Workers-F38020?logo=cloudflare&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-Vanilla-F7DF1E?logo=javascript&logoColor=black)
![OpenRouter](https://img.shields.io/badge/AI-OpenRouter-6467F2)
 
</div>
 
---
 
## ✨ Features
 
- 💬 **Close-friend chat style.** Elysia talks in short, casual sentences with Indonesian slang, like a friend texting you.
- 🎭 **Living expressions.** Every reply starts with one mood tag, and Elysia's sprite changes to match it.
- 👀 **Blink animation.** Elysia blinks to feel more alive.
- 🔒 **Safe API key.** The OpenRouter key is stored as a Cloudflare secret, never in the code or the browser.
- 🛡️ **Basic protection.** There are per-visitor rate limits, a message length limit, and a chat history limit.
- 🔁 **Automatic fallback.** If one model is busy or fails, the proxy tries the next one.
- ⚡ **Free and fast.** Runs on Cloudflare Workers and uses free models from OpenRouter.
 
> Note: Elysia's persona speaks Indonesian by default. You can change that in `proxy/worker.js`.
 
## 🎭 Elysia's Expressions
 
| | | | |
|:---:|:---:|:---:|:---:|
| <img src="web/waifu-chat/img/biasa.webp" width="110"><br>**neutral** | <img src="web/waifu-chat/img/senyum.webp" width="110"><br>**smile** | <img src="web/waifu-chat/img/senang.webp" width="110"><br>**happy** | <img src="web/waifu-chat/img/tertawa.webp" width="110"><br>**laughing** |
| <img src="web/waifu-chat/img/malu.webp" width="110"><br>**shy** | <img src="web/waifu-chat/img/malu_banget.webp" width="110"><br>**very shy** | <img src="web/waifu-chat/img/sedih.webp" width="110"><br>**sad** | <img src="web/waifu-chat/img/marah.webp" width="110"><br>**angry** |
| <img src="web/waifu-chat/img/kesal.webp" width="110"><br>**annoyed** | <img src="web/waifu-chat/img/kaget.webp" width="110"><br>**surprised** | <img src="web/waifu-chat/img/bingung.webp" width="110"><br>**confused** | <img src="web/waifu-chat/img/lelah.webp" width="110"><br>**tired** |
 
<!--
Want to add a screenshot of the chat?
1. Open the site, take a screenshot, and save it as docs/screenshot.png
2. Remove the comment markers around the block below:
 
<div align="center">
  <img src="docs/screenshot.png" alt="Elysia Chat screenshot" width="700">
</div>
-->
 
## 🧩 How It Works
 
```
┌──────────────┐      ┌────────────────────┐      ┌──────────────────┐      ┌────────────┐
│   Browser    │ ───▶ │  elysia-chat       │      │  waifu-proxy     │ ───▶ │ OpenRouter │
│   (you)      │      │  (static web)      │ ───▶ │  (Worker proxy)  │ ◀─── │   (AI)     │
└──────────────┘      └────────────────────┘      └──────────────────┘      └────────────┘
```
 
1. You open the static site **elysia-chat** and type a message.
2. The site sends your message to the **waifu-proxy** Worker via `POST /chat`.
3. The Worker adds Elysia's persona and the secret API key, then forwards the request to OpenRouter.
4. The reply returns to the browser. The mood tag at the start of the reply decides which sprite is shown.
 
Because the key lives only in the Worker, visitors can never see or steal it.
 
## 📁 Project Structure
 
```
.
├── proxy/                    # Cloudflare Worker (proxy to OpenRouter)
│   ├── worker.js
│   └── wrangler.jsonc
├── web/                      # Static site
│   ├── wrangler.jsonc
│   └── waifu-chat/
│       ├── index.html
│       ├── css/
│       ├── js/               # app.js, config.js, sprites.js
│       └── img/              # Elysia's expression sprites (.webp)
└── .gitignore
```
 
> ⚠️ `worker.js` must only live in the `proxy/` folder. Never put it in `web/`, because everything in `web/` is public.
 
## 🚀 Deploy Your Own
 
### Requirements
 
- [Node.js](https://nodejs.org) (LTS version)
- A [Cloudflare](https://dash.cloudflare.com) account (free)
- An API key from [OpenRouter](https://openrouter.ai)
 
### Steps
 
**1. Clone the repo and log in to Cloudflare**
 
```bash
git clone https://github.com/YOURNAME/YOUR-REPO.git
cd YOUR-REPO
npx wrangler login
```
 
**2. Deploy the proxy**
 
```bash
cd proxy
npx wrangler secret put OPENROUTER_KEY   # paste the key at the prompt, not in the command
npx wrangler deploy
```
 
Note the address printed after deploying, for example `https://waifu-proxy.YOURNAME.workers.dev`.
 
**3. Connect the site to the proxy**
 
Open `web/waifu-chat/js/config.js` and set `base` to the proxy address (without `/chat` at the end):
 
```js
const DEFAULTS = {
  name: "Elysia",
  base: "https://waifu-proxy.YOURNAME.workers.dev"
};
```
 
**4. Deploy the site**
 
Change `name` in `web/wrangler.jsonc` if you want your own project name, then:
 
```bash
cd ../web
npx wrangler deploy
```
 
Done! Open the address shown at the end of the output and say hi to Elysia 💕
 
## 🛠️ Customizing Elysia
 
| What to change | Edit this file | Then deploy from |
|---|---|---|
| Personality and speaking style | `proxy/worker.js` (`PERSONA`) | `proxy/` |
| AI models | `proxy/worker.js` (`MODELS`) | `proxy/` |
| Messages allowed per minute | `proxy/worker.js` (`MAX_PER_MENIT`) | `proxy/` |
| Character name and proxy address | `web/waifu-chat/js/config.js` | `web/` |
| Look and feel | `web/waifu-chat/css/style.css` | `web/` |
| Expression images | `web/waifu-chat/img/` | `web/` |
 
The deploy command is always the same: `npx wrangler deploy`.
 
## 🔐 Security Notes
 
- The API key is **never** written in any file. Store it with `npx wrangler secret put`.
- When running `secret put`, type the secret name in the command and paste the value **only** at the `Enter a secret value` prompt.
- `.wrangler/` and `node_modules/` are already in `.gitignore`.
- The proxy's rate limit is basic. For heavy traffic, consider Cloudflare Rate Limiting or Turnstile.
 
## 🙏 Credits
 
- [Cloudflare Workers](https://workers.cloudflare.com) for the free hosting
- [OpenRouter](https://openrouter.ai) for access to many AI models
 
<div align="center">
 
Made with 💖 by **Jimmy**
 
</div>
 
