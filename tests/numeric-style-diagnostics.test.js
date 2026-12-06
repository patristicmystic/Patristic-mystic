const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const suspect=/(['"])\.(?:56|72)\1/g;
function walk(dir){return fs.readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(path.join(dir,e.name)):[path.join(dir,e.name)]);}
function scan(text){return text.split('\n').flatMap((line,i)=>[...line.matchAll(suspect)].map(m=>({line:i+1,value:m[0]})));}
test('report literal candidates for the observed numeric-string warnings without hiding runtime warnings',t=>{
 assert.deepEqual(scan('offset=".56"\n opacity={0.72}\n value=".72"').map(x=>x.line),[1,3]);
 const matches=['src','assets'].filter(dir=>fs.existsSync(path.join(root,dir))).flatMap(dir=>walk(path.join(root,dir))).filter(p=>/\.(tsx?|jsx?|svg|xml|html|css)$/.test(p)).flatMap(p=>scan(fs.readFileSync(p,'utf8')).map(m=>path.relative(root,p)+':'+m.line+' '+m.value));
 t.diagnostic(matches.length?'Potential literal warning sources:\n'+matches.join('\n'):'No exact quoted .56/.72 literals found in scanned UI source/assets. Runtime stack or computed SVG values still need device diagnosis.');
});
