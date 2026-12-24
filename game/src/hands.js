/* ==================== doing the repair with your hands ====================
   HANDS[job] = the moves, in order. s: which step of the repair (repairs.js) the move belongs to. Every number and every
   "what would go wrong" text comes from that step, so there is one copy of each fact. A job that isn't in HANDS shows a photo
   and asks each step (t:"ask").
   t: ask | turn | drag | rub | tap | hold | pump | pour | wiggle | wait | torque.   img, to: photo before and after (site/img/hands/).
   tool: a key of TRAY, or "hand".   at: [x,y,r] in % of the photo width and height (r: % of width).   pts: several of them.   dir: -1 left (loosen), 1 right (tighten).
   way: [dx,dy] which way to pull.   also: other tools that are right too.   bad: {tool:choice or text} a wrong tool that is one of the step's two wrong choices, or needs its own words.
   x: wrong spots [x,y,r,choice or text].   g: the goal, always shown.   h: how, shown on the first run or after "Show me". */
const LUGS=[[45,23],[76,33],[75,66],[46,79],[22,53]];
const lift=s=>[
 {s,t:"pump",img:"jack1",to:"jack2",tool:"jack",at:[58,52,22],n:6,g:"Raise the car",h:"Pick the jack, then tap the photo to pump the handle.",ok:"It's up. Now something has to hold it there."},
 {s,t:"tap",img:"jack2",to:"stand",tool:"stands",at:[50,48,34],bad:{hand:2},g:"Make it safe before you go on",h:"Pick the jack stands and set them under the car.",ok:"The stands hold the car now, not the jack."}];
const loosen=(s,bad)=>({s,t:"turn",img:"lugs",a:1,pts:LUGS,tool:"lug",dir:-1,deg:100,bad,g:"Loosen all five lug nuts",h:"Pick the lug wrench, put it on a nut, and turn it left.",ok:"All five are loose, and still on."});
const wheelOff=s=>({s,t:"drag",img:"wheelin",to:"wheeloff",tool:"hand",at:[62,52,34],way:[0,1],g:"Take the wheel off",h:"Spin the nuts off, then pull the wheel toward you.",ok:"Wheel off. Lay it flat, out of the way."});
const wheelOn=s=>({s,t:"drag",img:"wheeloff",to:"wheelin",tool:"hand",at:[70,72,34],way:[-1,-1],g:"Put the wheel back on",h:"Slide the wheel up onto the studs.",ok:"It's on. Start every nut with your fingers, then snug them in a crisscross."});
const unstand=s=>({s,t:"tap",img:"stand",to:"jack2",tool:"stands",at:[50,48,34],g:"The jack takes the weight, then the stands come out",h:"The jack is holding it. Pick the stands and pull them out.",ok:"Stands out, and nothing is under the car."});
const lower=(s,bad)=>({s,t:"hold",img:"jack2",to:"jack1",tool:"jack",at:[58,52,22],down:1,bad,g:"Let the car down",h:"Pick the jack and hold. Let it down slowly.",ok:"The tire is on the ground, so the wheel can't turn while you pull."});
const pedal=(s,c)=>({s,t:"pump",img:"pedal",a:1,tool:"hand",at:[27,50,24],x:[[74,45,15,c]],n:6,foot:1,g:"Before the car moves, get your brakes back",h:"Press the brake pedal until it feels firm.",ok:"Firm and high. Now it can move."});
const press=s=>[
 {s,t:"tap",img:"piston",tool:"clamp",at:[66,38,19],x:[[52,33,9,"Not on the rubber boot. Tear that and water gets in."],[12,19,9,"That's where a slide pin goes."]],g:"Make room for thicker pads",h:"Set the C-clamp on the round piston.",ok:"The old pad goes between the clamp and the piston."},
 {s,t:"turn",img:"clamp1",to:"clamp2",tool:"clamp",at:[20,76,17],dir:1,deg:900,slow:1,fade:1,v:"",g:"Push the piston back, slowly",h:"Turn the handle right. Slow is right.",ok:"The piston is all the way back."}];
const HANDS={
 battery:[
  {s:0,t:"ask",img:"bat",a:1},
  {s:1,t:"turn",img:"bat",a:1,tool:"wrench",at:[86,35,12],dir:-1,deg:330,x:[[15,37,15,1]],g:"One cable comes off first. Loosen that one",h:"Pick the ratchet. Put it on the negative clamp, on the right, and turn left.",ok:"Loose."},
  {s:1,t:"drag",img:"bat",a:1,to:"neg",tool:"hand",at:[86,36,15],way:[0,-1],x:[[15,37,15,1]],g:"Lift that cable off",h:"Grab the clamp with your hands and pull it straight up.",ok:"Negative is off. Tuck it where it can't spring back."},
  {s:1,t:"drag",img:"posw",to:"pos",tool:"hand",at:[24,46,20],way:[0,-1],g:"Now the positive cable",h:"This one is loose already. Lift the red clamp off.",ok:"Both cables are off."},
  {s:2,t:"tap",img:"neg",tool:"soda",at:[67,50,17],x:[[70,18,18,"Good idea, that one needs it too. Start with the post."]],fx:"fizz",g:"Kill the acid on the post",h:"Pour the baking soda and water on the post.",ok:"The fizz is the soda eating the acid."},
  {s:2,t:"rub",img:"neg",tool:"brush",at:[67,51,15],ry:14,dirt:"crust",g:"Scrub the post to bare metal",h:"Pick the wire brush and scrub back and forth.",ok:"Shiny metal carries the current. Do the other post and both clamps too, then rinse and dry."},
  {s:3,t:"drag",img:"pos",a:.73,to:"posw",tool:"hand",at:[28,28,13],x:[[77,15,13,1]],way:[0,1],g:"One cable goes back on first. Put it on",h:"Positive goes first. It's the post on the left. Push the clamp down onto it.",ok:"It's all the way down on the post."},
  {s:3,t:"turn",img:"posw",tool:"wrench",at:[29,44,13],dir:1,deg:330,g:"Tighten that clamp",h:"Put the ratchet on the positive clamp and turn right.",ok:"Snug. Negative is still off, so nothing could short."},
  {s:4,t:"turn",img:"bat",a:1,tool:"wrench",at:[86,35,12],dir:1,deg:330,x:[[15,37,15,"That one's already on and tight. Do the other one."]],g:"Put the last cable on and tighten it",h:"Put the ratchet on the negative clamp and turn right.",ok:"Snug."},
  {s:4,t:"wiggle",img:"bat",a:1,tool:"hand",pts:[[86,36,15],[15,37,15]],g:"Are they tight enough? Check both by hand",h:"Grab each clamp and try to twist it side to side.",ok:"Neither one turns by hand. That's the test."}],
 pads:[loosen(0,{jack:1}),...lift(0),wheelOff(0),
  {s:1,t:"turn",img:"cal0",tool:"wrench",pts:[[27.1,31,7],[53.7,67,8]],dir:-1,deg:330,x:[[43,47.5,8,1],[46.5,34.5,8,"That's the top one. It stays in, and the caliper swings on it. Undo the lower one."]],pop:1,g:"Free the brake hose's bracket, then the caliper",h:"Undo the small bolt that holds the hose's bracket, then the lower caliper bolt. Turn left.",ok:"Both are out, and the hose has some slack."},
  {s:1,t:"drag",img:"cal0",to:"hub",tool:"hand",at:[72,52,22],way:[0,-1],g:"Swing the caliper out of the way",h:"Grab the caliper and swing it up.",ok:"It hinges on the top bolt. The hose never comes apart."},
  {s:2,t:"ask",img:"hub"},...press(3),{s:4,t:"ask",img:"pad"},{s:5,t:"ask",img:"cal0"},
  {s:5,t:"turn",img:"cal0",tool:"wrench",at:[27.1,31,7],dir:1,deg:330,x:[[53.7,67,8,"That's the caliper bolt. It gets the torque wrench and the number you looked up."],[43,47.5,8,"That's the brake hose. It never came apart."]],g:"Bolt the hose's bracket back on",h:"Put the ratchet on the small bolt that holds the hose's bracket. Turn right.",ok:"It's back on, so the hose can't rub. Look up this bolt's torque too."},wheelOn(6),unstand(6),lower(6),{s:6,t:"torque",img:"lugs",a:1},pedal(7,1)],
 rotor:[loosen(0,{jack:"Loosen the nuts first, while the ground still holds the wheel."}),...lift(0).map(({bad,...b})=>b),wheelOff(0),
  {s:0,t:"turn",img:"cal0",tool:"wrench",pts:[[53.7,67,8],[46.5,34.5,8]],dir:-1,deg:330,x:[[43,47.5,8,"That's the brake hose. Leave it connected, or you'll let air in."]],pop:1,g:"Undo both caliper bolts",h:"Put the ratchet on each caliper bolt and turn left.",ok:"Both bolts are out."},
  {s:0,t:"tap",img:"wheeloff",tool:"wire",at:[42,18,17],bad:{hand:1},g:"The caliper is loose. Hang it somewhere",h:"Pick the wire and tie the caliper up to the spring.",ok:"The wire holds the weight, so the hose doesn't."},
  {s:1,t:"ask",img:"hub"},{s:2,t:"ask",img:"padside"},{s:3,t:"ask",img:"hub"},{s:4,t:"ask",img:"padside"},{s:5,t:"ask",img:"hub"},...press(6),wheelOn(7),unstand(7),lower(7,{torque:2}),{s:7,t:"torque",img:"lugs",a:1},pedal(8,1)],
 plugs:[
  {s:0,t:"ask",img:"coils",a:.75},
  {s:1,t:"drag",img:"coilplug",to:"coilin",tool:"hand",at:[50,46,20],way:[1,0],g:"Unplug the coil",h:"Press the tab, then slide the plug off.",ok:"Unplugged, and the tab isn't broken."},
  {s:1,t:"turn",img:"capon",tool:"wrench",at:[14.3,18.2,9],dir:-1,deg:330,x:[[60,33,12,"That's the oil fill cap."],[12,38,10,"That's the oil dipstick."]],pop:1,g:"Take out the coil's bolt",h:"Put the ratchet on the coil's bolt and turn left.",ok:"One small bolt. Don't drop it."},
  {s:1,t:"drag",img:"coilin",to:"coilup",tool:"hand",at:[36,42,22],way:[0,-1],g:"Take the coil out",h:"Pull it straight up.",ok:"Straight up and out."},
  {s:2,t:"hold",img:"hole",tool:"blow",at:[49,50,20],bad:{plugsock:1},fx:"dust",g:"There's grit down there. Deal with it",h:"Pick the air blower. Hold it on the hole.",ok:"Clean. Now nothing can fall in."},
  {s:3,t:"ask",img:"hole"},
  {s:3,t:"turn",img:"hole",tool:"plugsock",at:[49,51,16],dir:-1,deg:420,g:"Break the old plug loose",h:"Put the spark plug socket down the hole and turn left.",ok:"It's loose."},
  {s:3,t:"drag",img:"plugin",to:"plugout",tool:"plugsock",at:[42,42,20],way:[0,-1],g:"Lift the old plug out",h:"Pull the socket straight up. The rubber holds the plug.",ok:"There it is. The tip tells you how the engine has been burning."},
  {s:4,t:"tap",img:"plugtip",tool:"gapg",at:[47,74,10],x:[[38,38,11,"That's the white ceramic. The gap is at the very tip."],[42,60,9,"Those are the threads. The gap is at the very tip."]],g:"Check the gap on the new plug",h:"Slide the wire gauge into the gap at the tip.",ok:"The wire slides through with a light drag."},
  {s:5,t:"turn",img:"hole",tool:"plugsock",also:["hand"],v:"",at:[49,51,16],dir:1,deg:700,bad:{wrench:1,torque:1},g:"Start the new plug",h:"Put the plug in its socket and turn that with your fingers, no ratchet. Turn right, all the way in.",ok:"It spun in with your fingers, so the threads are straight."},
  {s:6,t:"torque",img:"hole"}],
 wheel:[{s:0,t:"ask",img:"car"},loosen(1,{jack:1}),{s:2,t:"ask",img:"jack2"},
  {s:2,t:"pump",img:"jack1",to:"jack2",tool:"jack",at:[58,52,22],n:6,g:"Raise the car",h:"Pick the jack, then tap the photo to pump the handle.",ok:"High enough. This is a shop's floor jack, at the front center. Your trunk jack goes at the notch by the wheel."},
  {s:3,t:"ask",img:"jack2"},{...wheelOff(4),g:"Take the wheel off"},{s:4,t:"ask",img:"wheeloff"},wheelOn(4),lower(5,{torque:1}),{s:5,t:"torque",img:"lugs",a:1},{s:6,t:"ask",img:"car"}],
 rotation:[loosen(0,{jack:1}),...lift(1).map((b,i)=>i?{...b,bad:{hand:1}}:b),{s:2,t:"ask",img:"wheelin"},{s:3,t:"ask",img:"wheeloff"},wheelOn(4),unstand(4),lower(4),{s:4,t:"torque",img:"lugs",a:1},{s:5,t:"ask",img:"car"}],
 oil:[{s:0,t:"ask",img:"dip1"},
  {s:0,t:"turn",img:"capon",to:"capoff",tool:"hand",at:[60,33,13],dir:-1,deg:200,x:[[12,38,10,"That's the dipstick. It pulls out. You want the cap you pour oil into."]],g:"Open the engine so it can breathe while it drains",h:"Turn the oil fill cap left and lift it off.",ok:"Cap off. Set it where you'll see it."},
  {...lift(1)[0]},{...lift(1)[1],bad:{hand:1,pan:1}},
  {s:2,t:"tap",img:"pan",a:1.08,tool:"pan",at:[54,64,30],g:"Get ready for the mess",h:"Slide the drain pan under the bolt.",ok:"The oil shoots out sideways at first, so leave room."},
  {s:2,t:"turn",img:"pan",a:1.08,tool:"wrench",at:[53.8,60.2,9],dir:-1,deg:420,x:[[57,24,10,"Not that one. Find the single big bolt low on the oil pan."]],pop:1,g:"Drain the oil",h:"Put the ratchet on the drain bolt and turn left.",ok:"Here it comes."},
  {s:2,t:"wait",img:"drain",to:"nobolt",go:"Let it drain",g:"Let it run",ok:"Down to a slow drip."},
  {s:2,t:"turn",img:"filter",tool:"filterw",at:[41,60,14],dir:-1,deg:330,g:"Take the old filter off",h:"Put the filter wrench on the filter and turn left.",ok:"Off. It's full of oil, so keep it upright."},
  {s:2,t:"tap",img:"oldfilter",tool:"hand",at:[53,42,15],g:"One thing to check on the old filter",h:"Tap the old filter and look for its rubber ring.",ok:"The ring came off with it. Nothing is stuck to the engine."},
  {s:3,t:"rub",img:"newfilter",tool:"oilk",at:[42,42,22],ry:10,wet:1,g:"Get the new filter ready",h:"Pick the oil and run your finger around the rubber ring.",ok:"Wet all the way around. Now wipe the engine clean where it seals."},
  {s:3,t:"turn",img:"filter",tool:"hand",at:[41,60,14],dir:1,deg:700,g:"Put the new filter on",h:"Use your hands. Turn it right until it's snug.",ok:"Hand tight. The filter's box says how much more."},
  {s:4,t:"ask",img:"nobolt"},{s:4,t:"torque",img:"pan",a:1.08},
  {s:5,t:"pour",img:"pour",tool:"oilk",at:[50,45,40],g:"Fill it with the right amount",h:"Hold to pour, and let go at 4.4 quarts.",ok:"That's the right amount."},
  {s:6,t:"turn",img:"capoff",to:"capon",tool:"hand",at:[49.7,39.5,13],dir:1,deg:200,g:"Close it up",h:"Put the fill cap back and turn it right.",ok:"Cap on."},
  {s:6,t:"ask",img:"capon"},{s:7,t:"ask",img:"dip1"},
  {s:7,t:"drag",img:"dip1",to:"dip2",tool:"hand",at:[33,45,14],way:[0,-1],g:"Check the level",h:"Pull the orange handle straight up.",ok:"Wipe it, push it all the way in, and pull it again to read it."}],
 airfilter:[{s:0,t:"ask",img:"air0"},
  {s:0,t:"tap",img:"air0",tool:"hand",at:[82,46,19],x:[[82,72,17,"That's the battery."],[16,52,15,"That's the engine cover."],[48,56,13,"That's the rubber tube. Follow it to the box on the end."]],g:"Find the air filter box",h:"Follow the big ribbed tube to the black box.",ok:"That's it. The filter sits inside."},
  {s:1,t:"turn",img:"lid",tool:"driver",at:[80,58,10],dir:-1,deg:420,bad:{hand:"This one's a screw, so use the screwdriver. Clips, you'd pop open by hand."},g:"Free the lid",h:"Put the screwdriver on the lid's screw and turn left.",ok:"That one's loose. Go all the way around the lid and get the rest."},
  {s:1,t:"drag",img:"lid",to:"lidup",tool:"hand",at:[45,35,34],way:[0,-1],g:"Open it",h:"Lift the lid straight up.",ok:"It lifts with no force. If it fights you, you missed one."},
  {s:2,t:"drag",img:"lidup",to:"airout",tool:"hand",at:[67,68,24],way:[0,-1],g:"Take the old filter out",h:"Lift the filter out and look at which side was up.",ok:"See how gray and dirty it is between the folds?"},
  {s:3,t:"ask",img:"airout"},
  {s:4,t:"drag",img:"airout",to:"airnew",tool:"hand",at:[45,45,34],way:[0,1],g:"Fit the new filter",h:"Set the new one down flat in the box.",ok:"Press the rubber edge flat all the way around."},
  {s:4,t:"ask",img:"airnew"}],
 throttle:[{s:0,t:"ask",img:"tube1"},
  {s:1,t:"turn",img:"tube1",tool:"driver",at:[54.5,63.5,11],dir:-1,deg:420,g:"Loosen the clamp on the intake tube",h:"Put the screwdriver on the clamp's screw and turn left.",ok:"Loose. It doesn't have to come all the way out."},
  {s:1,t:"drag",img:"tube1",to:"tube2",tool:"hand",at:[72,38,24],way:[0,-1],g:"Take the tube off",h:"Pull the ribbed tube up and off.",ok:"There's the throttle plate."},
  {s:2,t:"tap",img:"tube2",tool:"tbclean",at:[20,82,17],pic:"rag",x:[[56,62,17,1]],fx:"spray",g:"Use the cleaner",h:"Spray the rag, not the engine.",ok:"Wet rag, dry sensors."},
  {s:3,t:"rub",img:"tube2",tool:"rags",at:[57,62,15],ry:14,dirt:"carbon",bad:{driver:1},g:"Get the black ring off",h:"Pick the rag and wipe the bore gently.",ok:"Clean metal, and no scratches."},
  {s:4,t:"wait",img:"tube2",to:"tube2",go:"Wait 10 minutes",g:"Let the cleaner dry",ok:"Dry."},
  {s:4,t:"drag",img:"tube2",to:"tube1",tool:"hand",at:[70,25,26],way:[0,1],g:"Put the tube back on",h:"Push the tube down over the opening.",ok:"All the way on."},
  {s:4,t:"turn",img:"tube1",tool:"driver",at:[54.5,63.5,11],dir:1,deg:420,g:"Seal it",h:"Turn the clamp's screw right until it's snug.",ok:"Snug. No air sneaks past."},
  {s:5,t:"ask",img:"tube1"}],
 cabin:[{s:0,t:"ask",img:"glove2",a:.8},
  {s:1,t:"drag",img:"glove1",to:"arm",tool:"hand",at:[72,68,20],way:[1,0],g:"Free the arm on the side of the glove box",h:"Slide the end of the arm off its peg.",ok:"The arm is off."},
  {s:1,t:"drag",img:"glove2",a:.8,to:"tray",tool:"hand",at:[50,45,34],way:[0,1],g:"Get the glove box out of the way",h:"Squeeze the sides past the stops and swing it down.",ok:"Now you can see the filter's cover."},
  {s:2,t:"ask",img:"tray",a:1},
  {s:3,t:"tap",img:"tray",a:1,tool:"hand",pts:[[24,45,12],[90,48,12]],g:"Unlock the filter tray",h:"Press the tab on each end of the cover.",ok:"Both tabs are free."},
  {s:3,t:"drag",img:"tab",to:"trayout",tool:"hand",at:[62,48,34],way:[0,1],level:1,g:"Slide the tray out without spilling it",h:"Pull it straight toward you and keep it level.",ok:"All the leaves are still on top."},
  {s:4,t:"ask",img:"arrow",a:1},
  {s:5,t:"drag",img:"arrow",a:1,to:"tray",tool:"hand",at:[50,55,36],way:[0,-1],g:"Put it back in",h:"Slide the tray straight in until it clicks.",ok:"Click. Both sides."},
  {s:5,t:"ask",img:"tray",a:1}],
 highbeam:[{s:0,t:"ask",img:"hbon"},
  {s:1,t:"drag",img:"cover1",to:"cover2",tool:"hand",at:[52,60,22],way:[0,-1],g:"Passenger's side. Make some room",h:"Undo the two fasteners and lift the intake cover out.",ok:"Now your hand fits."},
  {s:2,t:"drag",img:"hbplug1",to:"hbplug2",tool:"hand",at:[42,56,18],way:[0,1],g:"Unplug the bulb",h:"Squeeze the tab and slide the plug down.",ok:"It slid right off. No pulling on wires."},
  {s:3,t:"turn",img:"hbin",to:"hbout",tool:"hand",at:[50,40,16],dir:-1,deg:90,g:"Take the old bulb out",h:"Turn the bulb left a quarter turn.",ok:"Unlocked, and out it comes."},
  {s:4,t:"tap",img:"hbnew",tool:"hand",also:["cloth"],at:[55,49,12],x:[[43,33,13,1]],g:"Pick up the new bulb. Where do you hold it?",h:"Hold it by the plastic base, never the glass.",ok:"Fingers on plastic only."},
  {s:5,t:"turn",img:"hbr1",to:"hbr2",tool:"hand",at:[60,36,16],dir:1,deg:90,g:"Lock the new bulb in",h:"Turn it right a quarter turn.",ok:"Locked."},
  {s:5,t:"tap",img:"hboff",to:"hbon",tool:"hand",at:[40,50,40],g:"Plug it in and test it",h:"Tap the car to switch the lights on.",ok:"Let there be light."}],
 tailbulb:[
  {s:0,t:"drag",img:"trim1",to:"trim2",tool:"hand",at:[30,64,18],way:[1,0],g:"Get behind the light",h:"Pull the trunk trim back at its outside edge.",ok:"There are the sockets."},
  {s:1,t:"turn",img:"sock0",to:"sock1",tool:"hand",at:[44,17,14],dir:-1,deg:90,g:"Unlock the socket",h:"Turn the gray socket left a quarter turn.",ok:"Unlocked."},
  {s:1,t:"drag",img:"sock1",to:"sock2",tool:"hand",at:[40,36,16],way:[1,1],g:"Bring it out where you can see it",h:"Hold the socket, not the wires, and pull it out.",ok:"The bulb came out with it."},
  {s:2,t:"drag",img:"tbulb",tool:"hand",at:[30,64,13],way:[0,1],g:"Take the bulb out of the socket",h:"Pull it straight out. Don't twist.",ok:"It just pulls out."},
  {s:3,t:"ask",img:"sock2"},{s:4,t:"ask",img:"tbulb"},
  {s:5,t:"turn",img:"sock1",to:"sock0",tool:"hand",at:[40,36,16],dir:1,deg:90,g:"New bulb in. Put the socket back",h:"Push it in and turn right a quarter turn.",ok:"Locked in."},
  {s:5,t:"ask",img:"trim2"}]};
if(typeof module!=="undefined")module.exports={HANDS};
