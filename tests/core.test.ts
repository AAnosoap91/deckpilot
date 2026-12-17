// @vitest-environment node
import{describe,it,expect}from'vitest';
import JSZip from'jszip';
import {mockDeck}from'../src/mock';
import{parseDeck,parseSlide}from'../src/model';
import{buildScene,fitText}from'../src/scene';
import{themes}from'../src/themes';
import{pptxBlob}from'../src/export';

describe('AI JSON contract',()=>{
 it('validates exact requested page count, language and six layouts',()=>{for(const language of ['zh','en'] as const){for(const count of [5,8,10,12]){const deck=mockDeck(language,count);expect(parseDeck(JSON.stringify(deck),count,language)).toEqual(deck)}}});
 it('rejects malformed and truncated JSON without accepting filler',()=>{expect(()=>parseDeck('{"title":',8,'zh')).toThrow('JSON');expect(()=>parseDeck(JSON.stringify({...mockDeck(),slides:mockDeck().slides.slice(0,7)}),8,'zh')).toThrow('8 页')});
 it('rejects unsupported structure and page swaps',()=>{const deck=mockDeck();deck.slides[2].layout='cover';expect(()=>parseDeck(JSON.stringify(deck),8,'zh')).toThrow('结构校验');expect(()=>parseSlide(JSON.stringify(mockDeck().slides[2]),'content')).toThrow('重写内容')});
});
describe('layout and export',()=>{
 it('keeps supported Chinese and English samples inside slide safe areas for all themes',()=>{for(const language of ['zh','en'] as const)for(const t of Object.values(themes)){const deck=mockDeck(language);for(const [i,s] of deck.slides.entries()){const scene=buildScene(s,t,i,deck.slides.length);expect(scene.overflow,`${language}/${t.id}/slide ${i+1}`).toBe(false);expect(scene.elements.length).toBeGreaterThan(8)}}});
 it('flags extreme text before export instead of clipping',()=>{const layout=fitText('很长的中文内容'.repeat(200),200,30,24);expect(layout.fits).toBe(false)});
 it('writes a valid editable PPTX with real text, shapes and speaker notes',async()=>{const deck=mockDeck('zh');const blob=await pptxBlob(deck,'business');expect(blob.size).toBeGreaterThan(10000);const zip=await JSZip.loadAsync(await blob.arrayBuffer());const slides=Object.keys(zip.files).filter(x=>/^ppt\/slides\/slide\d+\.xml$/.test(x));expect(slides).toHaveLength(8);const xml=await zip.file('ppt/slides/slide1.xml')!.async('string');expect(xml).toContain('让好想法');expect(xml).toContain('<p:sp>');expect(xml).not.toContain('<p:pic>');expect(Object.keys(zip.files).filter(x=>/^ppt\/notesSlides\/notesSlide\d+\.xml$/.test(x))).toHaveLength(8)});
});
