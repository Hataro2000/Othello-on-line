// effects.js

import { gameState, convertStones, changeCost } from "./board.js";

// 周囲相手石取得
function getSurroundingOpponent(x,y){
  const dirs = [
    [-1,0],[1,0],[0,-1],[0,1],
    [-1,-1],[-1,1],[1,-1],[1,1]
  ];
  const opp = gameState.currentPlayer==="black"?"white":"black";
  const list = [];
  dirs.forEach(([dx,dy])=>{
    const nx=x+dx, ny=y+dy;
    if (nx>=0&&nx<8&&ny>=0&&ny<8
      && gameState.boardState[nx][ny]===opp) {
      list.push([nx,ny]);
    }
  });
  return list;
}

// 全相手石取得
function getOpponentStones(){
  const opp = gameState.currentPlayer==="black"?"white":"black";
  const list=[];
  for(let i=0;i<8;i++){
    for(let j=0;j<8;j++){
      if(gameState.boardState[i][j]===opp){
        list.push([i,j]);
      }
    }
  }
  return list;
}

// 二回行動（コスト3）
export function effectActivateDoubleAction(){
  if(!consume(3))return;
  gameState.extraMoves = 1;
}

// 強制反転（コスト2）
export function effectActivateForceFlipMode(){
  if(!consume(2))return;
  gameState.forceFlipMode=true;
  gameState.awaitingPlacementAfterForce = false;
  gameState.specialUsed=true;
}

// 単体変換（コスト1）
export function effectSingleConvert(){
  if(!consume(1))return;
  const targets = getOpponentStones();
  if(!targets.length)return;
  const [x,y] = targets.sort(()=>Math.random()-0.5)[0];
  convertStones([[x,y]]);
}

// 複数変換（コスト2）
export function effectDoubleConvert(){
  if(!consume(2))return;
  const targets = getOpponentStones();
  const sels = targets
    .sort(()=>Math.random()-0.5)
    .slice(0,Math.min(5,targets.length));
  convertStones(sels);
}

// 広域変換（コスト3）
export function effectAreaConvert(){
  if(!consume(3))return;
  const targets = getOpponentStones();
  convertStones(targets);
}

// 包囲転化（座標依存・コスト1）
export function effectRippleLight(x,y){
  if(!consume(1))return;
  const sels = getSurroundingOpponent(x,y)
    .sort(()=>Math.random()-0.5)
    .slice(0,3);
  convertStones(sels);
}

// 連鎖侵食（座標依存・コスト2）
export function effectRippleMedium(x,y){
  if(!consume(2))return;
  const sels = getSurroundingOpponent(x,y)
    .sort(()=>Math.random()-0.5)
    .slice(0,5);
  convertStones(sels);
}

// 完全制圧（座標依存・コスト3）
export function effectRippleFull(x,y){
  if(!consume(3))return;
  const sels = getSurroundingOpponent(x,y);
  convertStones(sels);
}

// コストチェック＆消費
function consume(cost){
  const p = gameState.currentPlayer;
  const pool = p==="black"?gameState.blackCost:gameState.whiteCost;
  if(pool<cost){ alert("コスト不足"); return false; }
  changeCost(p,-cost);
  return true;
}