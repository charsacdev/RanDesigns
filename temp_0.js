/* ============================================================
   RAN — Record Am Now | Shared JavaScript v2.0
   ============================================================ */

(function () {
  'use strict';

  /* ── Voice API Detection (fixes webkit prefix bug) ── */
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition || null;
  const speechSupported   = !!SpeechRecognition;
  const synthSupported    = !!window.speechSynthesis;

  /* ── Sidebar Toggle ── */
  function initSidebar() {
    const sidebar = document.querySelector('.ran-sidebar');
    const overlay = document.querySelector('.ran-overlay');
    const toggles = document.querySelectorAll('.header-toggle, .sidebar-toggle');
    if (!sidebar) return;

    function openSidebar()  { sidebar.classList.add('open'); if (overlay) overlay.classList.add('active'); document.body.style.overflow = 'hidden'; }
    function closeSidebar() { sidebar.classList.remove('open'); if (overlay) overlay.classList.remove('active'); document.body.style.overflow = ''; }

    toggles.forEach(btn => btn.addEventListener('click', () => sidebar.classList.contains('open') ? closeSidebar() : openSidebar()));
    if (overlay) overlay.addEventListener('click', closeSidebar);
    sidebar.querySelectorAll('.sidebar-link').forEach(link => link.addEventListener('click', () => { if (window.innerWidth < 992) closeSidebar(); }));
    window.addEventListener('resize', () => { if (window.innerWidth >= 992) closeSidebar(); });
  }

  /* ── Active Nav Link ── */
  function setActiveNav() {
    const path = window.location.pathname.split('/').pop() || 'index.html';
    document.querySelectorAll('.sidebar-link').forEach(link => {
      const href = (link.getAttribute('href') || '').split('/').pop();
      if (href && href === path) link.classList.add('active');
    });
  }

  /* ── Sticky Landing Nav ── */
  function initLandingNav() {
    const nav = document.querySelector('.landing-nav');
    if (!nav) return;
    const onScroll = () => nav.classList.toggle('scrolled', window.scrollY > 40);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* ── Toast Notifications ── */
  window.RANToast = function (msg, type = 'success', title = '') {
    let container = document.querySelector('.toast-container-ran');
    if (!container) { container = document.createElement('div'); container.className = 'toast-container-ran'; document.body.appendChild(container); }
    const icons  = { success: 'bi-check-circle-fill', error: 'bi-x-circle-fill', warning: 'bi-exclamation-triangle-fill', info: 'bi-info-circle-fill' };
    const titles = { success: 'Done!', error: 'Error', warning: 'Warning', info: 'Info' };
    const toast  = document.createElement('div');
    toast.className = `toast-ran ${type}`;
    toast.innerHTML = `<i class="bi ${icons[type] || icons.success}"></i><div><div class="toast-ran-title">${title || titles[type]}</div><div class="toast-ran-msg">${msg}</div></div>`;
    container.appendChild(toast);
    setTimeout(() => { toast.style.cssText += 'opacity:0;transform:translateX(100%);transition:all .3s ease;'; setTimeout(() => toast.remove(), 300); }, 3500);
  };

  /* ── Cart Management ── */
  window.RANCart = (function () {
    let items = [];
    function fmt(n) { return '₦' + Number(n).toLocaleString('en-NG'); }

    function render() {
      const list  = document.querySelector('#cart-items');
      const total = document.querySelector('#cart-total');
      const count = document.querySelector('#cart-count');
      if (!list) return;

      if (!items.length) {
        list.innerHTML = '<div class="cart-empty"><i class="bi bi-cart3"></i><p>No items yet.<br>Search or tap a product to add.</p></div>';
      } else {
        list.innerHTML = items.map((item, i) => `
          <div class="cart-item">
            <div class="cart-item-name">${item.name}<div style="font-size:.72rem;color:#64748b;">${fmt(item.price)} each</div></div>
            <div class="cart-item-qty">
              <button class="qty-btn" onclick="RANCart.dec(${i})"><i class="bi bi-dash"></i></button>
              <span class="qty-val">${item.qty}</span>
              <button class="qty-btn" onclick="RANCart.inc(${i})"><i class="bi bi-plus"></i></button>
            </div>
            <div class="cart-item-price">${fmt(item.price * item.qty)}</div>
            <button class="cart-item-remove" onclick="RANCart.remove(${i})"><i class="bi bi-x"></i></button>
          </div>`).join('');
      }

      const grand = items.reduce((s, i) => s + i.price * i.qty, 0);
      if (total) total.textContent = fmt(grand);
      if (count) { count.textContent = items.reduce((s, i) => s + i.qty, 0); count.style.display = items.length ? '' : 'none'; }
    }

    return {
      add(product) {
        const ex = items.find(i => i.id === product.id);
        ex ? ex.qty++ : items.push({ ...product, qty: 1 });
        render();
        RANToast(`${product.name} added`, 'success');
      },
      inc(i)    { if (items[i]) { items[i].qty++; render(); } },
      dec(i)    { if (items[i]) { items[i].qty > 1 ? items[i].qty-- : items.splice(i, 1); render(); } },
      remove(i) { items.splice(i, 1); render(); },
      clear()   { items = []; render(); },
      getItems() { return items; },
      getTotal() { return items.reduce((s, i) => s + i.price * i.qty, 0); },
      render
    };
  })();

  /* ── OTP Input ── */
  function initOTPInputs() {
    const inputs = document.querySelectorAll('.otp-input');
    if (!inputs.length) return;
    inputs.forEach((inp, i) => {
      inp.addEventListener('input', e => {
        const v = e.target.value.replace(/\D/g, '');
        e.target.value = v.slice(-1);
        if (v && i < inputs.length - 1) inputs[i + 1].focus();
      });
      inp.addEventListener('keydown', e => { if (e.key === 'Backspace' && !inp.value && i > 0) inputs[i - 1].focus(); });
      inp.addEventListener('paste', e => {
        e.preventDefault();
        const digits = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, inputs.length);
        [...digits].forEach((d, j) => { if (inputs[j]) inputs[j].value = d; });
        if (inputs[Math.min(digits.length, inputs.length - 1)]) inputs[Math.min(digits.length, inputs.length - 1)].focus();
      });
    });
  }

  /* ── Registration Steps ── */
  function initRegSteps() {
    const steps = document.querySelectorAll('.reg-step');
    const prog  = document.querySelectorAll('.step-prog-item');
    if (!steps.length) return;
    let cur = 0;

    function show(n) {
      steps.forEach((s, i) => s.classList.toggle('d-none', i !== n));
      prog.forEach((p, i) => { p.classList.toggle('active', i === n); p.classList.toggle('done', i < n); });
      cur = n;
    }

    document.querySelectorAll('[data-next-step]').forEach(btn => btn.addEventListener('click', () => { if (cur < steps.length - 1) show(cur + 1); }));
    document.querySelectorAll('[data-prev-step]').forEach(btn => btn.addEventListener('click', () => { if (cur > 0) show(cur - 1); }));
    document.querySelectorAll('.mode-select-card').forEach(card => {
      card.addEventListener('click', () => {
        document.querySelectorAll('.mode-select-card').forEach(c => c.classList.remove('selected'));
        card.classList.add('selected');
        const inp = document.querySelector('input[name="business_mode"]');
        if (inp) inp.value = card.dataset.mode;
      });
    });
    show(0);
  }

  /* ── Table Search ── */
  function initTableSearch() {
    document.querySelectorAll('[data-search-table]').forEach(input => {
      const table = document.querySelector(`#${input.dataset.searchTable}`);
      if (!table) return;
      input.addEventListener('input', () => {
        const q = input.value.toLowerCase();
        table.querySelectorAll('tbody tr').forEach(row => { row.style.display = row.textContent.toLowerCase().includes(q) ? '' : 'none'; });
      });
    });
  }

  /* ── Animate on scroll ── */
  function initScrollAnimate() {
    const els = document.querySelectorAll('[data-animate]');
    if (!els.length || !window.IntersectionObserver) return;
    const obs = new IntersectionObserver(e => e.forEach(x => { if (x.isIntersecting) { x.target.classList.add('animate-fade-up'); obs.unobserve(x.target); } }), { threshold: .1 });
    els.forEach(el => obs.observe(el));
  }

  /* ── Utilities ── */
  window.RANFormat = {
    naira(n)   { return '₦' + Number(n).toLocaleString('en-NG'); },
    percent(n) { return Number(n).toFixed(1) + '%'; },
    date(d)    { return new Date(d).toLocaleDateString('en-NG', { day: 'numeric', month: 'short', year: 'numeric' }); }
  };

  window.RANConfirm = function (msg, onConfirm) {
    document.querySelector('#ran-confirm-modal')?.remove();
    const m = document.createElement('div');
    m.id = 'ran-confirm-modal';
    m.innerHTML = `<div style="position:fixed;inset:0;background:rgba(0,0,0,.5);z-index:9999;display:flex;align-items:center;justify-content:center;padding:1rem;"><div style="background:#fff;border-radius:12px;padding:1.75rem;max-width:380px;width:100%;box-shadow:0 25px 60px rgba(0,0,0,.2);"><h6 style="margin-bottom:.75rem;">Confirm Action</h6><p style="font-size:.875rem;color:#64748b;margin-bottom:1.5rem;">${msg}</p><div style="display:flex;gap:.75rem;justify-content:flex-end;"><button id="ran-cc" class="btn-ran btn-ran-ghost btn-ran-sm">Cancel</button><button id="ran-co" class="btn-ran btn-ran-danger btn-ran-sm">Confirm</button></div></div></div>`;
    document.body.appendChild(m);
    m.querySelector('#ran-cc').addEventListener('click', () => m.remove());
    m.querySelector('#ran-co').addEventListener('click', () => { m.remove(); onConfirm?.(); });
  };

  /* ══════════════════════════════════════════════════════════
     VOICE GUIDE — Guided conversational voice product entry
     ══════════════════════════════════════════════════════════ */

  window.VoiceGuide = (function () {

    /* ── Number word parser ── */
    function parseNumberWords(text) {
      const t = text.toLowerCase().trim();
      const direct = parseFloat(t.replace(/[₦,\s]/g, '').replace(/k$/i, '000').replace(/m$/i, '000000'));
      if (!isNaN(direct)) return direct;

      const ones  = { zero:0,one:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9,ten:10,eleven:11,twelve:12,thirteen:13,fourteen:14,fifteen:15,sixteen:16,seventeen:17,eighteen:18,nineteen:19 };
      const tens  = { twenty:20,thirty:30,forty:40,fifty:50,sixty:60,seventy:70,eighty:80,ninety:90 };
      const mults = { hundred:100,thousand:1000,million:1000000,billion:1000000000 };

      let words = t.replace(/naira|ngn|₦|and|,|-/gi, ' ').split(/\s+/).filter(Boolean);
      let total = 0, current = 0;

      words.forEach(w => {
        if (ones[w]  !== undefined) current += ones[w];
        else if (tens[w] !== undefined) current += tens[w];
        else if (w === 'hundred') { current = (current || 1) * 100; }
        else if (w === 'thousand') { total += (current || 1) * 1000; current = 0; }
        else if (w === 'million')  { total += (current || 1) * 1000000; current = 0; }
        else { const n = parseFloat(w.replace(/k$/i,'000').replace(/m$/i,'000000')); if (!isNaN(n)) current += n; }
      });
      total += current;
      return total > 0 ? total : null;
    }

    /* ── Speak helper ── */
    function speak(text, onEnd) {
      if (!synthSupported) { onEnd?.(); return; }
      window.speechSynthesis.cancel();
      const utt  = new SpeechSynthesisUtterance(text);
      utt.rate   = 0.92;
      utt.pitch  = 1.05;
      utt.lang   = 'en-GB'; /* closest to Nigerian English */
      utt.volume = 1;
      if (onEnd) utt.onend = onEnd;
      window.speechSynthesis.speak(utt);
    }

    /* ── Main VoiceGuide factory ── */
    function create(containerId) {
      const container = document.querySelector(`#${containerId}`);
      if (!container) return null;

      /* State */
      let fields     = [];
      let currentIdx = 0;
      let recognition = null;
      let onComplete  = null;
      let active      = false;

      /* ── Build UI ── */
      const ui = {
        status:   container.querySelector('.vg-status'),
        heard:    container.querySelector('.vg-heard'),
        question: container.querySelector('.vg-question'),
        micBtn:   container.querySelector('.vg-mic-btn'),
        confirmSection: container.querySelector('.vg-confirm'),
        confirmText:    container.querySelector('.vg-confirm-text'),
        btnYes:   container.querySelector('.vg-btn-yes'),
        btnNo:    container.querySelector('.vg-btn-no'),
        progress: container.querySelector('.vg-progress'),
        skipBtn:  container.querySelector('.vg-skip'),
        waveEl:   container.querySelector('.vg-wave'),
        fieldName: container.querySelector('.vg-field-name'),
      };

      /* ── Setup Recognition ── */
      function setupRecognition() {
        if (!speechSupported) return false;
        recognition = new SpeechRecognition();
        recognition.continuous    = false;
        recognition.interimResults = true;
        recognition.lang          = 'en-NG';
        recognition.maxAlternatives = 3;

        recognition.onstart = () => {
          setUIState('listening');
        };

        recognition.onresult = (event) => {
          const results = Array.from(event.results);
          const interim = results.map(r => r[0].transcript).join('');
          if (ui.heard) ui.heard.textContent = interim;

          const last = results[results.length - 1];
          if (last.isFinal) {
            const final = last[0].transcript.trim();
            handleTranscript(final);
          }
        };

        recognition.onerror = (e) => {
          if (e.error === 'no-speech') {
            setUIState('idle');
            speak('I didn\'t hear anything. Please tap the microphone and try again.');
          } else if (e.error === 'not-allowed') {
            setUIState('error');
            if (ui.heard) ui.heard.textContent = 'Microphone permission denied. Please allow microphone access and refresh.';
          } else {
            setUIState('idle');
          }
        };

        recognition.onend = () => {
          if (active && ui.waveEl) ui.waveEl.classList.remove('listening');
        };

        return true;
      }

      /* ── Handle transcript ── */
      function handleTranscript(text) {
        const field  = fields[currentIdx];
        let display  = text;
        let value    = text;

        if (field.type === 'price' || field.type === 'number') {
          const parsed = parseNumberWords(text);
          if (parsed !== null) {
            value   = parsed;
            display = field.type === 'price' ? '₦' + Number(parsed).toLocaleString('en-NG') : parsed;
          }
        }

        if (field.type === 'category') {
          /* Try to match against known categories */
          const cats = ['Electronics', 'Appliances', 'FMCG', 'Beverages', 'Fashion', 'Furniture', 'Groceries', 'Stationery', 'Other'];
          const match = cats.find(c => text.toLowerCase().includes(c.toLowerCase()));
          if (match) { value = match; display = match; }
        }

        /* Store result for confirmation */
        field._transcript = text;
        field._value      = value;
        field._display    = display;

        setUIState('confirm');
        if (ui.confirmText) ui.confirmText.textContent = display;

        speak(`I heard: ${display}. Is that correct?`);
      }

      /* ── UI States ── */
      function setUIState(state) {
        const all = ['idle', 'listening', 'confirm', 'error', 'complete'];
        all.forEach(s => container.classList.remove(`vg-state-${s}`));
        container.classList.add(`vg-state-${state}`);

        if (ui.waveEl) ui.waveEl.classList.toggle('listening', state === 'listening');

        if (state === 'listening' && ui.status) ui.status.textContent = 'Listening... speak now';
        if (state === 'idle'      && ui.status) ui.status.textContent = 'Tap the mic to answer';
        if (state === 'confirm'   && ui.status) ui.status.textContent = 'Is this correct?';
        if (state === 'complete'  && ui.status) ui.status.textContent = 'All done! Review and save.';
      }

      /* ── Ask a field ── */
      function askField(idx) {
        currentIdx = idx;
        active     = true;
        const field = fields[idx];

        if (ui.question)  ui.question.textContent  = field.prompt;
        if (ui.fieldName) ui.fieldName.textContent = field.label;
        if (ui.heard)     ui.heard.textContent     = '';
        if (ui.progress)  {
          ui.progress.style.width = `${((idx) / fields.length) * 100}%`;
          ui.progress.setAttribute('aria-valuenow', idx);
        }

        setUIState('idle');
        speak(field.prompt);
      }

      /* ── Confirm ── */
      function confirmAnswer() {
        const field = fields[currentIdx];
        const input = document.querySelector(`#${field.inputId}`);
        if (input) {
          input.value = field._value;
          input.dispatchEvent(new Event('input', { bubbles: true }));
          input.dispatchEvent(new Event('change', { bubbles: true }));
          /* Visual flash */
          input.style.transition = 'background .3s';
          input.style.background = '#d1fae5';
          setTimeout(() => { input.style.background = ''; }, 800);
        }
        RANToast(`${field.label} saved`, 'success');

        const next = currentIdx + 1;
        if (next < fields.length) {
          setTimeout(() => askField(next), 400);
        } else {
          finish();
        }
      }

      /* ── Retry ── */
      function retryAnswer() {
        setUIState('idle');
        speak(`Let's try again. ${fields[currentIdx].prompt}`);
      }

      /* ── Finish ── */
      function finish() {
        active = false;
        if (ui.progress) ui.progress.style.width = '100%';
        setUIState('complete');
        speak('All done! Please review the details and tap Save Product.');
        onComplete?.();
      }

      /* ── Start listening (mic button) ── */
      function startListening() {
        if (!speechSupported) {
          RANToast('Your browser supports voice. Please allow microphone access when prompted.', 'info');
          return;
        }
        if (!recognition) setupRecognition();
        try {
          recognition.abort();
          setTimeout(() => { recognition.start(); }, 200);
        } catch (e) { recognition.start(); }
      }

      /* ── Wire up UI buttons ── */
      if (ui.micBtn) ui.micBtn.addEventListener('click', startListening);
      if (ui.btnYes) ui.btnYes.addEventListener('click', confirmAnswer);
      if (ui.btnNo)  ui.btnNo.addEventListener('click',  retryAnswer);
      if (ui.skipBtn) ui.skipBtn.addEventListener('click', () => {
        const next = currentIdx + 1;
        if (next < fields.length) askField(next); else finish();
      });

      setupRecognition();

      /* ── Public API ── */
      return {
        setFields(f)   { fields = f; },
        start()        { if (fields.length) askField(0); },
        onDone(cb)     { onComplete = cb; },
        isSupported()  { return speechSupported; },
        askField
      };
    }

    return { create, parseNumberWords, speak };
  })();

  /* ══════════════════════════════════════════
     RANTable — universal search + pagination
     Add  id="myTable" data-paginate  to any <table>
     or call  RANTable.init('myTable', { perPage:10 })
     ══════════════════════════════════════════ */
  window.RANTable = (function () {
    const _s = {};   // state keyed by tableId

    function init(tableId, opts) {
      const cfg = Object.assign({ perPage: 10 }, opts);
      const tbl = document.getElementById(tableId);
      if (!tbl || _s[tableId]) return;
      const tbody = tbl.querySelector('tbody');
      if (!tbody) return;

      const all = Array.from(tbody.querySelectorAll('tr'));

      /* ── If the table is already inside a .table-wrap, remove that wrapper
            so rt-box ends up at the correct level (card-body, not nested) ── */
      const existingWrap = tbl.parentNode;
      if (existingWrap && existingWrap.classList &&
          (existingWrap.classList.contains('table-wrap') ||
           existingWrap.classList.contains('table-responsive'))) {
        existingWrap.parentNode.insertBefore(tbl, existingWrap);
        existingWrap.remove();
      }

      /* ── Build rt-box wrapper ── */
      const box = document.createElement('div');
      box.className = 'rt-box';

      /* toolbar: search + entry count */
      const bar = document.createElement('div');
      bar.className = 'rt-bar';
      bar.innerHTML =
        `<div class="rt-search-wrap">
           <i class="bi bi-search"></i>
           <input class="rt-q" type="text" placeholder="Search table…" id="${tableId}__q" autocomplete="off"/>
         </div>
         <div class="rt-info" id="${tableId}__info"></div>`;
      box.appendChild(bar);

      /* responsive horizontal scroll wrapper for the table */
      const scr = document.createElement('div');
      scr.className = 'table-wrap';
      tbl.parentNode.insertBefore(box, tbl);
      tbl.parentNode.removeChild(tbl);
      scr.appendChild(tbl);
      box.appendChild(scr);

      /* pager */
      const pagerEl = document.createElement('div');
      pagerEl.className = 'rt-pager';
      pagerEl.id = `${tableId}__pager`;
      box.appendChild(pagerEl);

      /* state */
      _s[tableId] = { all, fil: [...all], pg: 1, pp: cfg.perPage };

      /* search */
      document.getElementById(`${tableId}__q`)?.addEventListener('input', function () {
        const q = this.value.toLowerCase().trim();
        _s[tableId].fil = q ? all.filter(r => r.textContent.toLowerCase().includes(q)) : [...all];
        _s[tableId].pg  = 1;
        _draw(tableId);
      });

      _draw(tableId);
    }

    function _draw(id) {
      const s = _s[id];
      if (!s) return;
      const { all, fil, pp } = s;
      const tot   = fil.length;
      const pages = Math.max(1, Math.ceil(tot / pp));
      s.pg = Math.max(1, Math.min(s.pg, pages));
      const lo = (s.pg - 1) * pp, hi = Math.min(lo + pp, tot);
      const tbody = all[0]?.parentElement;

      /* show/hide rows */
      all.forEach(r => (r.style.display = 'none'));
      if (tot === 0) {
        /* empty row */
        if (tbody && !tbody.querySelector('.rt-empty-row')) {
          const eRow = document.createElement('tr');
          eRow.className = 'rt-empty-row';
          eRow.innerHTML = `<td colspan="99" class="rt-empty"><i class="bi bi-inbox" style="font-size:1.5rem;display:block;margin-bottom:.5rem;"></i>No records match your search.</td>`;
          tbody.appendChild(eRow);
        }
      } else {
        tbody?.querySelector('.rt-empty-row')?.remove();
        fil.slice(lo, hi).forEach(r => (r.style.display = ''));
      }

      /* info text */
      const info = document.getElementById(`${id}__info`);
      if (info) info.textContent = tot ? `Showing ${lo + 1}–${hi} of ${tot}` : '';

      /* pager */
      const pager = document.getElementById(`${id}__pager`);
      if (!pager) return;

      if (pages <= 1 && tot > 0) { pager.innerHTML = `<div class="rt-pager-count">Showing all ${tot} entries</div>`; return; }
      if (tot === 0) { pager.innerHTML = ''; return; }

      /* build page buttons */
      let lo2 = Math.max(1, s.pg - 2), hi2 = Math.min(pages, lo2 + 4);
      if (hi2 - lo2 < 4) lo2 = Math.max(1, hi2 - 4);

      const frag = [];
      const btn = (p, lbl, cls = '') => {
        const b = document.createElement('button');
        b.className = `rt-btn${p === s.pg ? ' rt-on' : ''}${cls}`;
        b.innerHTML = lbl ?? p;
        if (p >= 1 && p <= pages && p !== s.pg) b.addEventListener('click', () => { s.pg = p; _draw(id); });
        else if (p < 1 || p > pages) b.classList.add('rt-off');
        return b;
      };

      const wrap = document.createElement('div');
      wrap.className = 'rt-pages';

      wrap.appendChild(btn(s.pg - 1, '<i class="bi bi-chevron-left"></i>'));
      if (lo2 > 1) { wrap.appendChild(btn(1)); if (lo2 > 2) { const g = document.createElement('span'); g.className = 'rt-gap'; g.textContent = '…'; wrap.appendChild(g); } }
      for (let i = lo2; i <= hi2; i++) wrap.appendChild(btn(i));
      if (hi2 < pages) { if (hi2 < pages - 1) { const g = document.createElement('span'); g.className = 'rt-gap'; g.textContent = '…'; wrap.appendChild(g); } wrap.appendChild(btn(pages)); }
      wrap.appendChild(btn(s.pg + 1, '<i class="bi bi-chevron-right"></i>'));

      pager.innerHTML = `<div class="rt-pager-count">Showing ${lo + 1}–${hi} of ${tot}</div>`;
      pager.appendChild(wrap);
    }

    function autoInit() {
      document.querySelectorAll('table[data-paginate]').forEach(t => {
        if (t.id) init(t.id, { perPage: +(t.dataset.perPage || 10) });
      });
    }

    return { init, autoInit };
  })();

  /* ── Init ── */
  document.addEventListener('DOMContentLoaded', () => {
    initSidebar();
    setActiveNav();
    initLandingNav();
    initOTPInputs();
    initRegSteps();
    initTableSearch();
    initScrollAnimate();
    RANTable.autoInit();   // auto-paginate any table with data-paginate
  });

})();
