// Synthetic structure only: no private manuscript or recordings in the repository.
module.exports=function completeBookFixture(quote=''){
 const chapterIds=Array.from({length:19},(_,i)=>'chapter-'+(i+1));
 const sectionIds=['title-page','section-1','section-2','section-3','section-4','part-1','part-2','part-3','part-4','part-5','section-10','section-11','section-12','section-13','section-14','section-15','section-16'];
 const ids=[...chapterIds,...sectionIds];
 return {format:'pm-audiobook-v1',title:'Synthetic test fixture',edition:'test',cover:'data:image/jpeg;base64,AA==',narrationTrackIds:ids.slice(0,29),tracks:ids.map(id=>({id,title:id,text:(id==='chapter-1'?quote+' ':'')+'Synthetic non-manuscript test text. '.repeat(45)}))};
};
