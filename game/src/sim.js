/* The starting circuit as real resistances, so the meter is right wherever the leads go.
   battery(+) - post - positive clamp - starter - engine metal - ground strap - body - negative clamp - post - battery(-)
   Headlights sit between the positive clamp and the body. Values are typical, not Honda specs. */
const NODES = ["posPost","posClamp","negPost","negClamp","body","engine"];
const NAMES = {posPost:"positive post",posClamp:"positive clamp",negPost:"negative post",negClamp:"negative clamp",body:"body metal",engine:"engine metal"};
const FAULTS = {
  neg:{name:"Bad negative clamp", fix:"neg", tell:"Volts between the negative post and its own clamp while cranking. Those two touch, so the meter should read almost nothing.", unlock:0},
  flat:{name:"Flat battery", fix:"charge", tell:"Low volts across the posts with everything switched off. Then find out why it went flat.", unlock:0},
  pos:{name:"Bad positive clamp", fix:"pos", tell:"Volts between the positive post and its own clamp while cranking.", unlock:2},
  worn:{name:"Worn-out battery", fix:"battery", tell:"Full volts at rest, then a collapse across the posts while cranking. It holds a charge but can't deliver it.", unlock:4},
  strap:{name:"Bad engine ground strap", fix:"strap", tell:"Headlights stay bright, but there are volts between engine metal and the negative post while cranking.", unlock:6},
  starter:{name:"Dead starter motor", fix:"starter", tell:"Headlights stay bright, the grounds test good, and it still won't spin. On a real car, check the fuses, then measure at the starter's own terminals before buying one.", unlock:9},
  alt:{name:"Flat battery, dead alternator", fix:"charge", tell:"The battery was flat, and with the engine running the posts never climb. Charge it and it only comes back flat.", unlock:12}
};
function makeCar(fault, rnd, hidden){
  const j=(a,b)=>a+(b-a)*rnd();
  const c={fault,hidden:!!hidden,emf:j(12.5,12.7),int:.008,pos:.0004,neg:.0004,strap:.0004,mot:.055,stuck:false,alt:true};
  if(fault==="neg")c.neg=j(.12,.35);
  if(fault==="pos")c.pos=j(.12,.35);
  if(fault==="strap")c.strap=j(.15,.4);
  if(fault==="flat"||fault==="alt"){c.emf=j(11.1,11.7);c.int=j(.07,.1)}
  if(fault==="worn"){c.emf=j(12.4,12.6);c.int=j(.06,.09)}
  if(fault==="starter"){c.mot=j(.45,.7);c.stuck=true}
  if(fault==="alt")c.alt=false;
  return c;
}
/* state: {lights, crank, run} */
function solve(c,s){
  if(s.run){const top=c.alt?14.2:12.1-(s.lights?.3:0);return{v:{posPost:top,posClamp:top-.01,negPost:0,negClamp:0,body:.01,engine:.02},lamp:s.lights?top-.02:0,spins:false,motor:0}}
  const gl=s.lights?1/.9:0, gm=s.crank?1/(c.mot+c.strap):0, G=gl+gm;
  const U=c.emf/(1+(c.int+c.pos+c.neg)*G), I=U*G, Is=U*gm;
  const body=I*c.neg, posPost=c.emf-I*c.int, engine=body+Is*c.strap, motor=Is*c.mot;
  return{v:{posPost,posClamp:posPost-I*c.pos,negPost:0,negClamp:body,body,engine},lamp:s.lights?U:0,motor,spins:s.crank&&!c.stuck&&motor>8.5};
}
function meter(c,s,red,black){if(!red||!black)return null;const v=solve(c,s).v;return v[red]-v[black]}
const isPos=n=>n==="posPost"||n==="posClamp", isNeg=n=>n==="negPost"||n==="negClamp";
/* log rows: {t:"m",a,b,mode:"rest"|"lights"|"crank"|"run",v} and {t:"wiggle",id,loose} and {t:"crank",...} */
function measured(log,mode,fa,fb){return log.some(r=>r.t==="m"&&r.mode===mode&&((fa(r.a)&&fb(r.b))||(fa(r.b)&&fb(r.a))))}
function proven(c,log){
  const is=n=>x=>x===n, M=(m,a,b)=>measured(log,m,a,b), W=id=>log.some(r=>r.t==="wiggle"&&r.id===id&&r.loose);
  const ground=n=>isNeg(n)||n==="body", drop=M("crank",is("engine"),ground);
  switch(c.fault){
    case"neg":return W("neg")||M("crank",is("negPost"),is("negClamp"))||M("crank",is("negPost"),is("body"));
    case"pos":return W("pos")||M("crank",is("posPost"),is("posClamp"));
    case"flat":case"alt":return M("rest",isPos,isNeg);
    case"worn":return M("rest",isPos,isNeg)&&M("crank",is("posPost"),is("negPost"));
    case"strap":return drop;
    case"starter":return M("crank",is("posClamp"),is("engine"))||(drop&&M("crank",isPos,isNeg));
  }
}
if(typeof module!=="undefined")module.exports={NODES,NAMES,FAULTS,makeCar,solve,meter,proven};
