import {deckSchema,type DocumentState} from './model';
const KEY='deckpilot:draft:v1';
export function saveDraft(doc:DocumentState){try{localStorage.setItem(KEY,JSON.stringify(doc));return true}catch{return false}}
export function loadDraft():DocumentState|null{try{const raw=localStorage.getItem(KEY);if(!raw)return null;const d=JSON.parse(raw);const deck=deckSchema.parse(d.deck);if(!['business','minimal','tech'].includes(d.theme)||!['mock','ai','mixed'].includes(d.source)||!d.brief||!Array.isArray(d.usage))return null;return{...d,deck}}catch{return null}}
