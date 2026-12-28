// The static site stores the one PDF in versioned parts. Only fetch them on request.
(() => {
  const get = document.getElementById('pdf-get');
  const save = document.getElementById('pdf-save');
  const open = document.getElementById('pdf-open');
  const wait = document.getElementById('pdf-wait');
  const progress = document.getElementById('pdf-progress');
  const error = document.getElementById('pdf-error');
  const ready = document.getElementById('pdf-ready');
  const folder = new URL('.', document.currentScript.src);
  const digest = '624925fccbd04f0b92a46d0e4eedda05d5cbb46735af2fb83848b12a6c6edf65';
  const files = [1, 2, 3, 4].map(i => new URL('rocca-' + digest.slice(0, 8) + '-' + i + '.bin', folder));
  get.hidden = false;

  get.addEventListener('click', async () => {
    if (get.disabled) return;
    get.disabled = true;
    error.hidden = true;
    progress.textContent = '0%';
    wait.hidden = false;
    let completed = 0;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 180000);
    try {
      const parts = await Promise.all(files.map(async url => {
        const response = await fetch(url, {signal: controller.signal});
        if (!response.ok) throw new Error('Transfer failed');
        const part = await response.blob();
        if (part.size !== 5000000) throw new Error('Incomplete file');
        progress.textContent = (++completed * 25) + '%';
        return part;
      }));
      const pdf = new Blob(parts, {type:'application/pdf'});
      if (window.crypto && window.crypto.subtle) {
        const hash = await window.crypto.subtle.digest('SHA-256', await pdf.arrayBuffer());
        const actual = Array.from(new Uint8Array(hash), b => b.toString(16).padStart(2, '0')).join('');
        if (actual !== digest) throw new Error('Invalid file');
      }
      save.href = open.href = URL.createObjectURL(pdf);
      const focused = document.activeElement === get;
      get.hidden = true;
      save.hidden = open.hidden = ready.hidden = false;
      if (focused) save.focus({preventScroll:true});
      save.click();
    } catch {
      controller.abort();
      error.hidden = false;
    } finally {
      clearTimeout(timeout);
      wait.hidden = true;
      get.disabled = false;
    }
  });
})();
