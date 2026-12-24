/* Plays every hands-on repair with a real pointer: taps, circles, pulls, scrubs and holds.
   node src/hands.test.js http://localhost:8123/ [part/of | shots:dir] [job ...]   e.g. 1/3, 2/3 and 3/3 can run side by side */
const {chromium}=require("playwright"),{HANDS}=require("./hands.js"),{REPAIR_JOBS,TRAY,KIT}=require("./repairs2.js"),fs=require("fs"),path=require("path");
const url=process.argv[2]||"http://localhost:8123/",opt=process.argv[3]||"1/1",only=process.argv.slice(4),shots=opt.startsWith("shots:")?opt.slice(6):"";let bad=0;const ok=(c,m)=>{if(!c){bad++;console.log("FAIL",m)}};
/* the data first: every step is covered in order, every picture and tool exists, every wrong move is a real choice */
for(const[k,L]of Object.entries(HANDS)){const n=REPAIR_JOBS[k].steps.length;let last=0;for(const b of L){ok(b.s===last||b.s===last+1,`${k}: step ${b.s} after ${last}`);last=b.s;const at=`${k} step ${b.s} ${b.t}`;
  for(const f of[b.img,b.to].filter(Boolean))ok(fs.existsSync(path.join(__dirname,"../site/img/hands",f+".webp")),`${at}: no picture ${f}`);
  ok(!b.tool||b.tool==="hand"||b.tool==="blow"||(KIT[k]||[[]])[0].includes(b.tool),`${at}: ${b.tool} isn't on the tray`);
  for(const a of b.also||[])ok(a==='hand'||KIT[k][0].includes(a),`${at}: ${a} isn't on the tray`);if(b.t==='torque'&&/lugs/.test(b.img))ok(L[L.indexOf(b)-1].down,`${at}: the car must be down before the final torque`);if(b.g==='Take the wheel off')ok(L.slice(0,L.indexOf(b)).some(x=>x.tool==='jack'),`${at}: wheel off with the car on the ground`);
  for(const c of[...Object.values(b.bad||{}),...(b.x||[]).map(x=>x[3])])ok(c===1||c===2||typeof c==="string"&&c.length>10,`${at}: wrong move ${c}`);
  if(!["ask","torque"].includes(b.t)){ok(b.g&&b.ok&&(b.h||b.t==="wait"),`${at}: missing words`);ok(b.t==="wait"||b.at||b.pts,`${at}: nowhere to touch`)}}ok(last===n-1,`${k}: ends at step ${last+1} of ${n}`)}
const [part,of]=shots?[1,1]:opt.split("/").map(Number),jobs=Object.keys(HANDS).filter((k,i)=>only.length?only.includes(k):i%of===part-1);
(async()=>{const br=await chromium.launch();const errs=[];
const open=async()=>{const c=await br.newContext({viewport:{width:390,height:780},reducedMotion:shots?"no-preference":"reduce",hasTouch:true}),p=await c.newPage();p.setDefaultTimeout(5000);p.on("pageerror",e=>errs.push(e.message));await p.goto(url);return p};
const info=p=>p.evaluate(()=>{const r=$("#ph").getBoundingClientRect(),b=H.b;return{t:b.t,tool:b.tool,held:H.tool,pts:H.pts,done:H.done,dir:b.dir,deg:b.deg,way:b.way,slow:b.slow,n:b.n,ry:b.ry,wet:b.wet,x:b.x,bad:b.bad,ph:{x:r.x,y:r.y,w:r.width,h:r.height},s:S.rj.i,b:S.rj.b,busy:H.busy,W:innerWidth,Hh:innerHeight}});
const spot=(f,q)=>({x:f.ph.x+q[0]*f.ph.w/100,y:f.ph.y+q[1]*f.ph.h/100}),cl=(f,p)=>({x:Math.max(f.ph.x+2,Math.min(f.ph.x+f.ph.w-2,p.x)),y:Math.max(f.ph.y+2,Math.min(f.ph.y+f.ph.h-2,p.y))});
const grab=(p,k)=>p.click(`.belt [data-k=${k}]`),still=(p,b)=>p.evaluate(b=>S.rj.b===b&&!S.rj.ok&&H&&!H.busy,b);
async function doBeat(p,at){const f=await info(p),m=p.mouse;
  if(f.t==="wait"){await p.click("[data-a=waitgo]");return}
  if(f.held!==f.tool)await grab(p,f.tool);
  for(let i=0;i<f.pts.length;i++){const q=f.pts[i],c=spot(f,q);await m.move(c.x,c.y);await m.down();
    if(f.t==="turn"){const R=Math.min(110,f.ph.w*.25),N=f.slow?26:9;let a=Math.atan2(f.ph.y+f.ph.h/2-c.y,f.ph.x+f.ph.w/2-c.x);const st=f.slow?.1:.45,need=f.deg/57.3+1;for(let g=0;g<need+st;g+=st){a+=st*f.dir;await m.move(c.x+Math.cos(a)*R,c.y+Math.sin(a)*R);if(f.slow)await p.waitForTimeout(18)}}
    if(f.t==="drag"){const n=Math.hypot(...f.way);for(let g=1;g<=8;g++)await m.move(c.x+f.way[0]/n*f.ph.w*.06*g,c.y+f.way[1]/n*f.ph.w*.06*g)}
    if(f.t==="rub"){const rx=q[2]*f.ph.w/100,ry=(f.ry||q[2])*f.ph.w/100;if(f.wet)for(let a=0;a<7;a+=.3)await m.move(c.x+Math.cos(a)*rx*.96,c.y+Math.sin(a)*ry*.96);else for(let y=-1;y<=1;y+=.25){await m.move(c.x-rx,c.y+y*ry);await m.move(c.x+rx,c.y+y*ry)}}
    if(f.t==="wiggle")for(let g=0;g<6;g++)await m.move(c.x+(g%2?-34:34),c.y);
    if(f.t==="hold")await p.waitForFunction(()=>H.busy,null,{timeout:6000});
    if(f.t==="pour")await p.waitForFunction(()=>H.qt>=4.3,null,{timeout:9000,polling:"raf"});
    if(f.t==="pump")for(let g=1;g<f.n;g++){await m.up();await m.down()}
    await m.up()}}
async function torque(p){await p.click("[data-a=tqset][data-i='0']");for(let g=0;g<9&&await p.locator("#pull").count();g++){const nut=await p.evaluate(()=>{const q=S.tq,T=q&&TORQUE[q.t];return T&&T.pts?[0,2,4,1,3][q.done.length]:-1});if(nut>=0)await p.locator(".nut").nth(nut).click();
    const b=await p.locator("#pull").boundingBox();await p.mouse.move(b.x+b.width/2,b.y+b.height/2);await p.mouse.down();await p.waitForFunction(()=>pull&&pull.clicked,null,{timeout:5000,polling:"raf"});await p.mouse.up()}}
async function start(p,k){await p.evaluate(k=>{S.rj=null;S.tq=null;startFix(k)},k);if(await p.locator("[data-a=tdone]").count()){for(const t of KIT[k][0])await p.click(`.tray [data-k=${t}]`);await p.click("[data-a=tdone]");await p.click("[data-a=tgo]")}}
async function play(p,k,wrongs){const L=HANDS[k];let shot=0;for(let g=0;g<90;g++){
    await p.waitForFunction(()=>!RJ()||S.rj.done||document.querySelector("[data-a=rnext],#pull,[data-a=tqset]")||document.querySelector(".pick:not(:disabled)")||(H&&!H.busy&&document.querySelector("#ph")),null,{timeout:6000});
    const st=await p.evaluate(()=>({done:S.rj.done,ok:S.rj.ok,b:S.rj.b,i:S.rj.i,ask:!!$("[data-a=rpick]"),tq:!!$("[data-a=tqset],#pull")}));if(st.done)break;
    if(shots&&!st.ok){await p.waitForTimeout(350);await p.screenshot({path:`${shots}/${k}-${String(++shot).padStart(2,"0")}.png`})}
    if(st.ok){await p.click("[data-a=rnext]");continue}if(st.tq){await torque(p);continue}if(st.ask){await p.click(".pick[data-i='0']");continue}
    const f=await info(p);ok(f.ph.w>200&&f.ph.y+f.ph.h<=f.Hh,`${k} move ${st.b}: photo ${Math.round(f.ph.w)}x${Math.round(f.ph.h)} off the screen`);
    if(wrongs)for(const[t,c]of[...Object.entries(f.bad||{}).filter(z=>typeof z[1]==='string')]){const q=spot(f,f.pts[0]),n0=await p.evaluate(()=>S.rj.miss.length);await grab(p,t);await p.mouse.click(q.x,q.y);ok(await p.textContent('#say')===c&&await p.evaluate(()=>S.rj.miss.length)===n0,`${k} step ${f.s}: ${t} should explain itself`)}
      if(wrongs)for(const[t,c]of[...Object.entries(f.bad||{}).filter(z=>typeof z[1]==='number'),...(f.x||[]).filter(x=>typeof x[3]==="number").map(x=>[f.tool,x[3],x])]){const x=arguments.length&&(f.x||[]).find(x=>x[3]===c&&t===f.tool),q=spot(f,x||f.pts[0]);await grab(p,t);await p.mouse.click(q.x,q.y);
        const m=await p.evaluate(()=>JSON.stringify(S.rj.miss));ok(JSON.parse(m).some(z=>z[0]===f.s&&z[1]===c),`${k} step ${f.s}: ${t} should be wrong move ${c}, got ${m}`);ok((await p.textContent(".oops p:not(.wtag)"))===REPAIR_JOBS[k].steps[f.s][c*2+1],`${k} step ${f.s}: wrong words`);await p.click("[data-a=oopsok]")}
    if(shots&&["turn","rub","drag"].includes(f.t)&&f.pts.length===1){await p.evaluate(()=>0)}
    await doBeat(p);const moved=await p.waitForFunction(b=>S.rj.b!==b||S.rj.ok||H.busy,st.b,{timeout:2500}).catch(()=>0);if(!moved){ok(false,`${k} move ${st.b} (${f.t}) didn't finish: ${await p.textContent("#say")}`);return false}
    if(!st.ok&&f.b===(await p.evaluate(()=>S.rj.b)))await p.waitForFunction(()=>$("[data-a=rnext]")||S.rj.ok===false,null,{timeout:4000});await p.waitForTimeout(shots?700:560)}
  return true}
for(const k of jobs){const p=await open();await start(p,k);ok(await p.evaluate(()=>S.rj.guide),k+": first time should show you how");
  if(!await play(p,k)){await p.context().close();continue}let r=await p.evaluate(k=>({m:S.rj.miss.length,st:S.rj.st,ws:S.ws[k],wb:S.wb[k],cash:S.cash,pay:S.rj.pay}),k);ok(r.m===0&&r.st===2&&r.ws===2&&r.wb===1,`${k} guided: ${JSON.stringify(r)}`);
  if(!shots){const c0=r.cash;await start(p,k);ok(!await p.evaluate(()=>S.rj.guide),k+": second time is on your own");await play(p,k);r=await p.evaluate(k=>({m:S.rj.miss.length,st:S.rj.st,ws:S.ws[k],cash:S.cash}),k);ok(r.m===0&&r.st===3&&r.ws===3&&r.cash-c0>=40,`${k} alone: ${JSON.stringify(r)} from ${c0}`);
    await start(p,k);await play(p,k,true);r=await p.evaluate(k=>({m:S.rj.miss.length,st:S.rj.st,ws:S.ws[k]}),k);const any=HANDS[k].some(b=>Object.values(b.bad||{}).some(c=>typeof c==='number')||(b.x||[]).some(x=>typeof x[3]==="number"));ok(any?r.m>0&&r.st===1&&r.ws===3:r.st===3,`${k} with slips: ${JSON.stringify(r)}`)}
  console.log(k,"played");await p.context().close()}
ok(!errs.length,"page errors: "+[...new Set(errs)].join(" | "));await br.close();console.log(bad?bad+" problems":"all good");process.exit(bad?1:0)})();
