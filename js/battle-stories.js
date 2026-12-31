// 進討伐或開檔案館才註冊。模組只會執行一次，兩個入口共用同一份劇場。
import { buildMainStories } from './main-story-theater.js';
import { buildSideStories } from './side-theater.js';
export { MAIN_THEATER_LIVE } from './main-story-theater.js';
buildMainStories();
buildSideStories();
