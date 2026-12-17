import type {Slide} from './model';
import type {Theme} from './themes';
export const WIDTH=1280, HEIGHT=720;
export type Rect={kind:'rect';x:number;y:number;w:number;h:number;fill:string;radius?:number};
export type Circle={kind:'circle';x:number;y:number;r:number;fill:string};
export type Text={kind:'text';x:number;y:number;w:number;h:number;text:string;lines:string[];size:number;color:string;bold:boolean;lineHeight:number;fits:boolean;role:'body'|'title'|'label'};
export type Element=Rect|Circle|Text;
export type Scene={background:string;elements:Element[];dense:boolean;overflow:boolean};
function charWidth(c:string){return /[\u2E80-\uFFFF]/u.test(c)?1:/[MW@%]/.test(c)?.85:/[il.,!':;| ]/.test(c)?.3:.57}
export function wrapText(text:string,width:number,size:number):string[]{
 const max=width/size; const result:string[]=[];
 for(const paragraph of text.split('\n')){
  let line='',used=0;
  const tokens=paragraph.match(/[A-Za-z0-9]+(?:['’\-][A-Za-z0-9]+)*|[^A-Za-z0-9]/gu)??[];
  for(const token of tokens){
   const weight=[...token].reduce((n,c)=>n+charWidth(c),0);
   if(used+weight>max&&line){result.push(line.trimEnd());line='';used=0}
   for(const c of token){const cw=charWidth(c);if(used+cw>max&&line){result.push(line.trimEnd());line='';used=0}if(!line&&c===' ')continue;line+=c;used+=cw;}
  }
  result.push(line.trimEnd());
 }
 return result;
}
export function fitText(text:string,w:number,h:number,maxSize:number,minSize=8){
 for(let size=maxSize;size>=minSize;size-=.5){const lines=wrapText(text,w*.96,size);if(lines.length*size*1.34<=h)return{lines,size,fits:true};}
 return{lines:wrapText(text,w*.96,minSize),size:minSize,fits:false};
}
export function buildScene(slide:Slide,theme:Theme,index=0,total=8):Scene{
 const e:Element[]=[]; const t=theme; const special=slide.layout==='cover'||slide.layout==='summary';
 const bg=special?t.dark:t.bg, ink=special?'#FFFFFF':t.ink, muted=special?'#BAC8DC':t.muted;
 const panel=t.id==='business'?'#213A57':t.id==='minimal'?'#365546':'#252A46';
 const rect=(x:number,y:number,w:number,h:number,fill:string,radius=0)=>e.push({kind:'rect',x,y,w,h,fill,radius});
 const circle=(x:number,y:number,r:number,fill:string)=>e.push({kind:'circle',x,y,r,fill});
 const text=(value:string,x:number,y:number,w:number,h:number,size:number,color=ink,bold=false,role:Text['role']='body')=>{
  if(!value)return; const fit=fitText(value,w,h,size);e.push({kind:'text',text:value,x,y,w,h,...fit,lineHeight:1.34,color,bold,role});
 };
 rect(64,53,28,5,t.accent,2);text(slide.eyebrow||'DECKPILOT',108,42,950,30,15,special?'#C2CDE0':t.accent,true,'label');
 rect(64,663,1152,1,special?'#40516B':t.line);
 text('DECKPILOT  /  '+(slide.layout==='cover'?'IDEAS INTO IMPACT':'PRESENTATION STUDIO'),64,680,960,22,11,muted,false,'label');
 text(`${String(index+1).padStart(2,'0')} / ${String(total).padStart(2,'0')}`,1130,678,90,24,13,muted,false,'label');
 if(slide.layout==='cover'){
  rect(915,135,250,376,panel,26);rect(950,180,250,376,t.accent,26);
  circle(1075,355,74,t.dark);rect(1007,350,136,10,t.accent,5);rect(1070,287,10,136,t.accent,5);
  text('MAKE\nIT MATTER.',976,455,200,77,26,t.dark,true);
  text(slide.title,64,176,820,285,66,'#FFFFFF',true,'title');
  text(slide.subtitle,68,490,790,120,25,'#C8D4E6');
 }else if(slide.layout==='summary'){
  text(slide.title,64,136,1090,150,55,'#FFFFFF',true,'title');text(slide.subtitle,68,296,1110,84,25,'#C8D4E6');
  const w=(1152-22*(slide.items.length-1))/slide.items.length;
  slide.items.forEach((item,i)=>{const x=64+i*(w+22);rect(x,422,w,194,panel,12);text(String(i+1).padStart(2,'0'),x+22,440,60,32,20,t.accent,true,'label');text(item.heading,x+22,483,w-44,50,23,'#FFFFFF',true);text(item.body,x+22,542,w-44,58,19,'#C8D4E6')});
 }else{
  text(slide.title,64,112,1152,126,46,t.ink,true,'title');
  text(slide.subtitle,68,248,1140,60,22,t.muted);
  const top=332, bottom=628;
  if(slide.layout==='content'){
   const h=(bottom-top-14*(slide.items.length-1))/slide.items.length;
   slide.items.forEach((item,i)=>{let y=top+i*(h+14);rect(64,y,1152,h,t.card,10);rect(64,y,4,h,t.accent,2);text(String(i+1).padStart(2,'0'),89,y+18,52,h-24,22,t.accent,true,'label');text(item.heading,159,y+16,297,h-25,25,t.ink,true);text(item.body,481,y+16,704,h-25,23,t.muted)});
  }else if(slide.layout==='compare'){
   slide.items.forEach((item,i)=>{const x=64+i*590;rect(x,top,562,bottom-top,i===0?t.card:t.soft,16);rect(x+28,top+28,42,5,t.accent,2);text(item.heading,x+28,top+58,506,58,31,t.ink,true);text(item.body,x+28,top+134,506,140,24,t.muted)});
  }else if(slide.layout==='cards'){
   const w=(1152-20*(slide.items.length-1))/slide.items.length;
   slide.items.forEach((item,i)=>{const x=64+i*(w+20);rect(x,top,w,bottom-top,t.card,14);circle(x+42,top+42,20,t.soft);text(String(i+1),x+34,top+28,25,28,19,t.accent,true,'label');text(item.heading,x+26,top+88,w-52,70,28,t.ink,true);text(item.body,x+26,top+170,w-52,103,23,t.muted)});
  }else{
   const w=1152/slide.items.length;rect(92,top+42,1090,3,t.line);
   slide.items.forEach((item,i)=>{const x=64+i*w;circle(x+28,top+44,23,t.accent);text(String(i+1),x+20,top+29,26,30,20,t.bg,true,'label');text(item.heading,x,top+101,w-26,72,28,t.ink,true);text(item.body,x,top+187,w-26,102,23,t.muted)});
  }
 }
 const texts=e.filter((x):x is Text=>x.kind==='text');
 return{background:bg,elements:e,dense:texts.some(x=>x.role!=='label'&&x.size<16),overflow:texts.some(x=>!x.fits)};
}
