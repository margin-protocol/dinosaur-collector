import { renderBattleLog } from './battle-log.js';
import { createBattleTheater } from './battle-theater.js';

export function createReport(syncRoomActivity) {
  const $ = id => document.getElementById(id);
  const battleTheater = createBattleTheater({root:$('battle-theater'),details:$('battle-result-details'),dialog:$('battle-result'),replay:$('battle-replay'),onActivity:syncRoomActivity});
  return { renderBattleLog, battleTheater };
}
