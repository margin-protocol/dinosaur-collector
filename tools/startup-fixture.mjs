import { testSeed } from '../js/test-server.js';
import { TEAM_BONDS } from '../js/team-bonds.js';
import { writeFileSync } from 'node:fs';
const now = new Date(),
  at = now.toISOString();
const state = testSeed({ egg: { id: 'origin', warmth: 20, since: at } }, now);
state.battle.story = Object.fromEntries(
  Object.keys(state.battle.stages).flatMap((id) => ['before', 'after'].map((k) => ['main:' + id + ':' + k, at])),
);
state.teamBonds = { unlocked: Object.fromEntries(TEAM_BONDS.map((b) => [b.id, at])) };
state.tutorial = null;
writeFileSync('/tmp/siang-fixture.json', JSON.stringify(state));
