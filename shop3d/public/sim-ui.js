// Everything around the 3D town: the waiting screen, Town > Page > Section, the side panel, the full-size reader and the timeline.
const W=12.8,WANT={collection:'a product list',product:'a product page',about:'an About page',returns:'a returns or terms page'};
const FIVE=['Home','Product list','Product','About us','Returns'];
const LIKE=/green|gold/,UNSURE=/yellow|blue/;
const cap=s=>s[0].toUpperCase()+s.slice(1),many=(n,a,b)=>`${n} ${n==1?a:b}`;
export const swapText=s=>s.why=='closed'?s.got?`${cap(WANT[s.want].replace(/^an? /,'the '))} did not open, so we opened ${s.got} instead.`:`${cap(WANT[s.want].replace(/^an? /,'the '))} did not open.`:s.got?`We could not find ${WANT[s.want]}, so we opened ${s.got} instead.`:`We could not find ${WANT[s.want]}.`;

/* ---------- the waiting screen: each page appears as soon as it has opened ---------- */
export function waiting({$,esc}){
 const e=$('load');let stop=null,back=null;
 const host=u=>{try{return new URL(/^https?:/i.test(u)?u:'https://'+u).hostname.replace(/^www\./,'')}catch{return u}};
 const close=()=>{e.hidden=true;e.innerHTML='';document.body.classList.remove('loading');back?.focus?.()};
 addEventListener('keydown',k=>{if(k.key=='Escape'&&!e.hidden)e.querySelector('.quit')?.click()});
 return{close,
  start(url,cancel){back=document.activeElement;stop=cancel;document.body.classList.add('loading');
   e.innerHTML=`<div class="in"><h2>Opening ${esc(host(url))}</h2><p id="lstep" role="status">Knocking on the door.</p><ol class="slots">${FIVE.map((t,i)=>`<li data-s="${i}"${i?'':' class="on"'}><span class="pic"></span><b>${t}</b></li>`).join('')}</ol><p class="small">Most stores take 15 to 30 seconds. We only read public pages.</p><button class="btn quit" type="button">Cancel</button></div>`;
   e.hidden=false;e.querySelector('.quit').onclick=()=>{stop?.();close()};e.querySelector('.quit').focus()},
  step(m){const p=$('lstep');if(p&&m.step)p.textContent=m.step+'.';const li=m.slot!==undefined&&e.querySelector(`[data-s="${m.slot}"]`);if(li){li.classList.add('on');if(m.label)li.querySelector('b').textContent=m.label}},
  page(p){const li=e.querySelector(`[data-s="${p.slot}"]`);if(!li)return;li.className='got';li.querySelector('b').textContent=p.label;li.querySelector('.pic').innerHTML=`<img src="${p.img}" alt="">`;const n=e.querySelectorAll('.got').length,s=$('lstep');if(s)s.textContent=n<5?`${n} of 5 pages open.`:'All pages open.'},
  ready(){const s=$('lstep');if(s)s.textContent='Building the town.'},
  no(n,again,retry){const t=n.why=='market'?'This is a marketplace, not one brand\'s own store.':n.why=='deals'?'This is a deals website, not a brand\'s own store.':n.looks?`This looks like a website for ${esc(n.looks[0].toLowerCase()+n.looks.slice(1))}, not a D2C store.`:'This does not look like a D2C store.';
   e.innerHTML=`<div class="in no"><p class="who">We opened ${esc(n.host)}</p><h2>${t}</h2><p>For now, the 100 only test D2C websites: brands that sell their own products online. Other industries are coming soon.</p><form class="go"><input name="url" type="text" inputmode="url" autocomplete="url" autocapitalize="none" spellcheck="false" placeholder="yourstore.com" aria-label="D2C website address" required><button class="btn">Open the shop</button></form><div class="row"><button class="btn quit" type="button">Back to the home page</button><button class="plain" id="sure" type="button">It is a D2C store. Test it anyway.</button></div></div>`;
   e.querySelector('form').onsubmit=k=>{k.preventDefault();const u=e.querySelector('input').value.trim();close();again(u)};e.querySelector('.quit').onclick=close;$('sure').onclick=()=>{close();retry()};e.querySelector('input').focus()},
  fail(t,retry){e.innerHTML=`<div class="in no"><h2>That did not work.</h2><p role="alert">${esc(t)}</p><div class="row"><button class="btn go2" type="button">Try again</button><button class="btn quit" type="button">Change the address</button></div></div>`;e.querySelector('.go2').onclick=()=>{close();retry()};e.querySelector('.quit').onclick=()=>{close();$('url').select()};e.querySelector('.go2').focus()}}}

/* ---------- the simulation screen ---------- */
export function screen({THREE,$,esc,camera,renderer,paint,small,app,ADVICE,QS}){
 let cur=null,pages=false,key='',drag=false,seenHint=false,lastTick=0;// cur: {pg,si} or {pg}
 const shop=()=>app.shop,sec=(pg,si)=>shop().site.pages[pg].sections[si],name=pg=>shop().site.pages[pg].label;
 const title=(pg,si)=>sec(pg,si).head||(si?`Section ${si+1}`:'Top of the page');

 // a bright frame around a section
 const frame=(color,y)=>{const g=new THREE.Group(),mat=new THREE.MeshBasicMaterial({color}),b=[0,1,2,3].map(()=>{const m=new THREE.Mesh(new THREE.BoxGeometry(1,1,1),mat);g.add(m);return m});g.visible=false;
  return{off(){g.visible=false},on(pg,si){const P=shop().pages[pg],s=P.S[si],t=.2,w=W+t*2;if(g.parent!=P.group)P.group.add(g);[[0,s.z-t/2,w,t],[0,s.z+s.d+t/2,w,t],[-W/2-t/2,s.z+s.d/2,t,s.d],[W/2+t/2,s.z+s.d/2,t,s.d]].forEach(([x,z,a,c],i)=>{b[i].position.set(x,s.y+y,z);b[i].scale.set(a,.14,c)});g.visible=true}}};
 const picked=frame('#ffc21a',.06),under=frame('#2b0a2e',.04);

 // numbers up to the moment being shown
 function stats(pg,si){const t=app.T,S=shop(),here=x=>x.pg==pg&&(si===undefined||x.si==si)&&x.t<=t,f=S.flags.filter(here),ids=L=>new Set(L.map(x=>x.c.id)).size;
  return{stop:new Set(S.seen.filter(here).map(x=>x.i)).size,like:ids(f.filter(x=>LIKE.test(x.flag))),unsure:ids(f.filter(x=>UNSURE.test(x.flag))),left:S.runs.filter(r=>r.out=='left'&&r.quitAt<=t&&r.last.pg==pg&&(si===undefined||r.last.si==si)).length,f}}
 const mood=s=>s.left>2&&s.left>=s.like*.5?'bad':s.unsure>s.like?'mid':s.like?'good':'';
 const tally=s=>`<div class="tally"><span><b>${s.stop}</b>stopped here</span><span class="g"><b>${s.like}</b>liked it</span><span class="y"><b>${s.unsure}</b>not sure</span><span class="r"><b>${s.left}</b>left from here</span></div>`;
 const crop=(pg,si,max)=>{const s=sec(pg,si),H=shop().imgs[pg].naturalHeight;return`<span class="crop" style="aspect-ratio:1280/${Math.max(1,Math.min(s.h,H-s.y))}"><img src="${shop().imgs[pg].src}" alt="" style="margin-top:-${s.y/12.8}%"></span>`};
 function quotes(s){const m=new Map();for(const x of s.f){const o=m.get(x.say)||{say:x.say,flag:x.flag,L:[]};o.L.push(x);m.set(x.say,o)}const L=[...m.values()].sort((a,b)=>(b.flag=='red')-(a.flag=='red')||b.L.length-a.L.length).slice(0,6);
  return L.length?`<h4>What they said here</h4><ul class="says">${L.map(q=>`<li><button type="button" data-f="${shop().flags.indexOf(q.L.at(-1))}" class="${q.flag}"><span>${esc(q.say)}</span><em>${q.L.length==1?esc(q.L[0].c.name):many(q.L.length,'person','people')}</em></button></li>`).join('')}</ul>`:`<p class="none">${s.stop?'People passed this part without saying anything.':app.T<shop().end?'Nobody has reached this part yet.':'Nobody got this far.'}</p>`}
 function details(pg,si){const s=stats(pg,si),R=shop().res,ans=Object.entries(R.found).filter(([,f])=>f&&f.t&&f.pg==pg&&f.si==si&&f.state!='no').map(([q])=>QS[q].n),fix=R.fixes.filter(f=>f.pg==pg&&f.si==si&&app.T>=shop().end);
  return tally(s)+(fix.length?`<div class="fixhere">${fix.map(f=>`<p><b>Fix here: ${esc(ADVICE[f.q][0].toLowerCase())}.</b> ${esc(ADVICE[f.q][1])}</p>`).join('')}</div>`:'')+quotes(s)+(ans.length?`<h4>Questions this part answers</h4><p class="ans">${ans.map(esc).join(' ')}</p>`:'')}

 /* camera: look straight at a piece of a page, beside the panel */
 function aim(pg,z0,d,y,phi){const sm=small(),P=shop().pages[pg],panel=sm?0:436,left=sm?0:$('map').hidden?0:132,sheet=sm?innerHeight*.52:0,top=sm?150:innerWidth<1491?134:78,low=sm?0:92,aw=innerWidth-panel-left,ah=Math.max(160,innerHeight-sheet-top-low),H=2*Math.tan(camera.fov*Math.PI/360);
  const r=Math.max(W*1.1*innerHeight/(aw*H),d*Math.cos(phi)*1.12*innerHeight/(ah*H),7),u=r*H/innerHeight,sx=(panel-left)/2*u,sz=(sheet+low-top)/2*u/Math.cos(phi),z=z0+d/2+sz;
  app.fly(P.at(sx,y+r*Math.cos(phi),z+r*Math.sin(phi)),P.at(sx,y,z))}
 // the section being read gets its picture at full sharpness
 function sharpen(pg,si){const m=shop().pages[pg].S[si].mesh,s=sec(pg,si);if(renderer.soft||m.userData.sharp)return;m.userData.sharp=true;const mat=m.material[2],old=mat.map,img=shop().imgs[pg];mat.map=paint(1280,Math.max(8,s.h),(x,w,h)=>x.drawImage(img,0,s.y,1280,s.h,0,0,w,h));mat.map.anisotropy=renderer.capabilities.getMaxAnisotropy();mat.needsUpdate=true;old?.dispose()}

 function bar(pg,si){const done=app.T>=shop().end;return`<header><button type="button" class="back">&larr; ${si!==undefined?esc(name(pg)):done?'Results':'Whole town'}</button><button type="button" class="x" aria-label="Close">&times;</button></header>`}
 function wire(root){root.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.classList.contains('x'))return close();if(b.classList.contains('back'))return cur.si!==undefined?page(cur.pg):close();if(b.dataset.f){const f=shop().flags[b.dataset.f];return app.person(f.c,f)}if(b.dataset.si!==undefined)return section(cur.pg,+b.dataset.si);if(b.dataset.step)return step(+b.dataset.step);if(b.dataset.read!==undefined)return read(cur.pg,cur.si??0)}}
 function step(d){let{pg,si}=cur;si=(si??(d>0?-1:0))+d;const n=shop().pages;if(si<0){pg=(pg-1+n.length)%n.length;si=n[pg].S.length-1}else if(si>=n[pg].S.length){pg=(pg+1)%n.length;si=0}if(!$('reader').hidden)read(pg,si);else section(pg,si)}
 const enter=()=>{$('card').hidden=true;hint(false);app.still()};
 function section(pg,si){enter();cur={pg,si};map(pg);const n=shop().pages[pg].S,S=n[si];picked.on(pg,si);under.off();sharpen(pg,si);aim(pg,S.z,S.d,S.y,.4);draw();$('side').hidden=false;$('side').scrollTop=0}
 function page(pg){enter();cur={pg};map(pg);picked.off();const L=shop().pages[pg].S,a=L[0],b=L.at(-1);aim(pg,a.z,b.z+b.d-a.z,(a.y+b.y)/2,.5);draw();$('side').hidden=false;$('side').scrollTop=0}
 function draw(){const{pg,si}=cur,S=shop(),n=S.pages[pg].S.length;
  if(si!==undefined){$('side').innerHTML=`${bar(pg,si)}<p class="crumb">${esc(name(pg))}, section ${si+1} of ${n}</p><h3>${esc(title(pg,si))}</h3><button type="button" class="shot" data-read><span class="win">${crop(pg,si)}</span><i>Read it full size</i></button><div class="live">${details(pg,si)}</div><footer><button type="button" class="btn" data-step="-1">&larr; Previous</button><button type="button" class="btn" data-step="1">Next section &rarr;</button></footer>`}
  else{const p=S.res.pages[pg],done=app.T>=S.end,sw=(S.site.swaps||[]).find(s=>s.got==name(pg));$('side').innerHTML=`${bar(pg)}<h3>${esc(name(pg))}</h3><p class="crumb"><a href="${esc(S.site.pages[pg].url)}" target="_blank" rel="noopener">Open the real page</a></p>${sw?`<p class="fixhere">${esc(swapText(sw))}</p>`:''}<div class="live">${pageLive(pg)}</div>${done?`<p class="job"><span class="tag ${p.grade}">${{yes:'Does its job',part:'Half done',no:'Not doing its job'}[p.grade]}</span> ${esc(p.job)}.</p>`:''}<button type="button" class="btn" data-read>Read it full size</button><h4>Click a section to look closer</h4><ol class="secs">${S.pages[pg].S.map((s,i)=>`<li><button type="button" data-si="${i}"><span class="win">${crop(pg,i)}</span><span><b>${esc(title(pg,i).slice(0,70))}</b><em data-t="${i}"></em></span></button></li>`).join('')}</ol>`;rows(pg)}
  wire($('side'));key=live()}
 const pageLive=pg=>tally(stats(pg));
 function rows(pg){$('side').querySelectorAll('[data-t]').forEach(e=>{const s=stats(pg,+e.dataset.t);e.textContent=s.stop?`${s.stop} stopped, ${s.left} left`:'Nobody yet';e.parentElement.parentElement.className=mood(s)})}
 const live=()=>{if(!cur||!shop())return'';const s=stats(cur.pg,cur.si);return[s.stop,s.like,s.unsure,s.left,s.f.length,app.T>=shop().end].join()};
 function hide(){cur=null;$('side').hidden=true;$('map').hidden=true;$('reader').hidden=true;document.body.classList.remove('reading');picked.off();under.off();$('tip').hidden=true}
 function close(){hide();$('card').hidden=true;app.auto()}

 /* the strip on the left: the whole page, small, coloured by how each part did */
 function map(pg){const e=$('map'),S=shop(),img=S.imgs[pg],h=img.naturalHeight;if(e.dataset.pg!=pg||e.dataset.src!=img.src.slice(-60)){e.dataset.pg=pg;e.dataset.src=img.src.slice(-60);e.innerHTML=`<div style="aspect-ratio:1280/${h}"><img src="${img.src}" alt="">${S.site.pages[pg].sections.map((s,i)=>`<button type="button" data-si="${i}" aria-label="Section ${i+1}: ${esc(title(pg,i).slice(0,60))}" style="top:${s.y/h*100}%;height:${s.h/h*100}%"></button>`).join('')}</div>`;e.onclick=k=>{const b=k.target.closest('button');if(b)section(+e.dataset.pg,+b.dataset.si)}}e.hidden=small();paintMap()}
 function paintMap(){const pg=+$('map').dataset.pg;$('map').querySelectorAll('button').forEach((b,i)=>{b.className=mood(stats(pg,i));b.setAttribute('aria-current',!!cur&&cur.pg==pg&&cur.si==i)})}

 /* the reader: the real page at full size, with each section clickable */
 let zoom=1;
 function read(pg,si){cur={pg,si};const e=$('reader'),S=shop(),fresh=e.hidden||+e.dataset.pg!=pg;e.dataset.pg=pg;document.body.classList.add('reading');$('card').hidden=true;
  if(fresh){const img=S.imgs[pg];e.innerHTML=`<header><div class="tabs">${S.site.pages.map((p,i)=>`<button type="button" data-p="${i}" aria-pressed="${i==pg}">${esc(p.label)}</button>`).join('')}</div><div class="zooms"><button type="button" data-z="-1" aria-label="Smaller">&minus;</button><output></output><button type="button" data-z="1" aria-label="Bigger">+</button></div><button type="button" class="btn" data-out>Back to the town</button></header><div class="sheet"><div class="paper"><img src="${img.src}" alt="${esc(name(pg))} page">${S.site.pages[pg].sections.map((s,i)=>{const t=stats(pg,i);return`<button type="button" data-si="${i}" class="${mood(t)}" aria-label="Section ${i+1}: ${esc(title(pg,i).slice(0,60))}" style="top:${s.y/img.naturalHeight*100}%;height:${s.h/img.naturalHeight*100}%"><span>${{bad:`${t.left} left`,mid:`${t.unsure} not sure`,good:`${t.like} liked it`}[mood(t)]||(t.stop?`${t.stop} stopped`:'Nobody')}</span></button>`}).join('')}</div></div><aside></aside>`;
   e.onclick=k=>{const b=k.target.closest('button');if(!b)return;if(b.dataset.p)return read(+b.dataset.p,0);if(b.dataset.z)return size(zoom*(b.dataset.z>0?1.25:.8));if('out'in b.dataset)return leave();if(b.dataset.si)return read(+e.dataset.pg,+b.dataset.si);if(b.dataset.f){const f=S.flags[b.dataset.f];return app.person(f.c,f)}if(b.dataset.step)step(+b.dataset.step)};e.hidden=false;if(small())zoom=Math.max(zoom,1);size(zoom)}
  e.querySelectorAll('.paper button').forEach((b,i)=>b.setAttribute('aria-current',i==si));
  e.querySelector('aside').innerHTML=`<p class="crumb">${esc(name(pg))}, section ${si+1} of ${S.pages[pg].S.length}</p><h3>${esc(title(pg,si))}</h3>${details(pg,si)}<footer><button type="button" class="btn" data-step="-1">&larr; Previous</button><button type="button" class="btn" data-step="1">Next section &rarr;</button></footer>`;e.querySelector('aside').scrollTop=0;
  const sh=e.querySelector('.sheet'),b=e.querySelector(`.paper [data-si="${si}"]`),top=b.offsetTop-Math.max(20,(sh.clientHeight-b.offsetHeight)/2);sh.scrollTo({top,behavior:fresh||app.calm?'auto':'smooth'})}
 function size(z){const e=$('reader'),sh=e.querySelector('.sheet'),p=e.querySelector('.paper'),k=(sh.scrollTop+sh.clientHeight/2)/Math.max(1,p.offsetHeight),fit=Math.min(1000,sh.clientWidth-(small()?0:40));zoom=Math.min(2.5,Math.max(.5,z));p.style.width=fit*zoom+'px';e.querySelector('output').textContent=Math.round(fit*zoom/1280*100)+'%';sh.scrollTop=k*p.offsetHeight-sh.clientHeight/2}
 function leave(){$('reader').hidden=true;document.body.classList.remove('reading');section(cur.pg,cur.si??0)}

 /* pointing at a floor shows what it is */
 function hover(h,x,y){const t=$('tip');if(!h){if(!t.hidden){t.hidden=true;under.off();$('world').style.cursor=''}return}const{pg,si,c}=h;if(c){under.off();t.innerHTML=`<b>${esc(c.name)}</b><span>${esc(c.who)}. Click to meet them.</span>`}else{if(cur&&cur.pg==pg&&cur.si==si)return hover(null);under.on(pg,si);t.innerHTML=`<b>${esc(title(pg,si).slice(0,60))}</b><span>${esc(name(pg))}, section ${si+1}. Click to look closer.</span>`}t.hidden=false;t.style.transform=`translate(${Math.min(innerWidth-t.offsetWidth-10,x+16)}px,${Math.min(innerHeight-t.offsetHeight-10,y+18)}px)`;$('world').style.cursor='pointer'}

 /* timeline */
 const time=$('time');time.addEventListener('input',()=>{drag=true;app.seek(+time.value/1000*shop().end)});time.addEventListener('change',()=>drag=false);
 function hint(on){if(on){const s=shop().site.swaps||[];$('hint').innerHTML=s.map(x=>`<p>${esc(swapText(x))}</p>`).join('')+`<p><b>${small()?'Tap':'Click'} any part of a page to look closer.</b> Drag to turn. ${small()?'Pinch':'Scroll'} to zoom.</p>`;$('hint').hidden=false;seenHint=false;clearTimeout(hint.t);hint.t=setTimeout(()=>$('hint').hidden=true,s.length?14000:9000)}else $('hint').hidden=true}
 function tick(t,now){document.body.classList.toggle('panel',!$('side').hidden||!$('card').hidden||!$('report').hidden);if(!drag){const v=Math.round(Math.min(1,t/shop().end)*1000);if(+time.value!=v){time.value=v;time.style.setProperty('--p',v/10+'%')}}else time.style.setProperty('--p',time.value/10+'%');
  if(now-lastTick<.45)return;lastTick=now;[...$('floors').children].forEach((b,i)=>b.setAttribute('aria-pressed',!!cur&&cur.pg==i));if(!cur)return;const k=live();if(k==key)return;key=k;paintMap();if(!$('reader').hidden)return;const L=$('side').querySelector('.live');if(!L)return;if(cur.si!==undefined)L.innerHTML=details(cur.pg,cur.si);else{L.innerHTML=pageLive(cur.pg);rows(cur.pg)}}
 addEventListener('keydown',e=>{if(!shop()||e.ctrlKey||e.metaKey||e.altKey||e.target.closest?.('input,textarea,select')||!$('answers').hidden||!$('load').hidden)return;
  if(e.key==' '&&e.target==document.body){e.preventDefault();return $('playb').click()}
  if(e.key=='Escape'){if(!$('card').hidden)return void($('card').hidden=true);if(!$('reader').hidden)return leave();if(cur)return cur.si!==undefined?page(cur.pg):close()}
  if(cur&&(e.key=='ArrowRight'||e.key=='ArrowLeft')){e.preventDefault();e.stopImmediatePropagation();step(e.key=='ArrowRight'?1:-1)}},true);
 addEventListener('resize',()=>{if(!shop()||!cur)return;if(!$('reader').hidden)return size(zoom);$('map').hidden=small()});
 return{section,page,hide,close,hover,hint,tick,get open(){return!!cur}}}
