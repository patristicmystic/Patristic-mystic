// Compute overlap against the actual modal, not the physical screen.
// Floating iPad keyboards should not collapse the entire conversation.
export type WindowRect={x:number;y:number;width:number;height:number};
export function dockedKeyboardInset(modal:WindowRect,keyboard:WindowRect){
 const values=[modal.x,modal.y,modal.width,modal.height,keyboard.x,keyboard.y,keyboard.width,keyboard.height];
 if(!values.every(Number.isFinite)||modal.width<=0||modal.height<=0||keyboard.width<=0||keyboard.height<=0)return 0;
 const overlap=Math.max(0,Math.min(modal.x+modal.width,keyboard.x+keyboard.width)-Math.max(modal.x,keyboard.x));
 const bottom=modal.y+modal.height;
 if(overlap<modal.width*.75||keyboard.y+keyboard.height<bottom-24)return 0;
 return Math.min(modal.height*.65,Math.max(0,bottom-keyboard.y));
}
