// 咕咕的故事檔案館：只「讀」現有存檔整理出要顯示的內容，自己不存任何東西。
// 討伐 ← state.battle（stages / story / pages）；活動 ← state.events；支線 ← state.side；小湘 ← state.affection；旅行 ← state.errands。
// 沒解鎖的內容只回傳 locked，不帶標題和內文，避免劇透。
import { CHARACTERS, smallArt } from './eggs.js';
import { ENEMIES, CHAPTERS, EXTRA_STAGES, SPECIAL_PAGES, unlocked } from './battle.js';
import { guguOn, GUGU_PAGES } from './gugu.js';
import { levelOf, bondText } from './affection.js';
import { STORIES, PLACES } from './errands.js';
import { REVIEW_LABEL } from './gugu-reviews.js';
import { SIDE_LINES, SIDE_UNLOCK, WEEKLY_ORDER, WEEKLY_ANCHOR, lineReady, weeklyNow, nextTurnMs } from './side.js';
import { EVENT_DEFS, schedule } from './events.js';
import { EVENT_ID as STUDIO_EVENT, STUDIO_STORY } from './studio-jh.js';

const PRE_UPDATE = '改版前通關';

function stageFile(state, id) {
  const e = ENEMIES[id]; const st = state.battle?.stages?.[id];
  const open = unlocked(state, id);
  const cleared = Boolean(st?.clears);
  if (!open && !st?.tries) return { id, locked: true, stage: e.stage, boss: Boolean(e.boss), extra: Boolean(e.extra) };
  return {
    id, locked: false, stage: e.stage, boss: Boolean(e.boss), extra: Boolean(e.extra), name: e.name, emoji: e.emoji, art: e.art,
    met: Boolean(st?.tries), cleared,
    bio: st?.tries ? e.bio || '' : '', // 交手過才看得到介紹
    firstAt: cleared ? (st.firstAt || null) : null, firstLabel: cleared ? (st.firstAt ? null : PRE_UPDATE) : null,
    best: st?.best || 0, stars: st?.stars || 0, clears: st?.clears || 0, tries: st?.tries || 0,
    clue: cleared && e.clue ? e.clue : null,
    review: st?.review ? { ...st.review, label: REVIEW_LABEL[st.review.kind] || '' } : null,
    lines: cleared ? { intro: e.intro, weakTag: e.weakTag || '', weakHit: e.weakHit, win: e.win, lose: e.lose } : null,
  };
}

export function battleArchive(state) {
  const story = state.battle?.story || {};
  const chapters = CHAPTERS.map((ch) => {
    const stages = ch.stages.map((id) => stageFile(state, id));
    const boss = ch.stages.map((id) => ENEMIES[id]).find((e) => e.boss);
    const bossId = ch.stages.find((id) => ENEMIES[id].boss);
    const seenBefore = Boolean(story[`${bossId}:before`]) || Boolean(state.battle?.stages?.[bossId]?.tries);
    const seenAfter = Boolean(story[`${bossId}:after`]) || Boolean(state.battle?.stages?.[bossId]?.clears);
    const open = stages.some((s) => !s.locked);
    return {
      id: ch.id, name: open ? ch.name : null, locked: !open, stages, bossId,
      bossStory: boss?.story ? { before: seenBefore ? boss.story.before : null, after: seenAfter ? boss.story.after : null, bossName: seenBefore ? boss.name : null } : null,
      clues: stages.filter((s) => s.clue).map((s) => ({ stage: s.stage, text: s.clue })),
      clueTotal: ch.stages.filter((id) => ENEMIES[id].clue).length,
    };
  });
  const extras = EXTRA_STAGES.map((x) => ({ ...x, file: stageFile(state, x.id) }));
  const files = [...chapters.flatMap((c) => c.stages), ...extras.map((x) => x.file)];
  return {
    chapters, extras,
    collected: files.filter((f) => f.cleared).length, total: files.length,
    pages: { owned: state.battle?.pages || [], slots: guguOn() ? GUGU_PAGES : SPECIAL_PAGES }, // 特殊書頁＝咕咕的禁書（測試服先開）
  };
}

export function bondArchive(state) {
  const owned = Object.keys(CHARACTERS).filter((no) => state.dex?.[no]);
  const list = owned.map((no) => {
    const level = levelOf(state.affection?.[no]?.pts || 0);
    const text = bondText(no);
    return {
      no, name: CHARACTERS[no].name, image: CHARACTERS[no].image, level,
      story: level >= 3 ? text[3] : null,
      lines: [2, 4, 5].filter((lv) => level >= lv).map((lv) => ({ level: lv, text: text[lv] })),
    };
  });
  return { list, unlocked: list.filter((x) => x.story).length, total: Object.keys(CHARACTERS).length, met: owned.length };
}

export function travelArchive(state) {
  const found = state.errands?.stories || {};
  const album = state.errands?.album || [];
  const list = STORIES.map((s) => {
    if (!found[s.id]) return { id: s.id, locked: true };
    const entry = album.find((a) => a.story?.id === s.id);
    const text = entry?.story?.text || s.text({ name: '外面', ...(PLACES[entry?.place] || {}) });
    return { id: s.id, locked: false, title: s.title, text, at: found[s.id], who: entry ? entry.nos.map((no) => CHARACTERS[no]?.name).filter(Boolean).join('和') : '', place: entry?.place ? PLACES[entry.place]?.name : '' };
  });
  return { list, unlocked: list.filter((x) => !x.locked).length, total: STORIES.length };
}

// 支線故事（健檢 E10）：每週輪替收起來之後，看過的段落還能在這裡重讀；沒看過的只回傳 locked，不帶標題。
// 下檔的線（《島嶼不歸檔》）放成「過去的故事」：打完第 2 章就能從頭讀。只能讀，不算進度、不給信物和獎勵。
export function sideArchive(state, nowMs) {
  const grown = Boolean(state.battle?.stages?.[SIDE_UNLOCK]?.clears);
  const file = (line) => {
    const prog = state.side?.lines?.[line.id] || {}; const seen = state.side?.seen || {}; const past = Boolean(line.retired);
    const chapters = line.stages.filter((s) => s.story).map((s, i) => {
      const st = prog.stages?.[s.id];
      const before = past ? grown : Boolean(seen[`${s.id}:before`] || st?.tries || st?.clears);
      const after = past ? grown : Boolean(st?.clears);
      const got = prog.keepsakes?.[s.keepsake?.id] || null;
      return { no: i + 1, code: s.code, title: before ? s.title : null, foe: before ? s.name : null, scene: s.scene || line.scene, before, after, keepsake: got && s.keepsake ? { ...s.keepsake, at: got } : null };
    });
    const finale = past ? grown : Boolean(prog.doneAt);
    const parts = chapters.flatMap((c, i) => { const id = `side:${line.id}:${line.stages[i].id}`; return [{ id: `${id}:before`, open: c.before }, { id: `${id}:after`, open: c.after }]; });
    if (line.finale) parts.push({ id: `side:${line.id}:finale`, open: finale });
    return { id: line.id, name: line.name, tagline: line.tagline, art: line.keyArt ? smallArt(line.keyArt) : line.scene, past, chapters, finale: line.finale ? { open: finale, title: finale ? line.finale.title : null } : null,
      parts, read: parts.filter((x) => x.open).length, total: parts.length,
      now: weeklyNow(nowMs)?.line?.id === line.id, nextMs: past ? null : nextTurnMs(line.id, nowMs) };
  };
  // 每週線：輪過至少一次才列出來（還沒開的不先講），看過的排前面
  const opened = (id) => { for (let ms = WEEKLY_ANCHOR; ms <= nowMs; ms += 7 * 864e5) if (weeklyNow(ms)?.line?.id === id) return true; return false; };
  const lines = WEEKLY_ORDER.filter((id) => lineReady(id)).map((id) => file(SIDE_LINES[id])).filter((l) => l.read || opened(l.id));
  const past = Object.values(SIDE_LINES).filter((l) => l.retired).map(file);
  const all = [...lines, ...past];
  return { grown, lines, past, read: all.reduce((n, l) => n + l.read, 0), total: all.reduce((n, l) => n + l.total, 0) };
}

// 活動故事（玩家 12/23：重看墨痕江湖找很久，想跟支線一樣）：異世活動一檔一本，活動結束、撤下之後，看過的段落和拿到的信物都還在。
// 只收自己看過的（湘 12/23）：沒參加過的不列；沒看過的關卡不帶標題；隱藏劇情看過才出現。只能讀，不給獎勵。has：這段有沒有劇場（app.js 傳 epilogueFor）
export function eventArchive(state, nowMs, has = () => true) {
  const file = (def) => {
    const prog = state.events?.[def.id] || {}; const sch = schedule(def, nowMs);
    const over = Boolean(def.retired) || sch.state === 'archived';
    const phases = def.phases.map((ph) => ({ name: ph.name, chapters: ph.stages.map((sid) => {
      const s = def.stages[sid]; const st = prog.stages?.[sid]; const id = `${def.id}:${sid}`;
      const after = Boolean(st?.clears); const before = after || Boolean(prog.story?.[`${sid}:before`] || st?.tries);
      return { code: s.label, title: before ? s.title : null, before, after, parts: [{ id: `${id}:before`, open: before }, { id: `${id}:after`, open: after }].filter((x) => has(x.id)) };
    }) }));
    const theater = (key) => { const id = `${def.id}:keepsake:${key}`; return has(id) ? id : null; };
    const all = def.keepsakes?.list || []; const kept = all.filter((k) => prog.keepsakes?.[k.id]); const full = all.length > 0 && kept.length === all.length;
    const keepsakes = { list: kept.map((k) => ({ ...k, at: prog.keepsakes[k.id], play: theater(k.id) })), total: all.length, complete: full ? theater('complete') : null };
    const hidden = def.id !== STUDIO_EVENT ? [] : Object.entries(STUDIO_STORY).filter(([k]) => state.studioJh?.seen?.[k] && has(`studio:${k}`)).map(([k, s]) => ({ label: '茶肆', title: s.title, play: `studio:${k}` }));
    const parts = phases.flatMap((ph) => ph.chapters.flatMap((c) => c.parts)); const keep = all.length ? [...all.map((k) => k.id), 'complete'].filter(theater).length : 0;
    const read = parts.filter((x) => x.open).length + keepsakes.list.filter((k) => k.play).length + (keepsakes.complete ? 1 : 0) + hidden.length;
    return { id: def.id, name: def.name.replace(/^異世・/, ''), title: def.subtitle, tagline: def.tagline, art: smallArt(def.keyArt || ''), over, state: sch.state, startMs: sch.startMs || 0, endMs: sch.battleEndMs || 0,
      phases, keepsakes, hidden, parts, read, total: parts.length + keep + hidden.length };
  };
  const list = Object.values(EVENT_DEFS).map(file).filter((e) => e.read || (!e.over && (e.state === 'battle' || e.state === 'shop')));
  const books = list.filter((e) => e.read).sort((a, b) => Number(b.over) - Number(a.over) || b.startMs - a.startMs); // 已經結束的放前面：開著的在討伐頁就看得到
  return { books, waiting: list.filter((e) => !e.read), over: books.filter((e) => e.over).map((e) => e.name), read: list.reduce((n, e) => n + e.read, 0), total: list.reduce((n, e) => n + e.total, 0) };
}
