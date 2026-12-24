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
   tell:"Measure the pad material, not the steel backing. At 0.060 inch or less, it's done. Do both front wheels together. If a rotor is deeply grooved, or thinner than the minimum marked on it, replace both front rotors too."},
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
   rotor:st.f==="pads"?{k:"groove",s:"You feel deep grooves with a fingernail.",n:"Rotor: deep grooves",w:"Worn-out pads scrape grooves into the rotor. The pads are the cause, so measure them. Deep grooves, or a rotor thinner than the minimum marked on it, mean new front rotors too, both sides."}:{s:"The face feels smooth. You can't feel a few thousandths of an inch by hand."},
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
 acts:st=>[["city","Drive in traffic"],["hwy","Drive on highway"],["rest","Let it cool down"],["capt","Test the cap by itself"]],
 start:"It was towed in cold. Check the coolant first. On a real car, never keep driving when the gauge climbs. Pull over, or you can ruin the engine.",
 faults:{
  fan:{name:"Dead radiator fan",fix:"fan",says:["It runs hot in the drive-through, then cools off on the road.","The gauge climbs at long lights."],need:[["fan+"]],
   tell:"Hot in traffic but fine on the highway means no air at low speed. Get it hot and look for a spinning fan. On a real car, check the fan's fuse and relay before buying a motor."},
  stat:{name:"Thermostat stuck closed",fix:"stat",says:["The gauge shot up ten minutes into my drive.","It overheats fast, everywhere I go."],need:[["rad+","level"]],
   tell:"The engine is hot but the radiator stays cool, and the coolant is full. Hot coolant isn't flowing. A stuck thermostat is the usual cause. A bad water pump can look the same."},
  leak:{par:30,name:"Leaking radiator hose",fix:"hose",says:["I keep adding coolant, and it still runs hot.","There's a sweet smell after I park."],need:[["press+"]],
   tell:"With the engine cold, pump the system up with a pressure tester and look for the drip. Find the leak before you replace anything."},
  capbad:{par:32,name:"Weak radiator cap",fix:"capbad",says:["It boils over into the plastic tank, then runs hot.","I replaced the thermostat. It still pushes coolant into the bottle."],need:[["press-","capt+"]],
   tell:"The cap holds pressure, and pressure keeps coolant from boiling. If the system holds pressure but the cap doesn't, a cheap cap fixes it. Match the number printed on the old one. If a new cap doesn't fix it, test the coolant for exhaust gas."},
  gasket:{par:35,name:"Blown head gasket",fix:"gasket",says:["It loses coolant, but I never see a drip.","It gets hot going up hills, and the heater goes cold."],need:[["block+"]],
   tell:"Losing coolant with no leak outside? A block tester's fluid changes color when exhaust gas gets into the coolant."}},
 repairs:[["capbad","Replace the radiator cap",15],["fan","Replace the radiator fan motor",110],["stat","Replace the thermostat",35],["hose","Replace the upper hose and clamps",25],["gasket","Replace the head gasket",950],["rad","Replace the radiator",160],["wp","Replace the water pump",140]],
 make:(f,r)=>({hot:false,up:RI(202,214,r),low:f==="stat"?RI(88,104,r):RI(158,172,r)}),
 act(st,id){
  if(id==="rest"){if(!st.hot)return{s:"It's already cold. Safe to open."};st.hot=false;return{m:10,s:"You left it alone until the engine and radiator were cold. Now it's safe to open the cap."}}
  if(id==="capt"){if(st.hot)return{bad:1,s:"STOP. Taking that cap off hot sprays scalding coolant. You jump clear. Let it cool down first."};const b=st.f==="capbad";return{m:3,k:"capt"+(b?"+":"-"),v:b?"5":"OK",c:b?"psi, then it let go":"holds its number",s:b?"Engine cold. You put the cap on the tester and pump. It lets go at 5 psi, far under the number printed on it.":"Engine cold. You put the cap on the tester and pump. It holds up to the number printed on it.",n:`Cap: ${b?"lets go early":"holds"}`,w:b?"The cap let go far too early. Without pressure, coolant boils and gets pushed out.":"The cap held its pressure."}}
  st.hot=true;const f=st.f,h=id==="hwy",over={fan:!h,stat:true,leak:true,gasket:h,capbad:true}[f];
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
  return{m:1,...({cap:{s:f==="leak"||f==="gasket"||f==="capbad"?"Cold, so it's safe. The coolant is way below the neck.":"Cold, so it's safe. Coolant is right up to the neck.",n:f==="leak"||f==="gasket"||f==="capbad"?"Coolant is low":"Coolant is full",k:"level",w:f==="leak"||f==="gasket"||f==="capbad"?"It was low on coolant. Coolant doesn't get used up, so it went somewhere.":"Coolant was full, so it isn't losing any."},
   tank:{s:f==="capbad"?"Way over the MAX line. Coolant got pushed in here.":f==="leak"||f==="gasket"?"Below the MIN line.":"Between the MIN and MAX lines."},hose:{s:st.hot?"Too hot to hold. Use the heat gun.":"It feels firm. No cracks on top."},rad:{s:"The fins are straight and clean."}}[p])}},
 hints:[["level","With the engine cold, open the cap and look at the coolant. If it's hot, let it cool first.",["t:hand","s:cap"]],["city","Drive it in traffic and watch the gauge.",["a:city"]],["hwy","Now try the highway. Hot in both, or just one?",["a:hwy"]],
  ["fan","It's hot now. Is the fan running?",["t:hand","s:fan"]],["rad","The fan works. Is hot coolant reaching the radiator? Use the heat gun on it.",["t:heat","s:rad"]],
  ["press","Coolant is flowing. Let it cool down, then put the pressure tester where the cap goes.",["a:rest","t:press","s:cap"]],
  ["capt","The system holds pressure. So test the cap by itself.",["a:capt"],st=>st.f==="capbad"],
  ["block","It loses pressure, but nothing drips. Use the block tester to look for exhaust gas in the coolant.",["t:block","s:cap"]]]},
/* ------------------------------------------------------------------ wheels, steering, suspension */
wheel:{name:"Wheels and steering",par:15,
 scenes:{wheel:{img:"wheel",tab:"Front wheel, on a jack stand",alt:"Front wheel off the ground, two gloved hands gripping the rim",spots:[["top",52,8,"Top and bottom"],["side",22,52,"Left and right"],["hub",31,27,"Spin it"],["tread",85,12,"Tire"],["nuts",60,56,"Lug nuts"],["rim",38,83,"Rim edge"]]}},
 tools:[["hand","Hands"],["wrench","Torque wrench"],["gauge","Tire gauge"]],
 acts:()=>[["slow","Drive 30 mph"],["fast","Drive 60 mph"],["weave","Swerve gently"],["circle","Drive a tight circle"],["help","Helper watches the joints"]],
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
  air:{name:"Low tire",fix:"air",says:["It pulls to one side on a straight road.","It feels lazy and wants to drift over."],need:[["air+"]],
   tell:"Pulling to one side? Check tire pressure before anything else. On the EX it's 32 psi front and 30 rear, measured cold. Then find out where the air went."},
  cv:{name:"Worn axle joint",fix:"cv",says:["It clicks when I turn into a parking spot.","There's a click-click-click in tight turns. It's quiet going straight."],need:[["circle+"]],
   tell:"Clicking in tight turns, quiet when straight. Look for a split rubber boot and grease thrown around behind the wheel. That's the outer axle joint."},
  ball:{name:"Worn ball joint",fix:"ball",says:["There's a clunk from the front over every speed bump.","It knocks when I pull into my driveway."],need:[["top+","help+"]],
   tell:"Play top to bottom, but the wheel spins smooth. A helper sees the joint move. If this part breaks, the wheel folds under, so don't put it off."}},
 repairs:[["bearing","Replace the wheel bearing",220],["balance","Balance the wheels",25],["tire","Replace the tire",130],["lugs","Tighten the lug nuts to spec",0],["tie","Replace the tie rod end and align it",120],["ball","Replace the ball joint",140],["air","Fill the tire and fix the leak",20],["cv","Replace the axle",140],["strut","Replace the struts",380]],
 make:(f,r)=>({nut:f==="lugs"?RI(15,35,r):80,psi:f==="air"?RI(14,20,r):RI(31,33,r)}),
 act(st,id){const f=st.f;
  if(id==="slow"){const t={belt:"Thump, thump, thump, in time with the wheel.",lugs:"A clunk and a wobble. You turn around right away.",ball:"A knock over every bump.",tie:"It drifts, and you keep correcting.",bearing:"A faint hum.",balance:"Smooth as glass.",air:"It pulls hard to this side, so you stop right away. Check that tire.",cv:"Smooth going straight. You hear a few clicks as you pull into the lot."}[f];return{m:3,k:"slow",fx:{belt:"thump",lugs:"thump",bearing:"hum"}[f],s:t,n:"30 mph: "+{belt:"thumps",lugs:"clunk and wobble",ball:"knocks over bumps",tie:"wanders",bearing:"faint hum",balance:"smooth",air:"pulls to this side",cv:"clicks while turning in"}[f],w:f==="belt"?"It thumped even at low speed. Balance problems don't do that.":f==="balance"?"It's smooth at low speed, so nothing is badly bent or loose.":""}}
  if((id==="fast"||id==="weave")&&(f==="tie"||f==="ball"))return{m:1,s:"Not with a knock or loose steering. A worn joint can come apart. Check it here in the shop."};
  if(id==="circle"){if(f==="belt"||f==="lugs"||f==="tie"||f==="ball")return{m:1,s:"Not until you know what's loose. Check it here in the shop."};const b=f==="cv";return{m:2,k:"circle"+(b?"+":"-"),fx:b?"click":"",s:b?"Slow, tight circles in an empty lot. Click, click, click. You look behind the wheel: the rubber boot is split, and there's grease everywhere.":"Slow, tight circles in an empty lot. Quiet both ways.",n:b?"Clicks in tight turns, split boot":"Tight circles: quiet",w:b?"Clicking under a tight turn, plus a split boot, is a worn outer axle joint.":"No clicking in tight turns, so the axle joints sound healthy."}}
  if((id==="fast"||id==="weave")&&f==="air")return{m:1,s:"Not on a tire that might be soft. Heat builds up and it can blow out. Check it here first."};
  if(id==="fast"){if(f==="belt"||f==="lugs")return{m:1,k:"fast",s:"Not with that wobble. It isn't safe to go faster. Find it here in the shop."};
   return{m:4,k:"fast"+(f==="balance"?"+":""),fx:{balance:"shake",bearing:"hum"}[f],s:{balance:"At 60 the steering wheel starts to shake. Above and below that, it fades.",bearing:"The hum is now a loud drone.",cv:"Steady and smooth at 60."}[f],n:"60 mph: "+{balance:"steering wheel shakes",bearing:"loud hum",cv:"smooth"}[f],w:f==="balance"?"A shake in one narrow speed band is the classic sign of a wheel out of balance.":f==="bearing"?"The hum grew with speed, so it's something that turns with the wheels.":""}}
  if(id==="weave"){if(f==="belt"||f==="lugs")return{m:1,s:"Not with that wobble. Check it here in the shop."};const b=f==="bearing";return{m:3,k:"weave"+(b?"+":"-"),fx:b?"hum":"",s:b?"On an empty road, the hum gets louder when the car leans on this side, and fades the other way.":"On an empty road, you swerve gently. The sound doesn't change.",n:b?"Hum changes when swerving":"Swerving changes nothing",w:b?"The hum changed with weight on this wheel. Tire noise wouldn't do that so clearly.":""}}
  const h={tie:"The outer tie rod end is moving in its socket.",ball:"The lower ball joint opens and closes a gap.",bearing:"The joints are still. The whole hub moves."}[f];
  return{m:3,k:"help"+(h?"+":"-"),s:"You rock the wheel while a helper watches. "+(h||"Nothing moves that shouldn't."),n:"Helper: "+({tie:"tie rod end moves",ball:"lower ball joint moves",bearing:"hub moves, joints don't"}[f]||"no loose joints"),w:h?"Watching while someone rocks the wheel shows you exactly which part is loose.":"No joint moved by hand. On a real car, a shop also checks with a pry bar."}},
 use(st,t,p){const f=st.f;
  if(t==="wrench"){if(p!=="nuts")return{s:"The torque wrench is for the lug nuts."};const l=f==="lugs";return{m:2,k:"nuts"+(l?"+":"-"),v:l?st.nut:80,c:l?"lb-ft when it moved":"lb-ft, clicked",fx:"click",s:l?`Wheel on the ground, wrench set to 80. The first nut turns at about ${st.nut}, and so do three more.`:"Wheel on the ground, wrench set to 80. Every nut clicks without moving.",n:l?`Lug nuts loose, about ${st.nut} lb-ft`:"Lug nuts tight at 80 lb-ft",w:l?"The nuts moved long before 80 lb-ft. The wheel was loose on the car.":"All five nuts were tight."}}
  if(t==="gauge"){if(p!=="tread")return{s:"The tire gauge goes on the tire's valve. Tap the tire."};const l=f==="air";return{m:1,k:"air"+(l?"+":"-"),v:st.psi,c:"psi, tire cold",s:`Tire cold, gauge on the valve: ${st.psi} psi.`,n:`Tire pressure ${st.psi} psi`,w:l?`${st.psi} psi is far under the 32 it should have. A soft tire drags and pulls the car to its side.`:`${st.psi} psi is right where a front tire should be.`}}
  const loose=f==="lugs";
  return{m:1,...({top:{k:"top"+(f==="ball"||f==="bearing"||loose?"+":"-"),fx:f==="ball"||loose?"thump":"",s:f==="ball"?"Hands at 12 and 6. Clunk. It rocks.":f==="bearing"?"Hands at 12 and 6. A slight click of play.":loose?"Hands at 12 and 6. The whole wheel shifts on its studs.":"Hands at 12 and 6. Solid.",n:"Top and bottom: "+(f==="ball"?"clunks":f==="bearing"?"slight play":loose?"wheel shifts":"solid"),w:f==="ball"?"Play top to bottom points at a ball joint or a wheel bearing.":f==="bearing"?"A little play top to bottom fits a worn bearing.":loose?"":"No play top to bottom, so the bearing and ball joints feel tight."},
   side:{k:"side"+(f==="tie"||f==="bearing"||loose?"+":"-"),fx:f==="tie"?"click":"",s:f==="tie"?"Hands at 9 and 3. Click, click. It has play.":f==="bearing"?"Hands at 9 and 3. A slight click here too.":loose?"Hands at 9 and 3. The wheel shifts.":"Hands at 9 and 3. Solid.",n:"Left and right: "+(f==="tie"?"clicks":f==="bearing"?"slight play":loose?"wheel shifts":"solid"),w:f==="tie"?"Play left to right, but not top to bottom, points at the steering.":""},
   hub:{k:"spin"+(f==="bearing"?"+":"-"),fx:f==="bearing"?"grind":"",s:f==="bearing"?"You spin it with a hand on the spring. It feels like sand in there.":"It spins smooth and quiet.",n:"Spin: "+(f==="bearing"?"rough and gritty":"smooth"),w:f==="bearing"?"The roughness is the bearing's rollers running on damaged metal.":"It spun smooth, so the bearing is probably fine."},
   tread:{k:"tread"+(f==="belt"?"+":"-"),s:f==="belt"?"You turn it slowly with a glove on. There's a bump, right there.":"You turn it slowly with a glove on. Even all the way around.",n:"Tread: "+(f==="belt"?"a raised bump":"even"),w:f==="belt"?"A bump in the tread means the tire's inner belts have let go. It can blow out.":"The tread was even, so the tire looks sound."},
   nuts:{s:"They look tight, but looks prove nothing. Use the torque wrench."},
   rim:{k:"rim"+(f==="balance"?"+":"-"),s:f==="balance"?"There's a clean rectangle on the rim with old glue on it. Something fell off.":"The weights are all in place and the edge is straight.",n:"Rim: "+(f==="balance"?"clean patch, old glue":"weights in place"),w:f==="balance"?"That clean patch is where a balance weight used to be.":""}}[p])}},
 hints:[["nuts","Before you drive anywhere, check the lug nuts with the torque wrench.",["t:wrench","s:nuts"]],["air","Check the tire pressure too, before you drive it.",["t:gauge","s:tread"],st=>st.f==="air"],["slow","Drive it slowly first. What does it do?",["a:slow"]],
  ["circle","It clicks when turning. Drive some tight circles and listen.",["a:circle"],st=>st.f==="cv"],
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
  if(t==="ohm"){if(p!=="bulb")return{s:st.on?"Never measure ohms on a live circuit. Use ohms on the bulb, with its plug off.":"Ohms are for a part that's unplugged. Try the bulb."};if(st.swapped)return{m:2,v:"0.4",c:"ohms",s:"0.4 ohms. But you swapped them, so this is the bulb from the other side.",n:"Bulb from the other side: 0.4 ohms",w:"This bulb came from the side that worked, so it was always good. It tells you nothing about the first bulb. Go by which side is dark now."};const o=f==="bulb";return{m:2,k:"ohm"+(o?"+":"-"),v:o?"OL":"0.4",c:o?"ohms, open":"ohms",s:o?"OL. The meter sees no path through the bulb.":"0.4 ohms. There's a path through the bulb.",n:`Bulb: ${o?"open":"0.4 ohms"}`,w:o?"OL means the wire inside the bulb is broken. The bulb is dead.":"A low number means the wire inside the bulb is whole. The bulb is good, so look somewhere else."}}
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
  ["filter","The top is dry. Check the oil filter.",["t:uv","g:side","s:filter"]],["seam","Next, the pan seam.",["t:uv","g:pan","s:seam"]],["bolt","Last one: the drain bolt.",["t:uv","g:pan","s:bolt"]]]},
/* ------------------------------------------------------------------ battery keeps dying */
charge:{name:"Battery drain and charging",par:13,old:true,
 scenes:{drive:{img:"drive",tab:"Front of the engine",alt:"Engine from the front: drive belt, power steering pump, and the alternator below it",spots:[["belt",11,48,"Belt"],["alt",36,90,"Alternator"]]},
  bat:{img:"bat",tab:"Battery",alt:"Accord battery from above, both clamps fitted",spots:[["posts",18,37,"Battery posts"],["neg",78,37,"Negative cable"]]}},
 tools:[["hand","Eyes"],["volt","Meter: volts"],["amp","Meter: amps"],["load","Battery tester"]],
 acts:()=>[["on","Start the engine"],["off","Shut it off"],["fuses","Pull fuses one by one"]],
 start:"You charged the battery overnight, so it starts for now.",
 faults:{
  alt:{name:"Weak alternator",fix:"alt",says:["I put in a new battery, and it's dead again.","The headlights get dim at stop lights."],need:[["run+","belt-"]],
   tell:"Measure the battery with the engine running at 2,000 rpm. If it never climbs above about 13.5 volts and the belt is good, suspect the alternator. On a real car, switch on the headlights and rear defroster and measure again before you buy one."},
  belt:{name:"Slipping drive belt",fix:"belt",says:["It squeals when I start it, and the battery light flickers.","It screeches in the rain, and the battery keeps dying."],need:[["run+","belt+"]],
   tell:"Low charging volts can be the belt, not the alternator. Look at the belt first. Cracks, or a tensioner pointer outside its marks, means the belt is due."},
  drain:{name:"Something draining it overnight",fix:"drain",says:["It's fine if I drive it every day. Two days parked and it's dead.","It died at the airport. The shop says the battery and alternator are good."],need:[["amps+","fuses+"]],
   tell:"Charging is good and the battery is good, so something stays awake. Measure the draw with everything asleep, then pull fuses until it drops. That fuse names the circuit."},
  batt:{name:"Battery that won't hold a charge",fix:"batt",says:["I charge it at night, and it's weak by lunch.","It's six years old, and it hates cold mornings."],need:[["load+","run-"]],
   tell:"It charges at a healthy voltage, and nothing drains it, but it fails a load test. Many parts stores test batteries for free."}},
 repairs:[["alt","Replace the alternator",320],["belt","Replace the drive belt",35],["drain","Fix the trunk light that stays on",15],["batt","Replace the battery",180],["start","Replace the starter",280],["fusebox","Replace the fuse box",240]],
 make:(f,r)=>({run:false,V:(f==="alt"?R(11.9,12.4,r):f==="belt"?R(12.6,13.1,r):R(14,14.5,r)).toFixed(1),rest:R(12.4,12.6,r).toFixed(1),ma:f==="drain"?RI(280,460,r):RI(18,34,r)}),
 act(st,id,has){const f=st.f;
  if(id==="on"||id==="off"){const go=id==="on";if(st.run===go)return{s:go?"It's already running at 2,000 rpm.":"It's already off."};st.run=go;return{m:1,s:st.run?(has("amps")?"Meter out, cable back on tight. ":"")+(f==="belt"?"It starts with a long squeal. A helper holds it at 2,000 rpm, parked outside.":"It starts. A helper holds it at 2,000 rpm, parked outside. Keep clear of the belt and fans."):"Engine off, key out.",n:st.run&&f==="belt"?"Squeals at start-up":undefined}}
  if(!has("amps"))return{s:"Pull fuses while you watch the amp reading. Measure the draw first, or you won't see it drop."};
  if(st.run)return{s:"Shut the engine off first. This test is about what happens when it's parked."};
  const d=f==="drain";return{m:6,k:"fuses"+(d?"+":"-"),v:d?RI(20,30,()=>.5):st.ma,c:"milliamps, all fuses tried",s:d?`One at a time, each back in its own slot. At interior fuse 6, the inside lights, the draw drops from ${st.ma} to 25. The trunk light never shuts off.`:"One at a time. The reading barely changes with any of them.",n:d?"Draw drops at the interior light fuse":"No fuse changes the draw",w:d?"The draw fell when the interior light fuse came out, so the drain is on that circuit. It was the trunk light.":"No single circuit was draining it."}},
 use(st,t,p){const f=st.f;
  if(t==="volt"){if(p!=="posts")return{s:"Measure right on the two battery posts. That's what counts."};
   if(!st.run)return{m:1,k:"rest",v:st.rest,c:"volts, engine off",s:`${st.rest} volts at rest. It's charged. Now see what it reads with the engine running.`,n:`At rest: ${st.rest} V`,w:""};
   const low=+st.V<13.5;return{m:2,k:"run"+(low?"+":"-"),v:st.V,c:"volts, at 2,000 rpm",s:`${st.V} volts with the engine at 2,000 rpm.`,n:`Running: ${st.V} V`,w:low?`${st.V} volts while running is too low. A healthy one makes about 13.5 to 15. So the battery isn't being filled back up.`:`${st.V} volts while running is healthy, so the alternator and belt are doing their job.`}}
  if(t==="amp"){if(p!=="neg")return{s:"The amp meter goes in line with the negative cable. Never across the two posts. That's a dead short."};
   if(st.run)return{bad:1,s:"STOP. Never put an amp meter in line with the engine running. It can burn up the meter. Shut the engine off."};
   const d=f==="drain";return{m:5,k:"amps"+(d?"+":"-"),v:st.ma,c:"milliamps, asleep",s:`Everything off, door latches closed, red lead in the 10 amp jack. The meter goes between the negative post and its cable. You wait half an hour for it all to sleep. ${st.ma} milliamps.`,n:`Parked draw: ${st.ma} mA`,w:d?`${st.ma} milliamps is a lot for a sleeping car. Under about 50 is normal.`:`${st.ma} milliamps is normal for a sleeping car. Nothing is draining it.`}}
  if(t==="load"){if(p!=="posts")return{s:"The tester clips onto the two battery posts."};if(st.run)return{s:"Shut the engine off first."};const b=f==="batt";return{m:2,k:"load"+(b?"+":"-"),v:b?"FAIL":"PASS",c:"battery test",s:b?"The tester says replace. It has the volts, but not the muscle.":"The tester says the battery is good.",n:`Battery test: ${b?"fails":"passes"}`,w:b?"A charged battery that fails a load test is worn out inside.":"The battery passed, so it isn't the weak link."}}
  return{m:1,...({belt:st.run?{s:"Hands and sleeves away while it runs. Shut it off to look closely."}:{k:"belt"+(f==="belt"?"+":"-"),s:f==="belt"?"Shiny, with cracks across the ribs. The tensioner's pointer sits outside its marks.":"The ribs are even and dull black. The tensioner's pointer sits between its marks.",n:`Belt: ${f==="belt"?"cracked and shiny":"looks good"}`,w:f==="belt"?"A shiny, cracked belt slips, so the alternator doesn't spin fast enough to charge.":"The belt is good, so it isn't slipping."},
   alt:{s:"You can't see a bad alternator. Measure at the battery with the engine running."},posts:{s:"Clean and tight. Good place for the meter."},neg:{s:"Clean and tight. This is where an amp meter goes in line."}}[p])}},
 hints:[["run","Start it, then measure volts on the battery posts. Is it charging?",["a:on","t:volt","g:bat","s:posts"]],
  ["belt","It isn't charging enough. Shut it off and look at the belt before you blame the alternator.",["a:off","t:hand","g:drive","s:belt"],st=>["alt","belt"].includes(st.f)],
  ["load","It charges fine. Shut it off and test the battery itself.",["a:off","t:load","g:bat","s:posts"],st=>["drain","batt"].includes(st.f)],
  ["amps","The battery is good too. So what's awake while it's parked? Put the amp meter in line with the negative cable.",["t:amp","g:bat","s:neg"],st=>st.f==="drain"],
  ["fuses","Something is awake. Pull fuses one at a time until the number drops.",["a:fuses"],st=>st.f==="drain"]]},
/* ------------------------------------------------------------------ power steering */
steer:{name:"Power steering",par:9,old:true,
 scenes:{drive:{img:"drive",tab:"Front of the engine",alt:"Power steering pump, its hoses and the drive belt",spots:[["pump",26,53,"Pump"],["belt",9,40,"Belt"],["press",23,19,"High-pressure hose"],["feed",13,67,"Feed hose"]]}},
 tools:[["hand","Flashlight"],["listen","Listening rod"],["drip","Drop of fluid"]],
 acts:()=>[["turn","Turn the wheel side to side"],["fluid","Check the fluid"]],
 start:"It's parked outside with the hood up.",
 faults:{
  hose:{name:"Leaking high-pressure hose",fix:"hose",says:["The wheel got heavy, and there's a puddle under the front.","I keep topping up the steering fluid. I also smell something burning."],need:[["fluid+","press+"]],
   tell:"Low fluid means a leak. Follow the wet trail up to the highest wet spot. This fluid can catch fire on hot exhaust, so don't just keep topping it up. Use Honda power steering fluid, never transmission fluid."},
  air:{name:"Pump sucking air",fix:"seal",says:["It whines like a sick cat when I turn, worst when it's cold.","A shop wants to sell me a pump. It whines when I park."],need:[["fluid0","feed+"]],
   tell:"Bubbles in the fluid mean air is getting in on the feed side. It doesn't leak out, because that side sucks. A small rubber ring at the pump's inlet is a cheap thing to try before buying a pump."},
  pump:{name:"Worn steering pump",fix:"pump",says:["It groans all the time, and the wheel is heavy at slow speed.","The noise gets louder when I turn. The fluid is full."],need:[["fluid-","pump+"]],
   tell:"The fluid is full and clear, and the belt is good, but the pump itself growls. Only then is it the pump."},
  belt:{name:"Belt slipping when you turn",fix:"belt",says:["It screeches when I turn all the way to park.","There's a loud squeal at full lock, then it stops."],need:[["turn","belt+"]],
   tell:"A squeal is rubber slipping. A whine or groan is fluid or the pump. The same belt also turns the alternator, so fix it soon."}},
 repairs:[["hose","Replace the high-pressure hose",90],["seal","Replace the rubber ring at the pump inlet",5],["pump","Replace the steering pump",190],["belt","Replace the drive belt",35],["rack","Replace the steering rack",650],["fluid","Just top up the fluid",10]],
 make:()=>({}),
 act(st,id,has){const f=st.f;
  if(id==="turn"){if(!has("fluid"))return{s:"Check the fluid first. Running the pump low on fluid can ruin it."};return{m:2,k:"turn",fx:{belt:"grind",air:"hum",pump:"grind",hose:"hum"}[f],s:{hose:"The wheel is heavy, and it moans as you turn.",air:"A high whine that rises with the engine. The wheel still turns easily.",pump:"A low growl the whole time, worse when you turn. The wheel feels heavy.",belt:"Near full lock it lets out a loud screech. The rest of the way is quiet."}[f]+" You don't hold it at full lock, because that can hurt the pump.",n:"Turning: "+{hose:"heavy, moans",air:"high whine",pump:"growls, heavy",belt:"screech at full lock"}[f],w:f==="belt"?"A screech only at full lock is the belt slipping when the pump works hardest.":"A moan or whine when turning comes from the fluid or the pump, not the belt."}}
  return{m:1,k:"fluid"+{hose:"+",air:"0",pump:"-",belt:"-"}[f],s:"Engine off. "+{hose:"The fluid is well below the lower mark.",air:"The level is fine, but the fluid is cloudy and full of tiny bubbles.",pump:"Full, clear, no bubbles.",belt:"Full, clear, no bubbles."}[f],n:"Fluid: "+{hose:"low",air:"full of bubbles",pump:"full and clear",belt:"full and clear"}[f],w:{hose:"It was low. Steering fluid doesn't get used up, so it leaked out.",air:"Bubbles mean the pump is pulling in air with the fluid. That's what whines.",pump:"The fluid is full and clear, so the noise isn't air or low fluid.",belt:"The fluid is full and clear, so the noise isn't air or low fluid."}[f]}},
 use(st,t,p){const f=st.f;
  if(t==="listen"){if(p!=="pump")return{s:"Hold the rod on the pump body. Keep sleeves and hair away from the belt."};const b=f==="pump";return{m:2,k:"pump"+(b?"+":"-"),fx:b?"grind":"",s:b?"Engine running, sleeves clear of the belt. Inside the pump it sounds like marbles.":"Engine running, sleeves clear of the belt. The pump itself just whirs.",n:`Pump: ${b?"grinding inside":"smooth inside"}`,w:b?"The grinding came from inside the pump. Its bearings or vanes are worn.":"The pump sounded smooth inside."}}
  if(t==="drip"){if(p!=="feed")return{s:"This trick is for the feed side, where the pump sucks. Try the feed hose."};const a=f==="air";return{m:2,k:"feed"+(a?"+":"-"),s:a?"Engine off: a few drops go on the joint where the feed hose meets the pump, none on the belt. Hands clear, then a helper starts it. The whine stops for a moment.":"Engine off: a few drops go on the feed joint, none on the belt. Hands clear, then a helper starts it. The sound doesn't change.",n:`Drops on feed joint: ${a?"whine stops":"no change"}`,w:a?"The drops sealed the gap for a moment and the whine stopped. Air was getting in right there.":"Sealing the feed joint changed nothing, so no air gets in there."}}
  return{m:1,...({pump:{s:"You can't see wear from outside. Use the listening rod."},belt:{k:"belt"+(f==="belt"?"+":"-"),s:"Engine off. "+(f==="belt"?"The belt is shiny as glass, with cracks across the ribs.":"The belt is dull black, with no cracks."),n:`Belt: ${f==="belt"?"shiny and cracked":"looks good"}`,w:f==="belt"?"A shiny belt has been slipping.":"The belt looks good."},
   press:{k:"press"+(f==="hose"?"+":"-"),s:"Engine off. "+(f==="hose"?"The metal collar on the hose is wet, and it runs down onto the pump.":"The hose and its collar are dry."),n:`High-pressure hose: ${f==="hose"?"wet at the collar":"dry"}`,w:f==="hose"?"The collar was the highest wet spot, so that's where the fluid gets out.":"The high-pressure hose is dry."},
   feed:{s:"Dry on the outside. This side sucks, so it can let air in without leaking a drop."}}[p])}},
 hints:[["fluid","Check the fluid. Low? Bubbly? Or full and clear?",["a:fluid"]],["turn","Turn the wheel and listen. Is it a screech, a whine or a growl?",["a:turn"]],
  ["press","It's low, so it leaks. Shine your light on the high-pressure hose.",["t:hand","s:press"],st=>st.f==="hose"],
  ["feed","Bubbles mean air is getting in. Put a drop of fluid on the feed hose joint and listen.",["t:drip","s:feed"],st=>st.f==="air"],
  ["belt","The fluid is fine. Look at the belt.",["t:hand","s:belt"],st=>["pump","belt"].includes(st.f)],
  ["pump","The belt is good and the fluid is good. Listen to the pump.",["t:listen","s:pump"],st=>st.f==="pump"]]},
/* ------------------------------------------------------------------ heat and A/C */
air:{name:"Heat and A/C",par:12,old:true,
 scenes:{vent:{img:"vent",tab:"Dash",alt:"Passenger's side dash with a vent and the glove box",spots:[["vent",78,53,"Vent"],["glove",32,66,"Glove box"]]},
  blower:{img:"blower",tab:"Glove box",alt:"Behind the glove box: the cabin filter tray, the fan below it, and wiring",spots:[["tray",44,42,"Cabin filter"],["motor",62,60,"Fan"],["yellow",3,25,"Yellow plug"]]},
  ports:{img:"ports",tab:"A/C lines",alt:"A/C lines and service ports at the back of the engine bay",spots:[["port",38,53,"Service ports"],["line",20,58,"A/C hose"]]},
  box:{img:"filter",tab:"Fuse box",alt:"Under-hood fuse box, at the back of the engine bay",spots:[["fuse",76,30,"Fuse 21, heater fan"]]},
  cap:{img:"cool",tab:"Coolant",alt:"Radiator cap and coolant tank",spots:[["cap",5,77,"Cap"]]}},
 tools:[["hand","Hands"],["volt","Meter: volts"],["uv","UV light"]],
 acts:st=>[["fan","Fan on high"],["cold","Run the A/C"],["hot","Run the heat"],["rest","Let it cool down"]],
 start:"The glove box is lowered, so you can see behind it. Yellow plugs there belong to the airbags. Leave them alone.",
 faults:{
  filter:{name:"Clogged cabin filter",fix:"filter",says:["Barely any air comes out, even on high.","It smells like a wet dog, and the vents are weak."],need:[["fan+","tray+"]],
   tell:"You hear the fan working, but little air comes out. Check the cabin filter behind the glove box. It takes about ten minutes, and it's a cheap fix."},
  motor:{name:"Dead heater fan",fix:"motor",says:["Nothing blows at all. The A/C light comes on, though.","The fan used to cut in and out. Now it's silent."],need:[["fan0","plug+"]],
   tell:"No air and no sound. If power reaches the fan's plug and the fan sits still, it's the fan. No power means go back to the fuse. On a real car, check the ground and the fan's speed control too."},
  fuse:{name:"Blown heater fan fuse",fix:"fuse",says:["The vents just quit, all at once.","No heat, no air, no sound. It worked this morning."],need:[["fuse+"]],
   tell:"No power at the fan, so check its fuse under the hood: number 21, 40 amps. Replace it with the same size. If it blows again, the fan may be dragging or the wiring shorted. If the fuse is good but no power gets there, look at the relay."},
  gas:{name:"A/C refrigerant leak",fix:"gas",says:["The A/C blows, but it's not cold anymore.","It gets a little less cold every summer."],need:[["cold+","dye+"]],
   tell:"Strong air that isn't cold usually means low refrigerant, and that means a leak. Dye shows you where. A shop has to recover and refill it: 25 to 27 ounces of R-134a on this car."},
  cool:{name:"No heat, low coolant",fix:"cool",says:["The heater blows cold, even after a long drive.","I get heat while I'm driving, then it goes cold at lights."],need:[["hot+","level+"]],
   tell:"The heater runs on hot coolant. When the level drops, the heater goes cold first. That's an early warning, so check the coolant before the engine overheats. Then find the leak."}},
 repairs:[["filter","Replace the cabin filter",15],["motor","Replace the heater fan",70],["fuse","Replace fuse 21",3],["gas","Have a shop fix the leak and refill it",240],["cool","Fill the coolant and fix the leak",30],["comp","Replace the A/C compressor",480]],
 make:(f,r)=>({hot:false,ac:f==="gas"?RI(66,74,r):RI(40,47,r),ht:f==="cool"?RI(68,76,r):RI(125,138,r),V:R(12.1,12.5,r).toFixed(1)}),
 act(st,id){const f=st.f,dead=f==="motor"||f==="fuse",weak=f==="filter";
  if(id==="rest"){if(!st.hot)return{s:"It's already cold. Safe to open the cap."};st.hot=false;return{m:6,s:"You left it alone until everything was cold. Now it's safe to open the cap."}}
  if(id==="fan")return{m:1,k:"fan"+(dead?"0":weak?"+":"-"),fx:dead?"":"hum",s:dead?"Silence. Nothing comes out of any vent.":weak?"You hear the fan roaring, but only a breath of air comes out.":"Strong air from every vent.",n:"Fan on high: "+(dead?"silent, no air":weak?"loud, little air":"strong air"),w:dead?"No sound and no air means the fan isn't turning. That's an electrical problem.":weak?"The fan works, but the air can't get through. Something is blocking it.":"The fan and the filter are fine, so the problem is temperature, not air."};
  st.hot=true;if(dead)return{m:2,s:"Nothing blows, so you can't feel hot or cold. Fix the air first."};
  const h=id==="hot",v=h?st.ht:st.ac,b=h?f==="cool":f==="gas";
  return{m:4,k:id+(b?"+":"-"),v,c:"\u00b0F at the vent",s:`Ten minutes ${h?"on full heat, engine warm":"with the A/C on full"}. A thermometer in the vent reads ${v}\u00b0F.${weak?" There's hardly any air, though.":""}`,n:`${h?"Heat":"A/C"}: ${v}\u00b0F`,w:h?(b?"The engine was warm, but the heater stayed cool. Hot coolant isn't getting to it.":"The heater gets hot, so coolant is flowing through it."):(b?`${v}\u00b0F isn't cold. Low refrigerant is common, but a bad compressor or its fuse can do this too. So look for a leak before you decide.`:"The A/C gets cold, so it has refrigerant.")}},
 use(st,t,p){const f=st.f;
  if(p==="yellow")return t==="hand"?{s:"Yellow means airbag. Look, but don't unplug it, push on it or test it."}:{bad:1,s:"STOP. That yellow plug is part of the airbag system. Testing it can set off an airbag. Leave airbag wiring to a pro."};
  if(p==="cap"){if(t!=="hand")return{s:"Just look at the coolant with your eyes here."};if(st.hot)return{bad:1,s:"STOP. That cap is holding back scalding coolant. It sprays, and you jump clear. Never open it hot. Let it cool down first."};const l=f==="cool";return{m:1,k:"level"+(l?"+":"-"),s:l?"Cold, so it's safe. The coolant is way below the neck.":"Cold, so it's safe. Coolant is right up to the neck.",n:`Coolant: ${l?"low":"full"}`,w:l?"With the coolant this low, air sits in the heater instead of hot coolant.":"The coolant is full."}}
  if(t==="volt"){if(p==="motor"){const o=f==="fuse";return{m:2,k:"plug"+(o?"-":"+"),v:o?"0.0":st.V,c:"volts at the fan plug",s:`Fan switched to high. ${o?"0.0":st.V} volts at the fan's plug.`,n:`Fan plug: ${o?"0.0":st.V} V`,w:o?"No power reaches the fan. Go back toward the fuse.":"Power reaches the fan, so the fuse and the feed are good. The ground and speed control are the last things to check before you buy a fan."}}
   if(p==="fuse"){const o=f==="fuse";return{m:2,k:"fuse"+(o?"+":"-"),v:o?"0.0":st.V,c:"volts, far side of fuse",s:o?`${st.V} volts on one side of the fuse. 0.0 on the other.`:`${st.V} volts on both sides of the fuse.`,n:o?"Fuse 21: power on one side only":"Fuse 21: good",w:o?"Power went in and didn't come out. The fuse is blown.":"Fuse 21 is good."}}
   return{s:"The meter needs a plug or a fuse. Try the fan plug or the fuse box."}}
  if(t==="uv"){if(p!=="port"&&p!=="line")return{s:"The dye is in the A/C system. Look at the A/C lines."};const g=f==="gas"&&p==="line";return{m:2,k:p==="line"?"dye"+(g?"+":"-"):undefined,glow:g,s:g?"Bright green at the hose joint.":p==="port"?"No glow at the ports.":"No glow anywhere on the hose.",n:g?"Dye glows at the A/C hose":p==="line"?"No dye at the A/C hose":"No dye at the ports",w:g?"Dye glowed at the hose joint. Refrigerant carries it out, so that's the leak.":""}}
  return{m:1,...({vent:{s:"The vent opens and closes fine. Run the fan and feel what comes out."},glove:{s:"It hangs down out of the way. The filter and fan are behind it."},
   tray:{k:"tray"+(f==="filter"?"+":"-"),s:f==="filter"?"You slide out the filter. It's gray fuzz, leaves and a dead moth.":"You slide out the filter. It's a bit dusty, and light shines through.",n:`Cabin filter: ${f==="filter"?"packed solid":"clean enough"}`,w:f==="filter"?"Air can't get through that filter, no matter how fast the fan spins.":"The filter isn't blocking anything."},
   motor:{s:"That's the fan. Its plug is hard to see from here, but it's on tight. Measure it to see if power gets here."},port:{s:"Leave the caps on. The gas behind them is under pressure and can freeze skin."},line:{s:"A little oily, maybe. Use the UV light to be sure."},fuse:{s:"You can't always see a blown fuse. Use the meter on both sides."}}[p])}},
 hints:[["fan","Turn the fan to high. Is it strong, weak or silent? That splits the problem in three.",["a:fan"]],
  ["tray","The fan is loud but the air is weak. Look at the cabin filter behind the glove box.",["t:hand","g:blower","s:tray"],st=>st.f==="filter"],
  ["plug","Silent means it's electrical. Measure volts at the fan's plug.",["t:volt","g:blower","s:motor"],st=>["motor","fuse"].includes(st.f)],
  ["fuse","No power at the fan. Measure fuse 21 under the hood.",["t:volt","g:box","s:fuse"],st=>st.f==="fuse"],
  ["cold","The air is strong, so check temperature. Run the A/C.",["a:cold"],st=>["gas","cool"].includes(st.f)],
  ["dye","It isn't cold. Look for leaking dye with the UV light on the A/C hose.",["t:uv","g:ports","s:line"],st=>st.f==="gas"],
  ["hot","The A/C is cold. Now try the heat.",["a:hot"],st=>st.f==="cool"],
  ["level","The heater is cold. It runs on coolant, so let it cool down, then check the level.",["a:rest","t:hand","g:cap","s:cap"],st=>st.f==="cool"]]},
/* ------------------------------------------------------------------ rear lights */
rear:{name:"Brake lights and signals",par:8,
 scenes:{rear:{img:"rear",tab:"Behind the car",alt:"Back of a white Accord: both tail lights and the center brake light",spots:[["left",5,42,"Left side"],["mid",50,28,"Center"],["right",92,47,"Right side"]]},
  tail:{img:"tail",tab:"Inside the trunk",alt:"Back of the left tail light seen from inside the trunk, with its wiring",spots:[["sock",12,20,"Socket"],["plug",31,17,"Plug"]]},
  tbulb:{img:"tbulb",tab:"Bulb",alt:"A tail light bulb being pulled from its socket",spots:[["bulb",32,66,"Bulb"]]},
  box:{img:"filter",tab:"Fuse box",alt:"Under-hood fuse box, at the back of the engine bay",spots:[["fuse",76,30,"Fuse 13"]]}},
 tools:[["hand","Eyes"],["volt","Meter: volts"],["ohm","Meter: ohms"]],
 acts:()=>[["press","Helper presses the brake"],["signal","Left signal on"],["horn","Honk the horn"],["dash","Look above the brake pedal"]],
 start:"The trunk trim is pulled back on the left side.",
 faults:{
  bulb:{name:"Burned-out brake light bulb",fix:"bulb",says:["I got pulled over. One brake light is out.","My neighbor says my left brake light is dead."],need:[["press+","ohm+"]],
   tell:"One side dark means the problem is on that side only. Test the bulb first. It's the cheapest part and the most common cause."},
  sock:{name:"Corroded bulb socket",fix:"sock",says:["I changed the bulb, and that brake light is still out.","One brake light works when I slap the trunk."],need:[["press+","sock+"]],
   tell:"The bulb is good and power reaches the plug, but green crust in the socket keeps them apart. Clean it or replace the socket, then find out how water got in."},
  turn:{name:"Dead turn signal bulb",fix:"turn",says:["My left blinker goes crazy fast.","The blinker clicks double speed on one side."],need:[["signal+","ohm+"]],
   tell:"A blinker that suddenly goes fast is the car telling you a bulb on that side is out. Walk around and find the dark one."},
  sw:{name:"Bad brake light switch",fix:"sw",says:["None of my brake lights work. A trucker told me.","I got rear-ended. They said my brake lights never came on."],need:[["press0","dash+"]],
   tell:"All three dark at once is never three bulbs. The horn shares fuse 13 with the brake lights, so if the horn works, the fuse is good. Next is the switch above the pedal. The car may also refuse to shift out of Park. Don't drive with no brake lights."},
  pad:{name:"Missing brake pedal pad",fix:"pad",says:["My brake lights stay on all night and kill the battery.","I found bits of plastic under the pedal."],need:[["press-","dash+"]],
   tell:"Brake lights that never go off: look above the pedal. A small plastic pad on the pedal pushes the switch in. When it crumbles, the switch thinks you're always braking."},
  fuse:{name:"Blown fuse 13",fix:"fuse",says:["No brake lights, and now the horn quit too.","It failed inspection for brake lights. The horn is dead too."],need:[["press0","horn+"],["fuse+"]],
   tell:"When two things die together, look for what they share. The horn and brake lights share fuse 13 under the hood, 20 amps. If a new one blows, there's a short to find. Don't drive with no brake lights."}},
 repairs:[["bulb","Replace the brake light bulb",5],["sock","Replace the bulb socket",15],["turn","Replace the turn signal bulb",5],["sw","Replace the brake light switch",20],["pad","Replace the pedal pad",4],["fuse","Replace fuse 13",1]],
 make:(f,r)=>({V:R(12.1,12.5,r).toFixed(1)}),
 act(st,id){const f=st.f;
  if(id==="press"){const all=f==="sw"||f==="fuse",one=f==="bulb"||f==="sock",on=f==="pad";return{m:1,k:"press"+(all?"0":one?"+":on?"-":""),lit:all?[]:one?["mid","right"]:["left","mid","right"],s:all?"You stand behind the car. Nothing. All three stay dark.":one?"You stand behind the car. Right and center light up. The left stays dark.":on?"All three are on. Your helper lets go of the pedal, and they stay on.":"All three brake lights come on, and go off when they let go.",n:"Brake lights: "+(all?"all three dark":one?"left one dark":on?"stuck on":"all work"),
   w:all?"All three were dark, so the problem is something they share: a fuse, the switch or the feed.":one?"Only the left one was dark, so the switch and fuse are fine. The trouble is on that side.":on?"The lights stayed on with nobody on the pedal, so the switch never gets pushed in.":"The brake lights work, so leave them alone."}}
  if(id==="signal"){const b=f==="turn";return{m:1,k:"signal"+(b?"+":"-"),lit:b?[]:["left"],s:b?"It clicks twice as fast as normal. The front blinks, but the left rear stays dark.":"It blinks at normal speed, front and rear.",n:`Left signal: ${b?"fast, rear one dark":"normal"}`,w:b?"Fast blinking means a dead bulb on that side, and the rear one was dark.":"The turn signal works, so leave it alone."}}
  if(id==="horn"){const b=f==="fuse";return{m:1,k:"horn"+(b?"+":"-"),fx:b?"":"hum",s:b?"Nothing. The horn is dead too.":"Honk. The horn works.",n:`Horn: ${b?"dead":"works"}`,w:b?"The horn and the brake lights share fuse 13. Both being dead points right at it.":f==="sw"?"The horn worked, and it shares fuse 13 with the brake lights. So the fuse is good.":""}}
  const b=f==="sw"||f==="pad";return{m:3,k:"dash"+(b?"+":"-"),v:f==="sw"?"0.0":undefined,c:"volts leaving the switch",s:"You lie down with a flashlight and keep away from anything yellow, because that's airbag wiring. "+(f==="sw"?`The pedal moves away from the switch as it should. ${st.V} volts goes into the switch, and none comes out.`:f==="pad"?"There's a hole in the pedal where a small plastic pad should be. The switch's tip pokes right through it.":f==="fuse"?"The pedal and the switch look fine, but no power gets to the switch.":"The pedal pushes the switch the way it should."),n:"Pedal switch: "+(f==="sw"?"power in, none out":f==="pad"?"plastic pad is gone":f==="fuse"?"no power gets to it":"works"),w:f==="sw"?"Power went into the switch and never came out, even with the pedal down. The switch is dead.":f==="pad"?"With the pad gone, nothing pushes the switch in, so the lights stay on.":""}},
 use(st,t,p){const f=st.f;
  if(t==="volt"){if(p==="fuse"){const b=f==="fuse";return{m:2,k:"fuse"+(b?"+":"-"),v:b?"0.0":st.V,c:"volts, far side of fuse",s:b?`You find number 13 with the chart in the owner's manual. ${st.V} volts on one side. 0.0 on the other.`:`You find number 13 with the chart in the owner's manual. ${st.V} volts on both sides.`,n:b?"Fuse 13: power on one side only":"Fuse 13: power on both sides",w:b?"Power went in and didn't come out. The fuse is blown.":"Power on both sides means the fuse is good. Look further along."}}
   if(p!=="plug")return{s:"Measure at the plug on the back of the light, or at the fuse."};const dead=f==="sw"||f==="fuse";return{m:2,k:"plug"+(dead?"0":"+"),v:dead?"0.0":st.V,c:"volts at the plug",s:`Your helper holds the brake. ${dead?"0.0":st.V} volts at the plug.`,n:`Plug, brake on: ${dead?"0.0":st.V} V`,w:dead?"No power gets back here. The problem is further forward.":"Power reaches the light, so the switch, fuse and wire are good."}}
  if(t==="ohm"){if(p!=="bulb")return{s:"Ohms are for a part that's out of the car. Try the bulb."};const o=f==="bulb"||f==="turn";return{m:2,k:"ohm"+(o?"+":"-"),v:o?"OL":"0.9",c:o?"ohms, open":"ohms",s:o?`You pull the ${f==="turn"?"amber signal":"brake light"} bulb. OL. The meter sees no path through the part that should light.`:"You pull the bulb. 0.9 ohms, so there's a path through it.",n:`Bulb: ${o?"open":"0.9 ohms"}`,w:o?"OL means the wire inside the bulb is broken.":"The bulb is good."}}
  return{m:1,...({left:{s:"No cracks. No water inside."},mid:{s:"No cracks. Have someone press the brake while you watch."},right:{s:"No cracks. No water inside."},plug:{s:"It clicks on tight."},fuse:{s:"You can't always see a blown fuse. Use the meter on both sides."},bulb:{s:"The glass is a bit dark. That's a clue, not proof. Use the meter on ohms."},
   sock:{k:"sock"+(f==="sock"?"+":"-"),s:f==="sock"?"You twist the bulb out. The metal contacts are covered in green crust.":"You twist the bulb out. The contacts are clean and shiny.",n:`Socket: ${f==="sock"?"green crust":"clean"}`,w:f==="sock"?"Green crust is corrosion. It keeps power from reaching the bulb.":"The socket was clean."}}[p])}},
 hints:[["press","Stand behind the car while a helper presses the brake. One dark, all dark, or stuck on?",["a:press"]],
  ["signal","The brake lights are fine. Try the left turn signal.",["a:signal"],st=>st.f==="turn"],
  ["horn","All dark means something they share. The horn shares their fuse, so honk it.",["a:horn"],st=>["sw","fuse"].includes(st.f)],
  ["dash","Look at the switch above the brake pedal.",["a:dash"],st=>["sw","pad"].includes(st.f)],
  ["ohm","Only one light is out. Test its bulb with the meter on ohms.",["t:ohm","g:tbulb","s:bulb"],st=>["bulb","sock","turn"].includes(st.f)],
  ["sock","The bulb is good. Look inside the socket.",["t:hand","g:tail","s:sock"],st=>st.f==="sock"]]}
};
/* evidence keys: "pads" matches itself; "coil" in a hint counts as done with coil+ or coil- */
const hasKey=(log,k)=>log.some(r=>r.k===k),didKey=(log,k)=>log.some(r=>r.k&&r.k.replace(/[+\-0]$/,"")===k);
const provenIn=(area,f,log)=>AREAS[area].faults[f].need.some(row=>row.every(k=>hasKey(log,k)));
const nextHint=(area,st,log)=>AREAS[area].hints.find(h=>!didKey(log,h[0])&&(!h[3]||h[3](st)));
if(typeof module!=="undefined")module.exports={AREAS,hasKey,didKey,provenIn,nextHint};
