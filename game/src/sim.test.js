/* node src/sim.test.js : every fault must have its own signature on every random car. */
const {FAULTS,makeCar,solve,proven}=require("./sim.js");const A=require("assert");
const R={},C={crank:true,lights:true},CC={crank:true};let n=0;
for(const f of Object.keys(FAULTS))for(let i=0;i<500;i++){
  const c=makeCar(f,Math.random),r=solve(c,R).v,k=solve(c,CC).v,L=solve(c,C),rest=r.posPost,cr=k.posPost;
  A(!L.spins&&!solve(c,CC).spins,f+" must not start");
  const dn=k.negClamp,dp=k.posPost-k.posClamp,de=k.engine-k.negClamp;
  A.equal(dn>3,f==="neg",f+" neg drop "+dn);A.equal(dp>3,f==="pos",f+" pos drop "+dp);A.equal(de>3,f==="strap",f+" strap drop "+de);
  A.equal(rest<12,f==="flat"||f==="alt",f+" rest "+rest);
  A.equal(cr<9.6,["flat","alt","worn"].includes(f),f+" crank "+cr);
  A.equal(L.lamp>10.5,f==="strap"||f==="starter",f+" lamp "+L.lamp);n++}
const ok=makeCar("neg",Math.random);ok.neg=.0004;A(solve(ok,C).spins,"a fixed car starts");
A(!proven(makeCar("worn",Math.random),[{t:"m",a:"posPost",b:"negPost",mode:"rest"}]),"12.6 at rest alone proves nothing");
console.log("ok",n,"cars; healthy cranking volts",solve(ok,CC).v.posPost.toFixed(1));
