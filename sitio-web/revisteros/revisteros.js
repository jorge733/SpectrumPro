'use strict';
/* Revisteros: amplía las imágenes de los artículos en un visor sobre la página. */
(() => {
  if (typeof HTMLDialogElement !== 'function') return;
  let visor = null;
  function abrir(img) {
    if (!visor) {
      visor = document.createElement('dialog');
      visor.className = 'rv-visor';
      visor.innerHTML = '<button type="button" aria-label="Cerrar imagen">✕</button><figure><img alt=""><figcaption></figcaption></figure>';
      visor.querySelector('button').addEventListener('click', () => visor.close());
      visor.addEventListener('click', e => { if (e.target !== visor.querySelector('img')) visor.close(); });
      visor.addEventListener('close', () => document.documentElement.classList.remove('sin-scroll'));
      document.body.append(visor);
    }
    const im = visor.querySelector('img');
    im.src = img.currentSrc || img.src;
    im.alt = img.alt;
    visor.querySelector('figcaption').textContent = img.alt;
    document.documentElement.classList.add('sin-scroll');
    visor.showModal();
  }
  document.addEventListener('click', e => {
    const b = e.target.closest('.rv-ampliar');
    if (b) abrir(b.querySelector('img'));
  });
})();
