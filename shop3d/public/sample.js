// Chaiwheel is a made-up startup. Its page feeds the live demos on the landing page through the real simulation.
export function sampleSite({head=false,price=false,proof=false,words=''}={}){
 const h=words||(head?'Hot chai for your office in 12 minutes':'Reimagining the future of workplace refreshment'),sub=words?'':head?'For small teams in Gurugram. We bring the flask, the cups and the biscuits.':'An intelligent ecosystem that empowers modern organisations to unlock seamless moments.';
 const s=(y,h1,head,text,buttons=[],img=0)=>({y,h:h1,head,size:40,words:text.split(/\s+/).length,text,buttons,img});
 return{host:'chaiwheel.example',found:[],failed:[],pages:[{kind:'home',label:'Home',lang:'en',below:'',sections:[
  s(0,640,h,`Chaiwheel | ${h} | ${sub}${price?' | ₹49 per cup. First flask free.':''} | ${head?'Order now':'Learn more'}`,[head?'Order now':'Learn more'],.3),
  s(640,560,proof?'Offices already drinking it':'Our philosophy',proof?'Offices already drinking it | 4,200+ customers served last month | "The 4 pm slump is gone." | Asha, office manager':'Our philosophy | We believe that every beverage is an opportunity to align people, purpose and performance across the organisation.'),
  s(1200,560,'How it works','How it works | Step 1: tell us how many people | Step 2: pick a time | Step 3: we ring the bell',[],.5),
  s(1760,520,'Ready when you are','Ready when you are | Cancel any time | No contract | Get started',['Get started'])]}]}}
