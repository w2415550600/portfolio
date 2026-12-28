document.addEventListener('DOMContentLoaded', async function () {
  const returning = performance.getEntriesByType('navigation')[0]?.type === 'back_forward'
    ? history.state?.workReturn : null;
  const preloader = document.getElementById('preloader');
  const numEl = document.getElementById('preloader-num');
  const fillEl = document.getElementById('preloader-fill');
  const hasPreloader = !!(preloader && numEl && fillEl && document.body.classList.contains('is-preloading'));
  const G = window.gsap; // vendor 动画库缺失时降级为直接显示
  const MIN_LOAD_MS = 1400; // 数字最短停留时长，保证节奏感
  const MAX_WAIT_MS = 8000; // 兜底超时：极端弱网下不强求全部封面
  const startAt = performance.now();
  // 包含作品数据请求在内，不能因慢请求一直锁住页面。
  const deadline = hasPreloader ? setTimeout(revealPage, MAX_WAIT_MS) : null;
  document.dispatchEvent(new Event('home-loader-started'));

  window.addEventListener('pageshow', event => {
    document.body.classList.remove('leaving-work');
    document.querySelector('.selected-work')?.classList.remove('selected-work');
    if (!event.persisted) return;
    // 后退缓存可能保存了离开页面时的淡出状态。
    if (G) G.killTweensOf(document.body, 'opacity');
    document.body.style.removeProperty('opacity');
    window.ScrollTrigger?.refresh();
  });
  // 兜底用：强制把数字定格在 100%（hasPreloader 时被替换为实现）
  let forceCounterFull = () => {};

  let observeCovers = () => {};
  function revealPage(remember = true) {
    if (!document.body.classList.contains('is-preloading')) return;
    clearTimeout(deadline);
    if (remember) document.dispatchEvent(new Event('home-revealed'));
    forceCounterFull(); // 无论补间状态如何，先把数字定格在 100%（幂等）
    if (typeof window.__initWorkEntrance === 'function') {
      try { window.__initWorkEntrance(); } catch (e) { console.warn('[preloader] entrance init error:', e); }
    }
    if (window.__lenis && window.__lenis.start) window.__lenis.start();
    document.body.classList.remove('is-preloading');

    const cleanup = () => {
      observeCovers();
      if (preloader.parentNode) preloader.parentNode.removeChild(preloader);
      if (window.ScrollTrigger) window.ScrollTrigger.refresh();
    };
    if (!G) { cleanup(); return; }
    G.timeline({ onComplete: cleanup })
      .to('#preloader .preloader-count, #preloader .preloader-label', {
        y: 40, opacity: 0, duration: 0.5, ease: 'power3.in', stagger: 0.05
      })
      .to(preloader, { opacity: 0, duration: 0.6, ease: 'power2.inOut' }, '-=0.15');
    // rAF 节流兜底：补间回调不可依赖时也保证遮罩最终移除（cleanup 幂等）
    setTimeout(cleanup, 1500);
  }

  try {
    const res = await window.portfolioData('works');
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const works = await res.json();
    if (!Array.isArray(works)) throw new Error('作品数据格式错误');
    const { translate } = window.portfolioLanguage;
    const grid = document.getElementById('works-grid');
    if (!grid) throw new Error("缺少作品容器");

    // 按sortOrder排序
    works.sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0));

    grid.innerHTML = works.map((source) => {
      const work = window.safePortfolioData(source);
      const spanClass = work.span === 2 ? 'span-2' : '';

      // 生成媒体标签
      let finalMediaTag;
      if (work.coverType === 'video') {
        finalMediaTag = `<video src="${work.cover}" muted playsinline preload="${hasPreloader ? 'auto' : 'metadata'}" style="width:100%;height:100%;object-fit:cover;"></video>`;
      } else if (work.cover) {
        // 预加载模式：所有封面立即加载（不做懒加载），确保 100% 时全部就绪
        finalMediaTag = `<img src="${work.cover}" alt="${translate(work.title)}" decoding="async">`;
      } else {
        finalMediaTag = `<div style="width:100%;height:100%;background:var(--surface-muted);"></div>`;
      }

      return `
        <a href="detail.html?id=${work.id}" class="project-card ${spanClass}" data-id="${work.id}" style="text-decoration:none;color:inherit;">
          <div class="project-img-wrapper ${work.ratio || 'size-small'}">
            ${finalMediaTag}
          </div>
          <div class="project-info">
            <h3>${translate(work.title)}</h3>
            <p>${work.time || ''}&nbsp;&nbsp;&nbsp;${translate('Type')}: ${translate(work.type || '')}</p>
          </div>
        </a>`;
    }).join('');

    // The cards are inserted asynchronously, so delegate on the grid.
    grid.addEventListener('click', event => {
      const card = event.target.closest('a.project-card');
      if (card && document.body.classList.contains('leaving-work')) {
        event.preventDefault();
        return;
      }
      if (!card || event.defaultPrevented || event.button || event.metaKey || event.ctrlKey ||
          event.shiftKey || event.altKey) return;
      const box = card.querySelector('.project-img-wrapper');
      const work = works.find(item => item.id === card.dataset.id);
      if (!work) return;
      history.replaceState({ ...history.state, workReturn: {
        id: work.id, top: card.getBoundingClientRect().top, y: scrollY,
        seen: [...new Set([...(returning?.seen || []), ...Array.from(grid.querySelectorAll('.is-visible'), el => el.parentElement.dataset.id)])]
      } }, '');
      try {
        sessionStorage.setItem('folio:open', JSON.stringify({
          work, rect: box.getBoundingClientRect().toJSON(), time: Date.now()
        }));
      } catch { return; }
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      event.preventDefault();
      card.classList.add('selected-work');
      document.body.classList.add('leaving-work');
      setTimeout(() => location.assign(card.href), 200);
    });

    if (returning) {
      const card = [...grid.children].find(el => el.dataset.id === returning.id);
      const y = card ? scrollY + card.getBoundingClientRect().top - returning.top : returning.y;
      window.__lenis?.resize();
      if (window.__lenis) window.__lenis.scrollTo(y, { immediate: true, force: true });
      else window.scrollTo(0, y);
    }

    function ready(item) {
      if (item.tagName === 'IMG') {
        item.loading = 'eager';
        if (item.decode) return item.decode();
        if (item.complete) return Promise.resolve();
      } else if (item.readyState >= 2 || item.error) {
        return Promise.resolve();
      }
      return new Promise(resolve => {
        const event = item.tagName === 'IMG' ? 'load' : 'loadeddata';
        item.addEventListener(event, resolve, { once: true });
        item.addEventListener('error', resolve, { once: true });
      });
    }

    const media = [...grid.querySelectorAll('img, video')];
    const readiness = new Map(media.map(item => [item, ready(item).catch(() => {})]));
    if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const observer = new IntersectionObserver(entries => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const box = entry.target;
          observer.unobserve(box);
          const mask = box.querySelector('.cover-mask');
          const item = box.querySelector('img, video');
          // Fade the covered frame as a unit so the image cannot flash through.
          readiness.get(item).then(() => {
            box.classList.add('is-visible');
            setTimeout(() => {
              mask.addEventListener('transitionend', () => mask.remove(), { once: true });
              mask.classList.add('is-revealed');
            }, 1000);
          });
        }
      });
      for (const item of media) {
        const box = item.parentElement;
        if (returning?.seen.includes(box.parentElement.dataset.id)) continue;
        const mask = document.createElement('canvas');
        mask.width = mask.height = 1;
        mask.className = 'cover-mask';
        mask.setAttribute('aria-hidden', 'true');
        box.classList.add('cover-wipe');
        box.append(mask);
        if (item.tagName === 'VIDEO' && item.readyState < 2) item.preload = 'auto';
        readiness.get(item).then(() => {
          // A single pixel gives a flat cover tint without reading cross-origin pixels.
          const ctx = mask.getContext('2d');
          if (!ctx || item.error || item.naturalWidth === 0) return;
          ctx.imageSmoothingQuality = 'high';
          ctx.drawImage(item, 0, 0, 1, 1);
        }).catch(() => {});
      }
      observeCovers = () => {
        grid.querySelectorAll('.cover-wipe').forEach(box => observer.observe(box));
        observeCovers = () => {};
      };
    }

    if (!hasPreloader || !document.body.classList.contains('is-preloading')) {
      observeCovers();
      // 回访时无需等待封面，但动态插入作品后要重新计算滚动位置。
      window.ScrollTrigger?.refresh();
      return;
    }

    media.push(...document.querySelectorAll('.marquee-section img'));
    const counter = { value: 0 };
    const render = () => {
      numEl.textContent = Math.round(counter.value);
      fillEl.style.transform = 'scaleX(' + counter.value / 100 + ')';
    };
    function advance(value) {
      if (G) G.to(counter, { value, duration: 0.5, ease: 'power2.out', overwrite: true, onUpdate: render });
      else { counter.value = value; render(); }
    }
    forceCounterFull = () => {
      G?.killTweensOf(counter);
      counter.value = 100;
      render();
    };

    let loaded = 0;
    await Promise.all(media.map(async item => {
      try { await (readiness.get(item) || ready(item)); } catch { /* 单个素材损坏不阻塞整页 */ }
      if (document.body.classList.contains('is-preloading')) advance(++loaded / media.length * 99);
    }));
    if (!document.body.classList.contains('is-preloading')) return;
    clearTimeout(deadline);
    const wait = Math.max(0, MIN_LOAD_MS - (performance.now() - startAt));
    setTimeout(() => {
      advance(100);
      setTimeout(revealPage, G ? 700 : 0);
    }, wait);
  } catch (e) {
    console.warn('加载作品数据失败:', e);
    if (hasPreloader) revealPage(false);
  }
});
