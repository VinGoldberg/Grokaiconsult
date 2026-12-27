(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // menu
  const mb = document.querySelector('.menu-btn'), menu = document.getElementById('menu');
  if (mb && menu) {
    mb.addEventListener('click', () => { const o = menu.classList.toggle('open'); mb.setAttribute('aria-expanded', o); });
    menu.addEventListener('click', e => { if (e.target.tagName === 'A') { menu.classList.remove('open'); mb.setAttribute('aria-expanded', false); } });
  }

  // reveal
  const rv = document.querySelectorAll('.rv');
  if (reduce || !('IntersectionObserver' in window)) rv.forEach(el => el.classList.add('in'));
  else {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
    rv.forEach(el => io.observe(el));
  }

  // tabs
  const tabs = [...document.querySelectorAll('[role=tab]')];
  const select = t => {
    tabs.forEach(x => { const on = x === t; x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1; document.getElementById(x.getAttribute('aria-controls')).hidden = !on; });
    if (t && t.scrollIntoView) t.scrollIntoView({ inline: 'nearest', block: 'nearest', behavior: reduce ? 'auto' : 'smooth' });
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => select(t));
    t.addEventListener('keydown', e => {
      const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (d) { const n = tabs[(i + d + tabs.length) % tabs.length]; select(n); n.focus(); }
    });
  });

  // contactformulier -> contact.php (val terug op e-mail als de server niet antwoordt)
  const form = document.getElementById('form'), note = document.getElementById('form-note');
  const ts = document.getElementById('f-t'); if (ts) ts.value = Math.floor(Date.now() / 1000);
  if (form && note) form.addEventListener('submit', async e => {
    e.preventDefault();
    if (!form.checkValidity()) { form.reportValidity(); return; }
    const btn = form.querySelector('button[type=submit]');
    btn.disabled = true; note.className = 'form-note'; note.textContent = 'Bezig met versturen...';
    try {
      const r = await fetch(form.action, { method: 'POST', body: new FormData(form), headers: { 'Accept': 'application/json' } });
      const j = await r.json().catch(() => ({}));
      if (!r.ok || !j.ok) throw new Error(j.error || 'Versturen mislukt.');
      form.reset(); note.className = 'form-note ok';
      note.textContent = 'Bedankt. Uw aanvraag is verstuurd. We antwoorden binnen één werkdag.';
    } catch (err) {
      note.className = 'form-note err';
      note.innerHTML = 'Versturen lukte niet. Mail ons rechtstreeks op <a href="mailto:vinfaction@protonmail.com">vinfaction@protonmail.com</a> of bel 0468 49 91 16.';
    } finally { btn.disabled = false; }
  });

  // console script (signature)
  const feed = document.getElementById('feed');
  if (!feed) return;
  const bot = '<span class="av bot"><svg><use href="#grokbot"/></svg></span>';
  const steps = [
    { d: 400,  h: `<div class="msg"><span class="av user">SV</span><div><div class="who">Sarah<small>08:02</small></div><p>Vat de nieuwe offerteaanvragen van vandaag samen en zet antwoorden klaar.</p></div></div>` },
    { d: 1300, h: `<div class="msg tool"><span>Outlook</span><b>7 nieuwe aanvragen gelezen</b><span class="ok">✓</span></div>` },
    { d: 900,  h: `<div class="msg tool"><span>Kennisbank</span><b>prijslijst-2026.pdf doorzocht</b><span class="ok">✓</span></div>` },
    { d: 900,  h: `<div class="msg tool"><span>CRM</span><b>3 bestaande klanten herkend</b><span class="ok">✓</span></div>` },
    { d: 1200, h: `<div class="msg">${bot}<div><div class="who">Grok Bot<small>08:03</small></div><p>7 aanvragen, waarvan 3 van bestaande klanten. Twee vragen een plaatsing deze maand. Ik heb 7 antwoorden met prijsindicatie klaargezet.</p></div></div>` },
    { d: 1200, h: `<div class="msg approve" id="ap"><div class="lbl">WACHT OP GOEDKEURING</div><div class="txt">7 e-mails versturen naar klanten</div><div class="acts"><span class="go">Goedkeuren</span><span>Bekijken</span></div></div>` },
    { d: 2200, fn: () => { const a = document.getElementById('ap'); a.classList.add('done'); a.querySelector('.lbl').textContent = 'GOEDGEKEURD DOOR SARAH · 08:05'; a.querySelector('.acts').remove(); } },
    { d: 900,  h: `<div class="msg tool"><span>Outlook</span><b>7 e-mails verstuurd · CRM bijgewerkt</b><span class="ok">✓</span></div>` },
  ];
  const add = s => { if (s.fn) return s.fn(); feed.insertAdjacentHTML('beforeend', s.h); const el = feed.lastElementChild; requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('on'))); };
  if (reduce) { feed.innerHTML = ''; steps.forEach(add); feed.querySelectorAll('.msg').forEach(m => m.classList.add('on')); return; }
  let i = feed.querySelectorAll('.msg').length;
  const run = () => {
    if (i >= steps.length) { setTimeout(() => { feed.innerHTML = ''; i = 0; run(); }, 5000); return; }
    const s = steps[i++]; setTimeout(() => { add(s); run(); }, s.d);
  };
  run();
})();
