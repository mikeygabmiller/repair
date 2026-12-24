/* node src/phone.test.js url: back button, damaged saves, answers in view on small phones */
const {chromium}=require('playwright');const url=process.argv[2];let bad=0;const ok=(n,v)=>{if(!v)bad++;console.log(v?'ok  ':'BAD ',n)};
(async()=>{const b=await chromium.launch(),errs=[];const mk=async(w=390,h=800,o={})=>{const x=await b.newContext({viewport:{width:w,height:h},hasTouch:true,isMobile:true,...o}),p=await x.newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto(url);return p};
const back=async p=>{await p.evaluate(()=>history.back());await p.waitForTimeout(250)},at=(p,f,a)=>p.evaluate(f,a),lot=p=>at(p,()=>!!document.querySelector('.nav [data-a=home][aria-current]'));
let p=await mk();await at(p,()=>{S.solved=S.seen=9;S.seenGuide=Object.fromEntries(ALL.map(a=>[a,1]));save()});
await p.click('.car >> nth=0');await p.waitForTimeout(200);await p.click('[data-a=call]');await back(p);ok('back: choices to car',await p.locator('#scene').count()===1);
await p.click('[data-a=help]');await back(p);ok('back closes the pop-up, stays on the car',!await p.locator('dialog').count()&&await p.locator('#scene').count()===1);
await back(p);ok('back: car to lot, car still in the bay',await lot(p)&&await at(p,()=>!!S.job));
for(const a of['book','shop','missions','settings']){await p.click(`[data-a=${a}]`);await back(p);ok('back: '+a+' to lot',await lot(p))}
await p.click('[data-a=missions]');await p.click('[data-mis]');await back(p);ok('back: check to My Accord',await p.locator('.nav [data-a=missions][aria-current]').count()===1);await back(p);ok('then to lot',await lot(p));
await at(p,()=>{S.job=newCar(Math.random,'start',LOOKS,false);save();home()});await p.click('[data-a=job]');await p.click('.places [data-go=bay]');await p.click('[data-spot=battery]');await p.click('[data-spot=posZ]');
await back(p);ok('back: close-up to battery',await at(p,()=>S.job.scene)==='bat');await back(p);ok('battery to under the hood',await at(p,()=>S.job.scene)==='bay');await back(p);ok('hood to lot',await lot(p));
await p.click('[data-a=fixlist]');await p.click('[data-a=fixit] >> nth=0');await back(p);ok('back from a repair to lot',await lot(p));
await p.click('[data-a=shop]');await p.click('.nav [data-a=home]');await p.waitForTimeout(250);ok('nothing left over on the lot',await at(p,()=>(history.state&&history.state.n)||0)===0);
await p.reload();ok('reload still opens the lot',await lot(p));await p.goBack().catch(()=>{});ok('back on the lot leaves the game',!p.url().startsWith(url));
for(const[s,keep]of[['{"job":{},"cash":70}',70],['{"job":{"area":"gone","stage":"find"},"cash":70}',70],['{"job":{"area":"idle","stage":"find","scene":"zzz"},"cash":70}',70],['{"lot":[{"area":"idle","fault":"gone"},{}],"cash":"abc"}',0],['{bad',0],['null',0]]){
 p=await mk();await at(p,s=>localStorage.setItem('find-it-first-shop',s),s);await p.reload();const c=await at(p,()=>S.cash);await p.click('.car >> nth=0');ok('damaged save plays: '+s.slice(0,44),c===keep&&await p.locator('#scene').count()===1)}
for(const[w,h]of[[360,640],[320,568]]){p=await mk(w,h,{reducedMotion:'reduce'});let n=0,hid=0;for(const a of await at(p,()=>Object.keys(AREAS))){await at(p,a=>{S.solved=S.seen=9;S.job=newCar(Math.random,a,LOOKS,false);job()},a);
 for(const k of await p.$$eval('[data-act]',e=>e.map(x=>x.dataset.act))){const l=p.locator(`[data-act=${k}]`);if(!await l.count())continue;await l.click();n++;if(await at(p,()=>{const q=document.querySelector('#say').getBoundingClientRect(),s=document.querySelector('#scene').getBoundingClientRect();return q.top<0||q.bottom>innerHeight-60||s.bottom<60}))hid++}}ok(`${w}x${h}: answer and photo in view after ${n} actions (${hid} hidden)`,!hid)}
console.log('phone errors',JSON.stringify(errs));await b.close();process.exit(bad||errs.length?1:0)})()
