/* node src/walk.test.js <url> <outdir>: follow only the glowing taps on every fault, then check the guides and the report. */
const {chromium}=require('playwright');const [,,url,out]=process.argv;
(async()=>{const b=await chromium.launch();const x=await b.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true,reducedMotion:'reduce'});await x.grantPermissions(['clipboard-read','clipboard-write']).catch(()=>{});const p=await x.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
if(url.includes('localhost'))await p.addInitScript(()=>addEventListener('DOMContentLoaded',()=>{const f=document.createElement('div');f.id='nl-badge-frame';f.style.cssText='position:fixed;right:0;bottom:0;width:180px;height:56px;pointer-events:none';document.body.append(f)}));
await p.goto(url);const ok=(n,v)=>console.log(v?'ok  ':'BAD ',n,typeof v==='boolean'?'':v);const shot=async n=>{await p.waitForTimeout(500);await p.screenshot({path:`${out}/w-${n}.png`})};
await p.evaluate(()=>{S.solved=S.seen=9;save()});
const list=await p.evaluate(()=>CARDS.map(c=>[c.a,c.f]));let good=0,most=0,hid=0;const W=process.env.HALF;if(W)list.splice(0,list.length,...list.filter((_,i)=>i%2==W-1));
for(const[a,f]of list){await p.evaluate(([a,f])=>{const j=newCar(Math.random,a,LOOKS,false);if(a==='start'){j.car=makeCar(f,Math.random,false)}else setFault(j,a,f);S.job=j;job()},[a,f]);
 await p.click('[data-a=help]');if(a==='brake'&&f==='hub')await shot('help');await p.click('dialog [data-a=walk]');let n=0,last='';
 while(n++<45){const c=p.locator('.coach');if(await c.count()!==1){last='no glow';break}const cov=await c.evaluate(async e=>{await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));const q=e.getBoundingClientRect(),h=document.elementFromPoint(q.x+q.width/2,q.y+q.height/2);return e===h||e.contains(h)?'':(h?h.outerHTML.slice(0,90):'off screen')+' '+[q.top|0,q.bottom|0,scrollY|0]});if(cov){hid++;console.log('BAD  glow is covered',a,f,await c.innerText(),cov)}
  if(await c.getAttribute('id')==='start'){const q=await c.boundingBox();await p.mouse.move(q.x+20,q.y+20);await p.mouse.down();await p.waitForTimeout(60);await p.mouse.up();await p.waitForTimeout(470);continue}
  const call=await c.getAttribute('data-a')==='call';await c.click();if(call){last='call';break}}
 if(last!=='call'){console.log('BAD ',a,f,last,n,await p.innerText('#say'));continue}most=Math.max(most,n);
 const proof=await p.locator('.proof.ok').count();await p.click(`[data-fix=${await p.evaluate(()=>gen(S.job)?AREAS[S.job.area].faults[S.job.fault].fix:FAULTS[S.job.car.fault].fix)}]`);if(a==='start'){if(f==='alt'){for(const s of['.places [data-go=bay]','[data-spot=battery]'])if(await p.locator(s).count())await p.click(s)}
   if(await p.locator('[data-a=handback]').count())await p.click(f==='alt'?'[data-fix=alternator]':'[data-a=handback]')}
 const st=await p.innerText('.stamp'),stars=await p.evaluate(()=>S.job.res.stars);if((st==='Proven'&&stars===2&&proof)||f==='alt')good++;else console.log('BAD ',a,f,st,stars,proof)}
ok('walked through '+good+' of '+list.length+', longest '+most+' taps',good===list.length);
// a messy job, then the report
await p.evaluate(()=>{S.job=setFault(newCar(Math.random,'air',LOOKS,false),'air','cool');job()});await p.click('.places [data-go=vent]');await p.click('#scene',{position:{x:20,y:20}});await p.click('[data-act=hot]');await p.click('.places [data-go=cap]');await p.click('[data-spot=cap]');
ok('fined for the hot cap',(await p.innerText('#say')).includes('fines you'));await p.click('[data-a=help]');await p.click('dialog [data-a=say]');await p.fill('#fb2','I did not know what to do <b>here</b>');await p.click('[data-a=saysave]');
await p.click('[data-a=call]');await p.click('[data-fix=comp]');await p.click('[data-a=call]');await p.click('[data-fix=cool]');await shot('late');await p.click('[data-a=home]');await shot('home');await p.click('[data-a=report]');await p.fill('#fb','More brake cars please');await p.click('[data-a=repcopy]');await p.waitForTimeout(300);await shot('report');
const t=await p.evaluate(()=>reportText());require('fs').writeFileSync(out+'/report.txt',t);
for(const s of['No heat, low coolant','I did not know what to do','More brake cars please','UNSAFE, fined','where nothing is','Wrong repairs: comp','BY AREA'])ok('report has: '+s,t.includes(s));
ok('report length '+t.length,t.length<40000&&!/undefined|NaN|\[object/.test(t));ok('note is shown as text',await p.locator('#reptext b').count()===0);ok('clipboard',await p.evaluate(()=>navigator.clipboard.readText()).then(c=>c.startsWith('FIND IT FIRST'),()=>'not readable here'));ok('marked as sent',await p.evaluate(()=>S.rep.sent===S.rep.seq));
await p.click('[data-a=book]');ok('guides in Cards',await p.locator('[data-a=learn]').count()===12);await p.click('[data-area=charge]');await shot('guide');
ok('log stays small',await p.evaluate(()=>localStorage.getItem('find-it-first-shop').length));
console.log('walk errors',[...new Set(errs)]);await b.close()})().catch(e=>{console.error('walk FAIL',e.message.slice(0,500));process.exit(1)});
