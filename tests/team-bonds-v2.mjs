import assert from 'node:assert/strict';
import {readFileSync,statSync,existsSync} from 'node:fs';
import {TEAM_BONDS as EVERY,BOND_ALBUMS as ALBUMS,albumProgress,ensureTeamBonds,discoverBond,teamBond} from '../js/team-bonds.js';
import {THIRD_BONDS} from '../js/team-bonds-v3.js';
import {FOURTH_BONDS} from '../js/team-bonds-v4.js';
import {SECOND_BONDS} from '../js/team-bonds-v2.js';
import {CHARACTERS} from '../js/eggs.js';
import {buildBattleScenes} from '../js/battle-theater.js';
import {LEVELS} from '../js/affection.js';
import {ensureBattle,forecast,startBattle,collectBattle} from '../js/battle.js';
// 第五輯配方羈絆另外測（recipe-bonds.mjs）：搭檔可以同時在別組
const V5=/^v5-/,TEAM_BONDS=EVERY.filter(b=>!V5.test(b.album||'')),BOND_ALBUMS=ALBUMS.filter(a=>!V5.test(a.id));
assert.equal(TEAM_BONDS.length,40);assert.equal(THIRD_BONDS.length,8);assert.equal(SECOND_BONDS.length,12);assert.equal(new Set(TEAM_BONDS.map(b=>b.id)).size,40);
const nos=TEAM_BONDS.flatMap(b=>b.nos);assert.equal(nos.length,120);assert.equal(new Set(nos).size,120,'a collection version participates in one recipe');
assert(nos.every(n=>CHARACTERS[n]));assert.deepEqual(BOND_ALBUMS.map(a=>TEAM_BONDS.filter(b=>(b.album||'v1')===a.id).length),[13,6,3,2,1,6,2,2,2,2,1]);
const stamp='2026-11-30T04:00:00.000Z',oldIds=TEAM_BONDS.slice(0,13).map(b=>b.id);
const old={energy:728,fossils:51,dex:{'001':{at:stamp}},affection:{'001':{pts:150}},teamBonds:{unlocked:Object.fromEntries(oldIds.map(id=>[id,stamp])),runs:{heroes:8},presets:[{name:'我的甜點隊',nos:['001','002','005']},null,null,null,null]},eggs:{kept:{warmth:88}},kitchen:{saved:true}};
const before=structuredClone(old);ensureTeamBonds(old);assert.deepEqual(old,before,'old progress/resources/presets/runs survive');
assert.deepEqual(albumProgress(old,'v1'),{total:13,collected:13,completed:true,completedAt:stamp});assert.equal(albumProgress(old,'v2-daily').collected,0);assert(!albumProgress(old,'v2-daily').completed);assert.equal(discoverBond(old,['001','002','005']),null);
const max=LEVELS.at(-1),now=new Date('2026-12-05T09:00:00Z');
const completeV2 = {teamBonds:{unlocked:Object.fromEntries(TEAM_BONDS.slice(0,25).map(b=>[b.id,stamp]))}};
ensureTeamBonds(completeV2);
assert.equal(Object.keys(completeV2.teamBonds.unlocked).length,25);
for(const a of BOND_ALBUMS){
 const progress=albumProgress(completeV2,a.id);
 assert.equal(progress.completed,!/^v[34]-/.test(a.id));
 assert.equal(progress.completedAt,progress.completed?stamp:null);
}
for(const b of THIRD_BONDS){
 const series=b.album==='v3-animals'?'animals':'weather';
 assert(b.nos.every(n=>CHARACTERS[n].series===series));
 assert(b.alt&&b.caption&&b.speed<=.16);
}
for(const bond of [...SECOND_BONDS,...THIRD_BONDS,...FOURTH_BONDS]){
 assert.equal(bond.nos.length,3);assert(bond.clue&&bond.clue2&&bond.story.length>=4&&bond.story.length<=6);assert(bond.story.every(([n,t])=>bond.nos.includes(n)&&t.length>0));
 assert(bond.power>=0&&bond.power<=.20&&bond.speed>=0&&bond.speed<=.20);assert(bond.power+bond.speed<=.200001);
 const s={energy:123,fossils:45,dex:Object.fromEntries(bond.nos.map(n=>[n,{at:stamp}])),affection:Object.fromEntries(bond.nos.map(n=>[n,{pts:max}])),hatched:100,battle:{}};ensureBattle(s,now);ensureTeamBonds(s);
 const f=forecast(s,bond.nos,'mochi');assert.equal(f.bond.id,bond.id);assert.equal(teamBond(s,bond.nos).id,bond.id);
 const scene=unlocked=>buildBattleScenes({bondUnlocked:unlocked,report:{bond:bond.id}}).find(s=>s.kind==='bond');
 assert.equal(scene(false).art,null);
 const suffix = ['cat-dayoff','sun-rock'].includes(bond.id) ? '-v2' : '';
 assert.equal(scene(true).art,`assets/bonds/${bond.id}${suffix}.webp`);
 const missing=structuredClone(s);delete missing.dex[bond.nos[0]];assert.equal(teamBond(missing,bond.nos),null);
 const low=structuredClone(s);low.affection[bond.nos[0]].pts=max-1;assert.equal(teamBond(low,bond.nos),null);
 const trip=startBattle(s,'mochi',bond.nos,{now,rand:()=>0});assert.equal(typeof trip,'object');assert.equal(trip.report.discovered,bond.id);assert.equal(trip.report.bond,bond.id);assert.equal(s.teamBonds.unlocked[bond.id],now.toISOString());assert.equal(s.energy,123);assert.equal(s.fossils,45);
 assert.equal(discoverBond(s,bond.nos,now),null,'repeat discovery has no second reward');
 const until=new Date(Date.parse(trip.until)+1000);const first=collectBattle(s,trip.id,until);assert(first);const after={energy:s.energy,fossils:s.fossils,badges:s.battle.badges,clears:s.battle.stages.mochi.clears,unlocked:structuredClone(s.teamBonds.unlocked)};assert.equal(collectBattle(s,trip.id,until),null);assert.deepEqual({energy:s.energy,fossils:s.fossils,badges:s.battle.badges,clears:s.battle.stages.mochi.clears,unlocked:s.teamBonds.unlocked},after,'collecting battle twice adds no rewards or discoveries');
}
const manifest=JSON.parse(readFileSync(new URL('../art/team-bonds/second-album/manifest.json',import.meta.url)));assert.equal(manifest.assets.length,12);
for(const a of manifest.assets){for(const k of ['original','png','web','thumb'])assert(existsSync(new URL('../'+a[k],import.meta.url)));assert.equal(statSync(new URL('../'+a.web,import.meta.url)).size,a.bytes);assert(a.thumbBytes<70000);}
console.log('PASS: 40 unique recipes / 120 versions; old save and first-album completion; all 27 real dispatch/forecast/once-only discovery and battle claims; 12 second-album art files and lightweight thumbs.');
