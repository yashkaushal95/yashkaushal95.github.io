(() => {
const root = document.documentElement, $ = (q, e = document) => e.querySelector(q), $$ = (q, e = document) => [...e.querySelectorAll(q)];
const bar = $('.bar'), lamp = $('.lamp', bar), radios = $$('input', bar);
const still = matchMedia('(prefers-reduced-motion: reduce)');
const keep = (k, v) => { try { sessionStorage.setItem(k, v); } catch {  } };
const lenses = $$('[data-stage]').map((stage) => {
const copy = stage.cloneNode(true), lens = document.createElement('div'), spot = $('.spot', stage);
copy.removeAttribute('data-stage');
copy.classList.add('uv');
copy.inert = true;
$$('[id]', copy).forEach((e) => e.removeAttribute('id'));
$$('img', copy).forEach((e) => { e.alt = ''; });
lens.className = 'lens';
lens.setAttribute('aria-hidden', 'true');
lens.append(copy);
stage.append(lens);
const L = { stage, x: 0, y: 0, tx: 0, ty: 0, r: 0, held: false, moving: false };
const draw = () => {
lens.style.transform = `translate(${L.x - L.r}px,${L.y - L.r}px)`;
copy.style.transform = `translate(${L.r - L.x}px,${L.r - L.y}px)`;
if (!L.tag) return;
const right = stage.offsetWidth - L.tag.offsetWidth - 6, x = L.x + L.r * 0.5;
L.tag.style.transform = `translate(${Math.max(0, Math.min(x, right))}px,${L.y - L.r * 1.02 - (x > right ? 26 : 0)}px)`;
};
const step = () => {
const dx = L.tx - L.x, dy = L.ty - L.y;
if (still.matches || Math.abs(dx) + Math.abs(dy) < 0.4) { L.x = L.tx; L.y = L.ty; L.moving = false; return draw(); }
L.x += dx * 0.2; L.y += dy * 0.2;
draw();
requestAnimationFrame(step);
};
const go = (x, y) => { L.tx = x; L.ty = y; if (!L.moving) { L.moving = true; requestAnimationFrame(step); } };
L.rest = () => { const s = stage.getBoundingClientRect(), b = spot.getBoundingClientRect(); return [b.left - s.left + b.width / 2, b.top - s.top + b.height / 2, b.width / 2]; };
L.fit = () => {
if (!stage.offsetWidth) return;
const [x, y, r] = L.rest();
L.r = r;
lens.style.width = lens.style.height = r * 2 + 'px';
copy.style.width = stage.offsetWidth + 'px';
copy.style.height = stage.offsetHeight + 'px';
if (!L.held) { L.x = L.tx = x; L.y = L.ty = y; }
draw();
};
const follow = (e) => {
const b = stage.getBoundingClientRect();
L.held = true;
stage.classList.add('touched');
go(e.clientX - b.left, e.clientY - b.top);
L.gone = (L.gone || 0) + 1;
if (L.tag && L.gone > 40) L.tag.classList.add('done');
};
const back = (e) => { if (e.pointerType === 'touch') return; L.held = false; stage.classList.remove('touched'); const [x, y] = L.rest(); go(x, y); };
stage.addEventListener('pointerdown', follow);
stage.addEventListener('pointermove', follow);
stage.addEventListener('pointerleave', back);
stage.addEventListener('pointercancel', back);
if (stage.classList.contains('stage')) {
L.tag = document.createElement('div');
L.tag.className = 'tag';
L.tag.textContent = 'Move the lamp';
L.tag.setAttribute('aria-hidden', 'true');
stage.append(L.tag);
}
new ResizeObserver(L.fit).observe(stage);
return L;
});
const fit = () => lenses.forEach((L) => L.fit());
fit();
document.fonts?.ready.then(fit);
const keepPlace = (change) => {
const here = $$('main section, main dl').find((e) => e.offsetHeight && e.getBoundingClientRect().bottom > innerHeight * 0.3);
const y = here?.getBoundingClientRect().top;
change();
if (here?.offsetHeight) scrollBy({ top: here.getBoundingClientRect().top - y, behavior: 'instant' });
else scrollTo({ top: 0, behavior: 'instant' });
fit();
};
const moved = () => new Map($$('.sheet .grow .w, .stage > .block > .badge > .stand').map((e) => [e, e.getBoundingClientRect()]));
const setTime = (len) => {
const before = moved();
keepPlace(() => { root.dataset.len = len; });
keep('for', len);
knob();
if (still.matches) return;
for (const [e, a] of before) {
const b = e.getBoundingClientRect();
if (!a.width || !b.width || a.bottom < -200 || a.top > innerHeight + 200) continue;
e.animate([{ transformOrigin: '0 0', transform: `translate(${a.left - b.left}px,${a.top - b.top}px) scale(${a.width / b.width})` }, { transformOrigin: '0 0', transform: 'none' }], { duration: 650, easing: 'cubic-bezier(.3,.9,.3,1)' });
}
$$('.grow > [data-from], .stage > .lens, .stage > .tag').forEach((e) => e.animate([{ opacity: 0 }, { opacity: 0, offset: 0.4 }, { opacity: 1 }], { duration: 750 }));
};
const knob = () => { const r = radios.find((i) => i.value === root.dataset.len); r.checked = true; bar.style.setProperty('--knob', r.parentNode.style.getPropertyValue('--at')); };
radios.forEach((r) => r.addEventListener('change', () => setTime(r.value)));
bar.addEventListener('submit', (e) => e.preventDefault());
knob();
document.addEventListener('click', (e) => {
const a = e.target.closest('a[href^="#"]'), to = a && a.hash.length > 1 && $(a.hash);
if (to && !to.offsetHeight) setTime('60');
const more = e.target.closest('a[href^="?for="]');
if (more) { e.preventDefault(); setTime(more.search.slice(5)); }
});
addEventListener('load', () => { const to = location.hash.length > 1 && document.getElementById(location.hash.slice(1)); if (to && !to.offsetHeight) { setTime('60'); to.scrollIntoView(); } });
document.addEventListener('click', (e) => {
if (e.target.closest('video')) return;
const link = e.target.closest('.play') || e.target.closest('.pic')?.querySelector('.play');
if (!link) return;
e.preventDefault();
const show = link.closest('.show'), film = document.createElement('video'), tell = $('.key .tell', show), is = $('.key .is', show);
film.src = link.href;
film.controls = film.muted = film.playsInline = true;
film.setAttribute('aria-label', link.dataset.says);
const swap = (on) => { show.classList.toggle('playing', on); tell.hidden = !on; is.hidden = on; };
film.addEventListener('ended', () => { film.remove(); swap(false); link.focus({ preventScroll: true }); });
link.parentNode.append(film);
swap(true);
film.focus({ preventScroll: true });
film.play().catch(() => {  });
});
const say = () => { const on = root.classList.contains('lit'); lamp.setAttribute('aria-checked', on); $('em', lamp).textContent = on ? 'on' : 'off'; };
lamp.addEventListener('click', () => {
const on = !root.classList.contains('lit'), b = $('i', lamp).getBoundingClientRect();
const change = () => { keepPlace(() => root.classList.toggle('lit', on)); keep('lamp', on ? 'on' : 'off'); say(); };
if (!document.startViewTransition || still.matches) return change();
root.style.setProperty('--lx', b.left + b.width / 2 + 'px');
root.style.setProperty('--ly', b.top + b.height / 2 + 'px');
root.dataset.flood = on ? 'on' : 'off';
document.startViewTransition(change).finished.finally(() => delete root.dataset.flood);
});
say();
})();
