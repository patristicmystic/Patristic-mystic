import {unzipSync,strFromU8} from 'fflate';
import {DOMParser} from '@xmldom/xmldom';

export const EPUB_MAX_BYTES=8_000_000;
const title='A House Not Made with Hands',author='Alberto Carlesimo';
const knownFiles=new Set(['mimetype','META-INF/container.xml','META-INF/com.apple.ibooks.display-options.xml','EPUB/content.opf','EPUB/toc.ncx','EPUB/nav.xhtml','EPUB/text/title_page.xhtml','EPUB/text/cover.xhtml','EPUB/styles/stylesheet1.css','EPUB/media/file0.png','EPUB/media/epubcover.jpg',...Array.from({length:16},(_,i)=>'EPUB/text/ch'+String(i+1).padStart(3,'0')+'.xhtml')]);
export type EpubSection={id:string;title:string;html:string;anchors:string[]};
export type EpubToc={title:string;section:number;anchor:string;depth:number};
export type EpubEdition={title:string;author:string;identity:string;sections:EpubSection[];toc:EpubToc[];cover:Uint8Array;coverData:string};
const tags=new Set(['section','div','nav','h1','h2','h3','h4','p','em','strong','blockquote','ol','ul','li','br','hr','span','table','thead','tbody','tr','td','th','sup','sub','b','i','a','img']);
export const escapeHtml=(s:string)=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
const b64chars='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
function base64(bytes:Uint8Array){const out:string[]=[];let part='';for(let i=0;i<bytes.length;i+=3){const n=(bytes[i]<<16)|((bytes[i+1]||0)<<8)|(bytes[i+2]||0);part+=b64chars[n>>>18]+b64chars[(n>>>12)&63]+(i+1<bytes.length?b64chars[(n>>>6)&63]:'=')+(i+2<bytes.length?b64chars[n&63]:'=');if(part.length>=16384){out.push(part);part='';}}out.push(part);return out.join('');}
function xml(raw:string){if(/<!ENTITY|<!DOCTYPE[^>]*(?:\[|SYSTEM|PUBLIC)/i.test(raw))throw Error('Unsupported EPUB XML declarations.');const corrected=raw.replace(/<!DOCTYPE html>/gi,'').replace(/<img\b[^>]*>/gi,m=>m.endsWith('/>')?m:m.slice(0,-1)+' />');let invalid=false;const doc=new DOMParser({errorHandler:{warning:()=>{},error:()=>{invalid=true;},fatalError:()=>{invalid=true;}}}).parseFromString(corrected,'application/xml');if(invalid||!doc.documentElement)throw Error('Unable to read ebook markup.');return doc;}
type XmlDocument=ReturnType<typeof xml>;
type XmlElement=NonNullable<XmlDocument['documentElement']>;
type XmlNode=NonNullable<XmlElement['firstChild']>;
function children(node:XmlNode|XmlElement){const result:XmlNode[]=[];for(let child=node.firstChild;child;child=child.nextSibling)result.push(child);return result;}
const textOf=(el:XmlElement|null|undefined)=>(el?.textContent||'').trim();
function resolve(from:string,href:string){if(!href||href.length>300||/^[a-z][a-z0-9+.-]*:|^\/|\\|\?/i.test(href))return null;const [name,rawAnchor='']=href.split('#');if(!/^[A-Za-z0-9_.:/-]*$/.test(name)||!/^[A-Za-z0-9_.:-]*$/.test(rawAnchor))return null;const result=from.split('/');if(name){result.pop();for(const item of name.split('/')){if(item==='..'){if(result.length<=1)return null;result.pop();}else if(item&&item!=='.')result.push(item);}}return {path:result.join('/'),anchor:rawAnchor};}
function fingerprint(bytes:Uint8Array){let h=2166136261;for(const b of bytes)h=Math.imul(h^b,16777619);return bytes.length+'-'+(h>>>0).toString(16);}
export function parseAuthorEpub(bytes:Uint8Array):EpubEdition{
 if(bytes.length<100||bytes.length>EPUB_MAX_BYTES)throw Error('Choose the original author EPUB under 8 MB.');
 let total=0,count=0;
 const files=unzipSync(bytes,{filter:f=>{if(++count>40||f.originalSize>3_500_000||(total+=f.originalSize)>9_000_000)throw Error('EPUB exceeds safe extraction limits.');return knownFiles.has(f.name);}});
 function file(name:string){const data=files[name];if(!data)throw Error('Required EPUB file is missing: '+name);return data;}
 const read=(name:string)=>strFromU8(file(name));
 if(read('mimetype').trim()!=='application/epub+zip')throw Error('This file is not an EPUB.');
 const container=xml(read('META-INF/container.xml'));
 if(container.getElementsByTagName('rootfile')[0]?.getAttribute('full-path')!=='EPUB/content.opf')throw Error('Choose the supplied author edition.');
 const opf=xml(read('EPUB/content.opf'));
 if(textOf(opf.getElementsByTagName('dc:title')[0]).toLowerCase()!==title.toLowerCase()||textOf(opf.getElementsByTagName('dc:creator')[0])!==author)throw Error('Choose A House Not Made with Hands by Alberto Carlesimo.');
 const manifest=new Map<string,string>();
 for(const item of Array.from(opf.getElementsByTagName('item'))){const href=item.getAttribute('href')||'',target=resolve('EPUB/content.opf',href);if(target&&knownFiles.has(target.path))manifest.set(item.getAttribute('id')||'',target.path);}
 const spine=Array.from(opf.getElementsByTagName('itemref')).map(item=>manifest.get(item.getAttribute('idref')||'')||'');
 if(spine.length!==19||new Set(spine).size!==19||spine[0]!=='EPUB/text/cover.xhtml'||spine[1]!=='EPUB/text/title_page.xhtml'||spine[2]!=='EPUB/nav.xhtml'||spine.slice(3).some((p,i)=>p!=='EPUB/text/ch'+String(i+1).padStart(3,'0')+'.xhtml'))throw Error('This EPUB does not match the complete author edition.');
 const cover=file('EPUB/media/epubcover.jpg'),logo=file('EPUB/media/file0.png');
 if(cover[0]!==255||cover[1]!==216||cover[2]!==255||cover.length<10000||logo[0]!==137||logo[1]!==80||logo[2]!==78||logo[3]!==71)throw Error('Original ebook artwork is missing or invalid.');
 const coverData='data:image/jpeg;base64,'+base64(cover),logoData='data:image/png;base64,'+base64(logo);
 const tocDoc=xml(read('EPUB/nav.xhtml')),tocRoot=Array.from(tocDoc.getElementsByTagName('nav')).find(e=>e.getAttribute('id')==='toc');
 if(!tocRoot)throw Error('EPUB table of contents is missing.');
 const toc:EpubToc[]=[];
 for(const link of Array.from(tocRoot.getElementsByTagName('a'))){const target=resolve('EPUB/nav.xhtml',link.getAttribute('href')||'');if(!target)continue;const section=spine.indexOf(target.path);if(section<0)continue;let depth=0;for(let n=link.parentNode;n&&n!==tocRoot;n=n.parentNode)if(n.nodeName==='ol')depth++;toc.push({title:textOf(link),section,anchor:target.anchor,depth:Math.max(0,depth-1)});}
 const chapters=toc.filter(x=>/^Chapter \d+:/.test(x.title));if(chapters.length!==19||chapters.some((x,i)=>!x.title.startsWith('Chapter '+(i+1)+':')))throw Error('The ebook is missing one or more of its 19 chapters.');
 const sections:EpubSection[]=spine.map((path,index)=>{
  const doc=xml(read(path)),body=doc.getElementsByTagName('body')[0];if(!body)throw Error('Missing ebook body.');
  const anchors:string[]=[];
  function render(node:XmlNode,depth=0):string{
   if(depth>35)throw Error('EPUB markup too deeply nested.');
   if(node.nodeType===3||node.nodeType===4)return escapeHtml(node.nodeValue||'');
   if(node.nodeType!==1)return '';
   const el=node as unknown as XmlElement,tag=el.localName.toLowerCase();
   if(!tags.has(tag)||el.hasAttribute('hidden'))return '';
   const id=el.getAttribute('id')||'',className=el.getAttribute('class')||'';
   let attrs='';if(/^[A-Za-z0-9_.:-]{1,160}$/.test(id)){anchors.push(id);attrs+=' id="'+escapeHtml(id)+'"';}
   if(/^[A-Za-z0-9_ -]{1,100}$/.test(className))attrs+=' class="'+escapeHtml(className)+'"';
   if(tag==='img'){const img=resolve(path,el.getAttribute('src')||'');const source=img?.path==='EPUB/media/file0.png'?logoData:img?.path==='EPUB/media/epubcover.jpg'?coverData:'';return source?'<img src="'+source+'" alt="'+escapeHtml(el.getAttribute('alt')||'')+'">':'';}
   if(tag==='a'){const target=resolve(path,el.getAttribute('href')||'');const s=target?spine.indexOf(target.path):-1;if(s>=0&&target)attrs+=' href="#pm" data-section="'+s+'" data-anchor="'+escapeHtml(target.anchor)+'"';}
   if(tag==='ol'&&/^[1aAiI]$/.test(el.getAttribute('type')||''))attrs+=' type="'+el.getAttribute('type')+'"';
   if(tag==='br'||tag==='hr')return '<'+tag+attrs+'>';
   return '<'+tag+attrs+'>'+children(el).map(child=>render(child,depth+1)).join('')+'</'+tag+'>';
  }
  const html=index===0?'<div class="pm-cover"><img src="'+coverData+'" alt="Original book cover"></div>':children(body).map(node=>render(node)).join('');
  if(!html.trim())throw Error('An ebook section is empty.');
  return {id:path,title:index===0?'Cover':index===1?'Title page':index===2?'Contents':toc.find(t=>t.section===index&&!t.anchor)?.title||'Reading',html,anchors};
 });
 for(const entry of toc)if(entry.anchor&&!sections[entry.section].anchors.includes(entry.anchor))throw Error('Missing chapter link: '+entry.title);
 return {title,author,identity:fingerprint(bytes),sections,toc,cover,coverData};
}
