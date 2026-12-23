const {chromium}=require('playwright');const [,,url,out]=process.argv;
(async()=>{const b=await chromium.launch();const x=await b.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true,deviceScaleFactor:1});const p=await x.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
const ok=(n,v)=>console.log(v?'ok  ':'BAD ',n,v===true||v===false?'':JSON.stringify(v));const s=async(n,t=700)=>{await p.waitForTimeout(t);await p.screenshot({path:out+'/'+n+'.png'})};
await p.goto(url);await s('1home');
// first car, following only the coach
await p.click('.car >> nth=0');const f=await p.evaluate(()=>S.job.area+S.job.fault);await s('2coach');let n=0;while(n++<20){const c=p.locator('.coach');if(!await c.count())break;const call=await c.getAttribute('data-a')=='call';await c.click();if(call)break}
await p.click('[data-fix='+await p.evaluate(()=>AREAS[S.job.area].faults[S.job.fault].fix)+']');ok('coached first car '+f+' in '+n+' taps',await p.innerText('.stamp')=='Proven');await s('3burst',450);await s('4win',2600);
await p.evaluate(()=>{const d=document.querySelector('dialog');d&&d.close()});
await p.click('[data-a=quick]');ok('next car goes straight in',await p.locator('#scene').count()==1);ok('coach gone',await p.locator('.coach').count()==0);await p.click('[data-a=leave],[data-a=home]');
const J=(a,f,e)=>p.evaluate(([a,f,e])=>{S.job=setFault(newCar(Math.random,a,LOOKS,false),a,f);Object.assign(S.job,e);save();job()},[a,f,e]);
const win=()=>p.evaluate(()=>{const j=S.job;let k=0;while(k++<15&&!provenIn(j.area,j.fault,j.log)){for(const d of nextHint(j.area,j.st,j.log)[2]){const[t,v]=d.split(':');const q=v=='BAD'?'c'+j.st.cyl:v=='NEXT'?'c'+(j.st.pick%4+1):v;document.querySelector(t=='t'?`[data-tool=${q}]`:t=='a'?`[data-act=${q}]`:t=='g'?`.places [data-go=${q}]`:`[data-spot=${q}]`).click()}}gfix(AREAS[j.area].faults[j.fault].fix);return[j.res.stars,j.res.pay,j.min]});
// every fault can reach three stars at its par, playing by hints' route
ok('3-star route per fault, misses:',await p.evaluate(()=>{const miss=[];for(const a in AREAS)for(const f in AREAS[a].faults){let best=99;for(let i=0;i<6;i++){S.job=setFault(newCar(Math.random,a,LOOKS,false),a,f);job();const j=S.job;let k=0;while(k++<15&&!provenIn(j.area,j.fault,j.log)){for(const d of nextHint(a,j.st,j.log)[2]){const[t,v]=d.split(':');const q=v=='BAD'?'c'+j.st.cyl:v=='NEXT'?'c'+(j.st.pick%4+1):v;document.querySelector(t=='t'?`[data-tool=${q}]`:t=='a'?`[data-act=${q}]`:t=='g'?`.places [data-go=${q}]`:`[data-spot=${q}]`).click()}}best=Math.min(best,j.min)}if(best>fpar(S.job))miss.push(a+':'+f+' '+best+'>'+fpar(S.job))}S.job=null;return miss}));
await J('brake','hub',{mod:'picky'});ok('one shot has no hints',await p.isDisabled('[data-a=hint]'));await p.click('[data-a=call]');await p.click('[data-fix=rotor]');ok('one shot lost',await p.innerText('.stamp')=='Lost it');await s('5lost');
ok('lost car queued to return',await p.evaluate(()=>S.redo.some(r=>r.f=='hub')));
await p.evaluate(()=>{S.seen+=5;S.lot=[];S.job=null;home()});ok('it came back',await p.evaluate(()=>S.lot.some(c=>c.fault=='hub')));
await J('lamp','bulb',{mod:'rush'});ok('rush clock',/of \d+ min/.test(await p.innerText('#clock')));ok('rush win',await win());
await p.evaluate(()=>{S.streak=6;S.savers=1});await J('oil','cover',{});await p.click('[data-a=call]');await p.click('[data-fix='+await p.evaluate(()=>AREAS.oil.faults.cover.fix)+']');ok('saver keeps streak',await p.evaluate(()=>S.streak==6&&S.savers==0));
// project car
await p.click('[data-a=home]');await p.evaluate(()=>{S.solved=5;S.proj=null;S.wk=null;home()});await p.click('[data-a=project]');for(let i=0;i<3;i++){const r=await win();if(i<2)await p.click('[data-a=projnext]')}ok('project car pays 700',await p.evaluate(()=>S.job.projPay==700&&S.wk==weekKey()));await s('6proj',2600);
await p.evaluate(()=>{const d=document.querySelector('dialog');d&&d.close()});await p.click('[data-a=home]');ok('project locked for the week',await p.isDisabled('[data-a=project]'));
// shop, paint, code
await p.evaluate(()=>{S.cash=6000;for(const c of CARDS)if(Math.random()<.6)S.found[c.k]=1+Math.floor(Math.random()*6);save();home()});await s('7home');await p.click('[data-a=shop]');await s('8shop');await p.click('[data-buy=bay]');await p.click('[data-buy=sign]');await p.click('[data-paint=green]');ok('bought',await p.evaluate(()=>S.cash==6000-1400-900-500));await p.evaluate(()=>scrollTo(0,9999));await s('9paint');
await p.click('[data-a=home]');ok('four cars',await p.locator('.car').count()==4);await p.click('[data-a=book]');await s('10cards');await p.click('.fc:not(.no) >> nth=1');await s('11card');await p.click('dialog [data-a=close]');
const code=await p.evaluate(()=>pack());ok('code length',code.length);ok('junk codes refused',await p.evaluate(()=>!unpack('hi')&&!unpack('FIF1.abcd')));
await p.evaluate(()=>unpack('FIF1.'+btoa('{"cash":"<img>","paint":"x","found":{"<b>":3,"neg":1e99},"hist":["<b>"],"up":{"paint-zz":1}}')));ok('hostile code cleaned',await p.evaluate(()=>S.cash===0&&S.paint==='blue'&&Object.keys(S.found).join()==='neg'&&!S.hist.length&&!Object.keys(S.up).length));
const y=await b.newContext({viewport:{width:320,height:640}});const q=await y.newPage();q.on('pageerror',e=>errs.push(e.message));await q.goto(url);await q.click('[data-a=settings]');await q.fill('#imp',code);await q.click('[data-a=import]');ok('progress moved',await q.evaluate(()=>S.cash)===3200);
for(const t of ['home','book','shop','missions','settings','credits']){if(t=='credits')await q.click('.link');else await q.click(`[data-a=${t}] >> nth=0`);ok('320 fits '+t,await q.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))}
// daily streak: skip one day keeps it, two missed resets
ok('streak forgives one day',await p.evaluate(()=>{const d=n=>{const x=new Date();x.setDate(x.getDate()-n);return dayKey(x)};S.days=4;S.played=d(2);touchDay();const a=S.days;S.days=4;S.played=d(3);touchDay();return a===5&&S.days===1}));
// old save
const z=await b.newContext();const o=await z.newPage();o.on('pageerror',e=>errs.push(e.message));await o.goto(url);await o.evaluate(()=>localStorage.setItem('find-it-first-shop',JSON.stringify({cash:510,streak:2,best:4,solved:7,found:{neg:1,'brake:hub':2},tools:{light:1},day:null,days:0,mis:{},job:null,last:'neg',lot:[],mute:false})));await o.reload();ok('old save kept',await o.evaluate(()=>[S.cash,S.solved,level().n,S.found.neg]));
// offline
if(await o.evaluate(()=>location.protocol==='https:')){await o.evaluate(()=>navigator.serviceWorker.ready);await o.waitForTimeout(2500);await z.setOffline(true);await o.reload();ok('opens offline',await o.locator('.car').count()>=3);await o.goto(url+'cases.html');ok('cases offline',(await o.title()).length>0)}
console.log('meta errors',[...new Set(errs)]);await b.close()})().catch(e=>{console.error('FAIL',e.message.slice(0,600));process.exit(1)});
