import fs from 'node:fs';import zlib from 'node:zlib';
const DIR=new URL('./fixtures/',import.meta.url);
export const fixture=h=>JSON.parse(zlib.gunzipSync(fs.readFileSync(new URL(h+'.json.gz',DIR))));
// Saved pages hold other companies' text, so they stay on our own computers. Tests that need them are skipped when they are missing.
export const skipWithout=(...hosts)=>hosts.every(h=>fs.existsSync(new URL(h+'.json.gz',DIR)))?false:'saved pages are not in the public copy';
export const fixtures=()=>!fs.existsSync(DIR)?[]:fs.readdirSync(DIR).filter(f=>f.endsWith('.json.gz')).map(f=>f.replace('.json.gz',''));
// Compares with a saved result. Run with UPDATE=1 to accept new results after reading them.
export function snapshot(assert,name,value){const f=new URL('./snapshots/'+name+'.json',import.meta.url),now=JSON.stringify(value,null,1)+'\n';if(process.env.UPDATE||!fs.existsSync(f)){fs.mkdirSync(new URL('./snapshots/',import.meta.url),{recursive:true});fs.writeFileSync(f,now);return}assert.deepEqual(JSON.parse(now),JSON.parse(fs.readFileSync(f,'utf8')),name+' changed. Read the difference, then run with UPDATE=1 if it is right.')}
