/** Makes the cart icon in the header answer a click: a small copy of the product picture flies to it, then the icon gives one beat. Reduced motion keeps only the beat. */
const pulse = (target: Element | null) => {
  if (target && typeof target.animate === 'function') target.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.3)' }, { transform: 'scale(1)' }], { duration: 320, easing: 'ease-out' });
};

export function flyToCart(from: Element | null | undefined, image?: string | null) {
  const target = document.querySelector('[data-cart-target]');
  const calm = typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!from || !target || !image || calm || typeof HTMLElement.prototype.animate !== 'function') { pulse(target); return; }
  const a = from.getBoundingClientRect(), b = target.getBoundingClientRect();
  const size = 56;
  const ghost = document.createElement('img');
  ghost.src = image; ghost.alt = ''; ghost.setAttribute('aria-hidden', 'true');
  Object.assign(ghost.style, { position: 'fixed', left: `${a.left + a.width / 2 - size / 2}px`, top: `${a.top + a.height / 2 - size / 2}px`, width: `${size}px`, height: `${size}px`, objectFit: 'cover', borderRadius: '9999px', zIndex: '9999', pointerEvents: 'none', boxShadow: '0 6px 18px rgb(0 0 0 / .35)' });
  document.body.append(ghost);
  const dx = b.left + b.width / 2 - (a.left + a.width / 2), dy = b.top + b.height / 2 - (a.top + a.height / 2);
  const flight = ghost.animate([
    { transform: 'translate(0, 0) scale(1)', opacity: 1 },
    { transform: `translate(${dx * 0.55}px, ${dy * 0.55 - 70}px) scale(.7)`, opacity: 1, offset: 0.55 },
    { transform: `translate(${dx}px, ${dy}px) scale(.2)`, opacity: 0.5 },
  ], { duration: 700, easing: 'cubic-bezier(.4, 0, .2, 1)' });
  const done = () => { ghost.remove(); pulse(target); };
  flight.addEventListener('finish', done); flight.addEventListener('cancel', () => ghost.remove());
}
