// Which websites may be tested: D2C stores only.
import test from'node:test';import assert from'node:assert';import{d2c}from'../public/packs/index.js';
const site=(host,title,words,shop=false)=>({host,shop,pages:[{kind:'home',title,desc:'',blocks:words.map(t=>({t,z:'main',k:'text'}))}]});
test('a clothing brand with a cart is a D2C store',()=>{const r=d2c(site('kurtaco.in','Buy kurtas online | Kurta Co',['Cotton kurta ₹999','Add to cart','Free shipping','Size chart','Sarees and dresses','New arrivals','Track order','Fabric: cotton'],true));assert.equal(r.ok,true)});
test('a software company is not',()=>{const r=d2c(site('planly.com','Planly: project management software',['Software for teams','Start free trial','Integrations and API','Book a demo','Pricing per user','Dashboard','Workflow automation']));assert.equal(r.ok,false);assert.equal(r.why,'other')});
test('marketplaces and deals sites are not',()=>{assert.equal(d2c(site('www.amazon.in','Online shopping',['Add to cart ₹99'],true)).why,'market');assert.equal(d2c(site('grabdeals.in','Best deals and coupons, price tracker',['Deal ₹99','Add to cart','Coupons'],true)).why,'deals')});
test('a plain page is not a store',()=>assert.equal(d2c(site('example.com','Example Domain',['This domain is for use in examples.'])).ok,false));
