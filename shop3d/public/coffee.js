/* "Buy me a coffee" popup. Loaded only when needed, so it never slows the first visit.
   Flow: ask -> QR held up by a shopper -> thanks, or "no worries" -> back to where the person was going. */
const PRICE=99,NAME='Shubh Kanubhai Tanna',QR='/coffee-qr.jpg',
 UPI='upi://pay?pa=7405950263@ptsbi&pn='+encodeURIComponent(NAME)+'&am='+PRICE+'&cu=INR&tn='+encodeURIComponent('Coffee for 100 Customers');
const CSS=`
#cof{position:fixed;inset:0;z-index:9999;display:grid;place-items:center;padding:14px;background:#1a0718d9;animation:cf-fade .2s ease-out}
#cof .box{position:relative;width:min(100%,430px);max-height:calc(100vh - 28px);overflow:auto;background:var(--paper,#fffdf8);color:var(--ink,#2b0a2e);border:5px solid var(--ink,#2b0a2e);border-radius:26px;padding:16px 22px 22px;text-align:center;box-shadow:0 10px 0 #0006;animation:cf-pop .35s cubic-bezier(.2,1.4,.4,1)}
#cof .x{position:absolute;right:10px;top:8px;width:40px;height:40px;border:0;background:none;font-size:30px;line-height:1;border-radius:50%;cursor:pointer;color:inherit;z-index:3}
#cof .x:hover{background:#0001}
#cof h2{font:400 clamp(24px,6vw,31px)/1.08 var(--sign,"Bowlby One","Arial Black",sans-serif);margin:2px 0 8px}
#cof p{margin:0 auto 14px;font-weight:600;line-height:1.4;max-width:34ch}
#cof .acts{display:grid;gap:10px;margin-top:6px}
#cof .btn{min-height:50px;font-weight:700;font-size:17px;cursor:pointer}
#cof .go{background:var(--sun,#ffc21a)}
#cof .go:hover{background:#ffd54d}
#cof .ghost{background:none;border-color:transparent;box-shadow:none;text-decoration:underline;min-height:40px;font-size:15px}
#cof .ghost:hover{background:#0001}
#cof .upi{display:none;color:var(--ink,#2b0a2e);text-decoration:none;text-align:center;line-height:30px;background:#e8fff6}
@media(pointer:coarse){#cof .upi{display:block}}
.cf-hold{position:relative;width:340px;max-width:100%;height:250px;margin:0 auto 6px}
.cf-hold.qr{height:436px}
.cf-hold svg{position:absolute;left:0;top:0;width:100%;height:100%;overflow:visible}
.cf-hold .fig{animation:cf-bob 2.2s ease-in-out infinite;transform-origin:170px 250px}
.cf-hold .steam path{fill:none;stroke:#2b0a2e66;stroke-width:6;stroke-linecap:round;animation:cf-steam 2s ease-in-out infinite}
.cf-hold .steam path:nth-child(2){animation-delay:.5s}.cf-hold .steam path:nth-child(3){animation-delay:1s}
.cf-hold .heart{fill:#ff5a63;animation:cf-heart 2.4s ease-in infinite;opacity:0}
.cf-hold .heart.b{animation-delay:1.2s}
.cf-hold img{position:absolute;left:36px;top:104px;width:268px;height:auto;border:5px solid #2b0a2e;border-radius:24px;background:#fff;box-shadow:0 6px 0 #0004;animation:cf-qr .5s cubic-bezier(.2,1.5,.4,1) both;z-index:1}
.cf-hold .front{z-index:2;pointer-events:none}
#cof .who{font:700 15px/1.3 var(--text,Hind,sans-serif);margin:-2px auto 12px}
#cof .who b{display:block;font-size:19px}
@keyframes cf-fade{from{opacity:0}}
@keyframes cf-pop{from{transform:scale(.8) translateY(30px);opacity:0}}
@keyframes cf-bob{50%{transform:translateY(-6px) rotate(-1deg)}}
@keyframes cf-steam{0%{transform:translateY(8px);opacity:0}40%{opacity:1}100%{transform:translateY(-16px);opacity:0}}
@keyframes cf-heart{0%{transform:translateY(30px) scale(.5);opacity:0}25%{opacity:1}100%{transform:translateY(-34px) scale(1.1);opacity:0}}
@keyframes cf-qr{from{transform:scale(.4) translateY(80px);opacity:0}}
@media(prefers-reduced-motion:reduce){#cof,#cof .box,.cf-hold *{animation:none!important}.cf-hold .heart{opacity:1}}
`;
/* a shopper in the same style as the town: round head, simple body */
const HEAD=`<circle cx="170" cy="58" r="42" fill="#c98a5a" stroke="#2b0a2e" stroke-width="5"/><path d="M129 52c2-30 24-42 46-40 22 2 36 18 36 40-10-14-24-20-40-20s-31 6-42 20z" fill="#2b0a2e"/><circle cx="156" cy="66" r="5" fill="#2b0a2e"/><circle cx="184" cy="66" r="5" fill="#2b0a2e"/><path d="M155 82q15 14 30 0" fill="none" stroke="#2b0a2e" stroke-width="5" stroke-linecap="round"/><circle cx="146" cy="78" r="6" fill="#ff8db4" opacity=".7"/><circle cx="194" cy="78" r="6" fill="#ff8db4" opacity=".7"/>`;
const arm=(x1,y1,x2,y2)=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#2b0a2e" stroke-width="26" stroke-linecap="round"/><line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#c98a5a" stroke-width="15" stroke-linecap="round"/>`;
const cup=()=>`<div class="cf-hold"><svg viewBox="0 0 340 250" role="img" aria-label="A shopper holding a cup of coffee"><ellipse cx="170" cy="238" rx="80" ry="8" fill="#0003"/><g class="fig">
<rect x="120" y="100" width="100" height="120" rx="30" fill="#12a595" stroke="#2b0a2e" stroke-width="5"/>${HEAD}
${arm(128,130,138,178)}${arm(212,130,202,178)}
<g class="steam"><path d="M150 128q-10-14 0-26"/><path d="M170 124q-10-14 0-26"/><path d="M190 128q-10-14 0-26"/></g>
<path d="M126 140h88l-10 62q-2 12-14 12h-40q-12 0-14-12z" fill="#fffdf8" stroke="#2b0a2e" stroke-width="5" stroke-linejoin="round"/><path d="M214 152q30 0 26 22t-34 22" fill="none" stroke="#2b0a2e" stroke-width="7" stroke-linecap="round"/><ellipse cx="170" cy="140" rx="44" ry="8" fill="#7a4a2a" stroke="#2b0a2e" stroke-width="5"/>
<text x="170" y="186" text-anchor="middle" font-family="Bowlby One,Arial Black,sans-serif" font-size="26" fill="#d81f2a">₹${PRICE}</text>
<circle cx="132" cy="150" r="13" fill="#c98a5a" stroke="#2b0a2e" stroke-width="5"/><circle cx="208" cy="150" r="13" fill="#c98a5a" stroke="#2b0a2e" stroke-width="5"/></g>
<path class="heart" d="M266 92c-6-10-20-2-12 10l12 10 12-10c8-12-6-20-12-10z"/><path class="heart b" d="M54 112c-5-8-16-2-10 8l10 8 10-8c6-10-5-16-10-8z"/></svg></div>`;
const held=()=>`<div class="cf-hold qr"><svg viewBox="0 0 340 436" aria-hidden="true"><g class="fig"><rect x="118" y="96" width="104" height="120" rx="30" fill="#12a595" stroke="#2b0a2e" stroke-width="5"/>${HEAD}${arm(126,128,40,278)}${arm(214,128,300,278)}</g></svg><img src="${QR}" alt="UPI QR code. Scan it with any UPI app to pay ₹${PRICE}." width="480" height="574"><svg class="front" viewBox="0 0 340 436" aria-hidden="true"><circle cx="38" cy="280" r="16" fill="#c98a5a" stroke="#2b0a2e" stroke-width="5"/><circle cx="302" cy="280" r="16" fill="#c98a5a" stroke="#2b0a2e" stroke-width="5"/></svg></div>`;
const thanks=()=>`<div class="cf-hold"><svg viewBox="0 0 340 250" aria-hidden="true"><ellipse cx="170" cy="238" rx="80" ry="8" fill="#0003"/><g class="fig"><rect x="120" y="100" width="100" height="120" rx="30" fill="#12a595" stroke="#2b0a2e" stroke-width="5"/>${HEAD}${arm(128,130,100,70)}${arm(212,130,240,70)}<circle cx="98" cy="64" r="13" fill="#c98a5a" stroke="#2b0a2e" stroke-width="5"/><circle cx="242" cy="64" r="13" fill="#c98a5a" stroke="#2b0a2e" stroke-width="5"/></g><path class="heart" d="M266 112c-6-10-20-2-12 10l12 10 12-10c8-12-6-20-12-10z"/><path class="heart b" d="M54 132c-5-8-16-2-10 8l10 8 10-8c6-10-5-16-10-8z"/></svg></div>`;

let open=null;
/* coffee({gate:true,done}) : opened because the person pressed "New website". done() runs when they finish, whatever they chose.
   coffee({})              : opened from a coffee button; just closes. */
export function coffee({gate=false,done}={}){
 if(open)return;
 if(!document.getElementById('cof-css')){const s=document.createElement('style');s.id='cof-css';s.textContent=CSS;document.head.append(s)}
 const from=document.activeElement,el=document.createElement('div');el.id='cof';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-labelledby','cof-t');open=el;
 const finish=()=>{if(!open)return;open=null;removeEventListener('keydown',key,true);el.remove();from?.focus?.();if(gate&&done)done()},
  back=gate?'Take me to the home page':'Back to the site';
 const show=(html,focus)=>{el.innerHTML=`<div class="box"><button class="x" type="button" aria-label="Close" data-a="end">&times;</button>${html}</div>`;el.querySelector(focus||'.go')?.focus()},
 views={
  ask:()=>show(`${cup()}<h2 id="cof-t">Enjoyed meeting the 100?</h2><p>If you like the idea and the simulation, buy me a coffee. It is only ₹${PRICE}.</p><div class="acts"><button class="btn go" type="button" data-a="qr">&#9749; Buy me a coffee &middot; ₹${PRICE}</button><button class="btn ghost" type="button" data-a="no">Maybe later</button></div>`),
  qr:()=>show(`${held()}<h2 id="cof-t">Scan to buy me a coffee</h2><p class="who">Open Paytm, PhonePe, Google Pay or BHIM and scan.<b>${NAME}</b></p><div class="acts"><a class="btn upi" href="${UPI}">Open my UPI app (₹${PRICE})</a><button class="btn go" type="button" data-a="paid">I scanned it, thank you</button><button class="btn ghost" type="button" data-a="no">Not now</button></div>`),
  paid:()=>show(`${thanks()}<h2 id="cof-t">Thank you!</h2><p>That really means a lot. Now go and hear what the 100 have to say.</p><div class="acts"><button class="btn go" type="button" data-a="end">${back}</button></div>`),
  no:()=>show(`${thanks()}<h2 id="cof-t">No worries at all.</h2><p>Thanks for trying 100 Customers. It stays free to use. Come back with another website any time.</p><div class="acts"><button class="btn go" type="button" data-a="end">${back}</button></div>`)
 },
 key=e=>{if(e.key=='Escape'){e.stopPropagation();finish();return}
  if(e.key=='Tab'){const f=[...el.querySelectorAll('button,a[href]')].filter(b=>b.offsetParent);if(!f.length)return;const i=f.indexOf(document.activeElement);if(e.shiftKey&&i<=0){e.preventDefault();f.at(-1).focus()}else if(!e.shiftKey&&i==f.length-1){e.preventDefault();f[0].focus()}}};
 el.addEventListener('click',e=>{if(e.target==el)return finish();const a=e.target.closest('[data-a]')?.dataset.a;if(!a)return;if(a=='end')finish();else views[a]()});
 addEventListener('keydown',key,true);document.body.append(el);views.ask();
}
/* once per browser session, only for the "New website" button */
let asked=false;
export const firstTime=()=>{if(asked)return false;asked=true;try{if(sessionStorage.getItem('coffee-asked'))return false;sessionStorage.setItem('coffee-asked','1')}catch{}return true};
