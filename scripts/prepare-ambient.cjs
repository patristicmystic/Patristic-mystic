// Original synthesized sound bed, no samples, no external media or music license.
const fs=require('node:fs'),path=require('node:path');
function renderAmbient(rate=22050,seconds=12){
 const n=rate*seconds,bytes=n*2,b=Buffer.alloc(44+bytes);
 b.write('RIFF',0);b.writeUInt32LE(36+bytes,4);b.write('WAVEfmt ',8);b.writeUInt32LE(16,16);b.writeUInt16LE(1,20);b.writeUInt16LE(1,22);b.writeUInt32LE(rate,24);b.writeUInt32LE(rate*2,28);b.writeUInt16LE(2,32);b.writeUInt16LE(16,34);b.write('data',36);b.writeUInt32LE(bytes,40);
 // Exact integral cycles in twelve seconds keep the loop phase-continuous.
 const frequencies=[110,165,220,275,330];
 for(let i=0;i<n;i++){const t=i/rate;const swell=.68+.32*Math.cos(2*Math.PI*t/seconds);let y=0;for(let j=0;j<frequencies.length;j++){const f=frequencies[j];const a=[.10,.055,.036,.018,.012][j];y+=a*Math.sin(2*Math.PI*f*t)*(.86+.14*Math.cos(2*Math.PI*(j+1)*t/seconds));}b.writeInt16LE(Math.round(32767*y*swell),44+2*i);}
 return b;
}
if(require.main===module){const dir=path.resolve(__dirname,'../src/data/generated');fs.mkdirSync(dir,{recursive:true});fs.writeFileSync(path.join(dir,'prayer-ambient.wav'),renderAmbient());}
module.exports={renderAmbient};
