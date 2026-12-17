import {buildScene,WIDTH,HEIGHT} from './scene';
import type {Slide,ThemeId} from './model';
import {themes} from './themes';
export function SlideView({slide,theme,index=0,total=8,decorative=false}:{slide:Slide;theme:ThemeId;index?:number;total?:number;decorative?:boolean}){
 const scene=buildScene(slide,themes[theme],index,total);
 return <svg className="slide-svg" viewBox={`0 0 ${WIDTH} ${HEIGHT}`} role={decorative?'presentation':'img'} aria-label={decorative?undefined:`第 ${index+1} 页：${slide.title}`} xmlns="http://www.w3.org/2000/svg">
 <rect width={WIDTH} height={HEIGHT} fill={scene.background}/>
 {scene.elements.map((el,i)=>el.kind==='rect'?<rect key={i} x={el.x} y={el.y} width={el.w} height={el.h} rx={el.radius} fill={el.fill}/>:el.kind==='circle'?<circle key={i} cx={el.x} cy={el.y} r={el.r} fill={el.fill}/>:<text key={i} x={el.x} y={el.y+el.size} fill={el.color} fontSize={el.size} fontWeight={el.bold?700:400} fontFamily="Arial, 'PingFang SC', 'Microsoft YaHei', sans-serif">{el.lines.map((line,j)=><tspan key={j} x={el.x} dy={j===0?0:el.size*el.lineHeight}>{line||' '}</tspan>)}</text>)}
 </svg>
}
