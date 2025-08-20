// board.js

import {
  effectRippleLight,
  effectRippleMedium,
  effectRippleFull
} from "./effects.js";

// ゲーム全体の状態
export const gameState = {
  boardState:     [],    // 8×8 array of "black"/"white"/null
  currentPlayer:  "black",
  blackCost:      0,
  whiteCost:      0,
  blackTurnCount: 0,
  whiteTurnCount: 0,
  extraMoves:     0,
  forceFlipMode:  false,
  awaitingPlacementAfterForce: false,
  specialUsed:    false,
  selectedEffect: null   // "包囲転化" / "連鎖侵食" / "完全制圧"
};

export let cells = [];
export const directions = [
  [-1,-1],[-1,0],[-1,1],
  [ 0,-1],       [ 0,1],
  [ 1,-1],[ 1,0],[ 1,1]
];

// 石要素作成
export function createStone(color) {
  const d = document.createElement("div");
  d.classList.add("stone", color);
  return d;
}

// コスト表示更新
export function updateCostDisplay() {
  document.getElementById("black-cost").textContent = gameState.blackCost;
  document.getElementById("white-cost").textContent = gameState.whiteCost;
}

// 有効手ハイライト
export function highlightValidMoves() {
  cells.forEach(c => c.classList.remove("highlight"));
  getValidMoves(gameState.currentPlayer)
    .forEach(([i,j]) => cells[i*8+j].classList.add("highlight"));
}

// オセロの通常反転判定
export function getFlippableStones(x, y, color) {
  if (gameState.boardState[x][y] !== null) return [];
  const opp = color === "black" ? "white" : "black";
  const result = [];

  for (let [dx, dy] of directions) {
    const path = [];
    let i = x+dx, j = y+dy;
    while (i>=0 && i<8 && j>=0 && j<8) {
      if (gameState.boardState[i][j] === opp) {
        path.push([i,j]);
      } else if (gameState.boardState[i][j] === color) {
        if (path.length) result.push(...path);
        break;
      } else break;
      i += dx; j += dy;
    }
  }
  return result;
}

export function getValidMoves(color) {
  const moves = [];
  for (let i=0;i<8;i++){
    for (let j=0;j<8;j++){
      if (getFlippableStones(i,j,color).length) {
        moves.push([i,j]);
      }
    }
  }
  return moves;
}

// 石反転
export function convertStones(coordList) {
  coordList.forEach(([i,j]) => {
    gameState.boardState[i][j] = gameState.currentPlayer;
    const cell = cells[i*8+j];
    cell.innerHTML = "";
    cell.appendChild(createStone(gameState.currentPlayer));
  });
  highlightValidMoves();
}

// コスト増減
export function changeCost(player, delta) {
  if (player==="black") gameState.blackCost += delta;
  else                  gameState.whiteCost += delta;
  updateCostDisplay();
}

// クリック時の統合処理
export function handleBoardClick(x,y) {
  const idx = x*8+y;

  // 座標依存特殊効果
  if (gameState.selectedEffect) {
    const ef = gameState.selectedEffect;
    gameState.selectedEffect = null;
    if (ef==="包囲転化")    effectRippleLight(x,y);
    else if (ef==="連鎖侵食") effectRippleMedium(x,y);
    else if (ef==="完全制圧") effectRippleFull(x,y);

    renderAfterClick();
    return;
  }

 // 2) 強制反転モード
  if (gameState.forceFlipMode) {
    // 空きマス以外のセルをクリックすると石を反転
    if (gameState.boardState[x][y] !== null) {
      // 強制反転実行
      gameState.boardState[x][y] =
        gameState.boardState[x][y] === "black" ? "white" : "black";
      cells[idx].innerHTML = "";
      cells[idx].appendChild(createStone(gameState.boardState[x][y]));

      // フラグ切り替え：反転モード解除 → 次は通常置きを期待
      gameState.forceFlipMode = false;
      gameState.awaitingPlacementAfterForce = true;

      // 通常置きできるマスをハイライトして待機
      highlightValidMoves();
    }
    return;
  }

  // 3) 強制反転後の「通常置き」処理
  if (gameState.awaitingPlacementAfterForce) {
    const flips = getFlippableStones(x, y, gameState.currentPlayer);
    if (!flips.length) return;  // 置けないマスなら無視

    // 置石＋反転
    gameState.boardState[x][y] = gameState.currentPlayer;
    cells[idx].innerHTML = "";
    cells[idx].appendChild(createStone(gameState.currentPlayer));
    convertStones(flips);

    // フラグクリアしてターン切替へ
    gameState.awaitingPlacementAfterForce = false;
    renderAfterClick();  
    return;
  }


  // 通常置き
  const flips = getFlippableStones(x,y,gameState.currentPlayer);
  if (!flips.length) return;

  gameState.boardState[x][y] = gameState.currentPlayer;
  cells[idx].innerHTML = "";
  cells[idx].appendChild(createStone(gameState.currentPlayer));
  convertStones(flips);

  // 二回行動判定
  if (gameState.extraMoves>0) {
    gameState.extraMoves--;
    highlightValidMoves();
    return;
  }

  renderAfterClick();
}

// クリック後の共通処理
function renderAfterClick(){
  // ターンカウント＋コスト付与
  switchTurn();
}

// ターン切替
export function switchTurn() {
  // ターン移動
  gameState.currentPlayer =
    gameState.currentPlayer==="black"?"white":"black";
  document.getElementById("status").textContent =
    `手番: ${gameState.currentPlayer==="black"?"黒":"白"}`;

  // コスト付与：2ターンで1ポイント
  if (gameState.currentPlayer==="black") {
    gameState.blackTurnCount++;
    if (gameState.blackTurnCount>=2) {
      changeCost("black",+1);
      gameState.blackTurnCount=0;
    }
  } else {
    gameState.whiteTurnCount++;
    if (gameState.whiteTurnCount>=2) {
      changeCost("white",+1);
      gameState.whiteTurnCount=0;
    }
  }

  // フラグリセット
  gameState.extraMoves    = 0;
  gameState.forceFlipMode = false;
  gameState.specialUsed   = false;

  highlightValidMoves();
  updateCostDisplay();
}

// パス処理
export function passTurn() {
  changeCost(gameState.currentPlayer, +1);
  switchTurn();
  alert(`${gameState.currentPlayer==="black"?"黒":"白"} がパスしました（コスト+1）`);
}

// 初期化：盤面＋セル生成
export function initBoard(boardEl, statusEl, clickHandler) {
  // 初期 state
  gameState.boardState = Array.from({length:8},
    ()=>Array(8).fill(null));
  Object.assign(gameState,{
    currentPlayer: "black",
    blackCost:      0,
    whiteCost:      0,
    blackTurnCount: 0,
    whiteTurnCount: 0,
    extraMoves:     0,
    forceFlipMode:  false,
    specialUsed:    false,
    selectedEffect: null
  });

  // UI初期
  boardEl.innerHTML = "";
  cells = [];
  statusEl.textContent = "手番: 黒";
  updateCostDisplay();

  // セル生成
  for(let i=0;i<8;i++){
    for(let j=0;j<8;j++){
      const c = document.createElement("div");
      c.classList.add("cell");
      c.addEventListener("click",()=>clickHandler(i,j));
      boardEl.appendChild(c);
      cells.push(c);
    }
  }

  // 初期4石
  [[3,3,"white"],[3,4,"black"],
   [4,3,"black"],[4,4,"white"]]
    .forEach(([x,y,c])=>{
      gameState.boardState[x][y]=c;
      const idx=x*8+y;
      cells[idx].appendChild(createStone(c));
    });

  highlightValidMoves();
}