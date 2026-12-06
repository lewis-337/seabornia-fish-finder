const test = require('node:test');
const assert = require('node:assert/strict');
const P = require('../trip-state-v12.js');
const D = require('../public-data-v12.js');
const T = require('../trip-conditions-v12.js');
const HOME = 'J14-0170', OTHER = 'J47-0010';
function storage(initial={}) { const values=new Map(Object.entries(initial).map(([k,v])=>[k,JSON.stringify(v)]));return {values,getItem:k=>values.get(k)??null,setItem:(k,v)=>values.set(k,String(v)),removeItem:k=>values.delete(k)}; }
function fixture() {
 const a={...P.defaults(),speed:18,returnDate:'2026-12-06',returnTime:'15:00'};
 const b={...P.defaults(),speed:21,returnDate:'2026-12-07',returnTime:'14:00'};
 return storage({[P.key(HOME)]:a,[P.key(OTHER)]:b,'seabornia-active-trip-v1':{marinaId:HOME,name:'シーボニア',at:1796536800000},'seabornia-workspaces-v1':{schema_version:1,activeMarinaId:OTHER,workspaces:{[HOME]:{trip:a,fields:{returnDate:a.returnDate,returnTime:a.returnTime,catchMemo:'keep'}},[OTHER]:{trip:b,fields:{returnTime:b.returnTime}}}},'seabornia-v4-points':[{id:'p'}],'seabornia-v4-catches':[{id:'c'}]});
}
test('clearing a plan from another marina clears all owner copies and cannot resurrect after restart',()=>{
 const s=fixture();const other=s.getItem(P.key(OTHER));P.clearReturn(s,OTHER);
 assert.equal(P.active(s),null);assert.equal(P.read(s,P.key(HOME)).returnTime,'');
 const w=P.read(s,'seabornia-workspaces-v1').workspaces[HOME];assert.equal(w.trip.returnDate,'');assert.equal(w.fields.returnTime,'');assert.equal(w.fields.catchMemo,'keep');assert.equal(s.getItem(P.key(OTHER)),other);
 assert.equal(P.read(s,P.key(HOME)).speed,18);assert.equal(P.read(s,'seabornia-v4-points')[0].id,'p');assert.equal(P.read(s,'seabornia-v4-catches')[0].id,'c');
});
test('reset preserves the other marina reminder and personal records; resets only current trip fields',()=>{
 const s=fixture(),active=s.getItem('seabornia-active-trip-v1'),home=s.getItem(P.key(HOME));
 const r=P.reset(s,OTHER,Date.parse('2026-12-06T23:58:00+09:00'));
 assert.equal(r.date,'2026-12-06');assert.equal(r.hour,'23:58');assert.equal(r.speed,21);assert.equal(r.area,'marina');assert.equal(r.returnTime,'');assert.equal(s.getItem('seabornia-active-trip-v1'),active);assert.equal(s.getItem(P.key(HOME)),home);
 P.reset(s,HOME);assert.equal(P.active(s),null);
});
test('a partial quota write rolls back preferences, active reminder and workspace together',()=>{
 const s=fixture(),before=new Map(s.values),write=s.setItem;let count=0;
 s.setItem=(k,v)=>{if(++count===3)throw Error('quota');write(k,v)};
 assert.throws(()=>P.clearReturn(s,OTHER),/quota/);assert.deepEqual(s.values,before);
});
test('explicitly cleared null never migrates a legacy reminder; absence still migrates it',()=>{
 const s=fixture();s.removeItem('seabornia-active-trip-v1');assert.equal(P.active(s).marinaId,HOME);
 s.setItem('seabornia-active-trip-v1','null');assert.equal(P.active(s),null);
});
test('forecast merges preserve newest successful values per provider while retaining latest failed attempt',()=>{
 const part=t=>({fetchedAt:`2026-12-06T${t}:00+09:00`,hours:[{time:'2026-12-06T12:00',wave_height:1}]});
 const old={checkedAt:'2026-12-06T11:00:00+09:00',areas:{marina:{weather:part('11:00'),marine:part('09:00')}}};
 const next={checkedAt:'2026-12-06T12:00:00+09:00',areas:{marina:{weather:{...part('10:00'),status:'failed',checkedAt:'2026-12-06T12:00:00+09:00'},marine:part('12:00')}}};
 const d=D.mergeForecast(old,next);assert.equal(d.areas.marina.weather.fetchedAt,old.areas.marina.weather.fetchedAt);assert.equal(d.areas.marina.weather.status,'failed');assert.equal(d.areas.marina.marine.fetchedAt,next.areas.marina.marine.fetchedAt);
});
test('forecast range, missing values and invalid future collection stamps are not fresh forecasts',()=>{
 const a={weather:{fetchedAt:'invalid',hours:[{time:'2026-12-06T12:00',wind_speed_10m:4}]},marine:{fetchedAt:'2026-12-06T11:00:00+09:00',hours:[{time:'2026-12-06T12:00',wave_height:null,wave_period:null}]}};
 const now=T.epoch('2026-12-06','12:00');assert.equal(T.forecast(a,'2026-12-06','12:00',now).weatherStatus,'delayed');assert.equal(T.forecast(a,'2026-12-06','12:00',now).marineStatus,'unavailable');assert.equal(T.forecast(a,'2026-12-05','12:00',now).weatherReason,'past');assert.equal(T.forecast(a,'2026-12-07','12:00',now).weatherReason,'outside');
});
test('HTTP-success catch data remains delayed or partially unavailable when the source state says so',()=>{
 const now=Date.parse('2026-12-06T12:00:00+09:00');assert.equal(D.catchState({last_success:'2026-11-28T00:00:00Z'},now).state,'delayed');assert.equal(D.catchState({last_success:'2026-12-06T11:00:00+09:00',source_status:[{result:'ok'},{ok:false}]},now).state,'partial');assert.equal(D.catchState({},now,true).state,'saved');
 assert.equal(D.mergeCatches({last_success:'2026-12-06',reports:['new']},{last_success:'2026-12-01',reports:['old']}).reports[0],'new');
});
test('persistent write refusal leaves every original key and all private workspace data untouched',()=>{
 const s=fixture(),before=new Map(s.values);s.setItem=()=>{throw Error('persistent denied')};
 assert.throws(()=>P.clearReturn(s,OTHER),/persistent/);assert.deepEqual(s.values,before);
});
test('a partial forecast response retains absent areas and the latest attempt state at equal fetchedAt',()=>{
 const p={fetchedAt:'2026-12-06T10:00:00Z',checkedAt:'2026-12-06T12:00:00Z',status:'failed',hours:[]};
 const old={areas:{a:{weather:p},keep:{weather:p}}},incoming={areas:{a:{weather:{...p,checkedAt:'2026-12-06T11:00:00Z',status:'ok'}}}};
 const r=D.mergeForecast(old,incoming);assert.equal(r.areas.a.weather.status,'failed');assert.ok(r.areas.keep);
});
test('a newer all-failed home check cannot be replaced by an old success response',()=>{
 const old={last_success:'2026-12-06T10:00:00Z',last_collected:'2026-12-06T12:00:00Z',source_status:[{result:'failed'}],reports:['keep']};
 const incoming={...old,last_collected:'2026-12-06T11:00:00Z',source_status:[{result:'ok'}]};
 assert.equal(D.mergeCatches(old,incoming).source_status[0].result,'failed');
});
test('reset removes the saved plan while preserving the reusable boat speed',()=>{
 const s=fixture();const result=P.reset(s,HOME);assert.equal(result.savedPlan,false);assert.equal(result.speed,18);
});
