/* App-Teile: offline speichern und Anleitung für den Home-Bildschirm. Nur auf eigener Adresse, nicht eingebettet. */
(() => {
  let own = false; try { own = window.top === window.self && !/claude/.test(location.hostname); } catch { } if (!own) return;
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => { });
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => { });
  const app = navigator.standalone || matchMedia('(display-mode: standalone)').matches, ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  if (ios && !app) { $('#inst').hidden = false; $('#instX').onclick = () => $('#inst').hidden = true; }
  for (const t of [400, 1200]) setTimeout(() => renderer && size(), t);
})();
