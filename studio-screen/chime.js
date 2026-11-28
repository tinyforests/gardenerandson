'use strict';
/* Studio chime: a soft bell and an on-screen note each time someone looks up their EVC.
   A hidden frame on ecologicalregistry.org (studio/ping) watches the lookup log, because the
   sheet's key only answers that domain, and posts each new lookup here: council and vegetation
   class only, never an address. Works over every slide.
   Sound: browsers keep audio off until someone presses a key or clicks on the screen once.
   M toggles sound (remembered on this screen). Quiet hours 9pm–7am: the note still shows,
   the bell stays silent. */
(() => {
  const PING = 'https://ecologicalregistry.org/studio/ping';
  const ORIGIN = 'https://ecologicalregistry.org';
  const QUIET = {from: 21, to: 7};            // Melbourne hours with no bell
  const store = {get(){try{return localStorage.getItem('gs-chime');}catch{return null;}}, set(v){try{localStorage.setItem('gs-chime',v);}catch{}}};
  let soundOn = store.get() !== 'off';
  let ctx = null;

  /* ---------- note ---------- */
  const css = document.createElement('style');
  css.textContent = `
  .chime-note{position:fixed;left:2.6vw;bottom:2.6vw;z-index:4;max-width:52vw;background:var(--green);color:var(--beige);
    border:1px solid rgba(255,240,220,.16);border-left:.45vw solid var(--signal);padding:1.3vw 1.8vw 1.4vw;
    opacity:0;transform:translateY(1.2vw);transition:opacity .7s ease,transform .7s cubic-bezier(.2,.8,.2,1);pointer-events:none}
  .chime-note.on{opacity:1;transform:none}
  .chime-note .k{font:500 .8vw var(--mono);letter-spacing:.18em;text-transform:uppercase;color:var(--signal)}
  .chime-note .t{font:1.9vw/1.2 var(--serif);margin-top:.5vw}
  .chime-note .e{font:500 1vw var(--mono);color:var(--brass);margin-top:.5vw;letter-spacing:.04em}
  @media(prefers-reduced-motion:reduce){.chime-note{transition:none}}`;
  document.head.append(css);
  const note = document.createElement('div');
  note.className = 'chime-note'; note.setAttribute('role', 'status'); note.setAttribute('aria-live', 'polite');
  note.innerHTML = '<div class="k">Just now · Find My EVC</div><div class="t"></div><div class="e"></div>';
  document.body.append(note);

  /* ---------- bell ---------- */
  function audio(){
    if (!ctx) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return null; ctx = new A(); }
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  }
  ['keydown', 'pointerdown'].forEach(e => addEventListener(e, () => { if (soundOn) audio(); }, {passive:true}));
  function quiet(){
    const h = +new Intl.DateTimeFormat('en-AU', {timeZone:'Australia/Melbourne', hour:'numeric', hourCycle:'h23'}).format(new Date());
    return h >= QUIET.from || h < QUIET.to;
  }
  function bell(){
    if (!soundOn || quiet()) return;
    const a = audio(); if (!a || a.state !== 'running') return;
    const t0 = a.currentTime + .02, out = a.createGain(); out.gain.value = .22; out.connect(a.destination);
    // two soft bell strikes (E5 then B5), each a sine with a quiet inharmonic overtone
    [[659.25, 0], [987.77, .28]].forEach(([f, at]) => [[1, 1], [2.76, .18]].forEach(([m, g]) => {
      const o = a.createOscillator(), v = a.createGain(), t = t0 + at;
      o.type = 'sine'; o.frequency.value = f * m;
      v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(g, t + .012); v.gain.exponentialRampToValueAtTime(.0001, t + 2.6);
      o.connect(v).connect(out); o.start(t); o.stop(t + 2.7);
    }));
  }

  /* ---------- queue: one note and bell at a time ---------- */
  const queue = []; let busy = false;
  function show(m){
    const where = m.council ? `in ${m.council}` : 'in Victoria';
    note.querySelector('.t').textContent = `Someone ${where} just looked up their EVC.`;
    note.querySelector('.e').textContent = [m.evc_name, m.evc_code && `EVC ${m.evc_code}`].filter(Boolean).join(' · ');
    note.classList.add('on'); bell();
  }
  function next(){
    if (busy || !queue.length) return; busy = true;
    show(queue.shift());
    setTimeout(() => { note.classList.remove('on'); setTimeout(() => { busy = false; next(); }, 900); }, 7000);
  }
  const clean = v => typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, 80) : '';
  addEventListener('message', e => {
    if (e.origin !== ORIGIN || !e.data || e.data.type !== 'gs-evc-lookup') return;
    if (queue.length >= 5) return;            // a burst plays at most five notes
    queue.push({council:clean(e.data.council), evc_name:clean(e.data.evc_name), evc_code:clean(e.data.evc_code)});
    next();
  });

  /* ---------- controls: button and M key ---------- */
  const btn = document.getElementById('sound');
  const label = () => { if (btn) btn.textContent = soundOn ? 'Sound on' : 'Sound off'; };
  function toggle(){ soundOn = !soundOn; store.set(soundOn ? 'on' : 'off'); if (soundOn) { audio(); bell(); } label(); }
  if (btn) btn.onclick = toggle;
  addEventListener('keydown', e => { if (!e.target.closest?.('button') && e.key?.toLowerCase() === 'm') toggle(); });
  label();

  /* ---------- the watcher frame ---------- */
  const f = document.createElement('iframe');
  f.src = PING; f.title = 'Lookup watcher'; f.setAttribute('aria-hidden', 'true'); f.tabIndex = -1;
  f.style.cssText = 'position:fixed;width:1px;height:1px;left:-10px;top:-10px;border:0;opacity:0;pointer-events:none';
  document.body.append(f);
})();
