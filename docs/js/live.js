(function () {
  const API = 'https://managify.work/api.php';
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
  const safe = u => /^https?:\/\//i.test(u || '') ? u : '';
  function card(i) {
    const c = el(safe(i.link) ? 'a' : 'div', 'block overflow-hidden rounded-2xl bg-white text-[#030a2e] shadow-lg');
    if (safe(i.link)) c.href = i.link;
    if (i.image) { const m = el('img', 'w-full aspect-square object-cover'); m.src = i.image; m.alt = i.name || i.title || ''; m.loading = 'lazy'; c.append(m); }
    const b = el('div', 'p-4');
    b.append(el('h3', 'font-bold text-lg', i.name || i.title));
    const sub = [i.category, i.date, i.venue].filter(Boolean).join(' · ');
    if (sub) b.append(el('p', 'text-xs font-bold text-[#d5101c]', sub));
    if (i.bio || i.description) b.append(el('p', 'text-sm text-gray-600 mt-2', i.bio || i.description));
    c.append(b); return c;
  }
  function popup(ad) {
    const key = 'ad' + ad.id;
    try { if (sessionStorage.getItem(key)) return; sessionStorage.setItem(key, 1); } catch (e) {}
    const d = el('dialog', 'm-auto rounded-2xl p-0 max-w-[90vw] bg-transparent backdrop:bg-black/70');
    const x = el('button', 'absolute top-2 right-2 w-10 h-10 rounded-full bg-[#d5101c] text-white text-xl', '×');
    x.setAttribute('aria-label', 'Close'); x.onclick = () => d.close();
    const img = el('img', 'max-h-[80vh] w-auto rounded-2xl'); img.src = ad.image; img.alt = ad.title || 'Advertisement';
    const a = el(safe(ad.link) ? 'a' : 'div'); if (safe(ad.link)) a.href = ad.link;
    a.append(img); d.append(a, x); document.body.append(d); d.showModal(); 
  }
  fetch(API).then(r => r.json()).then(data => {
    // Sections with data-live are replaced only when the admin has entries.
    document.querySelectorAll('[data-live]').forEach(box => {
      const list = data[box.dataset.live] || [];
      if (!list.length) return;
      box.replaceChildren(...list.map(card));
      box.closest('[data-live-wrap]')?.removeAttribute('hidden');
    });
    (data.texts || []).forEach(t => document.querySelectorAll('[data-text="' + t.key + '"]').forEach(n => { n.textContent = t.value; n.hidden = false; }));
    const ad = (data.popups || []).find(p => p.image);
    if (ad) popup(ad);
  }).catch(() => {}); // the static page stays as it is if the admin is unreachable
})();
