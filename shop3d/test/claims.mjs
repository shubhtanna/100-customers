// Prints ten claims per saved site for a person to check: node test/claims.mjs host ...
import {people,simulate,PACKS} from '../public/sim.js';import {fixture} from './helpers.mjs';
for(const h of process.argv.slice(2)){const s=fixture(h),P=people(),r=simulate(s,P),own=r.A.plan.domain.map(x=>x[0]),com=r.A.plan.common.map(x=>x[0]).filter(k=>!own.includes(k)&&k!='clarity'),L=[...own,...com].slice(0,10);
 console.log(`\n## ${h} [${r.A.cat}]`);for(const q of L){const f=r.found[q];console.log(`${q.padEnd(13)}${f.state.padEnd(5)}${f.pg!==undefined?s.pages[f.pg].kind.slice(0,4):'-   '} ${(f.t||'').replace(/\s+/g,' ').slice(0,150)}`)}}
