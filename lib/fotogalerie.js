/* Trimwerk · Foto-Galerie: Vorschaubilder in .phgrid antippen → Vollbild mit Pfeilen, Wischen, Tastatur */
(function(){
  const css = `
.fgx{position:fixed;inset:0;z-index:1000;background:rgba(5,9,13,.97);display:flex;align-items:center;justify-content:center;touch-action:pan-y pinch-zoom}
.fgx[hidden]{display:none}
.fgx img{max-width:94vw;max-height:84vh;object-fit:contain;border-radius:4px;user-select:none;-webkit-user-drag:none;transition:transform .2s ease}
.fgx .fgx-btn{position:absolute;border:none;background:rgba(255,255,255,.12);color:#fff;width:52px;height:52px;border-radius:50%;font-size:28px;line-height:1;cursor:pointer;display:flex;align-items:center;justify-content:center}
.fgx .fgx-btn:hover{background:rgba(255,255,255,.22)}
.fgx .fgx-prev{left:14px;top:50%;transform:translateY(-50%)}
.fgx .fgx-next{right:14px;top:50%;transform:translateY(-50%)}
.fgx .fgx-close{right:14px;top:calc(14px + env(safe-area-inset-top));font-size:26px}
.fgx .fgx-cap{position:absolute;left:0;right:0;bottom:calc(16px + env(safe-area-inset-bottom));text-align:center;color:#dfe6ec;font-size:15px;padding:0 70px}
.fgx .fgx-open{color:#9ccbf2;margin-left:10px}
@media (max-width:600px){.fgx .fgx-prev,.fgx .fgx-next{width:44px;height:44px;font-size:24px;top:auto;bottom:calc(52px + env(safe-area-inset-bottom));transform:none}}
`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  const box = document.createElement('div');
  box.className = 'fgx'; box.hidden = true;
  box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', 'Fotos');
  box.innerHTML = '<img alt=""><button type="button" class="fgx-btn fgx-prev" aria-label="Vorheriges Foto">‹</button>' +
    '<button type="button" class="fgx-btn fgx-next" aria-label="Nächstes Foto">›</button>' +
    '<button type="button" class="fgx-btn fgx-close" aria-label="Schließen">×</button><div class="fgx-cap"></div>';
  const add = () => document.body.appendChild(box);
  if (document.body) add(); else document.addEventListener('DOMContentLoaded', add);
  const img = box.querySelector('img'), cap = box.querySelector('.fgx-cap');
  let items = [], i = 0, lastFocus = null;

  function draw(){
    const it = items[i];
    img.src = it.url; img.alt = it.alt || '';
    cap.textContent = (items.length > 1 ? (i + 1) + ' / ' + items.length + ' · ' : '') + (it.cap || '');
    const a = document.createElement('a'); a.className = 'fgx-open'; a.href = it.url; a.target = '_blank'; a.rel = 'noopener'; a.textContent = 'Original ↗';
    cap.appendChild(a);
    box.querySelector('.fgx-prev').hidden = box.querySelector('.fgx-next').hidden = items.length < 2;
  }
  function go(d){ if (items.length < 2) return; i = (i + d + items.length) % items.length; draw(); }
  function open(list, start){
    items = list; i = start; lastFocus = document.activeElement;
    box.hidden = false; document.documentElement.style.overflow = 'hidden'; draw();
    box.querySelector('.fgx-close').focus();
  }
  function close(){
    box.hidden = true; img.src = ''; document.documentElement.style.overflow = '';
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  document.addEventListener('click', e => {
    const a = e.target.closest('.phgrid a');
    if (!a || e.ctrlKey || e.metaKey || e.shiftKey) return;
    const grid = a.closest('.phgrid');
    const links = [...grid.querySelectorAll('a')];
    e.preventDefault();
    open(links.map(l => {
      const fig = l.closest('figure'), fc = fig && fig.querySelector('figcaption'), im = l.querySelector('img');
      return { url: l.href, alt: im ? im.alt : '', cap: fc ? fc.textContent.replace(/\s+/g, ' ').trim() : '' };
    }), links.indexOf(a));
  });
  box.querySelector('.fgx-prev').onclick = e => { e.stopPropagation(); go(-1); };
  box.querySelector('.fgx-next').onclick = e => { e.stopPropagation(); go(1); };
  box.querySelector('.fgx-close').onclick = close;
  box.addEventListener('click', e => { if (e.target === box) close(); });
  document.addEventListener('keydown', e => {
    if (box.hidden) return;
    if (e.key === 'Escape') close();
    else if (e.key === 'ArrowLeft') go(-1);
    else if (e.key === 'ArrowRight') go(1);
  });
  // Wischen: waagrecht > 50 px und deutlich mehr als senkrecht
  let x0 = null, y0 = 0;
  box.addEventListener('touchstart', e => { if (e.touches.length === 1){ x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; } else x0 = null; }, { passive: true });
  box.addEventListener('touchend', e => {
    if (x0 == null) return;
    const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; x0 = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) go(dx < 0 ? 1 : -1);
  }, { passive: true });
})();
