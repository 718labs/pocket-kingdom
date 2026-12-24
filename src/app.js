import{TILES,newGame,place,scores,titleFor,winners,previewScores,currentDraft,dailySeed}from"./engine.js?v=20261223-pk00001";
import{tileSVG}from"./tiles.js?v=20261223-pk00001";
const $=id=>document.getElementById(id);
const store={get(k,d){try{return JSON.parse(localStorage.getItem("pk-"+k))??d}catch{return d}},set(k,v){try{localStorage.setItem("pk-"+k,JSON.stringify(v))}catch{}}};
let mode=store.get("mode","guided"),game=null,selectedTile=null,snapshot=null,lastPlaced=-1;
let stats=store.get("stats",{played:0,best:0,dailyStreak:0,lastDaily:null,dailyDone:{}});
let soundOn=store.get("sound",true),theme=store.get("theme","dark");
document.documentElement.dataset.theme=theme;
function beep(f=660){if(!soundOn)return;try{const C=new(window.AudioContext||window.webkitAudioContext)(),o=C.createOscillator(),g=C.createGain();o.frequency.value=f;g.gain.setValueAtTime(.12,C.currentTime);g.gain.exponentialRampToValueAtTime(.001,C.currentTime+.18);o.connect(g).connect(C.destination);o.start();o.stop(C.currentTime+.2)}catch{}}
const today=()=>new Date().toLocaleDateString("en-CA");
function startGame(){
 const players=mode==="pass"?Number($("players-select").value):1;
 const seed=mode==="daily"?dailySeed(today()):(Date.now()^Math.floor(Math.random()*1e9));
 game=newGame({seed,players,guided:mode==="guided",daily:mode==="daily"?today():null});
 selectedTile=null;snapshot=null;lastPlaced=-1;store.set("mode",mode);save();render();
 setStatus(mode==="guided"?"Guided game: five friendly tile types, no Royal Decree. Pick a tile below.":"Pick 1 of the 3 tiles below. Preview numbers show your score on each square.");
}
function save(){store.set("game",game);store.set("stats",stats)}
function setStatus(t){$("status-line").textContent=t}
// persistent board cells (drag-safe: never replaced)
const boardEl=$("board"),cells=[];
for(let i=0;i<25;i++){const b=document.createElement("button");b.className="cell";b.dataset.i=i;b.setAttribute("role","gridcell");
 b.addEventListener("click",()=>{if(selectedTile)doPlace(selectedTile,i)});boardEl.appendChild(b);cells.push(b)}
function render(){
 document.querySelectorAll(".mode-btn").forEach(b=>b.classList.toggle("active",b.dataset.mode===mode));
 $("players-wrap").hidden=mode!=="pass";
 const player=game.players[game.current],sc=scores(game);
 $("decree").textContent=game.guided?"Guided first game — no Royal Decree. Just draft, place, and watch neighbor scores.":
  `Royal Decree: ${game.decree.name}. ${game.decree.text}`;
 $("hud-turn").textContent=`${Math.min(game.round+1,25)}/25`;$("hud-player").textContent=player.name;
 $("hud-score").textContent=sc[game.current];$("hud-best").textContent=Math.max(stats.best,...sc);$("hud-streak").textContent=stats.dailyStreak;
 $("scoreboard").innerHTML=game.players.length>1?game.players.map((p,i)=>`<span class="score-chip ${i===game.current&&!game.finished?"active":""}">${p.name}: ${sc[i]}</span>`).join(""):"";
 const previews=selectedTile&&!game.finished?previewScores(player.board,selectedTile,game.decree):[];
 cells.forEach((cell,i)=>{const t=player.board[i];cell.className="cell"+(t?" filled":"")+(i===lastPlaced?" just-placed":"");
  cell.innerHTML=t?`${tileSVG(t)}<span class="cell-name">${TILES[t].name}</span>`:
   (previews[i]!=null?`<span class="preview ${previews[i]<0?"neg":""}">${previews[i]>=0?"+":""}${previews[i]}</span>`:"");
  cell.setAttribute("aria-label",t?`${TILES[t].name} placed`:`Empty square${previews[i]!=null?`, score ${previews[i]}`:""}`)});
 const draft=currentDraft(game);
 $("draft-label").textContent=game.finished?"Kingdom complete!":`${player.name}, choose 1 tile — drag it onto the board, or tap it then tap a square:`;
 $("draft").innerHTML="";
 draft.forEach(tile=>{const b=document.createElement("button");b.className="draft-tile"+(tile===selectedTile?" selected":"");b.dataset.tile=tile;
  b.innerHTML=`${tileSVG(tile)}<span class="tname">${TILES[tile].name}</span><span class="thint">${TILES[tile].hint}</span>`;
  b.setAttribute("aria-label",`Draft ${TILES[tile].name}. ${TILES[tile].hint}`);
  attachDrag(b,tile);$("draft").appendChild(b)});
 $("undo-btn").disabled=!snapshot||game.undoUsed;
 if(game.finished)showWin();else $("win-overlay").hidden=true;
}
function doPlace(tile,idx){
 snapshot=JSON.stringify(game);
 const res=place(game,tile,idx);
 if(!res.ok){snapshot=null;setStatus(res.error+". Pick a highlighted empty square.");beep(220);return}
 lastPlaced=idx;selectedTile=null;beep(res.points>=10?880:res.points<0?240:620);save();render();
 setStatus(res.text+(game.finished?" Kingdom complete!":` Next: ${game.players[game.current].name}, choose a tile.`));
 if(game.finished)finishStats();
}
function finishStats(){
 const sc=scores(game);stats.played++;stats.best=Math.max(stats.best,...sc);
 if(game.daily&&!stats.dailyDone[game.daily]){stats.dailyDone[game.daily]=Math.max(...sc);
  const y=new Date(Date.now()-864e5).toLocaleDateString("en-CA");
  stats.dailyStreak=stats.lastDaily===y?stats.dailyStreak+1:1;stats.lastDaily=game.daily}
 save();render();
}
function showWin(){
 const sc=scores(game),w=winners(game);
 $("win-title").textContent=game.players.length>1?(w.length>1?"Tie game!":`${game.players[w[0]].name} wins!`):titleFor(sc[0]);
 $("win-detail").innerHTML=game.players.map((p,i)=>`${p.name}: <strong>${sc[i]}</strong> — ${titleFor(sc[i])}`).join("<br>");
 $("win-overlay").hidden=false;
}
// drag + tap, unified Pointer Events (mouse/trackpad/touch/pen)
function attachDrag(el,tile){
 el.addEventListener("pointerdown",e=>{
  if(e.button!==undefined&&e.button!==0)return;e.preventDefault();
  selectedTile=tile;renderDraftSelection();renderPreviewsOnly();
  const ghost=document.createElement("div");ghost.className="drag-ghost";ghost.innerHTML=tileSVG(tile);
  ghost.style.width=ghost.style.height="72px";ghost.hidden=true;document.body.appendChild(ghost);
  const startX=e.clientX,startY=e.clientY;let active=false,over=-1;
  const move=ev=>{if(!active&&Math.hypot(ev.clientX-startX,ev.clientY-startY)<8)return;active=true;ghost.hidden=false;
   ghost.style.transform=`translate(${ev.clientX}px,${ev.clientY}px) translate(-50%,-50%) scale(1.08)`;
   over=cellFromPoint(ev.clientX,ev.clientY);cells.forEach((c,i)=>c.classList.toggle("drop-ok",i===over&&!game.players[game.current].board[i]))};
  const up=ev=>{window.removeEventListener("pointermove",move);window.removeEventListener("pointerup",up);window.removeEventListener("pointercancel",up);
   ghost.remove();cells.forEach(c=>c.classList.remove("drop-ok"));
   if(active){const target=cellFromPoint(ev.clientX,ev.clientY);
    if(target>=0&&!game.players[game.current].board[target])doPlace(tile,target);
    else setStatus(`${TILES[tile].name} selected. Tap an empty square to place it — numbers show your score.`)}
   else setStatus(`${TILES[tile].name} selected. ${TILES[tile].hint} Tap an empty square to place it.`)};
  window.addEventListener("pointermove",move);window.addEventListener("pointerup",up);window.addEventListener("pointercancel",up);
 });
}
function renderDraftSelection(){document.querySelectorAll(".draft-tile").forEach(b=>b.classList.toggle("selected",b.dataset.tile===selectedTile))}
function renderPreviewsOnly(){const keep=selectedTile;render();selectedTile=keep;renderDraftSelection()}
function cellFromPoint(x,y){const r=boardEl.getBoundingClientRect();if(x<r.left||x>=r.right||y<r.top||y>=r.bottom)return -1;
 const c=Math.floor((x-r.left)/r.width*5),row=Math.floor((y-r.top)/r.height*5);return row*5+c}
document.querySelectorAll(".mode-btn").forEach(b=>b.addEventListener("click",()=>{mode=b.dataset.mode;startGame()}));
$("players-select").addEventListener("change",startGame);
$("new-btn").addEventListener("click",startGame);$("win-next").addEventListener("click",startGame);
$("undo-btn").addEventListener("click",()=>{if(!snapshot||game.undoUsed)return;game=JSON.parse(snapshot);game.undoUsed=true;snapshot=null;selectedTile=null;lastPlaced=-1;save();render();setStatus("Undone. That was your one undo this game — choose again.")});
$("win-share").addEventListener("click",async()=>{const sc=scores(game);const text=`Pocket Kingdom${game.daily?" Daily "+game.daily:""}: ${sc.join(" vs ")} — ${titleFor(Math.max(...sc))}`;
 try{if(navigator.share)await navigator.share({text});else{await navigator.clipboard.writeText(text);setStatus("Result copied.")}}catch{}});
$("theme-btn").addEventListener("click",()=>{theme=theme==="dark"?"light":theme==="light"?"forest":"dark";document.documentElement.dataset.theme=theme;store.set("theme",theme)});
$("sound-btn").addEventListener("click",()=>{soundOn=!soundOn;store.set("sound",soundOn);setStatus(soundOn?"Sound on.":"Sound off.")});
// tile guide + rules
const guide=Object.entries(TILES).map(([k,t])=>`<div class="guide-item">${tileSVG(k)}<div><strong>${t.name}</strong><small>${t.hint}</small></div></div>`).join("");
$("tile-guide").innerHTML=guide;
$("rules-body").innerHTML=`<p>Draft 1 of 3 tiles, place it on your 5×5 kingdom, score from up/down/left/right neighbors. Preview numbers include boosts to neighbors already placed. 25 placements fill the board.</p><div class="tile-guide">${guide}</div><p>Drag with mouse or finger, or tap tile then tap square. One undo per game. Daily Kingdom is the same offers for everyone that day.</p>`;
$("rules-btn").addEventListener("click",()=>$("rules-dialog").showModal());
$("stats-btn").addEventListener("click",()=>{$("stats-body").innerHTML=`<p>Games finished: <strong>${stats.played}</strong><br>Best score: <strong>${stats.best}</strong> (${titleFor(stats.best)})<br>Daily streak: <strong>${stats.dailyStreak}</strong></p>`;$("stats-dialog").showModal()});
// first-run tutorial, 3 steps
const TUT=[["1. Draft a tile","Each turn you get 3 tiles. Choose 1 — drag it with your mouse or finger, or tap it first."],
["2. Place it where neighbors help","Tiles score from squares touching them: up, down, left, right. No diagonals. The numbers on empty squares show exactly what you would score there, before you commit."],
["3. Fill your kingdom","25 placements fill the 5×5 board. Farms love Villages, Shrines love Forests, Mines hate Villages. Earn the best title you can — then try the Daily Kingdom."]];
let tutI=0;
function showTut(){if(store.get("seenTutorial",false))return;$("tutorial").hidden=false;stepTut()}
function stepTut(){$("tut-step").textContent=`Step ${tutI+1} of 3`;$("tut-title").textContent=TUT[tutI][0];$("tut-body").textContent=TUT[tutI][1];$("tut-next").textContent=tutI===2?"Start playing":"Next"}
$("tut-next").addEventListener("click",()=>{tutI++;if(tutI>=3)endTut();else stepTut()});
$("tut-skip").addEventListener("click",endTut);
function endTut(){$("tutorial").hidden=true;store.set("seenTutorial",true)}
// restore or start
const saved=store.get("game",null);
if(saved&&saved.drafts&&saved.players){game=saved;render();setStatus("Welcome back. Pick a tile below — preview numbers show your score on each square.")}
else startGame();
showTut();
