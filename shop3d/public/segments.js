// Who walks into an online shop, and what each kind of person needs to see before they trust it.
// This table is research written down, not a model and not a guess made up by a program.
// Each row says: how many shoppers of that kind there are, and which answers matter MORE (+) to them than to an average shopper.
// Evidence grade: A = measured by a named survey, B = industry or vendor report, C = older commentary or small sample. Only A and B move a number a lot.
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));

export const SOURCES={
 yg:{g:'A',t:'YouGov US, 1,188 adults, 29-30 Dec 2025: how shoppers check an unfamiliar store',u:'https://yougov.com/en-us/articles/53837-how-do-american-consumers-verify-online-retailers-before-purchasing',
  f:'Reviews 69%, secure payment 65%, contact details 47%. Aged 55+: payment security 72% against 56% younger, "price too good to be true" puts off 67% against 42% of 18-34s, photo or video reviews wanted by 38% against 60% of 18-34s.'},
 pw:{g:'A',t:'PowerReviews, Apparel Shopping Trends 2023, 25,452 US consumers, June 2023',u:'https://www.powerreviews.com/research/apparel-shopping-trends-2023/womens-snapshot/',
  f:'Clothing, what women look at: price 83%, ratings and reviews 78%, photos from other shoppers 60%, returns policy 54%, brand photos 52%. Men: price 81%, reviews 67%, brand 63%, brand photos 54%, returns policy 45%. Women return more online; men use Q&A more.'},
 yb:{g:'A',t:'YouGov Profiles, how US men and women shop, Jul 2025 to Jul 2026',u:'https://yougov.com/en-us/articles/55278-the-gender-divide-how-us-men-and-women-shop-differently',
  f:'Women: 76% always use sales and deals (men 63%), 44% check reviews (men 39%), 62% like trying new brands (men 52%). Men: 66% would pay more to save time (women 61%).'},
 bm:{g:'A',t:'Baymard Institute, apparel product page research',u:'https://baymard.com/research-articles/apparel-size-information',
  f:'Most apparel sites give too little sizing information; shoppers use reviews mostly to settle fit (48% want size accuracy, 43% quality); models should be shown with their measurements.'},
 yi:{g:'B',t:'YouGov India, urban shoppers, Feb-Mar 2025 (as reported by ClickPost and press)',u:'https://www.clickpost.ai/blog/post-purchase-experience-statistics',
  f:'6 in 10 Indian online shoppers have dropped a purchase over the return policy; free returns (64%) and instant refunds (62%) are the top wishes. 81% drop a purchase if returns do not meet expectations (Blue Dart and DHL, as cited).'},
 ip:{g:'B',t:'Ipsos India, Clicking into the Future, Dec 2024',u:'https://www.ipsos.com/sites/default/files/ct/publication/documents/2025-01/Clicking%20into%20the%20Future%20Trends%20Driving%20India%26%23039%3Bs%20Online%20Shopping%20Surge_0.pdf',
  f:'54% always read reviews and 40% sometimes. Gen X mentions convenience (75%) more than discounts (62%). Gen Z is the most active online buyer, then millennials, then Gen X.'},
 bf:{g:'B',t:'Bain and Flipkart, How India Shops Online 2026',u:'https://www.bain.com/insights/how-india-shops-online-2026/',
  f:'Gen Z is 40-45% of India\'s e-retail shoppers and about half of the growth in orders.'},
 em:{g:'B',t:'Emerald, Indian millennial and Gen Z online shoppers (peer reviewed)',u:'https://www.emerald.com/insight/content/doi/10.1108/bij-01-2020-0050/full/html',
  f:'The strongest shopping styles among Indian millennials and Gen Z are thrift (price), convenience and social approval.'},
 mk:{g:'B',t:'McKinsey, State of Fashion and Meet Generation Z',u:'https://www.mckinsey.com/industries/retail/our-insights/meet-generation-z-shaping-the-future-of-shopping',
  f:'Gen Z is price-sensitive, quick to look for cheaper copies, finds brands on social media, and says it trusts both social media and AI the least.'},
 nn:{g:'B',t:'Nielsen Norman Group, trust and credibility in e-commerce',u:'https://www.nngroup.com/articles/communicating-trustworthiness/',
  f:'Visitors still look for a real address, phone and email, and check what a company says about itself against what others say.'},
 bd:{g:'B',t:'Baymard Institute, return policy discoverability (standard #803)',u:'https://baymard.com/guidelines/803-return-policy-discoverability',
  f:'Shoppers often cannot find the return policy on the product page, and that causes worry and hesitation. (The rest of the standard is behind a paywall.)'}};

// age: the age a person of this kind usually is. w: how common (India skew: Gen Z 40-45% of e-shoppers). need: answers that matter more to this kind of person.
export const AGES=[
 {id:'z',label:'Gen Z',scale:{price:1.2,proof:1.05,returns:1,payment:.6},short:'the price, real photos and other buyers\' proof',age:[18,27],w:40,care:-.04,thrift:.22,
  need:{price:.45,proof:.35,photos:.5,evidence:.4,returns:.3,delivery:.15},
  why:'Price-led, wants photos and other buyers\' proof before trust, and returns decide it.',src:['bf','em','mk','yg','yi']},
 {id:'m',label:'Millennial',scale:{price:1,proof:1,returns:1.2,payment:.8},short:'easy returns, delivery time and the fit',age:[28,43],w:35,care:.06,thrift:.05,
  need:{returns:.45,delivery:.3,proof:.25,price:.2,sizechart:.2,modelfit:.2,policy:.2},
  why:'Convenience first: easy returns and clear delivery swing them more than they swing other ages.',src:['em','ip','yi','bf']},
 {id:'x',label:'Gen X',scale:{price:.85,proof:.95,returns:1,payment:1.3},short:'who runs the shop, safe payment and clear rules',age:[44,59],w:17,care:.18,thrift:0,
  need:{contact:.5,policy:.4,payment:.45,returns:.3,proof:.2,clarity:.2},
  why:'Convenience over discounts; wants to know who is behind the shop and how they pay safely.',src:['ip','yg','nn']},
 {id:'b',label:'Boomer',scale:{price:.75,proof:.8,returns:.95,payment:1.5},short:'a phone number, safe payment and a price that is not too good to be true',age:[60,72],w:8,care:.32,thrift:-.05,
  need:{contact:.65,payment:.6,policy:.5,service:.4,clarity:.35,returns:.25,photos:-.3,evidence:-.2},
  why:'Safe payment and a reachable person matter most; a price that looks too good puts them off; they use photo and social proof less.',src:['yg','nn']}];

// gender: only used for shoppers who buy for themselves. Gift buyers keep their own needs (see mind.js).
export const SEXES={
 F:{scale:{proof:1.12,returns:1.12,price:1.08},need:{proof:.3,photos:.35,returns:.2,price:.2,sizechart:.2,modelfit:.25,evidence:.2},why:'Women read more reviews (78% against 67% of men for clothing), want photos from real buyers (60%) and look at the returns policy more (54% against 45%).',src:['pw','yb','bm']},
 M:{scale:{proof:.9,returns:.88,price:.95},need:{details:.3,specs:.3,fabric:.2,delivery:.2,clarity:.2,start:.15,price:.1},why:'Men lean on brand photos, product details and Q&A, buy fewer items, and would pay more to save time.',src:['pw','yb']}};

// What a kind of store adds. Only rows we found evidence for; a store type with no row uses the tables above alone.
Object.assign(SOURCES,{
 nr:{g:'A',t:'Flipkart and Amazon India no-return lists',u:'https://www.flipkart.com/pages/no-return-products',
  f:'Edible food, health supplements, innerwear, lingerie, swimwear, socks, some Ayurvedic and herbal products and gold coins are not returnable on India\'s biggest marketplaces, so shoppers do not expect to return them; they expect a fix if the item arrives damaged or wrong.'},
 ce:{g:'A',t:'Consumer Protection (E-Commerce) Rules 2020, rule 4',u:'https://www.mondaq.com/india/dodd-frank-consumer-protection-act/985606/the-consumer-protection-e-commerce-rules-2020',
  f:'Every online seller in India must show its return, refund, exchange, warranty, delivery and grievance terms clearly before purchase.'},
 dl:{g:'B',t:'Deloitte India, Sparkling success (jewellery), Jan 2025, 600+ consumers',u:'https://www2.deloitte.com/content/dam/Deloitte/in/Documents/consumer-business/in-cb-sparkling-success-noexp.pdf',
  f:'Trust is the deciding factor in buying jewellery; most still prefer stores, and online buying is mostly under Rs 50,000. Hallmarking, easy exchange and brand-backed proof are what make people trust online jewellery (YourStory, Oct 2025).'},
 lc:{g:'B',t:'LocalCircles survey on gold buyers (Business Standard, Oct 2019)',u:'https://business-standard.com/article/current-affairs/lack-of-trust-substandard-products-haunt-gold-buyers-in-india-survey-119102301707_1.html',
  f:'48% said they had been cheated by jewellers when buying precious metals.'},
 ym:{g:'A',t:'YouGov India, 538 urban mothers, Apr-May 2024',u:'https://business.yougov.com/content/49355-family-or-friends-play-the-biggest-role-in-influencing-mothers-on-what-to-buy-for-children',
  f:'57% rely on online reviews for baby products and 54% do their own research; three in four read the whole label including ingredients; 73% trust brands that are open about product information. Millennial mothers lean on reviews and social groups more than on family or doctors.'},
 my:{g:'B',t:'Myntra, Beauty in the Age of Gen Z; Mintel India skincare (2025-26)',u:'https://www.outlookbusiness.com/amp/story/spotlight/pr-wire/spf-demand-rises-60-percent-k-beauty-grows-200-percent-as-gen-z-leans-towards-ingredient-first-preventive-beauty-finds-myntra-report',
  f:'Gen Z picks ingredients over hype and wants proof that a product works; over half of Gen Z men in India worry about acne (Mintel).'},
 fs:{g:'B',t:'Food Safety Works consumer survey, India Food Safety Conclave 2025',u:'https://www.business-standard.com/health/india-food-story-2025-ultra-processed-diets-health-warnings-125122900310_1.html',
  f:'89% check the expiry date, 37% look at nutrition facts, 27% check allergen warnings.'},
 ps:{g:'A',t:'Peer-reviewed test of 36 protein supplements sold in India (Business Standard, Jul 2025)',u:'https://www.business-standard.com/health/protein-powders-india-safety-toxins-mislabelling-herbal-extract-125071700878_1.html',
  f:'70% were mislabelled and 14% contained harmful toxins, so independent lab tests and proof of a genuine product matter.'},
 vo:{g:'B',t:'Volumental footwear survey, 538 shoppers (Footwear News via Yahoo)',u:'https://www.yahoo.com/lifestyle/research-shows-more-shoppers-expect-152024334.html',
  f:'57% have returned shoes bought online because they did not fit; only 10% are very sure online shoes will fit.'}});
export const CAT={
 clothing:{all:{sizechart:.3,modelfit:.25},F:{photos:.15},src:['bm','pw']},
 footwear:{all:{shoesize:.45,shoeswap:.35},src:['vo']},
 jewellery:{all:{hallmark:.4,purity:.35,returns:.15,proof:.15},x:{buyback:.2,contact:.15},b:{buyback:.25,hallmark:.15},src:['dl','lc']},
 beauty:{z:{beautyIngr:.4,evidence:.35},M:{skintype:.15},src:['my']},
 baby:{all:{babysafe:.35,certs:.3,proof:.2},m:{proof:.15},src:['ym']},
 food:{all:{expiry:.3,nutrition:.1},src:['fs']},
 supplements:{all:{thirdparty:.4,genuine:.35},src:['ps']}};
const grade=s=>SOURCES[s]?.g;
// Shoppers whose role says who they are (retired, student...) are placed by it. Everyone else is dealt from the mix,
// or, when the founder says who their customers are, mostly from that group (about 3 in 4; real audiences are never one group only).
const FROM=[[/retired|grandparent|retiree|pension/i,'b'],[/student|hostel|college|first[- ]salary|first job|intern/i,'z'],[/new (?:mother|parent)|first-time parent|newly married|expecting|toddler|twins|mother|father|parent/i,'m'],[/banker|army|manager|owner/i,'x']];
export const roleAge=t=>FROM.find(([re])=>re.test(t))?.[1]||'';
export function ageOf(p,tgt){const t=(p.who||'')+' '+(p.because||'');let id=roleAge(t);
 if(!id&&tgt&&(p.id*53+17)%10<8)id=tgt;
 if(!id){const L=AGES.filter(a=>a.id!=tgt||!tgt),tot=L.reduce((a,x)=>a+x.w,0);let at=(p.id*37+11)%tot;for(const a of L){if(at<a.w){id=a.id;break}at-=a.w}}
 const A=AGES.find(x=>x.id==id),span=A.age[1]-A.age[0]+1;return{...A,years:A.age[0]+((p.id*29+7)%span)}}
// Add what this kind of person needs on top of what their own story already asks for.
export function segment(p,keys,sex,cat,tgt){const A=ageOf(p,tgt),S=sex&&SEXES[sex],C=CAT[cat]||{},add={};
 for(const src of[A.need,S?.need||{},C.all||{},C[A.id]||{},sex&&C[sex]||{}])for(const q in src)if(keys.includes(q)&&q!='what')add[q]=(add[q]||0)+src[q];
 p.gen=A.label;p.years=A.years;p.seg={age:A.id,sex:sex||'',add:Object.keys(add).filter(q=>add[q]>=.2),why:[A.why,S?.why].filter(Boolean),src:[...new Set([...A.src,...(S?.src||[]),...(C.src||[])])].filter(s=>grade(s)=='A'||grade(s)=='B')};
 return{add,care:A.care,thrift:A.thrift,scale:{...A.scale},sexScale:S?.scale||{}}}
// The crowd, split into the groups a founder thinks in: generation and gender. Gift buyers are their own group.
export function groups(P,V){const G={};P.forEach((c,i)=>{if(!c.seg)return;const k=c.seg.age+'|'+(c.seg.sex||'g'),g=G[k]||(G[k]={age:c.seg.age,sex:c.seg.sex||'g',n:0,signed:0,later:0,left:0,why:{},open:{},src:new Set()}),v=V[i];g.n++;g[v.out=='signed'?'signed':v.out=='later'?'later':'left']++;
  if(v.out=='left')g.why[v.why]=(g.why[v.why]||0)+1;else if(v.out=='later'&&!v.kind)g.open[v.why]=(g.open[v.why]||0)+1;c.seg.src.forEach(s=>g.src.add(s))});
 const top=o=>Object.entries(o).sort((a,b)=>b[1]-a[1])[0]||null,next=o=>Object.entries(o).sort((a,b)=>b[1]-a[1])[1]||null,order='zmxb';
 return Object.values(G).map(g=>({...g,label:AGES.find(a=>a.id==g.age).label+' '+(g.sex=='F'?'women':g.sex=='M'?'men':'gift buyers'),ages:AGES.find(a=>a.id==g.age).age,top:top(g.why),next:next(g.why),stuck:top(g.open),note:[AGES.find(a=>a.id==g.age).why,SEXES[g.sex]?.why].filter(Boolean).join(' '),src:[...g.src]})).sort((a,b)=>order.indexOf(a.age)-order.indexOf(b.age)||b.n-a.n)}
// Products people do not expect to send back (marketplace no-return lists). For these, "no returns" is normal;
// what a careful buyer wants instead is a promise to replace or refund an item that arrives damaged or wrong.
const NORET_PACK=new Set(['food','supplements','ayurveda']),NORET_ITEM=/\b(?:innerwear|lingerie|bras?|panty|panties|briefs?|boxers?|trunks?|vests?|socks?|stockings?|swim\w*|bikini|gold coins?|treats?|chews?|kibble|pet food|dog food|cat food|wet food)\b/i;
export const noReturnsNormal=(cat,item)=>NORET_PACK.has(cat)||!!(item&&NORET_ITEM.test(item));
export const segLine=p=>p.years?`${p.years}, ${p.gen}`:'';
