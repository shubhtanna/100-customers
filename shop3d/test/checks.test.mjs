// Page checks are general rules: made-up stores below show each pattern, and a tidy store must trigger none of them.
import test from'node:test';import assert from'node:assert/strict';import{pageChecks}from'../public/checks.js';
// one line = [text, kind, extra]; kinds: h1 head text btn link foot nav. extra can set shut, y gap, x.
const page=(kind,label,lines,more={})=>{let y=0;const blocks=lines.map(x=>{const[t,k='text',o={}]=Array.isArray(x)?x:[x];const b={t,x:o.x??60,y:(y+=o.gap??80),w:o.w??600,h:40,f:k=='h1'?40:17,z:k=='foot'?'foot':k=='nav'?'nav':'main',k:k=='foot'||k=='nav'?'link':k,s:0,...(o.shut?{shut:1}:{})};return b});return{kind,label,title:label,blocks,...more}};
const ids=r=>r.problems.map(p=>p.id).sort();
const tidyHome=page('home','Home',[['Cotton kurtas for every day','h1'],'Free delivery on all orders. Delivered in 3-5 days.',['Shop now','btn'],'4.6 out of 5 from 1,200 reviews',['Contact us','foot'],['Refund policy','foot'],['Privacy policy','foot']]);
const tidy={host:'kurtaco.example',pack:'clothing',pages:[tidyHome,
 page('collection','List',[['All kurtas','h1'],['Blue cotton kurta','text',{x:60}],['120 reviews','text',{x:60,gap:30}],'₹899']),
 page('product','Product',[['Blue cotton kurta','h1'],'4.6 ★ 120 reviews','₹899','Made of 100% cotton, breathable for summer.','Delivered in 3-5 days, cash on delivery and UPI available.',['Add to cart','btn'],'Size guide: chest in cm and inches']),
 page('about','About',[['Our story','h1'],'Kurta Co was started by Meera Shah in 2019 in Jaipur after she could not find simple cotton kurtas that lasted. Today a team of twelve tailors makes every piece by hand in our own workshop, and we still read every message ourselves.']),
 page('returns','Returns',[['Returns','h1'],'Free size exchange within 15 days. Refund in 5-7 days.','Write to us at help@kurtaco.example'])]};

test('a tidy store gets none of the new notes',()=>{
 const got=ids(pageChecks(tidy)).filter(i=>/^(?:deliverytime|freeship|picked|payname|expiry|licence|allergen|nutrition|material|dimensions|reviewcount|contact|noprice|nopolicy|about|founder)$/.test(i));
 assert.deepEqual(got,[])});

test('food store: delivery days only in the policy, free-delivery limit above the price, no allergen line, nutrition and licence not in words',()=>{
 const s={host:'milletco.example',pack:'food',pages:[
  page('home','Home',[['Healthy millet noodles','h1'],'Free delivery on orders above ₹600',['Shop now','btn'],['help@milletco.example','foot']]),
  page('collection','List',[['Noodles','h1'],['Millet noodles pack of 3'],['475 reviews','text',{gap:30}],'₹495']),
  page('product','Product',[['Millet noodles pack of 3','h1'],'473 reviews','₹495',['Add to cart','btn'],'Ingredients: millet flour, wheat flour, salt, spices','Best before 9 months from manufacture']),
  page('about','About',[['Our story','h1'],'Founded by two parents who wanted better noodles for their children. We spent two years testing millet blends in our own kitchen before we sold a single pack, and every batch is still tasted by us before it ships to you.']),
  page('returns','Shipping policy',[['Shipping policy','h1'],'Orders are delivered in 4-5 working days. Delivery charge of ₹29 below ₹600.','Cash on delivery available'])]};
 const r=pageChecks(s),I=ids(r),by=id=>r.problems.find(p=>p.id===id);
 for(const id of['deliverytime','freeship','allergen','nutrition','licence','reviewcount','payname'])assert.ok(I.includes(id),id+' missing: '+I);
 assert.ok(!I.includes('expiry'),'expiry is there in words');
 assert.match(by('deliverytime').title,/only on the returns page/);
 assert.match(by('freeship').title,/₹600.*₹495/);
 assert.match(by('allergen').title,/wheat/);
 assert.match(by('reviewcount').title,/475.*473/);
 assert.match(by('payname').detail,/only on the returns page/)});

test('supplement store: free shipping but no days, no expiry, thin about page with the story on the home page, pricey option picked first',()=>{
 const s={host:'hydro.example',pack:'supplements',pages:[
  page('home','Home',[['Electrolytes made for those who move','h1'],'Free shipping on every order',['Shop now','btn'],'FAQ: Who are the founders? A runner and a dancer who started this after a marathon.',['hello@hydro.example','foot']]),
  page('product','Product',[['Salt electrolyte 15 sachets','h1'],'₹599','Buy 5 get 2 free ₹2,995','Free shipping',['Add to cart','btn'],'Per sachet: energy 20 kcal'],{offer:{title:'Buy 5 Get 2 Free',price:2995,low:599,lowTitle:'1 box'}}),
  page('about','About',[['About us','h1'],'Made for those who move.']),
  page('returns','Refund policy',[['Refund policy','h1'],'Orders ship in 1-5 business days.','A return shipping fee of ₹50 will be deducted from your refund.','FSSAI Lic. No. 10000000000000'])]};
 const r=pageChecks(s),I=ids(r),by=id=>r.problems.find(p=>p.id===id);
 for(const id of['deliverytime','expiry','about','picked','payname','licence'])assert.ok(I.includes(id),id+' missing: '+I);
 assert.match(by('about').title,/5 words/);assert.match(by('about').detail,/home page/);
 assert.match(by('picked').title,/₹2,995.*₹599/);
 assert.match(by('licence').detail,/only on the returns page/);
 assert.match(by('deliverytime').detail,/free delivery/i);
 assert.ok(!I.includes('deliverycost'),'a return fee is not a delivery charge')});

test('shoe store: materials only in a closed section, length but no width, about page names no founder',()=>{
 const s={host:'soles.example',pack:'footwear',pages:[
  page('home','Home',[['Arch support slippers','h1'],['Shop now','btn'],['Contact us','foot']]),
  page('product','Product',[['Cloud slippers','h1'],'₹799','Anti-skid rubber sole','Dispatched in 48 hours, delivered in 4-7 days',['Add to cart','btn'],'Size guide: foot length 25 cm for UK 8',['Upper: soft fabric, sole: EVA and rubber','text',{shut:1}]]),
  page('about','About',[['About us','h1'],'Our journey began with a simple wheelchair cushion and a promise to make everyday comfort better for millions of people across the country, one product at a time, with care in every detail. Every design is tested by physiotherapists and by our own families before it reaches you.'])]};
 const r=pageChecks(s),I=ids(r);
 for(const id of['material','dimensions','founder'])assert.ok(I.includes(id),id+' missing: '+I);
 assert.ok(!I.includes('deliverytime'),'delivery days are beside the price')});

test('pre-launch page: contact only as icons, no price, no rules pages',()=>{
 const s={host:'stick.example',pages:[page('home','Home',[['Skincare in one stick. Coming soon','h1'],'Join the waitlist: 600+ people already have',['Join waitlist','btn'],'Most people spend ₹3,000 a month on ten steps'],{reach:[{type:'email',text:'',foot:1,href:'mailto:x'},{type:'instagram',text:'',foot:1,href:'https://instagram.com/x'}]})]};
 const r=pageChecks(s),I=ids(r),by=id=>r.problems.find(p=>p.id===id);
 assert.ok(I.includes('contact')&&I.includes('nopolicy'),I.join());assert.match(by('contact').title,/icons/);assert.match(by('contact').detail,/email, instagram/);
 assert.ok(I.includes('noprice'),'what people spend today is not a price');assert.match(by('noprice').detail,/before launch/i)});

test('no way to reach anyone at all is the high-level note',()=>{
 const s={host:'q.example',pack:'clothing',pages:[page('home','Home',[['Kurtas','h1'],'₹899',['Shop now','btn']])]};
 const c=pageChecks(s).problems.find(p=>p.id==='contact');assert.equal(c.level,'high')});

test('one product page with two review counts at the top, a delivery charge only in the policy, and a price on the buy button that is not the top price',()=>{
 const s={host:'noodle.example',pack:'food',pages:[
  page('product','Product',[['Millet noodles','h1'],'475 reviews','4.8/5 (473 reviews)','₹599',['Add to cart · ₹2,995','btn'],'Ingredients: millet, salt']),
  page('returns','Shipping policy',[['Shipping policy','h1'],'Q) Do you have any delivery charges?','A) Currently there is a delivery charge of Rs 29.'],{url:'https://noodle.example/policies/shipping-policy'})]};
 const r=pageChecks(s),by=id=>r.problems.find(p=>p.id===id);
 assert.match(by('reviewcount').title,/475 and 473/);
 assert.match(by('deliverycost').title,/shipping policy/);assert.equal(by('deliverycost').quotes[0].page,'shipping policy');
 assert.match(by('picked').title,/₹599.*₹2,995/);
 assert.ok(!by('allergen'),'millet and salt are not allergens')});
