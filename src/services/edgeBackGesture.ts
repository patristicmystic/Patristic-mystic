type EdgeMovement={x0:number;dx:number;dy:number;vx:number;numberActiveTouches:number};
export function canStartEdgeBack(g:EdgeMovement,leftInset=0){
 return g.numberActiveTouches===1&&g.x0>=0&&g.x0<=Math.max(32,leftInset+32)&&g.dx>14&&Math.abs(g.dy)<g.dx*.6;
}
export function shouldFinishEdgeBack(g:Pick<EdgeMovement,'dx'|'dy'|'vx'>){
 return (g.dx>=52||(g.dx>=30&&g.vx>.55))&&Math.abs(g.dy)<g.dx*.75;
}
