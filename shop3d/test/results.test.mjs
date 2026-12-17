import test from 'node:test';import assert from 'node:assert/strict';
import {people,simulate,interview} from '../public/sim.js';import {sampleSite} from '../public/sample.js';import {fixture,snapshot,skipWithout} from './helpers.mjs';
const short=(site,P,r)=>({signed:r.signed,later:r.later,left:r.left,why:r.why,fixes:r.fixes.map(f=>[f.q,f.keep,f.blamed]),found:Object.fromEntries(Object.entries(r.found).map(([k,f])=>[k,[f.state,f.saw,f.t||'']])),label:r.A.label,
 visitors:r.V.map((v,i)=>`${P[i].name} | ${P[i].who} | ${P[i].q} | ${v.out}/${v.why} | ${v.t}s`),said:[0,9,23,42,61,77,98].map(i=>interview(P[i],r.V[i],r,site).text.join(' '))});
const run=site=>{const P=people(),r=simulate(site,P);return short(site,P,r)};
test('sample page gives the saved result',()=>snapshot(assert,'sample',run(sampleSite())));
test('clear sample page gives the saved result',()=>snapshot(assert,'sample-clear',run(sampleSite({head:true,price:true}))));
test('a saved non-shop page gives the saved result',{skip:skipWithout('basecamp.com')},()=>snapshot(assert,'basecamp',run(fixture('basecamp.com'))));
test('the same site gives the same result twice',()=>assert.deepEqual(run(sampleSite({price:true})),run(sampleSite({price:true}))));
