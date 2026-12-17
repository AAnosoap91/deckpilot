import pptxgen from 'pptxgenjs';
import {buildScene,WIDTH,HEIGHT} from './scene';
import type {Deck,ThemeId} from './model';
import {themes} from './themes';
export const PPTX_MIME='application/vnd.openxmlformats-officedocument.presentationml.presentation';
export function createPptx(deck:Deck,theme:ThemeId){
 const pptx=new pptxgen();pptx.defineLayout({name:'DECKPILOT',width:WIDTH/96,height:HEIGHT/96});pptx.layout='DECKPILOT';pptx.author='DeckPilot';pptx.subject='Created with DeckPilot on Anna';pptx.title=deck.title;pptx.company='DeckPilot';const lang=deck.language==='zh'?'zh-CN':'en-US';pptx.theme={headFontFace:deck.language==='zh'?'Microsoft YaHei':'Arial',bodyFontFace:deck.language==='zh'?'Microsoft YaHei':'Arial'};
 deck.slides.forEach((s,i)=>{
  const scene=buildScene(s,themes[theme],i,deck.slides.length);if(scene.overflow)throw new Error(`第 ${i+1} 页文字过多，请缩短内容后导出。`);
  const page=pptx.addSlide();page.background={color:scene.background.slice(1)};
  scene.elements.forEach(el=>{
   if(el.kind==='rect')page.addShape(el.radius?pptx.ShapeType.roundRect:pptx.ShapeType.rect,{x:el.x/96,y:el.y/96,w:el.w/96,h:el.h/96,fill:{color:el.fill.slice(1)},line:{color:el.fill.slice(1),transparency:100},rectRadius:(el.radius??0)/96});
   else if(el.kind==='circle')page.addShape(pptx.ShapeType.ellipse,{x:(el.x-el.r)/96,y:(el.y-el.r)/96,w:el.r*2/96,h:el.r*2/96,fill:{color:el.fill.slice(1)},line:{transparency:100}});
   else page.addText(el.lines.join('\n'),{x:el.x/96,y:el.y/96,w:el.w/96,h:el.h/96,fontFace:deck.language==='zh'?'Microsoft YaHei':'Arial',fontSize:el.size*.75,color:el.color.slice(1),bold:el.bold,margin:0,breakLine:false,valign:'top',lineSpacingMultiple:1.34,paraSpaceAfter:0,transparency:0,lang});
  });
  if(s.notes)page.addNotes(s.notes);
 });return pptx;
}
export async function pptxBlob(deck:Deck,theme:ThemeId):Promise<Blob>{return await createPptx(deck,theme).write({outputType:'blob',compression:true}) as Blob;}
export function safeFilename(title:string){return (title.replace(/[<>:"/\\|?*\u0000-\u001F]/g,'').trim().slice(0,70)||'DeckPilot')+'.pptx'}
export function localDownload(blob:Blob,name:string){const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),30000)}
