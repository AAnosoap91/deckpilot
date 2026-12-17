import type {ThemeId} from './model';
export type Theme={id:ThemeId;name:string;caption:string;bg:string;ink:string;muted:string;accent:string;soft:string;card:string;line:string;dark:string;font:string};
export const themes:Record<ThemeId,Theme>={
 business:{id:'business',name:'商务',caption:'深海蓝 · 清晰有序',bg:'#F7F9FC',ink:'#172D4F',muted:'#64748B',accent:'#3869DB',soft:'#E7EDFB',card:'#FFFFFF',line:'#D8E1EF',dark:'#122744',font:'Arial'},
 minimal:{id:'minimal',name:'极简',caption:'暖纸白 · 从容留白',bg:'#FAF8F2',ink:'#252C28',muted:'#707971',accent:'#52785F',soft:'#E7ECE2',card:'#FFFFFF',line:'#DFE3DA',dark:'#243D31',font:'Arial'},
 tech:{id:'tech',name:'科技',caption:'午夜紫 · 锐意探索',bg:'#121727',ink:'#F2F3FC',muted:'#ACB5CE',accent:'#B7A3FF',soft:'#2D2A49',card:'#1C2338',line:'#353D55',dark:'#0C1020',font:'Arial'}
};
