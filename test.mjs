import assert from 'node:assert/strict';
import {diaries,groups,byId,levels,levelForGrade} from './dist/content.js';
import {commonTopics} from './dist/common-topics.js';
import {examples} from './dist/examples.js';
import {emptyState,validate,save,load,stats,addRecord,profileRecords,localDate} from './dist/storage.js';
import fs from 'node:fs';
assert.equal(groups.length,4);assert.equal(diaries.length,14);assert.equal(new Set(diaries.map(d=>d.id)).size,14);
let total=0,exampleTotal=0;
for(const d of diaries){assert.equal(d.topics.length,30,d.id);assert.equal(new Set(d.topics).size,30,d.id);total+=d.topics.length;assert.equal(d.questions.length,5);assert.equal(d.checks.length,4);assert.equal(examples[d.id].length,3);for(const ex of examples[d.id]){assert.equal(ex.versions.length,4);assert(ex.versions.every(s=>s.length>6));assert.equal(new Set(ex.versions).size,4);exampleTotal+=4}}
assert.equal(total,420);assert.equal(exampleTotal,168);assert.equal(commonTopics.length,50);
assert.equal(new Set(commonTopics.map(t=>t.title)).size,50);for(const t of commonTopics){assert(t.links.length>=3&&t.links.length<=5);assert(t.links.every(l=>byId[l.diary]&&l.text));assert.equal(new Set(t.links.map(l=>l.diary)).size,t.links.length)}
assert.deepEqual([0,1,2,3,4,5,6].map(levelForGrade),[0,1,1,2,2,3,3]);assert.equal(levels.length,4);
const ids=diaries.map(d=>d.id);const s=emptyState();s.profiles=[{id:'one',name:'첫째',grade:1},{id:'two',name:'둘째',grade:0}];s.active='one';
const today=localDate();assert(addRecord(s,today,'life'));assert(!addRecord(s,today,'life'));assert(addRecord(s,today,'life',true));assert(addRecord(s,today,'observe'));assert.deepEqual(stats(profileRecords(s)),{total:3,distinct:2,counts:{life:2,observe:1}});
s.active='two';assert.equal(profileRecords(s).length,0);assert(addRecord(s,today,'poem'));assert.equal(stats(profileRecords(s)).total,1);assert(!addRecord(s,'2099-01-01','life'));assert(!addRecord(s,'2026-02-31','life'));
const stub={v:null,setItem(k,v){this.v=v},getItem(){return this.v}};assert(save(s,stub));assert.deepEqual(load(ids,stub).state,s);assert.deepEqual(validate(JSON.parse(JSON.stringify(s)),ids),s);
assert.throws(()=>validate({...s,records:[{id:'bad',profile:'unregistered',diary:'life',date:today}]},ids));assert.throws(()=>validate({...s,records:[{id:'bad',profile:'one',diary:'unknown',date:today}]},ids));assert.throws(()=>validate({...s,profiles:[{id:'one',name:'',grade:9}]},ids));assert.throws(()=>validate({...s,records:[...s.records,s.records[0]]},ids));
const manifest=JSON.parse(fs.readFileSync('dist/manifest.webmanifest'));assert.equal(manifest.display,'standalone');assert(manifest.icons.every(i=>fs.existsSync('dist/'+i.src)));
for(const f of ['index.html','app.js','storage.js','content.js','examples.js','common-topics.js','styles.css','sw.js'])assert(fs.existsSync('dist/'+f));
console.log('PASS: '+diaries.length+' 갈래 · '+total+' 갈래별 글감 · '+commonTopics.length+' 공통 글감 · '+exampleTotal+' 수준별 예시 · 프로필 분리 · 중복 방지 · 날짜 검증 · 로컬 저장 · 백업 검증 · PWA 파일');
