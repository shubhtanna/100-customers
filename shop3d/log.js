/* Records which website was scanned: the host name and the time, nothing else (no address, no pages, no visitor details).
   It runs in the background and never blocks or breaks a scan. With no MONGODB_URI it does nothing. */
const fs=require('fs'),path=require('path');
const uri=()=>{
 if(process.env.MONGODB_URI)return process.env.MONGODB_URI;
 try{const m=fs.readFileSync(path.join(__dirname,'.env'),'utf8').match(/^\s*MONGODB_URI\s*=\s*(.+?)\s*$/m);if(m)return m[1].replace(/^['"]|['"]$/g,'')}catch{}
 return''};
/* "https://www.Shop.com/a?b=1" -> "shop.com". Anything that is not a normal public host name gives "". */
const host=u=>{try{let s=String(u||'').trim();if(!s)return'';if(!/^[a-z][a-z0-9+.-]*:\/\//i.test(s))s='https://'+s;
 const h=new URL(s).hostname.toLowerCase().replace(/^www\./,'');
 return/^[a-z0-9.-]+$/.test(h)&&h.includes('.')&&h.length<=253&&!/^\d+(\.\d+){3}$/.test(h)?h:''}catch{return''}};
let col=null,failed=0;
async function collection(){
 if(col)return col;
 const U=uri();if(!U||Date.now()-failed<60000)return null;
 const{MongoClient}=require('mongodb'),c=new MongoClient(U,{maxPoolSize:1,serverSelectionTimeoutMS:4000,connectTimeoutMS:4000,socketTimeoutMS:8000});
 try{await c.connect();col=c.db(process.env.MONGODB_DB||'hundred_customers').collection('scans');return col}
 catch(e){failed=Date.now();console.error('mongo:',e.message);c.close().catch(()=>{});return null}}
async function record(url){
 const site=host(url);if(!site)return;
 try{const c=await collection();if(c)await c.insertOne({site,at:new Date()})}catch(e){console.error('mongo:',e.message)}}
/* how many scans so far; null when there is no database to ask */
async function count(){
 try{const c=await collection();return c?await c.countDocuments():null}catch(e){console.error('mongo:',e.message);return null}}
module.exports={record,count,host};
