/* node src/meaning.test.js url outdir: what a reading means, wrong repairs on parts that tested good, taps near a dot, greyed-out buttons */
const {chromium}=require('playwright');const [,,url,out]=process.argv;let bad=0;const ok=(n,v)=>{if(!v)bad++;console.log(v?'ok  ':'BAD ',n)};
(async()=>{const b=await chromium.launch(),errs=[];
await Promise.all([[384,692],[320,640]].map(async([w,h])=>{const x=await b.newContext({viewport:{width:w,height:h},reducedMotion:'reduce',hasTouch:true,isMobile:true}),p=await x.newPage();p.setDefaultTimeout(8000);p.on('pageerror',e=>errs.push(e.message));await p.goto(url);
 const E=(f,a)=>p.evaluate(f,a),shot=n=>p.screenshot({path:`${out}/m-${n}-${w}.png`}),shut=()=>E(()=>{const d=document.querySelector('dialog');if(d)d.close();scrollTo(0,0)}),say=()=>p.innerText('#say'),
  car=async(a,f,o={})=>{await E(([a,f,o])=>{S.solved=S.seen=9;S.walk=0;S.job=Object.assign(carWith(a,f),o);S.job.walk=false;for(const k of ALL)(S.seenGuide=S.seenGuide||{})[k]=1;job()},[a,f,o]);await shut()},fits=async n=>ok(`${w} fits ${n}`,!await E(()=>document.documentElement.scrollWidth>innerWidth));
 /* the melted plug, as the owner played it */
 await E(()=>{S.found={}});await car('lamp','melt');await p.click('[data-go=plug]');await p.click('[data-spot=pins]');ok('meaning shows with the reading',(await say()).includes('What it means:')&&(await say()).includes("That's proof"));await shot('melt');await fits('meaning');
 await p.click('[data-tool=ohm]');await p.click('[data-spot=bulb]');ok('0.4 ohms is explained',(await say()).includes('The bulb is good')&&!(await say()).includes("That's proof"));await shot('ohm');
 await p.click('[data-act=on]');await p.click('[data-go=box]');await p.click('[data-tool=volt]');await p.click('[data-spot=fuse]');await p.click('[data-a=call]');ok('notes say what they mean',await p.locator('.notes small').count()>=3);await shot('call');await fits('call');
 await p.click('[data-fix=fuse]');ok('wrong fuse: quotes the good test',(await say()).includes('already checked')&&(await say()).includes('fuse is good'));await shot('wrong');
 /* fades after three */
 await E(()=>{S.found={'lamp:melt':2,'lamp:bulb':1}});await car('lamp','melt');await p.click('[data-go=plug]');await p.click('[data-spot=pins]');ok('after 3 it waits for a tap',!(await say()).includes('What it means:'));await p.click('[data-a=mean]');ok('tap shows it',(await say()).includes('What it means:'));
 await p.click('[data-a=call]');ok('notes wait too',await p.locator('.notes small').count()===0);await p.click('[data-a=meanall]');ok('notes open',await p.locator('.notes small').count()>0);
 await E(()=>{S.found={}});await car('lamp','melt',{mod:'picky'});await p.click('[data-go=plug]');await p.click('[data-spot=pins]');ok('nothing given away on a picky job',!/What it means|What does that mean|proof/.test(await say()));
 /* wheel weight car, tire already measured fine */
 await car('wheel','balance');await p.click('[data-tool=gauge]');await p.click('[data-spot=tread]');await p.click('[data-a=call]');await p.click('[data-fix=air]');ok('good tire quoted back',(await say()).includes('right where a front tire should be'));
 /* fuse box on brake light cars */
 for(const [f,v] of [['fuse','0.0'],['sw','1']]){await car('rear',f);await p.click('[data-go=box]');await p.click('[data-tool=volt]');await p.click('[data-spot=fuse]');ok('fuse 13 on '+f,(await p.innerText('#lcd')).startsWith(v)&&await E(()=>enough(S.job))===(f==='fuse'));if(f==='fuse')await shot('fuse13')}
 await car('brake','pads');await p.click('[data-spot=rotor]');ok('grooves explained',(await say()).includes('minimum marked on it'));
 /* no-start car */
 await E(()=>{S.job=newCar(Math.random,'start',LOOKS,false);S.job.walk=false;job()});await shut();await E(()=>{S.job.scene='bat';job()});await p.click('[data-tool=red]');await E(()=>{S.job.scene='pos';job()});await p.click('[data-spot=posPost]');await E(()=>{S.job.scene='neg';S.job.tool='black';job()});await p.click('[data-spot=negPost]');ok('no-start reading explained',/What it means:.* at rest/.test(await say()));await shot('start');
 /* taps */
 await car('lamp','bulb');const q=await p.locator('[data-spot=lens]').boundingBox();await p.touchscreen.tap(q.x+q.width/2+38,q.y+q.height/2+30);ok('a near miss counts as the dot',(await say()).includes('lens is a little yellow'));
 const s=await p.locator('#scene').boundingBox();await p.touchscreen.tap(s.x+20,s.y+20);ok('a far miss flashes the dots',await E(()=>document.querySelector('#scene').classList.contains('show')&&S.job.tr.some(t=>/where nothing is/.test(t[1]))));
 await E(()=>{S.job=null;S.cash=0;shop()});await p.locator('[data-buy]:disabled').first().tap({force:true});ok('price button says how much more',/You need \$[\d,]+ more/.test(await p.locator('body').innerText()));
 await E(()=>guideSheet('misfire'));ok('guide says how to tell',(await p.innerText('dialog')).includes('How to tell on a real car'));await shot('guide');await fits('guide');
}));console.log('meaning errors',errs);if(errs.length)bad++;await b.close();process.exit(bad?1:0)})().catch(e=>{console.log('BAD  meaning FAIL',e.message.slice(0,500));process.exit(1)});
