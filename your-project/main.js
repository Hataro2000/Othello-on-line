// main.js

import {
  initBoard,
  handleBoardClick,
  passTurn,
  gameState
} from "./board.js";

import {
  effectActivateDoubleAction,
  effectActivateForceFlipMode,
  effectSingleConvert,
  effectDoubleConvert,
  effectAreaConvert,
  effectRippleLight,
  effectRippleMedium,
  effectRippleFull
} from "./effects.js";

window.addEventListener("DOMContentLoaded",()=>{
  const boardEl  = document.getElementById("board");
  const statusEl = document.getElementById("status");

  initBoard(boardEl,statusEl,handleBoardClick);

  document.getElementById("pass-btn")
    .onclick = passTurn;

  document.getElementById("btn-double-action")
    .onclick = () => effectActivateDoubleAction();

  document.getElementById("force-flip")
    .onclick = () => effectActivateForceFlipMode();

  document.getElementById("effect-single")
    .onclick = ()=> effectSingleConvert();

  document.getElementById("effect-double")
    .onclick = ()=> effectDoubleConvert();

  document.getElementById("effect-area")
    .onclick = ()=> effectAreaConvert();

  // 座標依存モード
  document.getElementById("effect-surround")
    .onclick = ()=> gameState.selectedEffect = "包囲転化";
  document.getElementById("effect-chain")
    .onclick = ()=> gameState.selectedEffect = "連鎖侵食";
  document.getElementById("effect-total")
    .onclick = ()=> gameState.selectedEffect = "完全制圧";
});