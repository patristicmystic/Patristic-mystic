// One shared order for the glass bar and main-page swipes. Hidden routes never
// enter this order, and the two endpoints do not wrap around.
export const MAIN_TABS=['Home','BibleTab','BookTab','Liturgy','ChatWithFathers','AccountTab'] as const;
export type MainTab=typeof MAIN_TABS[number];
export function neighboringTab(name:string,dx:number,dy:number,velocityX:number,options:{canceled?:boolean;multiTouch?:boolean;stale?:boolean;slowStart?:boolean;leftEdge?:boolean}={}):MainTab|null{
 if(options.canceled||options.multiTouch||options.stale||options.slowStart||options.leftEdge)return null;
 if(![dx,dy,velocityX].every(Number.isFinite)||Math.abs(dx)<=Math.abs(dy)*1.6)return null;
 const distance=Math.abs(dx),quick=distance>=36&&Math.abs(velocityX)>=550&&Math.sign(velocityX)===Math.sign(dx);
 if(distance<64&&!quick)return null;
 const i=MAIN_TABS.findIndex(t=>t===name);
 return i<0?null:MAIN_TABS[i+(dx<0?1:-1)]??null;
}
