/* "Buy me a coffee" popup: one screen, a shopper holding up the UPI QR. Loaded only when needed, so it never slows the first visit. */
const PRICE=99,NAME='Shubh Kanubhai Tanna',QR='/coffee-qr.jpg',
 UPI='upi://pay?pa=7405950263@ptsbi&pn='+encodeURIComponent(NAME)+'&am='+PRICE+'&cu=INR&tn='+encodeURIComponent('Coffee for 100 Customers');
const CSS=`
#cof{position:fixed;inset:0;z-index:9999;display:grid;place-items:center;padding:12px;background:#1a0718d9;animation:cf-fade .2s ease-out}
#cof .box{position:relative;width:min(100%,400px);max-height:calc(100vh - 24px);overflow:auto;background:var(--paper,#fffdf8);color:var(--ink,#2b0a2e);border:5px solid var(--ink,#2b0a2e);border-radius:26px;padding:10px 20px 16px;text-align:center;box-shadow:0 10px 0 #0006;animation:cf-pop .35s cubic-bezier(.2,1.4,.4,1)}
#cof .x{position:absolute;right:8px;top:6px;width:40px;height:40px;border:0;background:none;font-size:30px;line-height:1;border-radius:50%;cursor:pointer;color:inherit;z-index:3}
#cof .x:hover{background:#0001}
#cof h2{font:400 clamp(21px,5.6vw,26px)/1.1 var(--sign,"Bowlby One","Arial Black",sans-serif);margin:4px 0 6px}
#cof .who{margin:0 0 10px;font:700 15px/1.3 var(--text,Hind,sans-serif)}
#cof .acts{display:grid;gap:8px}
#cof .btn{min-height:46px;font-weight:700;font-size:17px;cursor:pointer}
#cof .go{background:var(--sun,#ffc21a)}
#cof .go:hover{background:#ffd54d}
#cof .ghost{background:none;border-color:transparent;box-shadow:none;text-decoration:underline;min-height:36px;font-size:15px}
#cof .ghost:hover{background:#0001}
#cof .upi{display:none;color:var(--ink,#2b0a2e);text-decoration:none;text-align:center;line-height:26px;background:#e8fff6}
@media(pointer:coarse){#cof .upi{display:block}}
.cf-hold{position:relative;width:340px;max-width:100%;height:372px;margin:0 auto}
.cf-hold svg{position:absolute;left:0;top:0;width:100%;height:100%;overflow:visible}
.cf-hold .fig{animation:cf-bob 2.2s ease-in-out infinite;transform-origin:170px 250px}
.cf-hold img{position:absolute;left:54px;top:86px;width:232px;height:auto;border:5px solid #2b0a2e;border-radius:22px;background:#fff;box-shadow:0 6px 0 #0004;animation:cf-qr .5s cubic-bezier(.2,1.5,.4,1) both;z-index:1}
.cf-hold .front{z-index:2;pointer-events:none}
.cf-hold .heart{fill:#ff5a63;animation:cf-heart 2.4s ease-in infinite;opacity:0}
.cf-hold .heart.b{animation-delay:1.2s}
@media(max-height:660px){.cf-hold{zoom:.82}}
@media(max-height:560px){.cf-hold{zoom:.64}}
@keyframes cf-fade{from{opacity:0}}
@keyframes cf-pop{from{transform:scale(.8) translateY(30px);opacity:0}}
@keyframes cf-bob{50%{transform:translateY(-6px) rotate(-1deg)}}
@keyframes cf-heart{0%{transform:translateY(30px) scale(.5);opacity:0}25%{opacity:1}100%{transform:translateY(-34px) scale(1.1);opacity:0}}
@keyframes cf-qr{from{transform:scale(.4) translateY(80px);opacity:0}}
@media(prefers-reduced-motion:reduce){#cof,#cof .box,.cf-hold *{animation:none!important}.cf-hold .heart{opacity:1}}
`;
/* a shopper in the same style as the town: round head, simple body, arms up holding the QR */
const HEAD=`<circle cx="170" cy="50" r="40" fill="#c98a5a" stroke="#2b0a2e" stroke-width="5"/><path d="M130 44c2-28 24-40 46-38 22 2 34 16 34 38-10-14-24-19-38-19s-31 5-42 19z" fill="#2b0a2e"/><circle cx="156" cy="58" r="5" fill="#2b0a2e"/><circle cx="184" cy="58" r="5" fill="#2b0a2e"/><path d="M155 74q15 14 30 0" fill="none" stroke="#2b0a2e" stroke-width="5" stroke-linecap="round"/><circle cx="146" cy="70" r="6" fill="#ff8db4" opacity=".7"/><circle cx="194" cy="70" r="6" fill="#ff8db4" opacity=".7"/>`;
const arm=(x1,y1,x2,y2)=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#2b0a2e" stroke-width="26" stroke-linecap="round"/><line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#c98a5a" stroke-width="15" stroke-linecap="round"/>`;
const hand=(x,y)=>`<circle cx="${x}" cy="${y}" r="16" fill="#c98a5a" stroke="#2b0a2e" stroke-width="5"/>`;
const held=()=>`<div class="cf-hold"><svg viewBox="0 0 340 372" aria-hidden="true"><g class="fig"><rect x="118" y="88" width="104" height="110" rx="30" fill="#12a595" stroke="#2b0a2e" stroke-width="5"/>${HEAD}${arm(126,118,52,226)}${arm(214,118,288,226)}</g><path class="heart" d="M312 70c-6-10-20-2-12 10l12 10 12-10c8-12-6-20-12-10z"/><path class="heart b" d="M30 90c-5-8-16-2-10 8l10 8 10-8c6-10-5-16-10-8z"/></svg><img src="${QR}" alt="UPI QR code. Scan it with any UPI app to pay ₹${PRICE}." width="480" height="574"><svg class="front" viewBox="0 0 340 372" aria-hidden="true">${hand(50,228)}${hand(290,228)}</svg></div>`;

let open=null;
/* coffee({gate:true,done}) : opened because the person pressed "New website"; done() runs when the popup closes, however it closes.
   coffee({})              : opened from a coffee button; just closes. */
export function coffee({gate=false,done}={}){
 if(open)return;
 if(!document.getElementById('cof-css')){const s=document.createElement('style');s.id='cof-css';s.textContent=CSS;document.head.append(s)}
 const from=document.activeElement,el=document.createElement('div');el.id='cof';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-labelledby','cof-t');open=el;
 const finish=()=>{if(!open)return;open=null;removeEventListener('keydown',key,true);el.remove();from?.focus?.();if(gate&&done)done()},
 key=e=>{if(e.key=='Escape'){e.stopPropagation();finish();return}
  if(e.key=='Tab'){const f=[...el.querySelectorAll('button,a[href]')].filter(b=>b.offsetParent);if(!f.length)return;const i=f.indexOf(document.activeElement);if(e.shiftKey&&i<=0){e.preventDefault();f.at(-1).focus()}else if(!e.shiftKey&&i==f.length-1){e.preventDefault();f[0].focus()}}};
 el.innerHTML=`<div class="box"><button class="x" type="button" aria-label="Close">&times;</button>${held()}<h2 id="cof-t">Happyyy?? Buy me a coffee &#9749;</h2><p class="who">${NAME} &middot; ₹${PRICE}</p><div class="acts"><a class="btn upi" href="${UPI}">Open my UPI app (₹${PRICE})</a><button class="btn go" type="button" data-a="end">${gate?'Done, take me home':'Done'}</button>${gate?'<button class="btn ghost" type="button" data-a="end">Maybe later</button>':''}</div></div>`;
 /* a click on the dark backdrop, the x, Esc or either button all close it */
 el.addEventListener('click',e=>{if(e.target==el||e.target.closest('.x,[data-a=end]'))finish()});
 addEventListener('keydown',key,true);document.body.append(el);el.querySelector('.go').focus();
}
/* once per browser session, only for the "New website" button */
let asked=false;
export const firstTime=()=>{if(asked)return false;asked=true;try{if(sessionStorage.getItem('coffee-asked'))return false;sessionStorage.setItem('coffee-asked','1')}catch{}return true};
