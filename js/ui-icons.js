// Local, scalable interface icons. Colour follows the selected theme through currentColor.
const PATHS = {
  wish: '<path d="m12 3 2.6 5.6 6.1.9-4.4 4.3 1 6.2-5.3-2.9-5.3 2.9 1-6.2-4.4-4.3 6.1-.9Z"/>',
  incubate: '<path d="M18 14c0 4-2.7 7-6 7s-6-3-6-7S9 3 12 3s6 7 6 11Z"/><path d="M8.5 14.5c0 2 1.1 3.5 2.5 4"/>',
  dex: '<rect x="4" y="4" width="6" height="6" rx="1.4"/><rect x="14" y="4" width="6" height="6" rx="1.4"/><rect x="4" y="14" width="6" height="6" rx="1.4"/><rect x="14" y="14" width="6" height="6" rx="1.4"/>',
  bond: '<path d="M20.5 5.5a5 5 0 0 0-7.1 0L12 7l-1.4-1.5a5 5 0 0 0-7.1 7.1L12 21l8.5-8.4a5 5 0 0 0 0-7.1Z"/>',
  errand: '<circle cx="5" cy="18" r="2"/><path d="M7 18h7a3 3 0 0 0 3-3v-3"/><path d="M17 12s4-3.8 4-6a4 4 0 0 0-8 0c0 2.2 4 6 4 6Z"/><circle cx="17" cy="6" r="1.1"/>',
  wheel: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="2"/><path d="M12 3.5V10m0 4v6.5M3.5 12H10m4 0h6.5M6 6l4.5 4.5m3 3L18 18M6 18l4.5-4.5m3-3L18 6"/>',
  battle: '<path d="M12 3 4.5 6v5.5c0 4.5 3.5 7.8 7.5 10 4-2.2 7.5-5.5 7.5-10V6Z"/><path d="m12 7 1.2 3.8L17 12l-3.8 1.2L12 17l-1.2-3.8L7 12l3.8-1.2Z"/>',
  archive: '<path d="M5 5.5A2.5 2.5 0 0 1 7.5 3H20v15H7.5A2.5 2.5 0 0 0 5 20.5Zm0 15A2.5 2.5 0 0 0 7.5 23H20v-5M9 7h7M9 11h5"/>',
  fossils: '<path d="m12 3 7 6-3 11H8L5 9Zm-7 6h14M9 9l3 11 3-11M8.5 6h7"/>',
  kitchen: '<path d="M4 11h16a8 8 0 0 1-16 0Z"/><path d="M9 4c-1 1.5 1 2.5 0 4M13 4c-1 1.5 1 2.5 0 4M2.5 11H4m16 0h1.5"/>',
  atlas: '<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="10" r="1.6"/><path d="m21 16-5-5-8 8"/>',
  research: '<path d="M10 3v6l-5 10a1.5 1.5 0 0 0 1.3 2h11.4a1.5 1.5 0 0 0 1.3-2L14 9V3M8 3h8M7.5 15h9"/>',
  titles: '<circle cx="12" cy="9" r="5.5"/><path d="m9 13.8-1.5 7.2L12 19l4.5 2-1.5-7.2M12 6.5l.8 1.7 1.8.2-1.3 1.2.3 1.8-1.6-.9-1.6.9.3-1.8-1.3-1.2 1.8-.2Z"/>',
  dice: '<path d="M12 2.5 20.5 7v10L12 21.5 3.5 17V7Z"/><path d="M12 2.5 7.5 12h9ZM3.5 7l4 5-4 5m17-10-4 5 4 5M7.5 12 12 21.5l4.5-9.5"/>',
  xia: '<path d="M3 11 12 4l9 7M5.5 9.5V20h13V9.5M10 20v-5h4v5"/>',
  ocean: '<path d="M6 17c3-4 7-8 12-10l2-1 1 2-1.5 1.5C15 14 11 17.5 8 19c-2 .8-3.6-.6-2-2z"/><path d="M3 21c2 .8 3.5.8 5.5 0s3.5-.8 5.5 0 3.5.8 5.5 0"/>',
  sudoku: '<path d="M4 4h16v16H4zM9.33 4v16M14.67 4v16M4 9.33h16M4 14.67h16"/>',
  feedback: '<path d="M4 5h16v11H9l-4 3.5V16H4Z"/><path d="M8 9h8M8 12.5h5"/>',
  achievements: '<path d="M8 4h8v5a4 4 0 0 1-8 0zM8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M8 20h8M10 17h4"/>',
  checkin: '<path d="M4 6h16v14H4zM4 10h16M8 3v5M16 3v5M8.5 15l2.2 2.2 4.8-4.8"/>',
  photo: '<path d="M4 7h3l2-2h6l2 2h3v12H4zM12 9.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7zM17.5 9.5h.01"/>',
  share: '<path d="M5 4h14v16H5zM8 15l3-3 2 2 3-4M8 8h3"/>',
  bingo: '<path d="M4 4h16v16H4zM9.33 4v16M14.67 4v16M4 9.33h16M4 14.67h16"/>',
};
const drawn = {}; // 同一個圖示只解析一次，之後複製（入住安排一次要放三百個）
export function featureIcon(name) { return (drawn[name] ||= drawIcon(name)).cloneNode(true); }
function drawIcon(name) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.classList.add('feature-icon');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '1.6');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('focusable', 'false');
  svg.innerHTML = PATHS[name] || PATHS.archive;
  return svg;
}
