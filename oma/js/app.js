/* App-Teile: offline speichern und Anleitung für den Home-Bildschirm */
(() => {
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => { });
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => { });
  const app = navigator.standalone || matchMedia('(display-mode: standalone)').matches, ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  if (ios && !app) { $('#inst').hidden = false; $('#instX').onclick = () => $('#inst').hidden = true; }
  /* iOS meldet beim Start aus dem Home-Bildschirm die Größe manchmal zu spät */
  for (const t of [400, 1200]) setTimeout(() => renderer && size(), t);
})();
