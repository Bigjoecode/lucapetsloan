// LucaPet Loan — small progressive enhancements
(function () {
  const CUR = document.documentElement.dataset.currency || '₦';
  const fmt = (n) => CUR + Number(n).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  // Dialogs: <button data-open="dlgId"> opens <dialog id="dlgId">
  document.querySelectorAll('[data-open]').forEach((b) =>
    b.addEventListener('click', () => {
      const d = document.getElementById(b.dataset.open);
      if (!d) return;
      if (b.dataset.plan) {
        d.querySelectorAll('select[name=plan_id]').forEach((sel) => { sel.value = b.dataset.plan; });
        if (b.dataset.amount) d.querySelectorAll('input[name=amount]').forEach((amt) => { amt.value = b.dataset.amount; });
      }
      d.showModal();
    })
  );
  // Light / dark switch, remembered on this device.
  const root = document.documentElement;
  const store = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* private mode */ } };
  document.querySelectorAll('[data-theme-toggle]').forEach((b) =>
    b.addEventListener('click', () => {
      const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
      root.dataset.theme = next;
      store('lpl-theme', next);
      const meta = document.querySelector('meta[name=theme-color]');
      if (meta) meta.content = next === 'dark' ? '#08120e' : '#0b4f3c';
    })
  );
  // Eye button: hide or show money amounts (for when someone is looking over your shoulder).
  document.querySelectorAll('[data-hide-amounts]').forEach((b) =>
    b.addEventListener('click', () => {
      const hidden = root.classList.toggle('amounts-hidden');
      store('lpl-hide', hidden ? '1' : '0');
    })
  );

  // Withdrawal fee: <input data-fee="10" data-fee-out="id"> shows the fee and what is received as you type.
  document.querySelectorAll('input[data-fee]').forEach((inp) => {
    const out = document.getElementById(inp.dataset.feeOut), pct = parseFloat(inp.dataset.fee) || 0, coin = !!inp.dataset.feeCoin;
    if (!out || pct <= 0) return;
    const base = out.textContent;
    const show = (v) => coin ? String(+v.toFixed(8)) : fmt(v);
    inp.addEventListener('input', () => {
      const a = parseFloat(inp.value);
      if (!(a > 0)) { out.textContent = base; return; }
      const fee = a * pct / 100;
      out.innerHTML = 'Fee (' + pct + '%): <strong>' + show(fee) + '</strong> · You receive: <strong>' + show(a - fee) + '</strong>';
    });
  });

  // Copy buttons: <button data-copy="text"> copies the text and says so for a moment.
  document.querySelectorAll('[data-copy]').forEach((b) =>
    b.addEventListener('click', () => {
      const done = () => { const t = b.textContent; b.textContent = 'Copied'; setTimeout(() => { b.textContent = t; }, 1500); };
      if (navigator.clipboard) navigator.clipboard.writeText(b.dataset.copy).then(done, () => window.prompt('Copy this:', b.dataset.copy));
      else window.prompt('Copy this:', b.dataset.copy);
    })
  );
  document.querySelectorAll('dialog [data-close]').forEach((b) => b.addEventListener('click', () => b.closest('dialog').close()));
  document.querySelectorAll('dialog').forEach((d) => d.addEventListener('click', (e) => { if (e.target === d) d.close(); }));

  // Links like savings.php#withdraw open the matching dialog
  if (location.hash) {
    const t = document.getElementById(location.hash.slice(1));
    if (t && t.dataset.open) {
      t.click();
      // Drop the #name so the page shown after the next form send doesn't open the dialog again.
      try { history.replaceState(null, '', location.pathname + location.search); } catch (_) {}
    }
  }

  // Prefill deposit amount when picking a plan
  document.querySelectorAll('select[data-fill-amount]').forEach((sel) =>
    sel.addEventListener('change', () => {
      const opt = sel.selectedOptions[0];
      const input = sel.form.querySelector('input[name=amount]');
      if (opt && opt.dataset.amount && input) input.value = opt.dataset.amount;
    })
  );

  // Installable app: register the service worker, and help people put it on their home screen.
  // Android can install with one tap; iPhone has no install button, so we show the steps.
  const base = document.documentElement.dataset.base || '';
  const inStoreApp = /LucaPetApp/.test(navigator.userAgent);   // the store apps load the live site directly
  if ('serviceWorker' in navigator && !inStoreApp) {
    navigator.serviceWorker.register(base + '/sw.php', { scope: base + '/' }).catch(() => {});
  }
  const ua = navigator.userAgent;
  const phone = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1) ? 'ios' : /Android/.test(ua) ? 'android' : '';
  const installed = window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  const insideOtherApp = /FBAN|FBAV|Instagram|Line\/|TikTok|musical_ly|; wv\)/.test(ua);   // these browsers can't add to the home screen
  const staffArea = document.body.classList.contains('area-admin');
  // Floating Install button: stays on every page until the app is installed.
  if (!inStoreApp && !installed && !staffArea) {
    const f = document.createElement('button');
    f.type = 'button';
    f.className = 'install-float' + (document.querySelector('.bottom-nav') ? ' above-nav' : '');
    f.hidden = true;
    f.setAttribute('data-install', '');
    f.setAttribute('aria-label', 'Install the LucaPet app');
    f.innerHTML = '<img src="' + base + '/assets/icons/icon-192.png?v=2" alt="" width="30" height="30"><span>Install app</span>';
    document.body.appendChild(f);
  }
  const installButtons = document.querySelectorAll('[data-install]');
  const showInstallButtons = (on) => {
    installButtons.forEach((b) => { b.hidden = !on; });
    document.body.classList.toggle('has-install-float', on && !staffArea);
  };
  let installEvent = null;
  let guide = null;

  async function installNow() {
    if (!installEvent) return false;
    const ev = installEvent;
    installEvent = null;
    ev.prompt();
    const choice = await ev.userChoice;
    if (choice.outcome === 'accepted' || !phone) showInstallButtons(false);
    return choice.outcome === 'accepted';
  }

  const pic = (d) => '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>';
  const PIC = {
    dots: pic('<path d="M5 12h.01M12 12h.01M19 12h.01" stroke-width="3"/>'),
    menu: pic('<path d="M12 5v.01M12 12v.01M12 19v.01" stroke-width="3"/>'),
    share: pic('<path d="M12 15V3M8 7l4-4 4 4M6 11H5v10h14V11h-1"/>'),
    add: pic('<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M12 8v8M8 12h8"/>'),
    check: pic('<path d="M5 12l5 5 9-10"/>'),
  };
  const GUIDE = {
    ios: {
      steps: [[PIC.dots, 'Open this page in <b>Safari</b> and tap <b>•••</b>'], [PIC.share, 'Tap <b>Share</b>'], [PIC.add, 'Scroll down and tap <b>Add to Home Screen</b>'], [PIC.check, 'Tap <b>Add</b>']],
      note: 'On older iPhones the Share button is already at the bottom of the screen, so skip step 1.',
    },
    android: {
      steps: [[PIC.menu, 'Open this page in <b>Chrome</b> and tap <b>⋮</b>'], [PIC.add, 'Tap <b>Add to Home screen</b>'], [PIC.check, 'Tap <b>Install</b>']],
      note: 'Some phones say “Install app” in the menu instead.',
    },
  };

  function openGuide() {
    if (!phone) return;
    if (!guide) {
      const g = GUIDE[phone];
      guide = document.createElement('dialog');
      guide.className = 'install-guide';
      guide.setAttribute('aria-labelledby', 'install-title');
      guide.innerHTML = '<div class="ig-head"><img src="' + base + '/assets/icons/icon-192.png?v=2" alt="" width="52" height="52"><div><h2 id="install-title">Add LucaPet to your home screen</h2><p>Open it like an app, full screen. No app store needed.</p></div></div>'
        + (insideOtherApp ? '<p class="ig-warn">You opened this inside another app. First open <b>' + location.hostname + '</b> in ' + (phone === 'ios' ? 'Safari' : 'Chrome') + '.</p>' : '')
        + '<ol class="ig-steps">' + g.steps.map(([p, t], i) => '<li><span class="ig-no">' + (i + 1) + '</span><span class="ig-text">' + t + '</span><span class="ig-pic">' + p + '</span></li>').join('') + '</ol>'
        + '<p class="ig-note">' + g.note + '</p>'
        + '<button type="button" class="btn btn-primary btn-block" data-install-now hidden>Install now</button>'
        + '<button type="button" class="btn btn-ghost btn-block" data-install-close>Not now</button>';
      document.body.appendChild(guide);
      guide.querySelector('[data-install-close]').addEventListener('click', () => guide.close());
      guide.querySelector('[data-install-now]').addEventListener('click', async () => { await installNow(); guide.close(); });
      guide.addEventListener('click', (e) => { if (e.target === guide) guide.close(); });
    }
    guide.querySelector('[data-install-now]').hidden = !installEvent;
    if (!guide.open) guide.showModal();
  }

  if (!inStoreApp && !installed) {
    if (phone) showInstallButtons(true);
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      installEvent = e;
      showInstallButtons(true);
      if (guide) guide.querySelector('[data-install-now]').hidden = false;
    });
    window.addEventListener('appinstalled', () => { installEvent = null; showInstallButtons(false); if (guide && guide.open) guide.close(); });
    installButtons.forEach((b) => b.addEventListener('click', () => { if (phone) openGuide(); else installNow(); }));

    // Open the guide by itself on the first page of each visit. The floating button stays after it is closed.
    let shown = true;
    try { shown = sessionStorage.getItem('lpl-install-shown') === '1'; } catch (e) { /* storage blocked: don't nag on every page */ }
    if (phone && !staffArea && !shown) {
      setTimeout(() => {
        if (document.querySelector('dialog[open]')) return;
        try { sessionStorage.setItem('lpl-install-shown', '1'); } catch (e) { /* ignore */ }
        openGuide();
      }, 800);
    }
  }

  // Staff role: permissions only matter for regular staff
  document.querySelectorAll('select[data-role]').forEach((sel) => {
    const grid = sel.form.querySelector('.perm-grid');
    const sync = () => { if (grid) grid.hidden = sel.value === 'super_admin'; };
    sel.addEventListener('change', sync); sync();
  });

  // Collections: only ask for the promise when the customer promised to pay
  document.querySelectorAll('select[data-outcome]').forEach((sel) => {
    const box = sel.form.querySelector('[data-promise]');
    const sync = () => { if (box) box.hidden = sel.value !== 'promised'; };
    sel.addEventListener('change', sync); sync();
  });

  // Field officer check-in: fill in the phone's location, then submit
  document.querySelectorAll('form[data-checkin]').forEach((f) => f.addEventListener('submit', (e) => {
    if (f.lat.value) return;
    e.preventDefault();
    if (!navigator.geolocation) { alert('This phone cannot share its location.'); return; }
    const btn = f.querySelector('button'); btn.disabled = true; btn.textContent = 'Getting location…';
    navigator.geolocation.getCurrentPosition(
      (p) => { f.lat.value = p.coords.latitude; f.lng.value = p.coords.longitude; f.submit(); },
      () => { btn.disabled = false; btn.textContent = 'Check in here'; alert('Allow location access to check in.'); },
      { enableHighAccuracy: true, timeout: 15000 }
    );
  }));

  // Confirm dangerous actions
  document.querySelectorAll('[data-confirm]').forEach((el) =>
    el.addEventListener('click', (e) => { if (!confirm(el.dataset.confirm)) e.preventDefault(); })
  );

  // Loan calculator: form[data-calc] with product select (data-rate/min/max/tenures), amount, tenure
  document.querySelectorAll('[data-calc]').forEach((form) => {
    const product = form.querySelector('[name=product_id]');
    const amount = form.querySelector('[name=amount]');
    const tenure = form.querySelector('[name=tenure_months]');
    const out = document.querySelector(form.dataset.calc);
    if (!product || !amount || !tenure || !out) return;

    function syncLimits() {
      const o = product.selectedOptions[0];
      if (!o) return;
      amount.min = o.dataset.min; amount.max = o.dataset.max;
      const terms = (o.dataset.tenures || '1').split(',').map(Number), cur = +tenure.value;
      tenure.innerHTML = '';
      terms.forEach((m) => {
        const op = document.createElement('option');
        op.value = m; op.textContent = (m * 30) + ' days';
        tenure.appendChild(op);
      });
      tenure.value = terms.includes(cur) ? cur : terms[0];
      const hint = form.querySelector('[data-range]');
      if (hint) hint.textContent = 'Between ' + fmt(o.dataset.min) + ' and ' + fmt(o.dataset.max);
    }
    function calc() {
      const o = product.selectedOptions[0];
      const P = parseFloat(amount.value) || 0, n = parseInt(tenure.value) || 1, r = (+o.dataset.rate) / 100;
      const interest = P * r * n, total = P + interest;
      out.querySelector('[data-o=rate]').textContent = o.dataset.rate + '% per month';
      out.querySelector('[data-o=interest]').textContent = fmt(interest);
      out.querySelector('[data-o=daily]').textContent = fmt(P * r / 30);
      out.querySelector('[data-o=total]').textContent = fmt(total);
      out.querySelector('[data-o=monthly]').textContent = fmt(total / n);
    }
    const agreement = form.querySelector('[data-agreement-link]');
    const syncLink = () => { if (agreement) agreement.href = agreement.href.split('?')[0] + '?amount=' + encodeURIComponent(amount.value) + '&tenure=' + encodeURIComponent(tenure.value); };
    amount.addEventListener('input', syncLink); tenure.addEventListener('change', syncLink);
    product.addEventListener('change', () => { syncLimits(); calc(); syncLink(); });
    amount.addEventListener('input', calc);
    tenure.addEventListener('change', calc);
    syncLimits(); calc(); syncLink();
  });

  // Shrink photos in the browser before upload (keeps requests small and saves mobile data)
  async function shrinkImage(file, maxSide = 1600, quality = 0.82) {
    if (!/^image\/(jpeg|png|webp)$/.test(file.type) || file.size < 350 * 1024) return file;
    const bitmap = await createImageBitmap(file).catch(() => null);
    if (!bitmap) return file;
    const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise((r) => canvas.toBlob(r, 'image/jpeg', quality));
    if (!blob || blob.size >= file.size) return file;
    return new File([blob], file.name.replace(/\.\w+$/, '') + '.jpg', { type: 'image/jpeg' });
  }
  document.querySelectorAll('form[data-max-bytes]').forEach((form) => {
    const max = +form.dataset.maxBytes;
    form.querySelectorAll('input[type=file]').forEach((input) =>
      input.addEventListener('change', async () => {
        const file = input.files[0];
        if (!file) return;
        input.setCustomValidity('');
        const small = await shrinkImage(file);
        if (small !== file && window.DataTransfer) {
          const dt = new DataTransfer();
          dt.items.add(small);
          input.files = dt.files;
        }
        if (input.files[0].size > max) {
          input.setCustomValidity('This file is too large (max ' + (max / 1048576).toFixed(1) + ' MB). Please choose a smaller file or take a photo instead.');
          input.reportValidity();
        }
      })
    );
  });

  // When the browser blocks a form (a field left empty or in the wrong format), show which field and why.
  // Some phones (notably iPhone Safari) block the form without telling the customer anything.
  document.querySelectorAll('form').forEach((form) => {
    let shown = false;
    form.addEventListener('invalid', (e) => {
      const field = e.target;
      field.classList.add('is-invalid');
      field.addEventListener('input', () => field.classList.remove('is-invalid'), { once: true });
      field.addEventListener('change', () => field.classList.remove('is-invalid'), { once: true });
      if (shown) return;
      shown = true;
      setTimeout(() => { shown = false; }, 300);
      const label = field.closest('label');
      let name = label ? (label.childNodes[0].textContent || '').trim() : '';
      if (!name && label) name = label.textContent.trim().split(String.fromCharCode(10))[0];
      if (field.type === 'checkbox') name = 'the confirmation box';
      let why = field.validationMessage || 'Please check this field.';
      if (field.validity.valueMissing) why = field.type === 'file' ? 'Please choose a file.' : (field.type === 'checkbox' ? 'Please tick it to continue.' : 'This is required.');
      else if (field.validity.patternMismatch && field.maxLength > 0) why = 'Enter exactly ' + field.maxLength + ' digits.';
      else if (field.validity.rangeUnderflow || field.validity.rangeOverflow) why = field.type === 'date' ? 'Please pick a different date.' : why;
      let box = form.querySelector('.form-problem');
      if (!box) {
        box = document.createElement('div');
        box.className = 'alert alert-error form-problem';
        box.setAttribute('role', 'alert');
        const btn = [...form.querySelectorAll('button:not([type=button])')].pop();
        (btn ? btn.parentNode : form).insertBefore(box, btn || null);
      }
      box.textContent = 'Not sent yet. Check ' + (name ? '"' + name.replace(/\s+/g, ' ').slice(0, 60) + '"' : 'the highlighted field') + ': ' + why;
      field.scrollIntoView({ block: 'center', behavior: 'smooth' });
      setTimeout(() => { try { field.focus({ preventScroll: true }); } catch (_) {} }, 350);
    }, true);
    form.addEventListener('input', () => { const b = form.querySelector('.form-problem'); if (b && form.checkValidity()) b.remove(); });
  });

  // "Use my location" for the home-visit address
  const geo = document.getElementById('geo-btn');
  if (geo) {
    geo.addEventListener('click', () => {
      const status = document.getElementById('geo-status');
      if (!navigator.geolocation) { status.textContent = 'Location is not available on this device.'; return; }
      status.textContent = 'Getting your location…';
      navigator.geolocation.getCurrentPosition(
        (p) => {
          document.querySelector('[name=latitude]').value = p.coords.latitude.toFixed(7);
          document.querySelector('[name=longitude]').value = p.coords.longitude.toFixed(7);
          status.textContent = 'Location saved (±' + Math.round(p.coords.accuracy) + ' m). This helps our officer find you.';
        },
        () => { status.textContent = 'Could not get your location. You can still submit — just describe the landmark well.'; },
        { enableHighAccuracy: true, timeout: 15000 }
      );
    });
  }
})();
