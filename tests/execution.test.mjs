import { test } from 'node:test';
import assert from 'node:assert/strict';
import { executePlan } from '../site/assets/lib/execution.mjs';
import { buildPlan } from '../site/assets/lib/allocate.mjs';
const line=(unitId,sailing, reasons=[])=>({unitId,sailing,status:'planned',reasons});
test('approval is not confirmation: rejected sailing batch sends nothing',()=>{
 const r=executePlan({lines:[line('A','S1'),line('B','S1'),line('C','S2')],failedSailings:new Set(['S1'])});
 assert.equal(r.bookings.size,1);assert.equal(r.states.get('A'),'COMMIT_FAILED');assert.equal(r.states.get('B'),'COMMIT_FAILED');
 assert.deepEqual(r.messages.map(m=>m.unitId),['C']);
});
test('retry preserves committed bookings and queues only previously failed lines',()=>{
 const lines=[line('A','S1'),line('B','S2')];
 const first=executePlan({lines,failedSailings:new Set(['S2'])});
 const retry=executePlan({lines,confirmed:first.bookings});
 assert.equal(retry.bookings.get('A').revision,1);assert.deepEqual(retry.messages.map(m=>m.unitId),['B']);
 const replay=executePlan({lines,confirmed:retry.bookings});assert.equal(replay.messages.length,0);
});
test('capacity correction requires customer contact and preserves previous booking until commit',()=>{
 const prior=new Map([['A',{sailing:'S1',revision:1}]]);
 const lines=[line('A','S2',['R-16 vessel swap'])];
 const blocked=executePlan({lines,confirmed:prior});assert.equal(blocked.states.get('A'),'CONTACT_REQUIRED');
 assert.equal(blocked.bookings.get('A').sailing,'S1');assert.equal(blocked.messages.length,0);
 const fixed=executePlan({lines,confirmed:prior,contacted:new Set(['A'])});
 assert.equal(fixed.bookings.get('A').sailing,'S2');assert.equal(fixed.messages[0].kind,'CORRECTION');assert.equal(fixed.messages[0].revision,2);
});
test('one uncontacted correction blocks its entire sailing batch',()=>{
 const r=executePlan({lines:[line('A','S2',['R-16']),line('B','S2')],confirmed:new Map([['A',{sailing:'S1',revision:1}]])});
 assert.equal(r.states.get('B'),'CONTACT_REQUIRED');assert.equal(r.messages.length,0);
});
test('vessel swap re-plans displaced confirmations without overbooking plugs',()=>{
 const unit=id=>({id,lm:10,reefer:true,customsOk:true,availableAt:0,bookedAt:0,originalDeparture:10,originalSailing:'OLD'});
 const a=unit('A'),b=unit('B');
 const r=buildPlan({units:[],confirmed:[{unit:a,sailing:'S1'},{unit:b,sailing:'S1'}],sailings:[{id:'S1',departs:300,lm:100,plugs:1,adr:0},{id:'S2',departs:400,lm:100,plugs:2,adr:0}],now:0});
 assert.equal(r.lines.find(l=>l.unitId==='A').sailing,'S1');assert.equal(r.lines.find(l=>l.unitId==='B').sailing,'S2');
 assert.equal(r.lines.find(l=>l.unitId==='B').escalate,true);assert.ok(r.left.every(s=>s.plugs>=0&&s.lm>=0));
});
import { breakEvenEvents, npv } from '../site/assets/lib/business-case.mjs';
test('break-even event frequency zeros discounted NPV',()=>{
 const p={buildCost:280000,runCost:40000,discountRate:.08,years:5};
 const threshold=breakEvenEvents(50000,p);assert.ok(Math.abs(npv(threshold*50000,p))<1e-7);
 assert.ok(npv((threshold-.1)*50000,p)<0);assert.equal(breakEvenEvents(0,p),Infinity);
});

test('dependent sailing swap fails atomically while independent commits survive',()=>{
 const confirmed=new Map([['A',{sailing:'S1',revision:1}],['B',{sailing:'S2',revision:1}]]);
 const lines=[line('A','S2',['R-16']),line('B','S1',['R-16']),line('C','S3')];
 const first=executePlan({lines,confirmed,failedSailings:new Set(['S1']),contacted:new Set(['A','B']),now:10});
 assert.equal(first.bookings.get('A').sailing,'S1');assert.equal(first.bookings.get('B').sailing,'S2');assert.deepEqual(first.messages.map(m=>m.unitId),['C']);
 const retry=executePlan({lines,confirmed:first.bookings,contacted:new Set(['A','B']),now:20});
 assert.equal(retry.bookings.get('A').sailing,'S2');assert.equal(retry.bookings.get('B').sailing,'S1');assert.equal(retry.bookings.get('A').confirmedAt,20);assert.equal(retry.bookings.get('C').revision,1);
});
test('capacity displacement is invariant to confirmed input order',()=>{
 const unit=id=>({id,lm:10,reefer:true,customsOk:true,availableAt:0,bookedAt:0,originalDeparture:10,originalSailing:'OLD'});
 const entries=[{unit:unit('A'),sailing:'S1',confirmedAt:20},{unit:unit('B'),sailing:'S1',confirmedAt:10}];
 const args={units:[],sailings:[{id:'S1',departs:300,lm:100,plugs:1,adr:0},{id:'S2',departs:400,lm:100,plugs:2,adr:0}],now:0};
 for(const confirmed of [entries,[...entries].reverse()]) {const r=buildPlan({...args,confirmed});assert.equal(r.lines.find(l=>l.unitId==='B').sailing,'S1');assert.equal(r.lines.find(l=>l.unitId==='A').sailing,'S2');}
});
