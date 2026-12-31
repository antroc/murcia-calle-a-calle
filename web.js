// Menú del móvil
const cabecera = document.querySelector('.barra');
const menu = cabecera.querySelector('.menu');
const abre = si => { cabecera.classList.toggle('abierta', si); menu.setAttribute('aria-expanded', si); menu.textContent = si ? 'Cerrar' : 'Menú'; };
menu.addEventListener('click', () => abre(!cabecera.classList.contains('abierta')));
cabecera.querySelectorAll('a').forEach(a => a.addEventListener('click', () => abre(false)));
document.addEventListener('click', e => { if (!cabecera.contains(e.target)) abre(false); });
addEventListener('keydown', e => { if (e.key === 'Escape' && cabecera.classList.contains('abierta')) { abre(false); menu.focus(); } });

// Mapa: al pasar por un número se señala su nombre, y al revés
const luz = (n, si) => document.querySelectorAll(`.plano [data-n="${n}"]`).forEach(e => e.classList.toggle('luz', si));
document.querySelectorAll('.plano [data-n]').forEach(e => {
  e.addEventListener('pointerenter', () => luz(e.dataset.n, true));
  e.addEventListener('pointerleave', () => luz(e.dataset.n, false));
});

// Antes y después
document.querySelectorAll('.compara input').forEach(b => b.addEventListener('input', () => b.parentElement.style.setProperty('--x', b.value + '%')));

// Pedanías: solo se ve la elegida; las demás esperan en la lista
const panel = document.querySelector('.panel');
if (panel) {
  const fichas = [...document.querySelectorAll('.ficha')];
  const lista = document.querySelector('.indice');
  const elegida = document.querySelector('.elige select');
  const atras = document.querySelector('.pasa .atras'), alante = document.querySelector('.pasa .alante');
  const nombre = k => fichas[(k + fichas.length) % fichas.length].querySelector('h3').textContent;
  let cual = 0;
  const elige = k => {
    cual = (k + fichas.length) % fichas.length;
    fichas.forEach((f, j) => {
      f.classList.toggle('activa', j === cual);
      if (j === cual) return;
      f.querySelector('video')?.pause();
      const abierto = f.querySelector('iframe');
      if (abierto) abierto.replaceWith(abierto.boton);
    });
    const v = fichas[cual].querySelector('video[data-poster]'), y = fichas[cual].querySelector('.yt img[data-src]');
    if (v) { v.poster = v.dataset.poster; delete v.dataset.poster; }
    if (y) { y.src = y.dataset.src; delete y.dataset.src; }
    lista.querySelectorAll('a').forEach((a, j) => j === cual ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
    elegida.value = fichas[cual].id;
    atras.textContent = nombre(cual - 1);
    alante.textContent = nombre(cual + 1);
  };
  const deDireccion = () => fichas.findIndex(f => '#' + f.id === location.hash);
  panel.classList.add('una');
  document.querySelector('.pasa').hidden = false;
  elige(Math.max(0, deDireccion()));
  if (deDireccion() >= 0) document.querySelector('#pedanias').scrollIntoView();
  lista.addEventListener('click', e => {
    const a = e.target.closest('a');
    if (!a) return;
    e.preventDefault();
    history.replaceState(null, '', a.hash);
    elige(deDireccion());
  });
  elegida.addEventListener('change', () => { history.replaceState(null, '', '#' + elegida.value); elige(deDireccion()); });
  document.querySelectorAll('.plano a').forEach(a => a.addEventListener('click', e => {
    e.preventDefault();
    history.pushState(null, '', a.getAttribute('href'));
    elige(deDireccion());
    document.querySelector('#pedanias').scrollIntoView();
  }));
  addEventListener('popstate', () => { if (deDireccion() >= 0) elige(deDireccion()); });
  const mueve = d => { elige(cual + d); history.replaceState(null, '', '#' + fichas[cual].id); panel.scrollIntoView(); };
  atras.addEventListener('click', () => mueve(-1));
  alante.addEventListener('click', () => mueve(1));
}

// Capturas a pantalla completa
const visor = document.querySelector('dialog');
const grande = visor.querySelector('img');
const texto = visor.querySelector('p');
const fotos = [...document.querySelectorAll('.foto')];
let i = 0;
const pon = k => {
  i = (k + fotos.length) % fotos.length;
  const f = fotos[i], im = f.querySelector('img');
  grande.src = f.dataset.grande;
  grande.alt = im.alt;
  texto.textContent = f.querySelector('span')?.textContent || im.alt;
};
fotos.forEach((f, k) => f.addEventListener('click', () => { pon(k); visor.showModal(); }));
visor.querySelector('.antes').addEventListener('click', () => pon(i - 1));
visor.querySelector('.despues').addEventListener('click', () => pon(i + 1));
visor.querySelector('.cierra').addEventListener('click', () => visor.close());
grande.addEventListener('click', () => visor.close());
let desde = null;
visor.addEventListener('touchstart', e => { desde = e.touches.length === 1 ? e.touches[0].clientX : null; }, { passive: true });
visor.addEventListener('touchend', e => {
  if (desde === null) return;
  const d = e.changedTouches[0].clientX - desde;
  if (Math.abs(d) > 45) pon(i + (d < 0 ? 1 : -1));
});
visor.addEventListener('keydown', e => {
  if (e.key === 'ArrowLeft') pon(i - 1);
  if (e.key === 'ArrowRight') pon(i + 1);
});

// En el móvil el diario empieza corto
const diario = document.querySelector('.diario'), mas = document.querySelector('.mas');
if (diario) {
  if (matchMedia('(max-width: 700px)').matches) { diario.classList.add('corto'); mas.hidden = false; }
  mas.addEventListener('click', () => { diario.classList.remove('corto'); mas.hidden = true; });
}

// Quien pide menos movimiento ve la portada quieta
const portada = document.querySelector('.portada video');
if (portada && matchMedia('(prefers-reduced-motion: reduce)').matches) { portada.removeAttribute('autoplay'); portada.pause(); }

// YouTube: hasta que no se pulsa no se carga nada suyo
document.querySelectorAll('.yt').forEach(b => b.addEventListener('click', () => {
  const f = document.createElement('iframe');
  f.src = `https://www.youtube-nocookie.com/embed/${b.dataset.yt}?autoplay=1&rel=0`;
  f.title = b.getAttribute('aria-label');
  f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
  f.allowFullscreen = true;
  f.boton = b;
  b.replaceWith(f);
  f.focus();
}));

// Compartir: el menú del móvil o, si no lo hay, copia la dirección
document.querySelectorAll('.comparte').forEach(b => b.addEventListener('click', async () => {
  const url = document.querySelector('link[rel="canonical"]').href;
  if (navigator.share) { try { await navigator.share({ title: document.title, url }); } catch { /* cerrado sin compartir */ } return; }
  try { await navigator.clipboard.writeText(url); b.textContent = 'Dirección copiada'; } catch { prompt('Copia la dirección', url); }
}));

// Al poner un vídeo se paran los demás
const videos = [...document.querySelectorAll('video[controls]')];
videos.forEach(v => v.addEventListener('play', () => videos.forEach(o => o !== v && o.pause())));
