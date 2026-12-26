// Mapa: al pasar por un número se señala su nombre, y al revés
const luz = (n, si) => document.querySelectorAll(`[data-n="${n}"]`).forEach(e => e.classList.toggle('luz', si));
document.querySelectorAll('.plano [data-n]').forEach(e => {
  e.addEventListener('pointerenter', () => luz(e.dataset.n, true));
  e.addEventListener('pointerleave', () => luz(e.dataset.n, false));
});

// Antes y ahora
const barra = document.querySelector('.compara input');
barra.addEventListener('input', () => barra.parentElement.style.setProperty('--x', barra.value + '%'));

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
visor.addEventListener('keydown', e => {
  if (e.key === 'ArrowLeft') pon(i - 1);
  if (e.key === 'ArrowRight') pon(i + 1);
});

// Quien pide menos movimiento ve la portada quieta
const portada = document.querySelector('.portada video');
if (matchMedia('(prefers-reduced-motion: reduce)').matches) { portada.removeAttribute('autoplay'); portada.pause(); }
