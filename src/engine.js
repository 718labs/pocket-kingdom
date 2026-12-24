// Pocket Kingdom — pure engine (no DOM). Original game.
export const SIZE=5, CELLS=25;
export const TILES={
 farm:{name:"Farm",hint:"Loves Villages and Rivers beside it.",color:"#F59E0B"},
 forest:{name:"Forest",hint:"Loves other Forests and Shrines beside it.",color:"#22C55E"},
 village:{name:"Village",hint:"Loves Farms beside it; Roads help too.",color:"#FACC15"},
 castle:{name:"Castle",hint:"Worth 5 alone. Roads and Villages beside it add more.",color:"#A78BFA"},
 river:{name:"River",hint:"Loves Rivers and Farms beside it. Chains bonus.",color:"#38BDF8"},
 road:{name:"Road",hint:"Loves Roads, Castles and Villages beside it.",color:"#FB923C"},
 mine:{name:"Mine",hint:"Worth 6 alone — but 0 beside a Village.",color:"#A8A29E"},
 shrine:{name:"Shrine",hint:"Loves Forests and Rivers. Mines beside it hurt.",color:"#F472B6"},
};
export const GUIDED_TILES=["farm","forest","village","river","road"];
export const DECREES=[
 {id:"rivers-double",name:"Rivers score double",text:"Every River tile scores twice as much this game."},
 {id:"farms-double",name:"Farms score double",text:"Every Farm tile scores twice as much this game."},
 {id:"forests-double",name:"Forests score double",text:"Every Forest tile scores twice as much this game."},
 {id:"villages-double",name:"Villages score double",text:"Every Village tile scores twice as much this game."},
 {id:"shrines-double",name:"Shrines score double",text:"Every Shrine tile scores twice as much this game."},
 {id:"roads-double",name:"Roads score double",text:"Every Road tile scores twice as much this game."},
 {id:"castles-plus",name:"Castles +10",text:"Every Castle scores 10 extra points this game."},
 {id:"mines-worthless",name:"Mines score nothing",text:"Mines score 0 this game. Draft around them."},
];
export function hashSeed(str){let h=2166136261;for(const c of String(str)){h^=c.codePointAt(0);h=Math.imul(h,16777619)}return h>>>0}
export function rng(seed){let a=seed>>>0;return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
export function neighbors(i){const r=Math.floor(i/SIZE),c=i%SIZE,out=[];if(r>0)out.push(i-SIZE);if(r<SIZE-1)out.push(i+SIZE);if(c>0)out.push(i-1);if(c<SIZE-1)out.push(i+1);return out}
function counts(board,i){const m={};for(const n of neighbors(i)){const t=board[n];if(t)m[t]=(m[t]||0)+1}return m}
export function tileScore(board,i,decree=null){
 const t=board[i];if(!t)return 0;const n=counts(board,i);let s=0;
 if(t==="farm")s=2*((n.village||0)+(n.river||0));
 else if(t==="forest")s=2*((n.forest||0)+(n.shrine||0));
 else if(t==="village")s=3*(n.farm||0)+(n.road||0);
 else if(t==="castle")s=5+3*((n.road||0)+(n.village||0));
 else if(t==="river"){s=2*((n.river||0)+(n.farm||0));if((n.river||0)>=2)s+=2}
 else if(t==="road")s=2*((n.road||0)+(n.castle||0)+(n.village||0));
 else if(t==="mine")s=(n.village||0)?0:6;
 else if(t==="shrine")s=4*((n.forest||0)+(n.river||0))-2*(n.mine||0);
 if(decree){
  if(decree.id===t+"s-double"||(t==="shrine"&&decree.id==="shrines-double"))s*=2;
  if(t==="castle"&&decree.id==="castles-plus")s+=10;
  if(t==="mine"&&decree.id==="mines-worthless")s=0;
 }
 return s;
}
export function boardScore(board,decree=null){return board.reduce((a,_,i)=>a+tileScore(board,i,decree),0)}
const plural=(n,name)=>`${n} ${name}${n===1?"":"s"}`;
export function explainPlacement(board,i,tile,decree=null){
 if(board[i])return{points:0,text:"That square is already filled."};
 const before=boardScore(board,decree);const next=[...board];next[i]=tile;
 const points=boardScore(next,decree)-before;const n=counts(board,i);const parts=[];
 const add=(count,name,each)=>{if(count)parts.push(`next to ${plural(count,name)}`)}; 
 if(tile==="farm"){add(n.village,"Village");add(n.river,"River")}
 if(tile==="forest"){add(n.forest,"Forest");add(n.shrine,"Shrine")}
 if(tile==="village"){add(n.farm,"Farm");add(n.road,"Road")}
 if(tile==="castle"){parts.push("worth 5 alone");add(n.road,"Road");add(n.village,"Village")}
 if(tile==="river"){add(n.river,"River");add(n.farm,"Farm");if((n.river||0)>=2)parts.push("river chain bonus")}
 if(tile==="road"){add(n.road,"Road");add(n.castle,"Castle");add(n.village,"Village")}
 if(tile==="mine")parts.push(n.village?"beside a Village, so the Mine scores 0":"alone, away from Villages");
 if(tile==="shrine"){add(n.forest,"Forest");add(n.river,"River");add(n.mine,"Mine")}
 // neighbor gains
 const gains=neighbors(i).filter(j=>board[j]&&tileScore(next,j,decree)>tileScore(board,j,decree));
 if(gains.length)parts.push(`also boosts ${gains.length} neighbor${gains.length===1?"":"s"}`);
 const why=parts.length?parts.join(", "):"no scoring neighbors yet";
 return{points,text:`${TILES[tile].name} ${points>=0?"+":""}${points} — ${why}.`};
}
export function previewScores(board,tile,decree=null){return board.map((v,i)=>v?null:explainPlacement(board,i,tile,decree).points)}
const WEIGHTS={farm:16,forest:16,village:15,river:13,road:13,castle:8,mine:9,shrine:8};
export function makeDrafts(seed,{guided=false}={}){
 const r=rng(seed);const pool=guided?GUIDED_TILES:Object.keys(TILES);
 const bag=[];for(const t of pool)for(let k=0;k<(guided?20:WEIGHTS[t]);k++)bag.push(t);
 const drafts=[];
 for(let turn=0;turn<CELLS;turn++){const triple=[];let guard=0;
  while(triple.length<3&&guard++<200){const t=bag[Math.floor(r()*bag.length)];if(triple.filter(x=>x===t).length<2)triple.push(t)}
  while(triple.length<3)triple.push(pool[0]);
  drafts.push(triple)}
 return drafts;
}
export function dailySeed(dateStr){return hashSeed("pocket-kingdom:"+dateStr)}
export function decreeForSeed(seed,guided=false){if(guided)return null;return DECREES[Math.floor(rng(seed^0x9e3779b9)()*DECREES.length)]}
export function newGame({seed=Date.now(),players=1,guided=false,daily=null}={}){
 const p=Math.min(4,Math.max(1,players));
 return{seed,guided,daily,decree:decreeForSeed(seed,guided),drafts:makeDrafts(seed,{guided}),
  players:Array.from({length:p},(_,i)=>({name:`Player ${i+1}`,board:Array(CELLS).fill(null)})),
  round:0,current:0,finished:false,undoUsed:false};
}
export function currentDraft(g){return g.finished?[]:g.drafts[g.round]}
export function place(g,tile,idx){
 if(g.finished)return{ok:false,error:"Game finished"};
 if(!currentDraft(g).includes(tile))return{ok:false,error:"Tile not in this draft"};
 const player=g.players[g.current];
 if(player.board[idx])return{ok:false,error:"Square filled"};
 const ex=explainPlacement(player.board,idx,tile,g.decree);
 player.board[idx]=tile;
 g.current++;
 if(g.current>=g.players.length){g.current=0;g.round++;if(g.round>=CELLS)g.finished=true}
 return{ok:true,...ex,score:boardScore(player.board,g.decree)};
}
export function scores(g){return g.players.map(p=>boardScore(p.board,g.decree))}
export function titleFor(score){
 if(score>=260)return"Legendary Monarch";if(score>=220)return"Grand Sovereign";if(score>=190)return"Royal Architect";
 if(score>=160)return"Kingdom Builder";if(score>=125)return"Town Founder";if(score>=90)return"Village Elder";return"Hopeful Settler";
}
export function winners(g){const s=scores(g),m=Math.max(...s);return s.map((v,i)=>v===m?i:-1).filter(i=>i>=0)}
