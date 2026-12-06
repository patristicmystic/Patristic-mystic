// A deliberate horizontal swipe, away from the system/app back edge.
export function chapterSwipeDirection(dx:number,dy:number,startX:number,leftInset=0,canceled=false,multiTouch=false): -1|0|1 {
 if(canceled||multiTouch||![dx,dy,startX,leftInset].every(Number.isFinite)||startX<=Math.max(32,leftInset+32))return 0;
 if(Math.abs(dx)<40||Math.abs(dx)<=Math.abs(dy)*1.5)return 0;
 return dx<0?1:-1;
}
