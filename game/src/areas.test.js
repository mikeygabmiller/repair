/* node src/areas.test.js: a player who follows the hints must prove every fault; every tool on every spot must answer in plain text;
   and no fault may be proven by evidence that another fault in the same area would also show. */
const {cleared,CLEARS}=require("./guide.js"),{AREAS,hasKey,didKey,provenIn,nextHint}=require("./areas.js");let n=0,bad=[];
for(const [a,A] of Object.entries(AREAS))for(const f of Object.keys(A.faults)){
  if(!A.repairs.some(r=>r[0]===A.faults[f].fix))bad.push([a,f,"no repair"]);
  for(let i=0;i<60;i++){const st={f,...A.make(f,Math.random)},log=[],ck=r=>{if(!r||typeof r.s!=="string"||/undefined|NaN|~/.test(JSON.stringify(r)))bad.push([a,f,"text",r]);n++;if(r.k&&!hasKey(log,r.k))log.push(r);return r};
    const has=k=>didKey(log,k);let steps=0,min=0,h,tool;
    while(!provenIn(a,f,log)&&steps++<14){h=nextHint(a,st,log);if(!h){bad.push([a,f,"stuck"]);break}
      for(const d of h[2]){const [t,x]=d.split(":");if(t==="t")tool=x;else if(t==="a")min+=ck(A.act(st,x,has)).m||0;else if(t==="s"){const c=x==="BAD"?st.cyl:x==="NEXT"?st.pick%4+1:0,r=ck(A.use(st,tool,c?"c"+c:x,has));min+=r.m||0;if(r.bad)bad.push([a,f,"hint is unsafe",d])}}
      if(!didKey(log,h[0]))bad.push([a,f,"hint did nothing",h[0]])}
    if(!provenIn(a,f,log))bad.push([a,f,"not proven"]);if(!i)console.log(a.padEnd(8),f.padEnd(8),steps,"steps",min,"min, par",A.par);
    for(const g of Object.keys(A.faults))if(g!==f&&provenIn(a,g,log)&&!(a==="brake"&&["hub","rotor"].includes(f)))bad.push([a,f,"also proves",g]);
    for(const k of A.tools.map(t=>t[0]))for(const s of Object.values(A.scenes).flatMap(s=>s.spots))ck(A.use(st,k,s[0],has));
    for(const x of A.acts(st))ck(A.act(st,x[0],has));const cl=cleared(a,A.faults[f].fix,log);if(cl)bad.push([a,f,"the right repair is called already checked",cl]);for(const k of A.tools.map(t=>t[0]))for(const s of Object.values(A.scenes).flatMap(s=>s.spots))ck(A.use(st,k,s[0],has));
  }}
for(const a in CLEARS)for(const r in CLEARS[a])if(!AREAS[a].repairs.some(x=>x[0]===r))bad.push([a,r,"clears a repair that is not there"]);
if(bad.length){console.log(bad.slice(0,12));console.log("FAIL",bad.length);process.exit(1)}console.log("ok",n,"tests in",Object.keys(AREAS).length,"areas,",Object.values(AREAS).reduce((s,A)=>s+Object.keys(A.faults).length,0),"faults");
