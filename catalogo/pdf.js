// Each catalogue is stored in versioned parts on the static host.
// Fetch only the selected catalogue, then verify it before offering one PDF.
(() => {
  const folder = new URL('.', document.currentScript.src);
  const chunkSize = 5000000;

  document.querySelectorAll('[data-pdf]').forEach(publication => {
    const {pdf: name, digest, bytes} = publication.dataset;
    const size = Number(bytes);
    const parts = Math.ceil(size / chunkSize);
    const item = key => publication.querySelector('.pdf-' + key);
    const get = item('get'), save = item('save'), open = item('open');
    const wait = item('wait'), progress = item('progress');
    const error = item('error'), ready = item('ready');
    get.hidden = false;

    get.addEventListener('click', async () => {
      if (get.disabled) return;
      get.disabled = true;
      error.hidden = true;
      progress.textContent = '0%';
      wait.hidden = false;
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 180000);
      let received = 0;
      try {
        const blobs = await Promise.all(Array.from({length:parts}, async (_, i) => {
          const url = new URL(name + '-' + digest.slice(0, 8) + '-' + (i + 1) + '.bin', folder);
          const response = await fetch(url, {signal:controller.signal});
          if (!response.ok) throw new Error('Transfer failed');
          const part = await response.blob();
          if (part.size !== Math.min(chunkSize, size - i * chunkSize)) throw new Error('Incomplete file');
          received += part.size;
          progress.textContent = Math.round(100 * received / size) + '%';
          return part;
        }));
        const pdf = new Blob(blobs, {type:'application/pdf'});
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
  });
})();
