/* ==================== acting like a phone app: back button, safe saves, screen changes ====================
   The page has no addresses, so each screen level gets one history entry. Back goes up one level:
   close the pop-up, step back from a close-up, leave the screen, then Lot. Back on the Lot leaves the game. */
const upBtn=()=>$("#scene .back")||$(".top button");
function depth(){const t=$(".top button"),n=$("dialog[open]")?1:0,tab=$('.nav [aria-current="page"]');
  if(t)return n+(["home","leave"].includes(t.dataset.a)?1:2)+($("#scene .back")?1:0);
  return n+(tab&&tab.dataset.a==="home"?0:1)}
history.scrollRestoration="manual";let hn=(history.state&&history.state.n)||0,skipPop=false;
function syncBack(){if(skipPop)return;const d=depth();while(hn<d)history.pushState({n:++hn},"");if(hn>d){skipPop=true;history.go(d-hn)}}
addEventListener("popstate",e=>{hn=(e.state&&e.state.n)||0;if(skipPop){skipPop=false;return syncBack()}
  const d=$("dialog[open]"),u=upBtn();if(d)d.close();else if(u)u.click();else if(depth())home();scr();syncBack()});
/* a short fade when the screen changes, but not when the same screen redraws after a test */
let last$="";function scr(){const h=$("h1"),k=[$("#scene")?"job":"",($('.nav [aria-current="page"]')||{dataset:{}}).dataset.a,h&&!$("#scene")?h.textContent:""].join("|");if(k===last$)return;last$=k;app.classList.remove("enter");void app.offsetWidth;app.classList.add("enter")}
/* ask the phone to keep the save when it clears space */
let asked=false;document.addEventListener("click",()=>{if(!asked){asked=true;try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist().catch(()=>{})}catch(e){}}scr();syncBack()});
/* a car saved by an older version, or a damaged save, must never leave a dead screen: drop that car, keep everything else */
function carOK(j){if(!j||typeof j!=="object"||typeof j.says!=="string"||!["log","wrong"].every(k=>Array.isArray(j[k])))return false;
  if(!gen(j))return!!(j.car&&FAULTS[j.car.fault]&&SC[j.scene]);
  const A=AREAS[j.area];return!!(A&&A.faults[j.fault]&&A.scenes[j.scene]&&A.tools.some(t=>t[0]===j.tool)&&j.st&&Array.isArray(j.notes))}
for(const k in{cash:0,streak:0,best:0,solved:0,xp:0,seen:0,savers:0,days:0})if(!Number.isFinite(S[k]))S[k]=0;
if(S.job&&!carOK(S.job))S.job=null;S.lot=(Array.isArray(S.lot)?S.lot:[]).filter(carOK);
