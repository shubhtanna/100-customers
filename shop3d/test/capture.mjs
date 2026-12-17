// Saves the text of real pages for the tests. Reads pages only, one site at a time, through the app's own safe reader.
// Use: start the app, then  node test/capture.mjs clothing=https://example.com ...   (needs no extra packages)
import fs from 'node:fs';import zlib from 'node:zlib';
const OUT=new URL('./fixtures/',import.meta.url),BASE=process.env.APP||'http://localhost:8200';
for(const a of process.argv.slice(2)){const[want,url]=a.split('='),host=new URL(/^https?:/.test(url)?url:'https://'+url).hostname.replace(/^www\./,''),file=new URL(host+'.json.gz',OUT);
 if(fs.existsSync(file)){console.log('have',host);continue}
 try{const t=await(await fetch(`${BASE}/api/visit?url=${encodeURIComponent(url)}`)).text(),m=JSON.parse(t.trim().split('\n').at(-1));if(m.error){console.log('SKIP',want,host,m.error);continue}
  const s=m.done;s.want=want;s.pages.forEach(p=>{delete p.img});fs.writeFileSync(file,zlib.gzipSync(JSON.stringify(s),{level:9}));console.log('ok',want,host,s.pages.map(p=>p.kind+':'+p.blocks.length).join(' '),'shop='+s.shop)}catch(e){console.log('SKIP',want,host,e.message)}
 await new Promise(r=>setTimeout(r,2500))}
