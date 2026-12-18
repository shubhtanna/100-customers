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
 {id:'z',label:'Gen Z',age:[18,27],w:40,care:-.04,thrift:.22,
  need:{price:.45,proof:.35,photos:.5,evidence:.4,returns:.3,delivery:.15},
  why:'Price-led, wants photos and other buyers\' proof before trust, and returns decide it.',src:['bf','em','mk','yg','yi']},
 {id:'m',label:'Millennial',age:[28,43],w:35,care:.06,thrift:.05,
  need:{returns:.45,delivery:.3,proof:.25,price:.2,sizechart:.2,modelfit:.2,policy:.2},
  why:'Convenience first: easy returns and clear delivery swing them more than they swing other ages.',src:['em','ip','yi','bf']},
 {id:'x',label:'Gen X',age:[44,59],w:17,care:.18,thrift:0,
  need:{contact:.5,policy:.4,payment:.45,returns:.3,proof:.2,clarity:.2},
  why:'Convenience over discounts; wants to know who is behind the shop and how they pay safely.',src:['ip','yg','nn']},
 {id:'b',label:'Boomer',age:[60,72],w:8,care:.32,thrift:-.05,
  need:{contact:.65,payment:.6,policy:.5,service:.4,clarity:.35,returns:.25,photos:-.3,evidence:-.2},
  why:'Safe payment and a reachable person matter most; a price that looks too good puts them off; they use photo and social proof less.',src:['yg','nn']}];

// gender: only used for shoppers who buy for themselves. Gift buyers keep their own needs (see mind.js).
export const SEXES={
 F:{need:{proof:.3,photos:.35,returns:.2,price:.2,sizechart:.2,modelfit:.25,evidence:.2},why:'Women read more reviews (78% against 67% of men for clothing), want photos from real buyers (60%) and look at the returns policy more (54% against 45%).',src:['pw','yb','bm']},
 M:{need:{details:.3,specs:.3,fabric:.2,delivery:.2,clarity:.2,start:.15,price:.1},why:'Men lean on brand photos, product details and Q&A, buy fewer items, and would pay more to save time.',src:['pw','yb']}};

const grade=s=>SOURCES[s]?.g;
// Shoppers whose role says who they are (retired, student...) are placed by it. Everyone else is dealt from the mix.
const FROM=[[/retired|grandparent|retiree|pension/i,'b'],[/student|hostel|college|first[- ]salary|first job|intern/i,'z'],[/new (?:mother|parent)|first-time parent|newly married|expecting|toddler|twins/i,'m'],[/banker|army|teacher|manager|owner|nurse|father|mother|parent/i,'x']];
export function ageOf(p){const t=(p.who||'')+' '+(p.because||''),hit=FROM.find(([re])=>re.test(t));let id=hit?.[1];
 if(!id){const tot=AGES.reduce((a,x)=>a+x.w,0);let at=(p.id*37+11)%tot;for(const a of AGES){if(at<a.w){id=a.id;break}at-=a.w}}
 // a parent or banker is Gen X or older; a role that already says "first salary" stays young
 const A=AGES.find(x=>x.id==id),span=A.age[1]-A.age[0]+1;return{...A,years:A.age[0]+((p.id*29+7)%span)}}
// Add what this kind of person needs on top of what their own story already asks for.
export function segment(p,keys,sex){const A=ageOf(p),S=sex&&SEXES[sex],add={};for(const src of[A.need,S?.need||{}])for(const q in src)if(keys.includes(q)&&q!='what')add[q]=(add[q]||0)+src[q];
 p.gen=A.label;p.years=A.years;p.seg={age:A.id,sex:sex||'',why:[A.why,S?.why].filter(Boolean),src:[...new Set([...A.src,...(S?.src||[])])].filter(s=>grade(s)=='A'||grade(s)=='B')};
 return{add,care:A.care,thrift:A.thrift}}
export const segLine=p=>p.years?`${p.years}, ${p.gen}`:'';
export const weigh=(v,max=1)=>clamp(v,0,max);
