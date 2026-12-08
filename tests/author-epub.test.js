const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),Module=require('node:module'),ts=require('typescript');
const {zipSync,strToU8}=require('fflate');
const root=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
function load(file,extra={}){const filename=path.join(root,file),m=new Module(filename,module);m.filename=filename;m.paths=module.paths;const req=m.require.bind(m);m.require=id=>Object.prototype.hasOwnProperty.call(extra,id)?extra[id]:req(id);m._compile(ts.transpileModule(read(file),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,filename);return m.exports;}
const parser=load('src/data/authorEpub.ts'),{ebookHtml}=load('src/data/ebookHtml.ts',{'./authorEpub':parser});
function fixture({missing=false,hostile=false}={}){
 const files={},add=(name,text)=>files[name]=strToU8(text);
 add('mimetype','application/epub+zip');
 add('META-INF/container.xml','<container><rootfiles><rootfile full-path="EPUB/content.opf"/></rootfiles></container>');
 const paths=['text/cover.xhtml','text/title_page.xhtml','nav.xhtml',...Array.from({length:16},(_,i)=>'text/ch'+String(i+1).padStart(3,'0')+'.xhtml')];
 add('EPUB/content.opf','<package xmlns:dc="http://purl.org/dc/elements/1.1/"><metadata><dc:title>A House Not Made with Hands</dc:title><dc:creator>Alberto Carlesimo</dc:creator></metadata><manifest>'+paths.map((p,i)=>'<item id="i'+i+'" href="'+p+'"/>').join('')+'</manifest><spine>'+paths.map((_,i)=>'<itemref idref="i'+i+'"/>').join('')+'</spine></package>');
 const chapters=Array.from({length:missing?18:19},(_,i)=>'<li><a href="text/ch005.xhtml#chapter-'+(i+1)+'">Chapter '+(i+1)+': Example</a></li>').join('');
 for(const p of paths){
  let body=p==='nav.xhtml'?'<nav id="toc"><ol>'+chapters+'</ol></nav>':p==='text/ch005.xhtml'?Array.from({length:19},(_,i)=>'<section id="chapter-'+(i+1)+'"><h2>Chapter '+(i+1)+'</h2><p>Original <em>Greek πνεῦμα</em> &amp; text.</p></section>').join(''):'<section><h1>Original heading</h1><p>Text.</p></section>';
  if(hostile&&p==='text/ch005.xhtml')body+='<script>evil()</script><p onclick="evil()">Safe text</p><a href="https://evil.example">External link</a><img src="https://evil.example/x.png"/>';
  add('EPUB/'+p,'<?xml version="1.0"?><!DOCTYPE html><html xmlns="http://www.w3.org/1999/xhtml"><head><title>Book</title></head><body>'+body+'</body></html>');
 }
 files['EPUB/media/epubcover.jpg']=new Uint8Array(10001);files['EPUB/media/epubcover.jpg'].set([255,216,255]);files['EPUB/media/file0.png']=new Uint8Array([137,80,78,71,0]);
 return zipSync(files);
}
test('direct author EPUB parses all spine items and 19 original chapter anchors',()=>{
 const book=parser.parseAuthorEpub(fixture());assert.equal(book.sections.length,19);assert.equal(book.toc.length,19);assert.equal(book.toc[18].anchor,'chapter-19');assert.ok(book.coverData.startsWith('data:image/jpeg;base64,/9j/'));assert.ok(book.sections[7].html.includes('<em>Greek πνεῦμα</em> &amp; text.'));assert.throws(()=>parser.parseAuthorEpub(fixture({missing:true})),/19 chapters/);
});
test('untrusted EPUB markup is converted to inert local content',()=>{
 const book=parser.parseAuthorEpub(fixture({hostile:true}));const s=book.sections[7].html;assert.ok(s.includes('Safe text')&&!s.includes('evil()')&&!s.includes('onclick')&&!s.includes('evil.example'));
 const html=ebookHtml(book.sections[7],'paper',19,false,{section:7,fraction:0,anchor:'chapter-1'});assert.ok(html.includes("default-src 'none'")&&html.includes("connect-src 'none'")&&html.includes('column-fill:auto')&&html.includes('window.pmTurn'));
 const script=html.match(/<script nonce="pm-reader">([\s\S]+)<\/script>/)[1];assert.doesNotThrow(()=>new Function(script));
});
test('original ebook is private, verified before activation and uses its embedded cover',()=>{
 const s=read('src/components/EpubLibrary.tsx'),b=read('src/components/BookAudiobook.tsx');
 assert.ok(s.includes('parseAuthorEpub(bytes)')&&s.includes('equal(await out.bytes(),bytes)')&&s.indexOf('const result=await openSlot(target)')<s.indexOf('await AsyncStorage.setItem(slotKey,target)'));
 assert.ok(s.includes('source={{uri:installed.coverUri}}')&&s.includes('allowFileAccess={false}')&&s.includes("onShouldStartLoadWithRequest={r=>r.url==='about:blank'}"));
 assert.ok(b.includes('shelfTab===')&&b.includes('<EpubFeaturedBook library={epub}'));
});
test('continuous EPUB resumes a partial screen and keeps its fraction after viewport resize',()=>{
 const book=parser.parseAuthorEpub(fixture());
 const html=ebookHtml(book.sections[7],'paper',19,true,{section:7,fraction:.37,anchor:''});
 const script=html.match(/<script nonce="pm-reader">([\s\S]+)<\/script>/)[1];
 const callbacks={},reports=[];
 const viewport={
  clientHeight:500,scrollHeight:2500,scrollTop:0,
  addEventListener(){},
  scrollTo({top}){this.scrollTop=top;},
 };
 let resize;
 const window={
  addEventListener(event,callback){callbacks[event]=callback;},
  ReactNativeWebView:{postMessage(raw){reports.push(JSON.parse(raw));}},
 };
 require('node:vm').runInNewContext(script,{
  window,document:{readyState:'complete',getElementById:id=>id==='viewport'?viewport:{},addEventListener(){}},
  requestAnimationFrame:fn=>fn(),
  setTimeout:fn=>{resize=fn;return 1;},clearTimeout(){},
 });
 assert.equal(viewport.scrollTop,740);
 assert.equal(reports.at(-1).fraction,.37);
 viewport.clientHeight=600;
 viewport.scrollHeight=3600;
 callbacks.resize();
 resize();
 assert.equal(viewport.scrollTop,1110);
 assert.equal(reports.at(-1).fraction,.37);
});
