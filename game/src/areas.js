/* Every problem area except the no-start car (sim.js). One entry = photos, tools, buttons, faults and what each test really shows.
   use(st,tool,spot,has) and act(st,id,has) return one test result:
     s what the player sees   v/c big readout and its caption   k key logged as evidence   n note kept on screen
     w what it meant (shown only after the call)   m minutes   fx shake|hum|grind|click|thump   bad:1 rough handling (safety fine)
   need: evidence that proves the fault, any one row is enough. hints: [key, text, how to get it (tests use this), when].
   Readings are typical practice values. Verified figures are listed in README.md. */
const R=(a,b,r)=>a+(b-a)*r(), RI=(a,b,r)=>Math.round(R(a,b,r));
const AREAS={
/* ------------------------------------------------------------------ brakes */
brake:{name:"Brakes",par:14,
 scenes:{brake:{img:"brake",tab:"Front brake",alt:"Front brake with the wheel and caliper off",spots:[["pads",55,35,"Pads"],["rotor",91,24,"Rotor"],["hub",79,57,"Hub"],["pins",60,75,"Slide pins"]]}},
 tools:[["hand","Hands"],["dial","Dial gauge"],["pad","Pad gauge"],["heat","Heat gun"]],
 acts:()=>[["drive","Drive and brake"],["turn","Move rotor one stud"]],
 start:"The car's on jack stands, the wheel's off, and the caliper is hung on a wire.",
 faults:{
  hub:{name:"Rust behind the rotor",fix:"hub",says:["The steering wheel shakes when I brake.","I put new rotors on two months ago, and it already shakes when I brake."],need:[["runout","index"]],
   tell:"Measure wobble with a dial gauge, move the rotor one stud, and measure again. If the high spot stays with the hub, the hub is the problem. Clean it to bare metal before any rotor goes on."},
  rotor:{name:"Rotor out of true",fix:"rotor",says:["It shakes through the wheel when I slow down from highway speed.","The brake pedal pulses under my foot."],need:[["runout","index"]],
   tell:"Same dial gauge test. If the high spot moves along with the rotor, the rotor is the problem."},
  pads:{name:"Worn-out pads",fix:"pads",says:["It squealed for a month. Now it grinds when I stop.","There's a scraping noise every time I brake."],need:[["pads"]],
   tell:"Measure the pad material, not the steel backing. At 0.060 inch or less, it's done. Do both front wheels together."},
  pin:{name:"Seized slide pin",fix:"pin",says:["It pulls to one side when I brake, and I smell something hot.","One front wheel is covered in brake dust. The other one's clean."],need:[["heat","pins"],["pads","pins"]],
   tell:"One wheel much hotter than the other, and one pad worn far more than its partner. Then check that both slide pins move freely."}},
 repairs:[["hub","Clean the hub, keep the rotor",0],["rotor","Replace the front rotors",120],["pads","Replace the front pads",55],["pin","Free up and grease the slide pins",10],["hose","Replace the brake hose",45],["bearing","Replace the wheel bearing",220]],
 make:(f,r)=>({run:f==="hub"||f==="rotor"?RI(7,11,r):RI(1,2,r),pi:f==="pads"?RI(20,50,r):f==="pin"?RI(70,95,r):RI(230,300,r),po:f==="pads"?RI(25,55,r):f==="pin"?RI(280,330,r):RI(240,310,r),hot:f==="pin"?RI(390,470,r):RI(180,215,r),cool:RI(170,205,r),turned:false,drove:false}),
 act(st,id,has){
  if(id==="drive"){st.drove=true;const f=st.f;return{m:4,k:"drive",fx:f==="hub"||f==="rotor"?"shake":f==="pads"?"grind":"",s:{hub:"It drives fine until you brake. Then the steering wheel shakes.",rotor:"It drives fine until you brake. Then the steering wheel shakes.",pads:"A harsh scraping from the front, only while braking.",pin:"It pulls to this side, and you smell hot brakes."}[f],n:{hub:"Shakes only while braking",rotor:"Shakes only while braking",pads:"Scrapes only while braking",pin:"Pulls to this side, hot smell"}[f],
   w:{hub:"A shake only while braking points at the rotor, or whatever holds it crooked.",rotor:"A shake only while braking points at the rotor, or whatever holds it crooked.",pads:"Scraping only while braking means pads down to the metal, or something rubbing the rotor.",pin:"A pull plus a hot smell means one brake is working much harder than the other."}[f]}}
  st.turned=!st.turned;return{m:4,s:"You marked the high spot, then moved the rotor over by one stud and snugged it back down. Measure it again.",n:"Rotor moved one stud"}},
 use(st,t,p,has){
  if(t==="dial"){if(p!=="rotor")return{s:"The dial gauge rides on the flat face of the rotor."};
   const v="0.0"+String(st.run).padStart(2,"0"),bad=st.run>4;
   if(has("runout")&&st.turned&&bad){const hub=st.f==="hub";return{m:2,k:"index",v,c:"inch of wobble",s:hub?"Same wobble. The high spot is still at the same place on the hub.":"Same wobble. The high spot moved over with the rotor.",n:hub?"High spot stayed with the hub":"High spot moved with the rotor",w:hub?"The high spot stayed with the hub. The rotor is flat, and something behind it holds it crooked.":"The high spot followed the rotor. The hub is fine, and the rotor itself is out of true."}}
   return{m:3,k:"runout",v,c:"inch of wobble",s:"With the rotor held tight by lug nuts, you spin it one full turn and watch the needle. "+(bad?"It swings.":"It barely moves."),n:`Rotor wobble ${v} in`,w:bad?`${v} inch of wobble. The limit is 0.004, so something is crooked.`:`${v} inch of wobble. The limit is 0.004, so the rotor runs true.`}}
  if(t==="pad"){if(p!=="pads")return{s:"That gauge measures pad thickness."};const a="0."+String(st.pi).padStart(3,"0"),b="0."+String(st.po).padStart(3,"0");
   return{m:2,k:"pads",v:a,c:"inch, inner pad",s:`Inner pad ${a}, outer pad ${b}.`,n:`Pads: inner ${a}, outer ${b}`,w:st.pi<=60?"The pads are under the 0.060 inch limit. They're finished.":st.po-st.pi>100?"One pad is worn far more than the other. The caliper isn't sliding.":"Both pads are thick and even. They're fine."}}
  if(t==="heat"){if(p!=="rotor")return{s:"Aim it at the rotor to compare brakes side to side."};if(!st.drove)return{s:"Everything's cold. Drive it and brake a few times first."};
   return{m:1,k:"heat",v:st.hot,c:"\u00b0F this side",s:`Right after the drive: this side ${st.hot}\u00b0F, other side ${st.cool}\u00b0F.`,n:`${st.hot}\u00b0F here, ${st.cool}\u00b0F other side`,w:st.hot-st.cool>100?"This brake runs far hotter than the other. It isn't letting go.":"Both sides run about the same temperature. Nothing is dragging."}}
  return{m:1,...({pads:{s:"There's pad material here, but your eye is a poor ruler. Measure it."},
   rotor:{s:st.f==="pads"?"You feel deep grooves with a fingernail.":"The face feels smooth. You can't feel a few thousandths of an inch by hand."},
   hub:{s:"There's some rust where the rotor sits. Nearly every hub has some, so you'd have to prove it matters."},
   pins:{k:"pins",s:st.f==="pin"?"One pin slides. The other won't budge.":"Both pins slide freely.",n:st.f==="pin"?"One slide pin is stuck":"Slide pins move freely",w:st.f==="pin"?"A stuck pin keeps the caliper from sliding, so one pad does all the work and never lets go.":"The slide pins are free, so the caliper can center itself."}}[p])}},
 hints:[["drive","Drive it first. Does it shake, scrape or pull?",["a:drive"]],
  ["runout","A shake while braking? Put the dial gauge on the rotor.",["t:dial","s:rotor"],st=>["hub","rotor"].includes(st.f)],
  ["index","That's too much wobble. Move the rotor one stud, then measure again. Did the high spot move with it?",["a:turn","t:dial","s:rotor"],st=>["hub","rotor"].includes(st.f)],
  ["heat","It pulls and smells hot. Use the heat gun on the rotor to compare sides.",["t:heat","s:rotor"],st=>st.f==="pin"],
  ["pins","One side is running hot. Try to move the slide pins by hand.",["t:hand","s:pins"],st=>st.f==="pin"],
  ["pads","Use the pad gauge on the pads.",["t:pad","s:pads"]]]},
/* ------------------------------------------------------------------ misfire */
misfire:{name:"Engine misfire",par:16,
 scenes:{coils:{img:"coils",tab:"Top of the engine",alt:"Four-cylinder engine from the front, cover off, four ignition coils showing",spots:[["c1",14,14,"1"],["c2",36,14,"2"],["c3",57,14,"3"],["c4",79,14,"4"]]}},
 tools:[["coil","Swap coils"],["plug","Swap plugs"],["comp","Compression"],["listen","Listen"]],
 acts:()=>[["run","Run it and count misfires"]],
 start:"Scanner's plugged in. Cylinders are numbered on the photo.",
 faults:{
  coil:{name:"Bad ignition coil",fix:"coil",says:["It shakes at a stop, and the check engine light was flashing.","It started bucking on the freeway in the rain."],need:[["coil+"]],
   tell:"Swap the suspect coil with a neighbor and run it again. If the misfire moves with the coil, you've found it. If the check engine light is flashing, drive as little as you can. It can ruin the catalytic converter."},
  plug:{name:"Bad spark plug",fix:"plug",says:["It's rough at idle and sluggish. Nobody remembers the last tune-up.","It stumbles when I step on the gas."],need:[["plug+"]],
   tell:"If the misfire doesn't follow the coil, swap the plugs next. If it follows the plug, replace all four."},
  inj:{name:"Dead fuel injector",fix:"inj",says:["It runs like it's missing a cylinder. All the time.","It's shaky, and it smells fine. No fuel smell at all."],need:[["listen+"]],
   tell:"Coil and plug swaps change nothing. Listen to each injector with the engine running. A working one ticks. A dead one is silent. On a real car, check the injector's plug and wiring before you buy one."},
  valve:{par:22,name:"Low compression",fix:"valve",says:["It's been shaking for months. I already bought it coils and plugs.","It has a steady shake, and it's worst at idle."],need:[["comp+"]],
   tell:"When spark and fuel check out, test compression. One cylinder far below the others means the problem is inside the engine."}},
 repairs:[["coil","Replace one ignition coil",75],["plug","Replace all four spark plugs",50],["inj","Replace one fuel injector",130],["valve","Open the engine and repair the valve",900],["pump","Replace the fuel pump",350],["cat","Replace the catalytic converter",800]],
 make:(f,r)=>{const b=1+Math.floor(r()*4);return{bad:b,cyl:b,miss:RI(140,260,r),comp:[0,1,2,3].map(()=>RI(172,190,r)),low:RI(55,85,r),pick:0,pend:[],ran:false}},
 act(st){
  const v=[1,2,3,4].map(c=>c===st.cyl?st.miss:0),row=v.map((x,i)=>`${i+1}: ${x}`).join("  "),r={m:2,v:st.miss,c:`misfires, cylinder ${st.cyl}`,fx:"shake",s:`One minute at idle. Cylinder ${st.cyl} misfired ${st.miss} times. The others, zero.`,n:`Misfire on cylinder ${st.cyl}`};
  const kinds=[...new Set(st.pend.map(p=>p.t))],hit=st.pend.filter(p=>p.a===st.was||p.b===st.was),moved=st.cyl!==st.was;
  if(!st.ran){st.ran=true;r.k="run";r.w=`Only cylinder ${st.cyl} misfired, so look at the parts that belong to that one cylinder.`}
  else if(kinds.length===2){r.s+=" But you changed two things at once, so you can't tell which one mattered.";r.w="You swapped coils and plugs in the same step, so that run proved nothing. Change one thing at a time."}
  else if(kinds.length===1&&!hit.length)r.s+=" You swapped two healthy cylinders, so this tells you nothing new.";
  else if(kinds.length===1){const k=kinds[0];r.k=k+(moved?"+":"-");r.n+=moved?`, it followed the ${k}`:`, swapping ${k}s changed nothing`;r.w=moved?`The misfire moved to cylinder ${st.cyl} along with the ${k}. That ${k} is bad.`:`You swapped the ${k} and the misfire stayed put. The ${k} is good.`}
  st.was=st.cyl;st.pend=[];return r},
 use(st,t,p){const c=+p[1];
  if(t==="comp"){const v=st.f==="valve"&&c===st.bad?st.low:st.comp[c-1],low=v<120;return{m:6,k:"comp"+(low?"+":c===st.cyl?"-":""),v,c:`psi, cylinder ${c}`,s:`Engine off and cool, fuel and spark disabled, all four plugs out. Cylinder ${c}: ${v} psi.`,n:`Compression ${c}: ${v} psi`,w:low?`Cylinder ${c} made only ${v} psi. It can't fire properly, whatever coil or plug you give it.`:c===st.cyl?`The misfiring cylinder made ${v} psi, so the inside of the engine is healthy.`:""}}
  if(t==="listen"){const dead=st.f==="inj"&&c===st.bad;return{m:2,k:"listen"+(dead?"+":c===st.cyl?"-":""),fx:dead?"":"click",s:`Engine running, sleeves and hands clear of the belt and fans. Listening rod on injector ${c}. ${dead?"Silence.":"A steady tick."}`,n:`Injector ${c}: ${dead?"silent":"ticking"}`,w:dead?`Injector ${c} never ticked. If it doesn't open, that cylinder gets no fuel.`:c===st.cyl?"The injector on the misfiring cylinder ticks, so it's being switched on and off.":""}}
  if(!st.ran)return{s:"Run it first, so you know which cylinder is misfiring."};
  if(!st.pick||st.pickT!==t){st.pick=c;st.pickT=t;return{s:`Engine off. You pulled the ${t} from cylinder ${c}. Tap the cylinder to trade it with.`,pick:p}}
  const a=st.pick;st.pick=0;if(a===c)return{s:`You put the ${t} back in cylinder ${c}.`};
  st.pend.push({t,a,b:c});if(st.f===t){if(st.cyl===a)st.cyl=c;else if(st.cyl===c)st.cyl=a}
  return{m:t==="coil"?2:5,s:`${t==="coil"?"Coils":"Plugs"} ${a} and ${c} have traded places. Now run it again.`,n:`Swapped ${t}s ${a} and ${c}`}},
 hints:[["run","Run it and see which cylinder misfires.",["a:run"]],
  ["coil","Swap that cylinder's coil with its neighbor, then run it again. Does the misfire move?",["t:coil","s:BAD","s:NEXT","a:run"]],
  ["plug","The coil's fine. Do the same trade with the spark plugs, then run it.",["t:plug","s:BAD","s:NEXT","a:run"]],
  ["listen","Not spark, then. Listen to that cylinder's injector.",["t:listen","s:BAD"]],
  ["comp","It has spark and fuel. Check compression on that cylinder.",["t:comp","s:BAD"]]]},
/* ------------------------------------------------------------------ cooling */
cool:{name:"Overheating",par:18,
 scenes:{cool:{img:"cool",tab:"Radiator area",alt:"Front of the engine bay: radiator cap, coolant tank, radiator hose and battery",spots:[["cap",5,77,"Cap"],["tank",24,70,"Tank"],["hose",50,62,"Upper hose"],["rad",64,88,"Radiator"],["fan",70,59,"Fans"]]}},
 tools:[["hand","Eyes and hands"],["heat","Heat gun"],["press","Pressure tester"],["block","Block tester"]],
 acts:st=>[["city","Drive in traffic"],["hwy","Drive on highway"],["rest",st.hot?"Let it cool down":"Engine is cold"]],
 start:"It was towed in cold. Check the coolant first. On a real car, never keep driving when the gauge climbs. Pull over, or you can ruin the engine.",
 faults:{
  fan:{name:"Dead radiator fan",fix:"fan",says:["It runs hot in the drive-through, then cools off on the road.","The gauge climbs at long lights."],need:[["fan+"]],
   tell:"Hot in traffic but fine on the highway means no air at low speed. Get it hot and look for a spinning fan. On a real car, check the fan's fuse and relay before buying a motor."},
  stat:{name:"Thermostat stuck closed",fix:"stat",says:["The gauge shot up ten minutes into my drive.","It overheats fast, everywhere I go."],need:[["rad+","level"]],
   tell:"The engine is hot but the radiator stays cool, and the coolant is full. Hot coolant isn't flowing. A stuck thermostat is the usual cause. A bad water pump can look the same."},
  leak:{par:30,name:"Leaking radiator hose",fix:"hose",says:["I keep adding coolant, and it still runs hot.","There's a sweet smell after I park."],need:[["press+"]],
   tell:"With the engine cold, pump the system up with a pressure tester and look for the drip. Find the leak before you replace anything."},
  gasket:{par:35,name:"Blown head gasket",fix:"gasket",says:["It loses coolant, but I never see a drip.","It gets hot going up hills, and the heater goes cold."],need:[["block+"]],
   tell:"Losing coolant with no leak outside? A block tester's fluid changes color when exhaust gas gets into the coolant."}},
 repairs:[["fan","Replace the radiator fan motor",110],["stat","Replace the thermostat",35],["hose","Replace the upper hose and clamps",25],["gasket","Replace the head gasket",950],["rad","Replace the radiator",160],["wp","Replace the water pump",140]],
 make:(f,r)=>({hot:false,up:RI(202,214,r),low:f==="stat"?RI(88,104,r):RI(158,172,r)}),
 act(st,id){
  if(id==="rest"){if(!st.hot)return{s:"It's already cold. Safe to open."};st.hot=false;return{m:10,s:"You left it alone until the engine and radiator were cold. Now it's safe to open the cap."}}
  st.hot=true;const f=st.f,h=id==="hwy",over={fan:!h,stat:true,leak:true,gasket:h}[f];
  return{m:5,k:id,v:over?"HOT":"OK",c:"temperature gauge",s:h?(over?"On the highway, the gauge climbs toward red. You ease off and head back.":"Steady at 60 mph. The gauge sits in the middle."):(over?"Stop and go. The gauge starts climbing, so you turn back.":"Twenty minutes of stop and go. The gauge stays put."),n:`${h?"Highway":"Traffic"}: ${over?"gets hot":"stays normal"}`,
   w:over?(h?"It overheats on the highway, where there's plenty of air. So this isn't about the fan.":"It overheats in slow traffic. Compare that with the highway to know if air is the problem."):(h?"It stays cool on the highway, where the wind does the fan's job.":"It copes with traffic, so the fan is doing its job.")}},
 use(st,t,p){const f=st.f;
  if((t==="press"||t==="block")&&p!=="cap")return{s:"That tool goes where the radiator cap sits."};
  if(p==="cap"&&st.hot)return{bad:1,s:"STOP. That cap is holding back scalding coolant. It sprays, and you jump clear. Never open it hot. Let it cool down first."};
  if(t==="press"){const L=f==="leak",g=f==="gasket";return{m:4,k:"press"+(L?"+":"-"),v:L?"6":g?"11":"15",c:"psi after ten minutes",s:L?"Never pump past the number printed on the radiator cap. You pump it to 15 psi. The needle falls, and coolant drips from the upper hose clamp.":g?"Never pump past the number printed on the radiator cap. You pump it to 15 psi. The needle slips to 11, but nothing drips anywhere.":"Never pump past the number printed on the radiator cap. You pump it to 15 psi. Ten minutes later it's still at 15.",n:L?"Pressure falls, drip at upper hose":g?"Pressure slips, no drip outside":"Holds pressure",w:L?"Pressure fell and coolant dripped at the hose. That's your leak.":g?"Pressure slipped with no drip outside. It may be leaking inside the engine, or at the heater. Test for exhaust gas next.":"It held pressure, so there's no leak."}}
  if(t==="block"){const g=f==="gasket";st.hot=true;return{m:5,k:"block"+(g?"+":"-"),v:g?"YELLOW":"BLUE",c:"tester fluid",s:`Engine cold. You draw out a little coolant so none gets into the tester, then start it and let it idle. Stop if the coolant rises or the gauge climbs. The blue fluid ${g?"turns yellow":"stays blue"}.`,n:`Block test: ${g?"yellow":"blue"}`,w:g?"Yellow fluid means exhaust gas in the coolant. The head gasket is letting it through.":"The fluid stayed blue, so there's no exhaust gas in the coolant."}}
  if(t==="heat"){if(!st.hot)return{s:"The engine's cold, so everything reads the same. Drive it first."};
   if(p==="hose")return{m:1,k:"hose",v:st.up,c:"\u00b0F upper hose",s:`Upper hose, at the engine end: ${st.up}\u00b0F.`,n:`Upper hose ${st.up}\u00b0F`,w:""};
   if(p==="rad"){const c=st.low<130;return{m:1,k:"rad"+(c?"+":"-"),v:st.low,c:"\u00b0F radiator",s:`Radiator fins: ${st.low}\u00b0F. The engine is at about ${st.up}\u00b0F.`,n:`Radiator ${st.low}\u00b0F, engine ${st.up}\u00b0F`,w:c?`The engine was at ${st.up}\u00b0F and the radiator only ${st.low}\u00b0F. Hot coolant wasn't reaching it.`:"The radiator was hot, so coolant is flowing through it. The thermostat opens."}}
   return{s:"Compare the upper hose with the radiator. That's the useful pair."}}
  if(p==="fan"){if(!st.hot)return{s:"The engine's cold, so the fan has no reason to run. Get it hot first. Keep your hands clear, because it can start by itself."};const d=f==="fan";return{m:2,k:"fan"+(d?"+":"-"),s:d?"Hands clear. The gauge is past the middle and the A/C is on. The radiator fan isn't moving.":"Hands clear. With the engine hot and the A/C on, both fans are roaring.",n:d?"Radiator fan never starts":"Fans run when hot",w:d?"The engine was hot and the fan sat still. That's why it only overheats at low speed.":"The fans run when they should."}}
  return{m:1,...({cap:{s:f==="leak"||f==="gasket"?"Cold, so it's safe. The coolant is way below the neck.":"Cold, so it's safe. Coolant is right up to the neck.",n:f==="leak"||f==="gasket"?"Coolant is low":"Coolant is full",k:"level",w:f==="leak"||f==="gasket"?"It was low on coolant. Coolant doesn't get used up, so it went somewhere.":"Coolant was full, so it isn't losing any."},
   tank:{s:f==="leak"||f==="gasket"?"Below the MIN line.":"Between the MIN and MAX lines."},hose:{s:st.hot?"Too hot to hold. Use the heat gun.":"It feels firm. No cracks on top."},rad:{s:"The fins are straight and clean."}}[p])}},
 hints:[["level","With the engine cold, open the cap and look at the coolant. If it's hot, let it cool first.",["t:hand","s:cap"]],["city","Drive it in traffic and watch the gauge.",["a:city"]],["hwy","Now try the highway. Hot in both, or just one?",["a:hwy"]],
  ["fan","It's hot now. Is the fan running?",["t:hand","s:fan"]],["rad","The fan works. Is hot coolant reaching the radiator? Use the heat gun on it.",["t:heat","s:rad"]],
  ["press","Coolant is flowing. Let it cool down, then put the pressure tester where the cap goes.",["a:rest","t:press","s:cap"]],
  ["block","It loses pressure, but nothing drips. Use the block tester to look for exhaust gas in the coolant.",["t:block","s:cap"]]]},
/* ------------------------------------------------------------------ wheels, steering, suspension */
wheel:{name:"Wheels and steering",par:15,
 scenes:{wheel:{img:"wheel",tab:"Front wheel, on a jack stand",alt:"Front wheel off the ground, two gloved hands gripping the rim",spots:[["top",52,8,"Top and bottom"],["side",22,52,"Left and right"],["hub",31,27,"Spin it"],["tread",85,12,"Tread"],["nuts",60,56,"Lug nuts"],["rim",38,83,"Rim edge"]]}},
 tools:[["hand","Hands"],["wrench","Torque wrench"]],
 acts:()=>[["slow","Drive 30 mph"],["fast","Drive 60 mph"],["weave","Swerve gently"],["help","Helper watches the joints"]],
 start:"The car's on jack stands and this wheel is off the ground.",
 faults:{
  bearing:{name:"Worn wheel bearing",fix:"bearing",says:["There's a hum that gets louder the faster I go.","It sounds like an airplane on the highway."],need:[["spin+","weave+"],["spin+","top+"]],
   tell:"A hum that follows speed and changes when you swerve. Then spin the wheel by hand and feel for roughness. Pressing in a bearing is a shop job."},
  balance:{name:"Missing wheel weight",fix:"balance",says:["It's smooth in town, but it shakes at 60.","It started shaking on the highway after the car wash."],need:[["fast+","rim+"]],
   tell:"A shake that only shows up at highway speed, with nothing loose. Look for a clean patch on the rim where a weight used to be."},
  belt:{name:"Tire coming apart inside",fix:"tire",says:["It thumps, even at parking lot speed.","There's a wobble at 20, and it's getting worse."],need:[["tread+"]],
   tell:"A thump at low speed means something isn't round. Turn the wheel slowly and feel the tread for a bump. A bulge means the tire is done. Don't drive on it."},
  lugs:{name:"Loose lug nuts",fix:"lugs",says:["It clunks and wobbles. I just had the tires rotated.","There's a new clunk after I changed a flat."],need:[["nuts+"]],
   tell:"Any new clunk after wheel work: check the lug nuts first. On this Accord it's 80 lb-ft, in a crisscross pattern. Look for damaged studs and wheel holes before you drive it."},
  tie:{name:"Worn tie rod end",fix:"tie",says:["It wanders, and I keep correcting the wheel.","It's eating the inside edge of one front tire."],need:[["side+","help+"],["side+","top-"]],
   tell:"Play when you rock the wheel left and right, but none top to bottom. That's steering, not the bearing. If it lets go, you can't steer that wheel, so don't put it off. It needs an alignment afterward."},
  ball:{name:"Worn ball joint",fix:"ball",says:["There's a clunk from the front over every speed bump.","It knocks when I pull into my driveway."],need:[["top+","help+"]],
   tell:"Play top to bottom, but the wheel spins smooth. A helper sees the joint move. If this part breaks, the wheel folds under, so don't put it off."}},
 repairs:[["bearing","Replace the wheel bearing",220],["balance","Balance the wheels",25],["tire","Replace the tire",130],["lugs","Tighten the lug nuts to spec",0],["tie","Replace the tie rod end and align it",120],["ball","Replace the ball joint",140],["strut","Replace the struts",380]],
 make:(f,r)=>({nut:f==="lugs"?RI(15,35,r):80}),
 act(st,id){const f=st.f;
  if(id==="slow"){const t={belt:"Thump, thump, thump, in time with the wheel.",lugs:"A clunk and a wobble. You turn around right away.",ball:"A knock over every bump.",tie:"It drifts, and you keep correcting.",bearing:"A faint hum.",balance:"Smooth as glass."}[f];return{m:3,k:"slow",fx:{belt:"thump",lugs:"thump",bearing:"hum"}[f],s:t,n:"30 mph: "+{belt:"thumps",lugs:"clunk and wobble",ball:"knocks over bumps",tie:"wanders",bearing:"faint hum",balance:"smooth"}[f],w:f==="belt"?"It thumped even at low speed. Balance problems don't do that.":f==="balance"?"It's smooth at low speed, so nothing is badly bent or loose.":""}}
  if((id==="fast"||id==="weave")&&(f==="tie"||f==="ball"))return{m:1,s:"Not with a knock or loose steering. A worn joint can come apart. Check it here in the shop."};
  if(id==="fast"){if(f==="belt"||f==="lugs")return{m:1,k:"fast",s:"Not with that wobble. It isn't safe to go faster. Find it here in the shop."};
   return{m:4,k:"fast"+(f==="balance"?"+":""),fx:{balance:"shake",bearing:"hum"}[f],s:{balance:"At 60 the steering wheel starts to shake. Above and below that, it fades.",bearing:"The hum is now a loud drone."}[f],n:"60 mph: "+{balance:"steering wheel shakes",bearing:"loud hum"}[f],w:f==="balance"?"A shake in one narrow speed band is the classic sign of a wheel out of balance.":f==="bearing"?"The hum grew with speed, so it's something that turns with the wheels.":""}}
  if(id==="weave"){if(f==="belt"||f==="lugs")return{m:1,s:"Not with that wobble. Check it here in the shop."};const b=f==="bearing";return{m:3,k:"weave"+(b?"+":"-"),fx:b?"hum":"",s:b?"On an empty road, the hum gets louder when the car leans on this side, and fades the other way.":"On an empty road, you swerve gently. The sound doesn't change.",n:b?"Hum changes when swerving":"Swerving changes nothing",w:b?"The hum changed with weight on this wheel. Tire noise wouldn't do that so clearly.":""}}
  const h={tie:"The outer tie rod end is moving in its socket.",ball:"The lower ball joint opens and closes a gap.",bearing:"The joints are still. The whole hub moves."}[f];
  return{m:3,k:"help"+(h?"+":"-"),s:"You rock the wheel while a helper watches. "+(h||"Nothing moves that shouldn't."),n:"Helper: "+({tie:"tie rod end moves",ball:"lower ball joint moves",bearing:"hub moves, joints don't"}[f]||"no loose joints"),w:h?"Watching while someone rocks the wheel shows you exactly which part is loose.":"No joint moved by hand. On a real car, a shop also checks with a pry bar."}},
 use(st,t,p){const f=st.f;
  if(t==="wrench"){if(p!=="nuts")return{s:"The torque wrench is for the lug nuts."};const l=f==="lugs";return{m:2,k:"nuts"+(l?"+":"-"),v:l?st.nut:80,c:l?"lb-ft when it moved":"lb-ft, clicked",fx:"click",s:l?`Wheel on the ground, wrench set to 80. The first nut turns at about ${st.nut}, and so do three more.`:"Wheel on the ground, wrench set to 80. Every nut clicks without moving.",n:l?`Lug nuts loose, about ${st.nut} lb-ft`:"Lug nuts tight at 80 lb-ft",w:l?"The nuts moved long before 80 lb-ft. The wheel was loose on the car.":"All five nuts were tight."}}
  const loose=f==="lugs";
  return{m:1,...({top:{k:"top"+(f==="ball"||f==="bearing"||loose?"+":"-"),fx:f==="ball"||loose?"thump":"",s:f==="ball"?"Hands at 12 and 6. Clunk. It rocks.":f==="bearing"?"Hands at 12 and 6. A slight click of play.":loose?"Hands at 12 and 6. The whole wheel shifts on its studs.":"Hands at 12 and 6. Solid.",n:"Top and bottom: "+(f==="ball"?"clunks":f==="bearing"?"slight play":loose?"wheel shifts":"solid"),w:f==="ball"?"Play top to bottom points at a ball joint or a wheel bearing.":f==="bearing"?"A little play top to bottom fits a worn bearing.":loose?"":"No play top to bottom, so the bearing and ball joints feel tight."},
   side:{k:"side"+(f==="tie"||f==="bearing"||loose?"+":"-"),fx:f==="tie"?"click":"",s:f==="tie"?"Hands at 9 and 3. Click, click. It has play.":f==="bearing"?"Hands at 9 and 3. A slight click here too.":loose?"Hands at 9 and 3. The wheel shifts.":"Hands at 9 and 3. Solid.",n:"Left and right: "+(f==="tie"?"clicks":f==="bearing"?"slight play":loose?"wheel shifts":"solid"),w:f==="tie"?"Play left to right, but not top to bottom, points at the steering.":""},
   hub:{k:"spin"+(f==="bearing"?"+":"-"),fx:f==="bearing"?"grind":"",s:f==="bearing"?"You spin it with a hand on the spring. It feels like sand in there.":"It spins smooth and quiet.",n:"Spin: "+(f==="bearing"?"rough and gritty":"smooth"),w:f==="bearing"?"The roughness is the bearing's rollers running on damaged metal.":"It spun smooth, so the bearing is probably fine."},
   tread:{k:"tread"+(f==="belt"?"+":"-"),s:f==="belt"?"You turn it slowly with a glove on. There's a bump, right there.":"You turn it slowly with a glove on. Even all the way around.",n:"Tread: "+(f==="belt"?"a raised bump":"even"),w:f==="belt"?"A bump in the tread means the tire's inner belts have let go. It can blow out.":"The tread was even, so the tire looks sound."},
   nuts:{s:"They look tight, but looks prove nothing. Use the torque wrench."},
   rim:{k:"rim"+(f==="balance"?"+":"-"),s:f==="balance"?"There's a clean rectangle on the rim with old glue on it. Something fell off.":"The weights are all in place and the edge is straight.",n:"Rim: "+(f==="balance"?"clean patch, old glue":"weights in place"),w:f==="balance"?"That clean patch is where a balance weight used to be.":""}}[p])}},
 hints:[["nuts","Before you drive anywhere, check the lug nuts with the torque wrench.",["t:wrench","s:nuts"]],["slow","Drive it slowly first. What does it do?",["a:slow"]],
  ["tread","It does it even at low speed. Turn the wheel slowly and feel the tread.",["t:hand","s:tread"],st=>st.f==="belt"],
  ["fast","Now try 60 mph. What changes?",["a:fast"],st=>st.f==="balance"||st.f==="bearing"],
  ["weave","A hum? Swerve gently and listen for a change.",["a:weave"],st=>st.f==="bearing"],
  ["rim","It only shakes at speed. Check the rim edge for a missing weight.",["t:hand","s:rim"],st=>st.f==="balance"],
  ["top","Back on the stands. Rock the wheel at the top and bottom.",["t:hand","s:top"]],["side","Now rock it left and right.",["t:hand","s:side"]],
  ["spin","Spin the wheel. Smooth or gritty?",["t:hand","s:hub"]],["help","Something's loose. Get a helper to watch the joints while you rock it.",["a:help"]]]},
/* ------------------------------------------------------------------ running badly */
idle:{name:"Idle and power",par:12,old:true,
 scenes:{filter:{img:"filter",tab:"Air filter box",alt:"Air filter box open with the filter showing",spots:[["filter",78,61,"Air filter"],["line",42,22,"Fuel line"]]},
  throttle:{img:"throttle",tab:"Throttle body",alt:"Throttle body with the intake hose lifted off",spots:[["bore",43,60,"Throttle bore"],["seat",22,65,"Where it bolts on"],["duct",66,24,"Intake hose"]]}},
 tools:[["hand","Flashlight"],["smoke","Smoke machine"],["fuel","Fuel gauge"]],
 acts:()=>[["idle","Let it idle"],["hill","Climb a hill"]],
 start:"The filter box is open and the intake hose is off, so you can look inside.",
 faults:{
  leak:{name:"Air leak at the throttle body",fix:"leak",says:["It idles way too fast, like I'm on the gas.","It wants to pull away from me at red lights."],need:[["idle","smoke+"]],
   tell:"A high idle means air is sneaking in past the throttle. A smoke machine shows you where. Look first, because the gasket costs a few dollars."},
  dirt:{name:"Carbon in the throttle body",fix:"dirt",says:["It dies when I roll up to a stop sign.","The idle dips so low that the lights flicker."],need:[["idle","bore+"]],
   tell:"A low, hunting idle that stalls at stops. Take the hose off and look: a black ring around the plate chokes the little bit of air it idles on."},
  filter:{name:"Choked air filter",fix:"filter",says:["It has no guts when I pass someone.","It's lazy above 50. It idles fine, though."],need:[["filter+"]],
   tell:"Fine at idle, weak when it needs a lot of air. The filter takes two minutes to check, so check it first."},
  pump:{par:14,name:"Weak fuel pump",fix:"pump",says:["It falls on its face going uphill.","It cuts out on the freeway on-ramp, then it's fine again."],need:[["fuel+"]],
   tell:"Fine at idle, starving under load, and the air filter is clean. Fuel pressure tells the story: 48 to 55 psi is normal on the 2.4. Fuel sprays and burns, so have a shop do this test."}},
 repairs:[["leak","Replace the throttle body gasket",15],["dirt","Clean the throttle body",10],["filter","Replace the air filter",20],["pump","Replace the fuel pump",350],["plugs","Replace the spark plugs",50],["trans","Rebuild the transmission",2200]],
 make:(f,r)=>({rpm:f==="leak"?RI(130,165,r)*10:f==="dirt"?RI(42,50,r)*10:RI(65,74,r)*10,psi:f==="pump"?RI(29,37,r):RI(49,54,r)}),
 act(st,id){const f=st.f,v=st.rpm;
  if(id==="idle")return{m:2,k:"idle",v,c:"rpm, warm, in Park",fx:f==="dirt"?"shake":"",s:`You put it back together, park it outside with the brake on, and warm it up. It idles at ${v}${f==="dirt"?", dips, and nearly stalls":f==="leak"?" and won't come down":", nice and steady"}.`,n:`Idle ${v} rpm`,w:f==="leak"?`${v} rpm is far above the 620 to 770 it should be. Extra air is getting in.`:f==="dirt"?`${v} rpm is below the 620 to 770 it should be. It can't get enough air at idle.`:`${v} rpm is right in the 620 to 770 range, so idle air is fine.`};
  const weak=f==="filter"||f==="pump";return{m:4,k:"hill",s:f==="filter"?"It climbs, but it's flat and wheezy the whole way up.":f==="pump"?"It pulls, then falls flat, then surges back.":"It pulls strong all the way up.",n:"Hill: "+(f==="filter"?"flat and wheezy":f==="pump"?"cuts out, then surges":"strong"),w:weak?"It ran out of breath under load. That means not enough air or not enough fuel.":"It pulls hard under load, so it gets plenty of air and fuel. The trouble is only at idle."}},
 use(st,t,p){const f=st.f;
  if(t==="smoke"){const L=f==="leak";if(p==="filter"||p==="line")return{s:"Take the smoke machine to the throttle body."};return{m:4,k:"smoke"+(L?"+":"-"),s:L?(p==="seat"?"Smoke curls out from where the throttle body bolts to the engine.":"Smoke is coming out just below you, where the throttle body bolts on."):"Engine off, intake filled with smoke. None gets out.",n:L?"Smoke leaks at the throttle body":"No smoke leaks",w:L?"Smoke got out at the throttle body gasket, so air gets in there when it runs.":"No smoke got out, so there's no air leak."}}
  if(t==="fuel"){if(p!=="line")return{s:"The fuel gauge connects at the fuel line."};const L=st.psi<48;return{m:6,k:"fuel"+(L?"+":"-"),v:st.psi,c:"psi of fuel",s:`A shop hooked up the gauge, because fuel sprays and burns. It reads ${st.psi} psi with the engine under load.`,n:`Fuel pressure ${st.psi} psi`,w:L?`${st.psi} psi is well under the 48 to 55 it needs. The pump can't keep up.`:`${st.psi} psi is inside the 48 to 55 range, so the pump is healthy.`}}
  return{m:1,...({filter:{k:"filter"+(f==="filter"?"+":"-"),s:f==="filter"?"You lift it out. The far side is gray, and packed with leaves and dirt.":"You lift it out and hold it to the light. A little dust, and light shines through.",n:"Air filter: "+(f==="filter"?"packed with dirt":"clean enough"),w:f==="filter"?"Light couldn't get through that filter, and neither could air.":"The filter let light through, so it isn't the problem."},
   line:{s:"No drips, no fuel smell."},bore:{k:"bore"+(f==="dirt"?"+":"-"),s:f==="dirt"?"Your light shows a thick black ring where the plate closes.":"Your light shows clean metal all the way around the plate.",n:"Throttle bore: "+(f==="dirt"?"thick black ring":"clean"),w:f==="dirt"?"That carbon ring blocks the thin gap the engine breathes through at idle.":"The throttle bore was clean."},
   seat:{s:"You can't see an air leak. Smoke would show it."},duct:{s:"You squeeze it all over. No splits."}}[p])}},
 hints:[["idle","Let it idle and read the rpm. It should sit between 620 and 770.",["a:idle"]],["hill","Climb a hill. Is it strong or weak?",["a:hill"]],
  ["bore","The idle is too low. Shine your light into the throttle bore.",["t:hand","g:throttle","s:bore"],st=>st.f==="dirt"],
  ["smoke","The idle is too high, so extra air is getting in. Use the smoke machine at the throttle body.",["t:smoke","g:throttle","s:seat"],st=>st.f==="leak"],
  ["filter","It's weak under load. Check the air filter first.",["t:hand","g:filter","s:filter"],st=>["filter","pump"].includes(st.f)],
  ["fuel","Air is fine, so check fuel. Put the gauge on the fuel line.",["t:fuel","g:filter","s:line"],st=>st.f==="pump"]]},
/* ------------------------------------------------------------------ lights */
lamp:{name:"Lights",par:11,old:true,
 scenes:{lamp:{img:"lamp",tab:"Front",alt:"Passenger's side headlight",spots:[["lens",60,58,"Headlight"]]},
  plug:{img:"plug",tab:"Behind it",alt:"Back of the headlight: high beam bulb, with its blue plug pulled off",spots:[["bulb",43,57,"Bulb"],["pins",42,87,"Plug, pin to pin"],["body",80,30,"Plug to body metal"]]},
  box:{img:"filter",tab:"Fuse box",alt:"Under-hood fuse box, at the back of the engine bay",spots:[["fuse",76,30,"Fuse 5, right high beam"]]}},
 tools:[["hand","Hands"],["volt","Meter: volts"],["ohm","Meter: ohms"]],
 acts:st=>[["on",st.on?"High beams on":"High beams off"],["swap","Swap bulbs side to side"]],
 start:"The high beam on the passenger's side is out.",
 faults:{
  bulb:{name:"Burned-out bulb",fix:"bulb",says:["One of my high beams quit.","A cop told me my right high beam is out."],need:[["swap+"],["ohm+"]],
   tell:"Swap the two bulbs. If the dark side moves, it's the bulb. The high beam is an HB3 (9005). Don't touch the glass."},
  fuse:{name:"Blown fuse",fix:"fuse",says:["My right high beam went out when I hit the switch.","I put in a new bulb, and it's still dark."],need:[["fuse+"]],
   tell:"Power on one side of the fuse and none on the other. Replace it with the same size, never bigger. If the new one blows too, there's a short to find."},
  ground:{name:"Bad ground",fix:"ground",says:["I replaced the bulb and the fuse. It's still out.","It works when it feels like it."],need:[["body+","pins0"]],
   tell:"Power reaches the plug, but nothing comes back. Good volts from the plug to body metal, almost none pin to pin. That points at the ground side."},
  melt:{name:"Melted plug",fix:"plug",says:["It flickered for a week, then it quit.","It eats a bulb every few months."],need:[["melt+"]],
   tell:"A meter can read good volts through a burned pin, because it hardly uses any current. A bulb uses a lot. Always look at the plug too."}},
 repairs:[["bulb","Replace the bulb",15],["fuse","Replace the fuse",1],["ground","Clean the ground connection",0],["plug","Replace the headlight plug",18],["switch","Replace the headlight switch",95],["housing","Replace the whole headlight",140]],
 make:(f,r)=>({on:false,swapped:false,V:R(12.1,12.5,r).toFixed(1)}),
 act(st,id){const f=st.f;
  if(id==="on"){st.on=!st.on;return{s:st.on?"High beams on. The other side lights up.":"High beams off."}}
  if(st.swapped)return{s:"You already swapped them."};st.swapped=st.on=true;const m=f==="bulb";return{m:4,k:"swap"+(m?"+":"-"),s:m?"Lights off and bulbs cool. You trade the two bulbs without touching the glass, then turn the high beams on. Now this side lights, and the other side is dark.":"Lights off and bulbs cool. You trade the two bulbs without touching the glass, then turn the high beams on. This side is still dark, and the other side still works.",n:m?"The dark side moved with the bulb":"Swapped bulbs, same side dark",w:m?"The dark side followed the bulb, so the bulb is burned out.":"The dark side stayed put, so both bulbs are good. Look at what feeds this side."}},
 use(st,t,p){const f=st.f,V=st.V,need={s:"Turn the high beams on first. There's nothing to measure with them off."};
  if(t==="volt"){
   if(p==="pins"){if(!st.on)return need;const v=f==="fuse"?"0.0":f==="ground"?"0.4":V;return{m:2,k:"pins"+(+v>9?"+":"0"),v,c:"volts, pin to pin",s:`${v} volts between the two pins.`,n:`Plug, pin to pin: ${v} V`,w:+v>9?"Full volts at the plug. But a meter barely uses any current, so look at the pins too.":"The bulb wasn't getting power. Either the feed or the ground is missing."}}
   if(p==="body"){if(!st.on)return need;const v=f==="fuse"?"0.0":V;return{m:2,k:"body"+(+v>9?"+":"0"),v,c:"volts, plug to body",s:`${v} volts from the power pin to clean body metal.`,n:`Plug to body: ${v} V`,w:+v>9?"Power does reach the plug, so the fuse and the feed wire are good.":"No power reaches the plug. Go back toward the fuse."}}
   if(p==="fuse"){if(!st.on)return need;const b=f==="fuse";return{m:2,k:"fuse"+(b?"+":"-"),v:b?"0.0":V,c:"volts, far side of fuse",s:b?`${V} volts on one side of the fuse. 0.0 on the other.`:`${V} volts on both sides of the fuse.`,n:b?"Fuse 5: power on one side only":"Fuse 5: power on both sides",w:b?"Power went in and didn't come out. The fuse is blown.":"Power on both sides means the fuse is good."}}
   return{s:"The meter needs bare metal. Try the plug or the fuse."}}
  if(t==="ohm"){if(p!=="bulb")return{s:st.on?"Never measure ohms on a live circuit. Use ohms on the bulb, with its plug off.":"Ohms are for a part that's unplugged. Try the bulb."};const o=f==="bulb"&&!st.swapped;return{m:2,k:"ohm"+(o?"+":"-"),v:o?"OL":"0.4",c:o?"ohms, open":"ohms",s:o?"OL. The meter sees no path through the bulb.":"0.4 ohms. There's a path through the bulb.",n:`Bulb: ${o?"open":"0.4 ohms"}`,w:o?"OL means the filament is broken.":"The bulb's filament is whole."}}
  return{m:1,...({lens:{s:"The lens is a little yellow. That dims a light, but it doesn't kill it."},bulb:{s:"You hold it by the plastic base. Hard to tell by eye."},
   pins:{k:"melt"+(f==="melt"?"+":"-"),s:f==="melt"?"The plastic is brown and warped around one pin.":"The pins are shiny and the plastic is clean.",n:"Plug: "+(f==="melt"?"brown and warped":"clean"),w:f==="melt"?"A brown, warped plug has been running hot from a poor connection. It can't feed the bulb.":"The plug looked healthy."},
   body:{s:"Clean, bare body metal. A good place for the meter's black lead."},fuse:{s:"You can't always see a blown fuse. Use the meter on both sides."}}[p])}},
 hints:[["swap","Swap the two bulbs. Does the dark side move?",["a:swap"]],["melt","Look closely at the plug.",["t:hand","g:plug","s:pins"]],
  ["body","The bulbs are good. With the high beams on, measure from the plug to body metal.",["t:volt","g:plug","s:body"]],
  ["fuse","No power at the plug. Measure fuse 5 with the high beams on.",["t:volt","g:box","s:fuse"],st=>st.f==="fuse"],
  ["pins","Power gets there. Now measure pin to pin, so you're testing the ground too.",["t:volt","g:plug","s:pins"],st=>st.f==="ground"]]},
/* ------------------------------------------------------------------ oil leaks */
oil:{name:"Oil leaks",par:16,
 scenes:{top:{img:"coils",tab:"Top",alt:"Top of the engine: valve cover, oil cap and dipstick",spots:[["cover",92,27,"Valve cover edge"],["fill",55,33,"Oil cap"]]},
  side:{img:"oilf",tab:"Filter",alt:"Oil filter seen from below",spots:[["filter",50,50,"Oil filter"],["block",15,22,"Block above"]]},
  pan:{img:"pan",tab:"Pan",alt:"Oil pan from below, wrench on the drain bolt",spots:[["bolt",46,81,"Drain bolt"],["seam",55,49,"Pan seam"]]}},
 tools:[["hand","Flashlight"],["uv","UV light"]],
 acts:()=>[["wash","Wash off the old oil"],["dye","Add dye and drive"]],
 start:"It's up on stands. The whole underside is black with old oil.",
 faults:{
  cover:{name:"Leaking valve cover gasket",fix:"cover",says:["I smell burning oil when I park.","There's oil down the whole side of my engine."],need:[["cover+"]],
   tell:"Oil runs down, so the lowest drip lies to you. Clean it, drive it, and look for the highest wet spot."},
  filter:{name:"Leaking oil filter",fix:"filter",says:["It's been dripping since my last oil change.","The oil light flickered, and there's a big puddle."],need:[["filter+","cover-"]],
   tell:"A new leak right after an oil change: check for two rubber rings stuck together under the filter. The old one likes to stay behind."},
  bolt:{name:"Leaking drain bolt washer",fix:"bolt",says:["There's one drip a day, right under the front of the car.","It drips on my driveway. I change my own oil."],need:[["bolt+","seam-"]],
   tell:"Wet at the bolt and dry right above it. Fit a new washer every oil change, and tighten the bolt to 33 lb-ft. Going tighter strips the pan."},
  seam:{name:"Leaking oil pan seam",fix:"seam",says:["Oil spots everywhere I park. A shop already changed the drain washer.","It's damp all around the bottom of the engine."],need:[["seam+","cover-"]],
   tell:"Wet along the pan's top edge and dry above it. The drain bolt gets wet too, because it's lower."}},
 repairs:[["cover","Replace the valve cover gasket",40],["filter","Replace the oil filter and its seal",12],["bolt","Fit a new drain bolt washer",2],["seam","Reseal the oil pan",30],["main","Replace the rear main seal",700],["thick","Pour in stop-leak",15]],
 make:()=>({clean:false,dye:false}),
 act(st,id){if(id==="wash"){if(st.clean)return{s:"It's already clean."};st.clean=true;st.dye=false;return{m:5,s:"Engine cold. You degrease everything, and now you can see metal. Add dye and drive it.",n:"Washed clean"}}
  if(!st.clean)return{s:"The old oil would glow everywhere. Wash it off first."};if(st.dye)return{s:"The dye's in, and it's had its drive."};st.dye=true;return{m:6,k:"dye",s:"You top up the oil, add a little dye, and drive 15 minutes. If the oil light comes on, shut the engine off. Then it goes back on stands. Grab the UV light.",n:"Dye added, driven"}},
 use(st,t,p){const f=st.f;
  if(t==="hand"&&!st.clean)return{m:1,s:p==="fill"?"The cap is tight.":"It's black and wet. So is everything around it."};
  if(t==="uv"&&!st.dye)return{s:"Nothing glows yet. "+(st.clean?"Add dye and drive it first.":"Wash it, then add dye.")};
  if(t==="hand"&&!st.dye)return{m:1,s:"Clean and dry. It hasn't been driven since you washed it."};
  const wet={cover:["cover","block","seam","bolt"],filter:["filter"],seam:["seam","bolt"],bolt:["bolt"]}[f].includes(p),nm={cover:"valve cover edge",fill:"oil cap",filter:"oil filter",block:"block above the filter",bolt:"drain bolt",seam:"pan seam"}[p];
  const src={cover:"cover",filter:"filter",bolt:"bolt",seam:"seam"}[f]===p;
  return{m:1,k:p+(wet?"+":"-"),glow:wet&&t==="uv",s:wet?`Bright green at the ${nm}.`.replace("Bright green",t==="uv"?"Bright green":"Fresh oil"):`The ${nm} is dry.`,n:`${nm[0].toUpperCase()+nm.slice(1)}: ${wet?"wet":"dry"}`,
   w:src?`The ${nm} was the highest wet spot. That's where it starts.`:wet?`The ${nm} was wet, but only because oil ran down onto it.`:`The ${nm} was dry, so nothing leaks from there or above it.`.replace(p==="bolt"||p==="filter"?" or above it":"~","")}},
 hints:[["dye","Everything's wet, so nothing means anything yet. Wash it, then add dye and drive.",["a:wash","a:dye"]],["cover","Start at the top with the UV light. Is the valve cover edge glowing?",["t:uv","g:top","s:cover"]],
  ["filter","The top is dry. Check the oil filter.",["t:uv","g:side","s:filter"]],["seam","Next, the pan seam.",["t:uv","g:pan","s:seam"]],["bolt","Last one: the drain bolt.",["t:uv","g:pan","s:bolt"]]]}
};
/* evidence keys: "pads" matches itself; "coil" in a hint counts as done with coil+ or coil- */
const hasKey=(log,k)=>log.some(r=>r.k===k),didKey=(log,k)=>log.some(r=>r.k&&r.k.replace(/[+\-0]$/,"")===k);
const provenIn=(area,f,log)=>AREAS[area].faults[f].need.some(row=>row.every(k=>hasKey(log,k)));
const nextHint=(area,st,log)=>AREAS[area].hints.find(h=>!didKey(log,h[0])&&(!h[3]||h[3](st)));
if(typeof module!=="undefined")module.exports={AREAS,hasKey,didKey,provenIn,nextHint};
