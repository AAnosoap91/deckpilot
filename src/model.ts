import { z } from 'zod';
export const layouts = ['cover','content','compare','cards','timeline','summary'] as const;
export const layoutNames: Record<Layout,string> = {cover:'封面',content:'重点内容',compare:'左右对比',cards:'多列卡片',timeline:'流程 / 时间线',summary:'总结'};
export type Layout = typeof layouts[number];
const text = (max:number) => z.string().max(max);
export const slideSchema = z.object({
 layout:z.enum(layouts),eyebrow:text(40),title:z.string().min(1).max(100),subtitle:text(260),
 items:z.array(z.object({heading:text(70),body:text(650)})).max(4),notes:text(1200)
}).strict().superRefine((s,ctx)=>{
 const n=s.items.length;
 if ((s.layout==='cover' && n!==0)||(s.layout==='compare' && n!==2)||(['cards','timeline'].includes(s.layout)&&n<2)||(['content','summary'].includes(s.layout)&&n<1)) ctx.addIssue({code:'custom',path:['items'],message:'内容数量与布局不匹配'});
});
export const deckSchema=z.object({title:z.string().min(1).max(100),language:z.enum(['zh','en']),slides:z.array(slideSchema).min(5).max(12)}).strict();
export type Slide=z.infer<typeof slideSchema>;
export type Deck=z.infer<typeof deckSchema>;
export type ThemeId='business'|'minimal'|'tech';
export type Brief={topic:string;material:string;language:'zh'|'en';count:5|8|10|12;theme:ThemeId};
export type Usage={id:string;at:string;kind:'generate'|'rewrite';model:string;inputTokens:number|null;outputTokens:number|null;totalTokens:number|null;quotaConsumed:number|null;outcome:'received'|'valid'|'invalid'};
export type DocumentState={deck:Deck;theme:ThemeId;source:'mock'|'ai'|'mixed';brief:Brief;usage:Usage[]};
export function parseJson(raw:string):unknown {
 const clean=raw.trim().replace(/^```(?:json)?\s*/i,'').replace(/\s*```$/,'');
 try{return JSON.parse(clean)}catch{throw new Error('AI 返回的 JSON 格式不完整或无法解析。原有内容已保留；请缩短材料或减少页数后主动重试。')}
}
export function parseDeck(raw:string,count:number,language:'zh'|'en'):Deck {
 const result=deckSchema.safeParse(parseJson(raw));
 if(!result.success)throw new Error('AI 内容未通过结构校验（布局、文字长度或字段不符合要求）。原有内容已保留，请主动重试。');
 if(result.data.slides.length!==count)throw new Error(`AI 返回了 ${result.data.slides.length} 页，预期 ${count} 页。请主动重试。`);
 if(result.data.language!==language)throw new Error('AI 返回的语言与选择不一致，请主动重试。');
 if(result.data.slides[0].layout!=='cover'||result.data.slides.at(-1)?.layout!=='summary')throw new Error('AI 内容缺少封面或总结页，请主动重试。');
 return result.data;
}
export function parseSlide(raw:string,layout:Layout):Slide {
 const r=slideSchema.safeParse(parseJson(raw));
 if(!r.success||r.data.layout!==layout)throw new Error('重写内容未通过结构校验，已保留原页面。');
 return r.data;
}
