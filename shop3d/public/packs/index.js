// All the packs, every question in one list, and the guess at which pack a website needs.
import{common,moods,commonAsk,commonWho,commonWhy}from'./common.js';import{shared}from'./shared.js';
import clothing from'./clothing.js';import ayurveda from'./ayurveda.js';import handicraft from'./handicraft.js';
import beauty from'./beauty.js';import footwear from'./footwear.js';import jewellery from'./jewellery.js';import home from'./home.js';import food from'./food.js';import supplements from'./supplements.js';import baby from'./baby.js';import electronics from'./electronics.js';import pet from'./pet.js';
import shop from'./shop.js';import software from'./software.js';import money from'./money.js';import learn from'./learn.js';import service from'./service.js';import general from'./general.js';
export const PACKS=Object.fromEntries([clothing,ayurveda,handicraft,beauty,footwear,jewellery,home,food,supplements,baby,electronics,pet,shop,software,money,learn,service,general].map(p=>[p.id,p]));
export const QUESTIONS={...common,...shared};for(const p of Object.values(PACKS))for(const k in p.q||{}){if(QUESTIONS[k])throw Error('Two questions are called '+k);QUESTIONS[k]=p.q[k]}
export{moods,commonWho,commonWhy};

// Share 50 people between the questions that apply. If one does not apply, its people move to the others in proportion.
function share(ask,ok){const L=ask.filter(([k])=>ok(k)),sum=L.reduce((a,x)=>a+x[1],0),raw=L.map(([k,n])=>[k,n*50/sum]),out=raw.map(([k,n])=>[k,Math.floor(n)]);let left=50-out.reduce((a,x)=>a+x[1],0);
 raw.map(([,n],i)=>[n-Math.floor(n),i]).sort((a,b)=>b[0]-a[0]||a[1]-b[1]).forEach(([,i])=>{if(left>0){out[i][1]++;left--}});return out}
// The crowd fits the catalogue: nobody looks for a bag in a shop that only sells shoes.
const STOCK=[[/\bbag\b|backpacker/i,/\b(?:bags|(?:hand|tote|sling|laptop|travel|gym|school|duffle|crossbody|shoulder|office|cabin) ?bags?|handbags?|totes?|backpacks?|luggage|suitcases?|duffles?)\b/i],[/sunscreen/i,/\bsunscreen|\bspf\b/i],[/serums/i,/\bserum/i],[/make-up/i,/\bmake-?up|lipstick|foundation|kajal|lip (?:tint|glaze)/i],[/scalp/i,/shampoo|scalp|hair/i],[/acne/i,/acne|pimple|face ?wash|salicylic/i],[/sofa/i,/\bsofas?\b|couch/i],[/back pain|light sleeper/i,/mattress|pillow|chair|\bbeds?\b/i],[/weaver/i,/weav|woven|handloom|block ?print|saree|textile/i],[/earring/i,/earring|studs|jhumka/i],[/plated ring/i,/\brings?\b/i],[/flat owner|new flat|furnishing|balcony|housewarming/i,/furniture|decor|table|sofa|lamp|rug|cushion|vase|kitchen|bed/i],[/protein|lifter|scoop/i,/protein|whey|creatine/i],[/vitamin d/i,/vitamin/i],[/smartwatch/i,/watch/i],[/gamer/i,/gam(?:er|ing)|earbuds?|headphones?|headset/i],[/earbuds|calls all day|music/i,/earbuds?|headphones?|speaker|mic\b|phone/i],[/\bcats?\b/i,/\bcats?\b|kitten/i],[/\bdogs?\b|puppy|labrador/i,/\bdogs?\b|pupp/i],[/office clothes/i,/formal|office|trousers?|shirts?|kurta|blazer|work ?wear/i],[/wedding guest|bride|wedding in/i,/wedding|festive|ethnic|occasion|lehenga|saree|kurta|jewel|gold|shoes?|skin|glow|gift/i],[/tea lover/i,/\btea\b|chai/i],[/home baker/i,/flour|bak(?:e|ing)|chocolate|butter|oats|cocoa/i],[/marathon|race|runner|cyclist/i,/run|sport|train|protein|energy|electrolyte|active|endur|joint|pain/i]];
const fits=(L,text)=>{if(!text)return L;const K=L.filter(x=>STOCK.every(([a,b])=>!a.test(x)||b.test(text)));return K.length>3?K:L};
export function plan(id,text='',sells=true){const p0=PACKS[id]||PACKS.general,p=p0.shop?{...p0,who:fits(p0.who,text),why:fits(p0.why,text)}:p0,ok=k=>(k!='payment'||sells)&&!(text&&k=='dimensions'&&id=='footwear'&&!STOCK[0][1].test(text))&&!(text&&/^(?:fssai|suppLicence|ayuLicence)$/.test(k)&&!/₹|\brs\.?\s?\d|\binr\b/i.test(text))&&!(text&&k=='shade'&&!STOCK[3][1].test(text))&&(!QUESTIONS[k].when||!text||QUESTIONS[k].when.test(text)),c=share(commonAsk,ok),d=share(p.ask,ok);
 return{pack:p,common:c,domain:d,keys:[...new Set(['what',...c.map(x=>x[0]),...d.map(x=>x[0])])]}}

/* ---------- which pack? ---------- */
const esc=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&').replace(/ /g,'[ -]'),RE={};
for(const p of Object.values(PACKS)){const L=[...p.strong.map(w=>[w,2]),...p.weak.map(w=>[w,1])];RE[p.id]=L.map(([w,v])=>[w,v,new RegExp('(?<![\\w])'.replace('(?<![\\w])','(?:^|[^\\w])')+esc(w)+'(?:s|es)?(?![\\w])','gi')])}
const CART=[/\badd to (?:cart|bag)\b/i,/\b(?:shop now|shop all|shop by)\b/i,/\bfree (?:shipping|delivery)\b|\bcash on delivery\b|\bcod\b/i,/\b(?:your |my )?(?:cart|bag)\b(?: is empty)?/i,/\bbuy (?:now|it now)\b/i,/\bsale price\b|\bregular price\b|\bmrp\b|\b\d+% off\b/i,/\btrack (?:your |my )?order\b/i,/\bbest ?sellers?\b|\bnew arrivals?\b/i];
export function detect(site){const h=site.pages[0],T=p=>(p.blocks||[]).map(b=>b.t).join(' \n '),zone=(p,z)=>(p.blocks||[]).filter(b=>b.z==z).map(b=>b.t).join(' \n '),heads=p=>(p.blocks||[]).filter(b=>b.k=='h1'||b.k=='head').map(b=>b.t).join(' \n '),all=site.pages.map(T).join(' \n ').slice(0,60000),head=(h.title||'')+' \n '+(h.desc||'');
 const prices=(all.match(/(?:₹|\$|€|£|\brs\.?)\s?\d/gi)||[]).length,cart=CART.filter(r=>r.test(all)).length,selling=/\bonline shopping\b|\bshop (?:for|online)\b|\bbuy [\w &,-]{2,40} online\b|\bonline (?:store|shop)\b/i.test(head),
  deals=prices>14&&/\b(?:deals?|coupons?|shop|store|buy|shoes|fashion|discounts?)\b/i.test(head),isShop=!!site.shop||cart>=4||(cart>=2&&prices>5)||(selling&&cart>=1)||deals;
 // the same word counts for more in the title than in passing text, and repeating one word adds little
 const from=[[head,5],[site.host.replace(/[.-]/g,' '),3],[zone(h,'nav'),1.6],[heads(h),1.2],[site.pages.filter(p=>p.kind=='product'||p.kind=='collection').map(p=>(p.title||'')+' \n '+heads(p)).join(' \n '),1.6],[all,.5]];
 const rate=shop=>Object.values(PACKS).filter(p=>p.strong.length&&p.shop==shop).map(p=>{let terms=0,s=0,best=0;for(const[,v,re]of RE[p.id]){let x=0,w=0;for(const[t,k]of from){const n=(t.match(re)||[]).length;if(n){x+=v*k*Math.min(1+Math.log2(n)/3,1.8);w+=k}}if(w>.5||x>1.2)terms++;if(x>best)best=x;s+=Math.min(x,9)}return{id:p.id,s,terms}}).sort((a,b)=>b.s-a.s),score=rate(isShop);
 const other=rate(!isShop)[0],lead=score[0];// a brand without a cart still gets shoppers, and a school with a small book store still gets students
 const dealer=isShop&&new Set((head.match(/\b(?:coupons?|deals?|price (?:alerts?|track\w*|comparison|drops?|history)|compare prices|cashback)\b/gi)||[]).map(x=>x.toLowerCase().replace(/s$/,''))).size>1;// a deals site lists every kind of product, so it is a general shop
 const[a,b]=other&&other.terms>5&&other.s>24&&other.s>(lead?lead.s:0)*1.8?[other,lead]:score,back=isShop?'shop':'general',sure=a?a.s/(a.s+(b?b.s:0)+5):0;
 // one passing word must never decide it
 if(dealer||!a||a.terms<3||a.s<11||sure<.4)return{id:back,dealer,confidence:+(a?1-sure:.5).toFixed(2),second:a&&a.s>5?a.id:null,shop:isShop,score};
 return{id:a.id,confidence:+sure.toFixed(2),second:b&&b.s>a.s*.4&&b.terms>2?b.id:null,shop:isShop,score}}
/* ---------- is this a D2C store: a brand that sells its own products? ---------- */
const MARKET=/(^|\.)(amazon|flipkart|myntra|meesho|ajio|snapdeal|jiomart|tatacliq|shopsy|indiamart|ebay|etsy|alibaba|aliexpress|temu|walmart|target|bigbasket|blinkit|zeptonow|zepto|swiggy|zomato|dmart|croma|reliancedigital|nykaa|nykaafashion|firstcry|pepperfry|1mg|pharmeasy|netmeds|olx|quikr|shein|wayfair|bestbuy|costco)\.[a-z.]+$/i;
export function d2c(site){const d=detect(site),looks=d.id=='general'||d.id=='shop'?'':PACKS[d.id].n;
 if(MARKET.test(site.host))return{ok:false,why:'market',looks,id:d.id};
 if(d.dealer)return{ok:false,why:'deals',looks:'',id:d.id};
 // a clear product brand counts even when its cart is hard to spot
 const text=(site.pages[0].blocks||[]).map(b=>b.t).join(' '),sells=/(?:₹|\$|€|£|\brs\.?)\s?\d|\b(?:buy|shop|cart|bag|shipping)\b/i.test(text);
 return PACKS[d.id].shop&&(d.shop||d.id!='shop'&&sells)?{ok:true,id:d.id}:{ok:false,why:'other',looks:PACKS[d.id].shop?'':looks,id:d.id}}
