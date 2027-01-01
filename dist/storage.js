/* 저장과 데이터 유효성 검사: 외부 네트워크 호출 없음. */
export const KEY='diary-playground-v1';
export const emptyState=()=>({version:1,profiles:[],records:[],active:null});
export const uid=()=>globalThis.crypto?.randomUUID?.() || Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);
export const localDate=(d=new Date())=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
const validDate=s=>{if(typeof s!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(s))return false;const [y,m,d]=s.split('-').map(Number);return localDate(new Date(y,m-1,d))===s};
const textId=s=>typeof s==='string'&&s.length>0&&s.length<=100;
export function validate(input,diaryIds){
 if(!input||input.version!==1||!Array.isArray(input.profiles)||!Array.isArray(input.records)||input.profiles.length>100||input.records.length>100000)throw Error('일기 놀이터 백업 파일이 아니거나 지원하지 않는 형식이에요.');
 const ids=new Set(),recordIds=new Set();
 const profiles=input.profiles.map(p=>{if(!p||!textId(p.id)||ids.has(p.id)||typeof p.name!=='string'||!p.name.trim()||p.name.length>30||!Number.isInteger(p.grade)||p.grade<0||p.grade>6)throw Error('프로필 정보가 올바르지 않아요.');ids.add(p.id);return {id:p.id,name:p.name.trim(),grade:p.grade}});
 const records=input.records.map(r=>{if(!r||!textId(r.id)||recordIds.has(r.id)||!ids.has(r.profile)||!diaryIds.includes(r.diary)||!validDate(r.date)||r.date>localDate())throw Error('작성 기록에 올바르지 않은 정보가 있어요.');recordIds.add(r.id);return {id:r.id,profile:r.profile,diary:r.diary,date:r.date}});
 return {version:1,profiles,records,active:input.active===null?null:ids.has(input.active)?input.active:profiles[0]?.id||null};
}
export function load(ids,storage){try{storage=storage||globalThis.localStorage;let s=storage.getItem(KEY);return s?{state:validate(JSON.parse(s),ids),error:null}:{state:emptyState(),error:null}}catch(e){return {state:emptyState(),error:'저장 기록을 읽지 못했어요. 브라우저 설정을 확인하거나 백업을 복원해 주세요.'}}}
export function save(state,storage){try{storage=storage||globalThis.localStorage;storage.setItem(KEY,JSON.stringify(state));return true}catch(e){return false}}
export const profileRecords=(state)=>state.records.filter(r=>r.profile===state.active);
export function stats(records){const counts={};for(const r of records)counts[r.diary]=(counts[r.diary]||0)+1;return {counts,total:records.length,distinct:Object.keys(counts).length}}
export function addRecord(state,date,diary,allowDuplicate=false){if(!state.active||!validDate(date)||date>localDate())return false;if(!allowDuplicate&&state.records.some(r=>r.profile===state.active&&r.diary===diary&&r.date===date))return false;state.records.push({id:uid(),profile:state.active,date,diary});return true}
