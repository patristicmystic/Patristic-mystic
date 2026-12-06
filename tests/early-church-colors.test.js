const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),ts=require('typescript'),Module=require('node:module');
const file=path.resolve(__dirname,'../src/theme/earlyChurchPalette.ts'),mod=new Module(file,module);
mod.filename=file;mod.paths=module.paths;
mod._compile(ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS}}).outputText,file);
const {earlyChurchPalettes,sectionColor}=mod.exports;
const luma=hex=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4).reduce((s,v,i)=>s+v*[.2126,.7152,.0722][i],0);
const ratio=(a,b)=>(Math.max(luma(a),luma(b))+.05)/(Math.min(luma(a),luma(b))+.05);
test('early Church palette keeps normal text and feature accents readable',()=>{
 for(const [mode,c] of Object.entries(earlyChurchPalettes)){
  for(const [a,b] of [['text','background'],['text','panel'],['muted','background'],['muted','panel'],['gold','panel'],['inverse','gold'],['onHero','hero'],['lapis','lapisWash'],['emerald','emeraldWash'],['porphyry','porphyryWash'],['crimson','crimsonWash'],['amber','amberWash']]){
   assert.ok(ratio(c[a],c[b])>=4.5,mode+' '+a+'/'+b+' contrast '+ratio(c[a],c[b]).toFixed(2));
  }
  for(const route of ['Home','BibleTab','BookTab','Liturgy','ChatWithFathers','AccountTab']){
   const {ink,wash}=sectionColor(c,route);assert.ok(ratio(ink,wash)>=4.5,mode+' '+route);
  }
 }
});
