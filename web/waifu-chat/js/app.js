const $ = id => document.getElementById(id);
const store = {
  get(k, d){ try{ const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; }catch(e){ return d; } },
  set(k, v){ try{ localStorage.setItem(k, JSON.stringify(v)); }catch(e){} }
};
const cfg = DEFAULTS;
let history = store.get("waifu-history", []);

const MOOD_TAGS = ["biasa","senyum","senang","tertawa","malu","malu_banget","sedih","marah","kesal","kaget","bingung","lelah"];
const SPRITE_FOR = { biasa:"biasa" };
let currentMood = "biasa";
function setMood(m){
  currentMood = SPRITES[m] ? m : "biasa";
  $("sprite").src = SPRITES[currentMood];
}
(function blinkLoop(){
  setTimeout(() => {
    if(currentMood === "biasa"){
      $("sprite").src = SPRITES.blink;
      setTimeout(() => { if(currentMood === "biasa") $("sprite").src = SPRITES.biasa; }, 150);
    }
    blinkLoop();
  }, 2500 + Math.random()*3500);
})();

function addMsg(text, cls){
  const d = document.createElement("div");
  d.className = "msg " + cls;
  d.textContent = text;
  $("log").appendChild(d);
  $("log").scrollTop = $("log").scrollHeight;
  return d;
}
function refreshUI(){
  $("name").textContent = cfg.name;
  document.title = cfg.name + " - Waifu Chat";
  $("status").textContent = "Online";
}
function renderHistory(){
  $("log").innerHTML = "";
  if(!history.length){
    addMsg("Halo! Aku " + cfg.name + ". Mau ngobrol apa hari ini?", "bot");
  }
  history.forEach(m => addMsg(m.content, m.role === "user" ? "me" : "bot"));
}

async function askAI(){
  const res = await fetch(cfg.base + "/chat", {
    method: "POST",
    headers: { "Content-Type":"application/json" },
    body: JSON.stringify({ messages: history.slice(-10) })
  });
  const data = await res.json();
  if(!res.ok) throw new Error(data.error);
  return data.reply;
}

$("form").addEventListener("submit", async e => {
  e.preventDefault();
  const text = $("input").value.trim();
  if(!text) return;
  $("input").value = "";
  addMsg(text, "me");
  history.push({role:"user", content:text});
  const wait = addMsg("...", "bot");
  setMood("bingung");
  let mood = "biasa", reply;
  try{
    reply = await askAI();
    const m = reply.match(/^\s*\[([a-z_]+)\]\s*/i);
    if(m){ mood = m[1].toLowerCase(); reply = reply.slice(m[0].length); }
    wait.textContent = reply;
    history.push({role:"assistant", content:reply});
    setMood(mood);
  }catch(err){
    wait.className = "msg sys";
    wait.textContent = err.message;
    history.pop();
    setMood("sedih");
  }
  store.set("waifu-history", history.slice(-60));
  $("log").scrollTop = $("log").scrollHeight;
});

$("clearChat").onclick = () => {
  history = []; store.set("waifu-history", []); renderHistory(); setMood("biasa");
};

refreshUI(); renderHistory(); setMood("biasa");
