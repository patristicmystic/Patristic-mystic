type Stop=()=>void;
// Ownership changes are synchronous and nonrecursive. Detach the previous
// owner before calling it so its release cannot clear the replacement.
export function createSpeechOwnership(){
 let current:Stop|undefined;
 return {
  claim(stop:Stop){if(current===stop)return;const previous=current;current=undefined;try{previous?.();}finally{current=stop;}},
  release(stop:Stop){if(current!==stop)return false;current=undefined;return true;},
  owns(stop:Stop){return current===stop;}
 };
}
export const speechOwnership=createSpeechOwnership();
