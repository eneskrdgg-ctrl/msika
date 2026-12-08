// Each video: bpm, seed, frames [{b: beats, h: html, bg}]
const Y="#FFD23F", O="#E57B1E", G="#0D6B3F", R="#C8262F", K="#141414", W="#FFF7EE";
const item=(e,n,p,show=true)=>`<div class="it" style="opacity:${show?1:0}"><span class="e">${e}</span><span class="n">${n}</span><span class="pr">${p}</span></div>`;
const items=[["📱","Phone","K 1,800"],["🛋️","Sofa","K 2,500"],["🚲","Bicycle","K 900"],["📺","TV","K 800"]];
const list=(k)=>`<div class="its">${items.map((x,i)=>item(...x,i<k)).join("")}</div>`;
const no=(t,on)=>`<div class="no" style="opacity:${on?1:.0}">❌ <s>${t}</s></div>`;
const towns=[["Lusaka",O],["Kitwe",G],["Ndola",R],["Livingstone",K],["Kabwe",O],["Chipata",G]];
module.exports = {
 "r1-money-hidden": { bpm: 112, seed: 11, frames: [
  {b:2,bg:K,h:`<div class="hook" style="color:${Y}">STOP ✋</div>`,punch:1},
  {b:3,bg:Y,h:`<h1 style="color:${K}">There's money hiding in your house 👀</h1>`},
  {b:2,bg:W,h:`<h2>Look around…</h2>${list(1)}`},{b:1,bg:W,h:`<h2>Look around…</h2>${list(2)}`},
  {b:1,bg:W,h:`<h2>Look around…</h2>${list(3)}`},{b:2,bg:W,h:`<h2>Look around…</h2>${list(4)}`},
  {b:3,bg:G,h:`<div class="tot">= K 6,000</div><h2 style="text-align:center">sitting in your house 💰</h2>`,punch:1},
  {b:3,bg:O,h:`<h1>Sell it <span class="hl">FREE</span> on Msika 🇿🇲</h1>`},
  {b:5,end:1}]},
 "r2-zero-fees": { bpm: 116, seed: 22, frames: [
  {b:2,bg:K,h:`<div class="hook" style="color:#fff">Selling online? 🤔</div>`,punch:1},
  {b:1,bg:R,h:`<div class="nos">${no("Fees",1)}${no("Middlemen",0)}${no("Commission",0)}</div>`},
  {b:1,bg:R,h:`<div class="nos">${no("Fees",1)}${no("Middlemen",1)}${no("Commission",0)}</div>`},
  {b:2,bg:R,h:`<div class="nos">${no("Fees",1)}${no("Middlemen",1)}${no("Commission",1)}</div>`},
  {b:3,bg:G,h:`<h2 style="text-align:center">On Msika you pay</h2><div class="burst">K 0</div>`,punch:1},
  {b:3,bg:Y,h:`<h1 style="color:${K}">Keep <span style="color:${R}">100%</span> of your money 💯</h1>`},
  {b:5,end:1}]},
 "r3-sell-in-2-minutes": { bpm: 112, seed: 33, frames: [
  {b:2,bg:K,h:`<div class="hook" style="color:${Y}">Sell your phone in 2 minutes ⏱️</div>`,punch:1},
  {b:2,bg:O,h:`<div class="cd">3</div><h2 style="text-align:center">📸 Snap a photo</h2>`,punch:1},
  {b:2,bg:G,h:`<div class="cd">2</div><h2 style="text-align:center">💵 Set your price</h2>`,punch:1},
  {b:2,bg:R,h:`<div class="cd">1</div><h2 style="text-align:center">🚀 Post it. Free.</h2>`,punch:1},
  {b:4,bg:W,h:`<h2>Done! Now buyers message <span class="g">you</span> 💬</h2><div class="chat"><div class="bub th">Hi! Is the phone still available? 😊</div><div class="bub me">Yes! 👍 Meet at the mall?</div><div class="bub th">Deal! 🙌</div></div>`},
  {b:5,end:1}]},
 "r4-your-town": { bpm: 118, seed: 44, frames: [
  {b:2,bg:K,h:`<div class="hook" style="color:#fff">Which town are you in? 📍</div>`,punch:1},
  ...towns.map(([t,c])=>({b:1,bg:c,h:`<div class="town">${t}<br>🔥</div>`,punch:1})),
  {b:3,bg:Y,h:`<h1 style="color:${K}">Your town is on Msika 🇿🇲</h1>`},
  {b:3,bg:G,h:`<h1>Buy &amp; sell near <span class="hl">you</span></h1>`},
  {b:5,end:1}]},
 "r5-festive-cash": { bpm: 114, seed: 55, frames: [
  {b:2,bg:R,h:`<div class="hook" style="color:#fff">December is here 🎄</div>`,punch:1},
  {b:3,bg:K,h:`<h1 style="color:${Y}">Need extra cash for the holidays? 💸</h1>`},
  {b:2,bg:W,h:`<h2>Sell what you don't use</h2>${list(2)}`},{b:2,bg:W,h:`<h2>Sell what you don't use</h2>${list(4)}`},
  {b:3,bg:G,h:`<h1>…and buy gifts for <span class="hl">less</span> 🎁</h1>`},
  {b:5,end:1}]},
 "r6-sofa-doing-nothing": { bpm: 110, seed: 66, frames: [
  {b:3,bg:W,h:`<div class="duo"><span class="e2">🛋️</span><h2>Your old sofa:</h2><h1 style="color:#888">doing nothing 😴</h1></div>`,punch:1},
  {b:3,bg:G,h:`<div class="duo"><span class="e2">💰</span><h2>On Msika:</h2><h1 style="color:${Y}">K 2,500 in your pocket</h1></div>`,punch:1},
  {b:3,bg:O,h:`<h1>Someone near you needs it 👀</h1>`},
  {b:3,bg:W,h:`<div class="chat"><div class="bub th">Hi! I need a sofa, is it available? 😍</div><div class="bub me">Yes! Come see it today 👍</div></div>`},
  {b:5,end:1}]},
};
