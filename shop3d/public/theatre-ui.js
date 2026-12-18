// The opinion theatre screen: pick a group, watch one shopper at a time, jump to anyone, and see the proof on the big screen.
const BUY='#ffc21a',BACK='#bcd0ff',GONE='#ff8f99';
const LOOK={signed:{c:BUY,t:'Would buy'},later:{c:BACK,t:'Would come back'},left:{c:GONE,t:'Left'}};
const AFTER={compare:'Still comparing with other shops',research:'Will buy when they are ready',save:'Saved it for later'};
const ICON={ok:['✓','yes','Answered'],part:['~','part','Not clear'],miss:['✗','no','Not found'],bad:['✗','no','A problem for them']};
// a button's words are not proof of anything
const CTA=/^\W*(?:add to (?:cart|bag)|buy (?:it )?now|shop (?:now|all)|view|know our|explore|read more)\b/i;

export function theatreUI(o){
 const{$,esc,camera,scene,P,TYPES,QS,REASON,TEAM,owner,SAYS,show,app}=o,root=$('answers');
 let st={v:'all',r:null,view:'stage',q:''},queue=[],turn=0,playing=false,timer=0,sel=null,back=null;
 const shop=()=>app.shop,res=()=>shop().res,vis=c=>res().V[c.id],said=c=>app.said(c);
 const cap=s=>s[0].toUpperCase()+s.slice(1),small=()=>innerWidth<=900;
 const openWhy=v=>v.out!='signed'&&!v.kind?v.why:null;
 const match=(c,s=st)=>{const v=vis(c);return(s.v=='all'||v.out==s.v)&&(!s.r||openWhy(v)==s.r)};
 const count=(v,r=null)=>P.filter(c=>match(c,{v,r})).length;
 const reasons=v=>{const n={};P.forEach(c=>{const x=vis(c),w=openWhy(x);if(w&&(v=='all'?x.out=='left':x.out==v))n[w]=(n[w]||0)+1});return Object.entries(n).sort((a,b)=>b[1]-a[1])};
 const face=c=>`<i class="face" style="--f:${TYPES[c.ti].shirt};--v:${LOOK[vis(c).out].c}" aria-hidden="true">${esc(c.name[0])}</i>`;
 const headline=c=>{const v=vis(c);return v.out=='signed'?'Found everything they needed':v.kind?AFTER[v.kind]:v.out=='later'?`One question left: ${REASON[v.why]}`:REASON[v.why]};
 const quote=c=>{const t=said(c).text,a=t.at(-1)||'';return a.length<34&&t.length>1?t.slice(-2).join(' '):a};

 /* ---------- which part of the page proves it ---------- */
 function decisive(c){const v=vis(c),L=said(c).list||[],ok=L.filter(l=>l.st=='ok'&&l.t&&!CTA.test(l.t)).sort((a,b)=>(a.q=='start'||a.q=='price')-(b.q=='start'||b.q=='price')||b.w-a.w);
  if(openWhy(v))return L.find(l=>l.why==v.why||l.q==v.why)||L.find(l=>l.st!='ok')||ok[0]||null;
  return ok[0]||L.find(l=>l.st=='ok'&&l.t)||null}
 function cutout(l){const img=shop().imgs[l.pg],b=l.box,W=img?.naturalWidth||0;if(!img||!b||b[1]+b[3]>img.naturalHeight||b[1]<0||b[3]>520)return'';const w=Math.min(W,Math.max(320,Math.min(640,b[2]+60))),h=Math.min(240,Math.max(70,b[3]+44)),x=Math.max(0,Math.min(W-w,b[0]-(w-Math.min(b[2],w))/2)),y=Math.max(0,Math.min(img.naturalHeight-h,b[1]-(h-Math.min(b[3],h))/2)),cv=document.createElement('canvas');cv.width=w;cv.height=h;const g=cv.getContext('2d');g.drawImage(img,x,y,w,h,0,0,w,h);g.strokeStyle='#d81f2a';g.lineWidth=5;g.beginPath();g.roundRect(Math.max(3,b[0]-x-7),Math.max(3,b[1]-y-6),Math.min(w-6,b[2]+14),Math.min(h-6,b[3]+12),9);g.stroke();return cv.toDataURL('image/jpeg',.85)}
 const where=l=>`${esc(shop().site.pages[l.pg].label)} page${l.si>=0?`, section ${l.si+1}`:''}`;
 function proof(c,l){if(!l)return'';const missing=!l.t,label=l.st=='ok'?'What they found':l.st=='bad'?'What put them off':l.t?'The closest they found':'';
  if(missing)return`<div class="th-stamp"><b>Not found</b><span>They looked for ${esc(l.want||QS[l.q]?.need||'an answer')}</span></div>`;
  const src=cutout(l);return`<button type="button" class="th-proof ${l.st}" data-go="${l.pg},${Math.max(0,l.si??0)}"><small>${label}</small>${src?`<img src="${src}" alt="${esc(l.t)}">`:`<q>${esc(l.t)}</q>`}<span>${where(l)} &middot; open it &rarr;</span></button>`}
 // the big screen shows the same spot, with a stamp when nothing was there
 function screenShow(c,l){const v=vis(c),has=l&&l.t,pg=has?l.pg:v.pg,S=shop().site.pages[pg],si=Math.max(0,has?l.si:v.si),b=has?l.box:null,ok=b&&b[1]+b[3]<(shop().imgs[pg]?.naturalHeight||0);
  show.board.page(shop().imgs[pg],S.sections[si]?.y||0,ok?b:null,`${has?'':'Last looked here: '}${S.label} page, section ${si+1}`,!has&&l?(l.want||QS[l.q]?.need||''):null,has&&!ok?l.t:null)}

 /* ---------- the card for one person ---------- */
 function card(c){const v=vis(c),x=said(c),look=LOOK[v.out],d=decisive(c),L=[...(x.list||[])].sort((a,b)=>b.w-a.w).slice(0,6),changed=shop().before?o.changed(c,shop().before.V[c.id],v):'';sel=d;
  const flip=!c.needs||v.out=='signed'||v.kind?'':x.turn=='signed'?`Fix that one thing and ${esc(c.name)} would buy.`:x.turn=='later'?`Fix that one thing and ${esc(c.name)} would come back.`:v.out=='left'?`${esc(c.name)} needs more than one thing fixed.`:'';
  return`<div class="th-band" style="--c:${look.c}"><b>${look.t}</b><span>${esc(headline(c))}</span></div>
  <div class="th-body">
  <div class="th-who">${face(c)}<div><h3>${esc(c.name)}</h3><p>${c.years?esc(c.years+', '+c.gen)+' &middot; ':''}${esc(c.who)} &middot; ${TYPES[c.ti].n}</p></div></div>
  <p class="th-story">${esc(c.because)}${c.wish?` Came for <b>${esc(c.wish.n)}</b> at ${esc(c.wish.price)}.`:''}</p>
  ${(()=>{const own=(x.list||[]).find(l=>l.q==c.q),st=own?{ok:'answered',part:'only partly answered',miss:'not answered',bad:'answered, but the answer did not work for them'}[own.st]:'',other=v.out!='signed'&&!v.kind&&v.why&&v.why!=c.q&&o.REASON[v.why],extra=c.seg?.add?.includes(v.why)||c.seg?.add?.includes({norefund:'returns',shipcost:'delivery',late:'delivery',noreviews:'proof',lowrating:'proof',nocod:'payment'}[v.why]);return o.QS[c.q]?`<p class="th-ask"><b>Came to find out:</b> ${esc(o.QS[c.q].n)}${st?` <span>(${st})</span>`:''}${other?`<br><b>${v.out=='left'?'Left because':'Still stopped by'}:</b> ${esc(o.REASON[v.why])}${extra?` <span>(this matters more to ${esc(c.gen)} shoppers)</span>`:''}`:''}</p>`:''})()}
  ${changed?`<p class="th-changed">${esc(changed)}</p>`:''}
  <blockquote>${esc(quote(c))}</blockquote>
  <div id="th-proof">${proof(c,d)}</div>
  ${L.length?`<h4>What ${esc(c.name.split(' ')[0])} checked <span>tap one to see it</span></h4><ul class="th-checks">${L.map((l,i)=>`<li><button type="button" data-chk="${(x.list||[]).indexOf(l)}" aria-pressed="${l===d}" class="${ICON[l.st][1]}"><i title="${ICON[l.st][2]}">${ICON[l.st][0]}</i><span>${esc(l.n)}</span></button></li>`).join('')}</ul>`:''}
  ${v.out=='signed'?`<p class="th-fix"><b>Keep doing this:</b> ${esc(x.keep)}</p>`:`<p class="th-fix"><b>${TEAM[owner(v.why)]}, fix this:</b> ${esc(x.keep)}</p>`}
  ${flip?`<p class="th-flip">${flip}</p>`:''}
  <details><summary>Their full story</summary><p>${esc(x.text.join(' '))}</p><p><b>What would bring them back:</b> ${esc(x.back)}</p><p class="th-note">About ${app.secs(v)} and ${v.pagesSeen.length} ${v.pagesSeen.length==1?'page':'pages'}. A simulated shopper. Every quote was found word for word on this website.</p></details>
  <button type="button" class="btn th-replay" id="rep">Watch this visit in the town</button></div>`}

 /* ---------- frame ---------- */
 function tabs(){return[['all','All',100],['signed','Would buy',count('signed')],['later','Come back',count('later')],['left','Left',count('left')]].map(([k,t,n])=>`<button type="button" role="tab" data-v="${k}" aria-selected="${st.v==k&&!(st.v=='all'&&st.r)}" style="--c:${k=='all'?'#fffdf8':LOOK[k].c}"><b>${n}</b><span>${t}</span></button>`).join('')}
 function chips(){if(st.v=='signed')return'';const L=reasons(st.v).slice(0,6);if(!L.length)return'';const lead=st.v=='later'?'Open questions':st.v=='left'?'Why they left':'Top reasons to leave';
  return`<span>${lead}:</span>${L.map(([k,n])=>`<button type="button" data-r="${k}" aria-pressed="${st.r==k}">${esc(REASON[k])} <b>${n}</b></button>`).join('')}${st.r?'<button type="button" data-r="" class="clear">Show all &times;</button>':''}`}
 const head=()=>`<header class="th-top"><div class="th-title"><small>Opinion theatre</small><h2>${esc(shop().site.host)}</h2></div><div class="th-tabs" role="tablist" aria-label="Choose who to hear">${tabs()}</div><div class="th-tools"><button class="btn" type="button" id="flip" data-view>${st.view=='stage'?'Cards':'Stage'}<span class="wv"> view</span></button>${app.local?`<button class="btn" type="button" id="dlt" title="Saves what you see here as one file you can open, send or print as PDF">Download report</button>`:''}<button class="btn coffee-btn" type="button" data-coffee title="If you like the idea, buy me a coffee">&#9749; Buy me a coffee</button><button class="btn" type="button" id="shut">Close</button></div></header><nav class="th-chips" aria-label="Reasons">${chips()}</nav>`;

 function order(){const L=P.filter(c=>match(c)),rank=c=>({left:0,later:1,signed:2})[vis(c).out];
  if(st.v=='all'&&!st.r){// start with one of each reason to leave, so the first few people teach the most
   const seen=new Set(),first=[];for(const c of L){const k=vis(c).out+'|'+openWhy(vis(c));if(!seen.has(k)){seen.add(k);first.push(c)}}
   first.sort((a,b)=>rank(a)-rank(b));return[...first,...L.filter(c=>!first.includes(c)).sort((a,b)=>rank(a)-rank(b)||a.id-b.id)]}
  return L}
 function light(){show.light(st.v=='all'&&!st.r?null:new Set(queue.map(c=>c.id)))}

 function stage(){root.className='th stage';
  root.innerHTML=`${head()}<div id="ouch" aria-hidden="true"></div><article id="speech" aria-live="polite"></article><footer class="th-dock"><div class="th-controls"><button type="button" class="btn" id="prev" aria-label="Previous person">&larr;</button><button type="button" class="btn" id="play" aria-pressed="false">&#9654; Play</button><button type="button" class="btn th-next" id="next">Next &rarr;</button><span id="count"></span></div><div class="th-strip" role="group" aria-label="Everyone in this group">${queue.map((c,i)=>`<button type="button" data-i="${i}" aria-label="${esc(c.name)}, ${LOOK[vis(c).out].t}" title="${esc(c.name)}">${face(c)}</button>`).join('')}</div></footer><div id="th-bar"></div>`;
  if(queue.length)speak(turn,true);else empty();frame()}
 // a group can be empty, for example when nobody left
 function empty(){sel=null;$('count').textContent='';root.querySelectorAll('.th-controls .btn').forEach(b=>b.disabled=true);$('speech').innerHTML=`<div class="th-band" style="--c:#c9f5df"><b>Nobody here</b><span>${st.v=='left'?'Nobody left your store':'Nobody is in this group'}</span></div><div class="th-body"><p class="th-story">${st.v=='left'?'Every shopper found what they needed most. Some still have a question, under Come back.':'Pick another tab above.'}</p></div>`}
 function cards(){show.open(false);document.body.classList.remove('stage');root.className='th list';
  const L=order().filter(c=>!st.q||(c.name+' '+c.who+' '+c.because+' '+headline(c)).toLowerCase().includes(st.q.toLowerCase()));
  root.innerHTML=`${head()}<input id="th-find" type="search" placeholder="Search a name, a job or a reason" aria-label="Search shoppers" value="${esc(st.q)}"><div class="th-grid">${L.map(c=>{const v=vis(c);return`<article><div class="th-band" style="--c:${LOOK[v.out].c}"><b>${LOOK[v.out].t}</b><span>${esc(headline(c))}</span></div><div class="th-who">${face(c)}<div><h3>${esc(c.name)}</h3><p>${esc(c.who)} &middot; ${TYPES[c.ti].n}</p></div></div><blockquote>${esc(quote(c))}</blockquote><button type="button" class="btn" data-watch="${c.id}">Watch on stage</button></article>`}).join('')||`<p class="th-none">${st.q?'Nobody matches that search.':st.v=='left'?'Nobody left your store.':'Nobody is in this group.'}</p>`}</div><p class="th-note">These are simulated people. Their words come from written lines, filled in with what each one saw on your site.</p>`;
  const f=$('th-find');f.oninput=()=>{st.q=f.value;const p=f.selectionStart;cards();const n=$('th-find');n.focus();n.setSelectionRange(p,p)}}
 function draw(){stopPlay();queue=order();if(st.view=='stage'){if(!show.isOn()){scene.background.set('#3a1550');scene.fog.color.set('#3a1550')}
    const V=res().V;document.body.classList.add('stage');show.open(true);show.seatAll(V,v=>v.out=='left'?v.why:v.out,k=>k=='signed'?'Would buy':k=='later'?'Would come back':REASON[k],v=>v.out=='signed'?'gold':v.out=='later'?'blue':'red');show.board.name('Tonight, 100 shoppers judge',shop().site.host);light();stage()}
  else cards()}

 function speak(i,first){if(!queue.length)return;turn=(i+queue.length)%queue.length;const c=queue[turn],v=vis(c),x=said(c),now=performance.now()/1000;show.speak(c.id,now);
  const e=$('speech');e.innerHTML=card(c);e.scrollTop=0;e.classList.remove('in');void e.offsetWidth;e.classList.add('in');$('count').textContent=`${turn+1} of ${queue.length}`;
  const w=v.out=='signed'?owner(c.q):owner(v.why),says=SAYS[x.tone]||SAYS.red;show.team.react(w,x.tone,now);$('ouch').textContent=says[(c.id+turn)%says.length];$('ouch').className='';if(v.out=='signed'&&!first)show.party(now);screenShow(c,sel);
  const strip=root.querySelector('.th-strip');strip.querySelectorAll('button').forEach(b=>b.setAttribute('aria-current',+b.dataset.i==turn));const b=strip.children[turn];strip.scrollTo({left:b.offsetLeft-strip.clientWidth/2+b.offsetWidth/2,behavior:first?'auto':'smooth'});if(playing)arm()}
 function arm(){clearTimeout(timer);const bar=$('th-bar');if(bar){bar.classList.remove('go');void bar.offsetWidth;bar.classList.add('go')}timer=setTimeout(()=>speak(turn+1),7000)}
 function setPlay(v){playing=v;clearTimeout(timer);const b=$('play');if(b){b.innerHTML=v?'&#10074;&#10074; Pause':'&#9654; Play';b.setAttribute('aria-pressed',v)}const bar=$('th-bar');if(bar)bar.classList.remove('go');if(v)arm()}
 function stopPlay(){playing=false;clearTimeout(timer)}

 root.addEventListener('click',e=>{if(!root.classList.contains('th'))return;const b=e.target.closest('button,summary');if(!b)return;
  if(b.tagName=='SUMMARY')return setPlay(false);
  if(b.id=='dlt'){const ids=order().map(c=>c.id),tab={all:'everyone',signed:'would-buy',later:'would-come-back',left:'left'}[st.v]||'';return app.download(ids,tab+(st.r?'-'+st.r:''))}
  if(b.id=='shut')return app.close();
  if(b.id=='flip'){st.view=st.view=='stage'?'list':'stage';return draw()}
  if(b.dataset.v){st.v=b.dataset.v;st.r=null;turn=0;return draw()}
  if(b.dataset.r!==undefined){st.r=b.dataset.r||null;turn=0;return draw()}
  if(b.id=='prev')return speak(turn-1);if(b.id=='next')return speak(turn+1);if(b.id=='play')return setPlay(!playing);
  if(b.dataset.i!==undefined&&b.closest('.th-strip'))return speak(+b.dataset.i);
  if(b.dataset.watch!==undefined){st.view='stage';queue=order();turn=Math.max(0,queue.findIndex(c=>c.id==+b.dataset.watch));return draw()}
  if(b.dataset.chk!==undefined){setPlay(false);const c=queue[turn],l=said(c).list[+b.dataset.chk];sel=l;$('th-proof').innerHTML=proof(c,l);root.querySelectorAll('[data-chk]').forEach(x=>x.setAttribute('aria-pressed',x==b));screenShow(c,l);return}
  if(b.dataset.go){const[p,i]=b.dataset.go.split(',').map(Number);app.close();return app.flyTo(p,i)}
  if(b.id=='rep'){const c=queue[turn];app.close();return app.replay(c)}});
 addEventListener('keydown',e=>{if(root.hidden||!root.classList.contains('th')||e.target.closest?.('input,textarea,select'))return;
  if(e.key=='Escape')return app.close();if(st.view!='stage')return;
  if(e.key=='ArrowRight'){e.preventDefault();speak(turn+1)}else if(e.key=='ArrowLeft'){e.preventDefault();speak(turn-1)}else if(e.key==' '&&!e.target.closest?.('button,summary')){e.preventDefault();setPlay(!playing)}});

 /* ---------- keep the stage in the space the panels leave free ---------- */
 function frame(){if(!show.isOn())return;const card=$('speech'),top=root.querySelector('.th-chips'),dock=root.querySelector('.th-dock');if(!card||!top||!dock)return;const sm=small();
  show.frame({top:top.getBoundingClientRect().bottom+6,right:sm?0:innerWidth-card.getBoundingClientRect().left+10,bottom:sm?innerHeight-card.getBoundingClientRect().top:innerHeight-dock.getBoundingClientRect().top})}
 addEventListener('resize',()=>{if(!root.hidden&&show.isOn())requestAnimationFrame(frame)});
 const pr=new o.THREE.Vector3();

 return{
  // pick: 'all', 'signed', 'later', 'left' or a reason
  open(pick='all'){if(root.hidden)back=document.activeElement;const known=['all','signed','later','left'].includes(pick);st={v:known?pick:'all',r:known?null:pick,view:'stage',q:''};turn=0;root.hidden=false;root.scrollTop=0;draw();$('next')?.focus({preventScroll:true})},
  close(){stopPlay();const was=back;back=null;return was},
  // a tap on someone in the seats brings them to the stage
  pick(c){if(st.view!='stage')return;let i=queue.indexOf(c);if(i<0){st.v='all';st.r=null;queue=order();i=queue.indexOf(c);turn=i;light();stage()}else speak(i)},
  who(c){return`<b>${esc(c.name)}</b><span>${esc(c.who)}. ${LOOK[vis(c).out].t}. Tap to hear them.</span>`},
  // the team member who reacts keeps their speech bubble above their head
  tick(){const e=$('ouch');if(!e)return;const now=performance.now()/1000;if(!show.team.ready(now)){e.className='';return}show.team.head(pr);pr.project(camera);const card=$('speech'),edge=small()?innerWidth:card.offsetLeft,W=e.offsetWidth,X=(pr.x+1)/2*innerWidth,Y=(1-pr.y)/2*innerHeight,l=Math.min(edge-W-8,Math.max(8,X-W*[.7,.6,.45,.12][show.team.who()]));e.style.transform=`translate(${l}px,${Y}px) translateY(-100%)`;e.style.setProperty('--t',Math.min(W-16,Math.max(14,X-l))+'px');e.className=small()&&Y>card.offsetTop?'':'on'}}}
