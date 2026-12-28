(async () => {
  const root = document.getElementById('detail-content');
  const id = new URLSearchParams(location.search).get('id');
  const { translate } = window.portfolioLanguage;
  const motion = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ease = 'cubic-bezier(.22,1,.36,1)';
  let entry;
  try {
    const saved = JSON.parse(sessionStorage.getItem('folio:open'));
    sessionStorage.removeItem('folio:open');
    if (saved?.work.id === id && Date.now() - saved.time < 15000) entry = saved;
  } catch { /* A direct link works without browser storage. */ }

  if (entry) history.replaceState({ ...history.state, fromWork: true }, '');
  document.querySelector('.back-link').addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button) return;
    event.preventDefault();
    const link = event.currentTarget;
    const go = () => history.state?.fromWork && history.length > 1 ? history.back() : location.assign(link.href);
    if (!motion) return go();
    const exit = root.animate([{ opacity: 1 }, { opacity: 0, transform: 'translateY(12px)' }],
      { duration: 350, easing: 'ease-in', fill: 'forwards' });
    exit.onfinish = go;
    window.addEventListener('pageshow', () => exit.cancel(), { once: true });
  });

  function error(message) {
    root.innerHTML = '<div class="detail-not-found"></div>';
    root.firstChild.textContent = translate(message).replace(/[，,]\s*$/, '');
  }

  if (!id) return error('未指定作品ID，');
  let work = entry?.work;
  if (!work) {
    try {
      const response = await window.portfolioData('works');
      work = (await response.json()).find(item => item.id === id);
    } catch { return error('加载失败，'); }
  }
  if (!work) return error('作品不存在，');
  document.title = translate(work.title || 'Work Detail') + ' - Jianyu Wang';
  root.innerHTML = window.renderWork(work, translate, true);
  const refresh = () => {
    window.__lenis?.resize();
    window.ScrollTrigger?.refresh();
  };
  if (motion) {
    root.querySelectorAll('.basic-info-left,.introduce-title,.introduce-desc,.info-role')
      .forEach((el, i) => el.animate([
        { opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'none' }
      ], { duration: 450, delay: 80 + i * 65, easing: ease, fill: 'backwards' }));
  }

  // Keep the cover in the first frame while the full-size asset decodes.
  function flyCover(box) {
    if (!motion || !entry?.rect.width || !work.cover) return;
    const cover = document.createElement(work.coverType === 'video' ? 'video' : 'img');
    cover.className = 'moving-cover';
    cover.setAttribute('aria-hidden', 'true');
    cover.muted = true;
    cover.playsInline = true;
    cover.src = work.cover;
    box.append(cover);
    const start = entry.rect;
    const end = box.getBoundingClientRect();
    box.classList.add('in-flight');
    const flight = cover.animate([
      { left: start.left - end.left + 'px', top: start.top - end.top + 'px',
        width: start.width + 'px', height: start.height + 'px' },
      { left: '0px', top: '0px', width: '100%', height: '100%' }
    ], { duration: 600, easing: ease });
    return flight.finished.then(() => {
      box.classList.remove('in-flight');
      return cover;
    });
  }

  const frames = [...root.querySelectorAll('.detail-img-wrapper')];
  const canObserve = 'IntersectionObserver' in window;
  const preload = canObserve && new IntersectionObserver(entries => {
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) continue;
      preload.unobserve(target);
      load(target);
    }
  }, { rootMargin: window.innerHeight + 'px 0px' });

  const reveal = canObserve && new IntersectionObserver(entries => {
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) continue;
      reveal.unobserve(target);
      target.classList.add('in-view');
    }
  });
  const playback = canObserve && new IntersectionObserver(entries => {
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) {
        if (!target.paused) {
          target.pause();
          target.dataset.resume = 'yes';
        }
      } else if (target.dataset.resume === 'yes') {
        target.dataset.resume = 'no';
        target.play().catch(() => { target.controls = true; });
      }
    }
  });

  function load(box) {
    const item = box.firstElementChild;
    const video = item.tagName === 'VIDEO';
    const first = box === frames[0];
    const flight = first && flyCover(box);
    function dimensions() {
      const width = video ? item.videoWidth : item.naturalWidth;
      const height = video ? item.videoHeight : item.naturalHeight;
      if (width && height) box.style.aspectRatio = width + ' / ' + height;
      refresh();
    }
    if (video) {
      item.muted = true;
      item.preload = 'auto';
      item.addEventListener('loadedmetadata', dimensions, { once: true });
    }
    item.addEventListener('error', () => {
      box.classList.add('media-error');
      if (video) item.controls = true;
      refresh();
    }, { once: true });
    item.addEventListener(video ? 'loadeddata' : 'load', async () => {
      if (!video) {
        dimensions();
        if (item.decode) await item.decode().catch(() => {});
      }
      if (!first && motion) {
        const tint = document.createElement('canvas');
        tint.width = tint.height = 1;
        tint.className = 'detail-tint';
        tint.setAttribute('aria-hidden', 'true');
        const ctx = tint.getContext('2d');
        if (ctx && (!video || item.readyState >= 2)) {
          ctx.imageSmoothingQuality = 'high';
          try {
            ctx.drawImage(item, 0, 0, 1, 1);
            box.prepend(tint);
            item.addEventListener('transitionend', () => tint.remove(), { once: true });
          } catch { /* Keep the neutral background if the frame is unavailable. */ }
        }
      }
      const cover = await flight;
      box.classList.add('media-ready');
      if (cover) {
        cover.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 320, easing: 'ease-out' })
          .finished.then(() => cover.remove());
      }
      if (video && playback && motion) {
        item.dataset.resume = 'yes';
        playback.observe(item);
      } else if (video) item.controls = true;
    }, { once: true });
    item.src = item.dataset.src;
  }

  frames.forEach((box, i) => {
    box.classList.add('progressive-frame');
    if (i && canObserve) {
      preload.observe(box);
      reveal.observe(box);
    } else {
      box.classList.add('in-view');
      load(box);
    }
  });
  refresh();
})();
