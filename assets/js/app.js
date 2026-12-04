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

  // Installable app: register the service worker and offer an "Install app" button
  const base = document.documentElement.dataset.base || '';
  if ('serviceWorker' in navigator && !/LucaPetApp/.test(navigator.userAgent)) {   // the store apps load the live site directly
    navigator.serviceWorker.register(base + '/sw.php', { scope: base + '/' }).catch(() => {});
  }
  let installEvent = null;
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    installEvent = e;
    document.querySelectorAll('[data-install]').forEach((b) => { b.hidden = false; });
  });
  document.querySelectorAll('[data-install]').forEach((b) => b.addEventListener('click', async () => {
    if (!installEvent) return;
    installEvent.prompt();
    await installEvent.userChoice;
    installEvent = null;
    document.querySelectorAll('[data-install]').forEach((x) => { x.hidden = true; });
  }));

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
