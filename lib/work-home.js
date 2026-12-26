document.addEventListener('DOMContentLoaded', async function () {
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
    if (!event.persisted) return;
    // 后退缓存可能保存了离开页面时的淡出状态。
    if (G) G.killTweensOf(document.body, 'opacity');
    document.body.style.removeProperty('opacity');
    window.ScrollTrigger?.refresh();
  });
  // 兜底用：强制把数字定格在 100%（hasPreloader 时被替换为实现）
  let forceCounterFull = () => {};

  // 揭幕：先初始化入场动画（hero + 全部封面同时浮现），再退场遮罩
  function revealPage(remember = true) {
    if (!document.body.classList.contains('is-preloading')) return;
    clearTimeout(deadline);
    if (remember) document.dispatchEvent(new Event('home-revealed'));
    forceCounterFull(); // 无论补间状态如何，先把数字定格在 100%（幂等）
    if (typeof window.__initWorkEntrance === 'function') {
      try { window.__initWorkEntrance(); } catch (e) { console.warn('[preloader] entrance init error:', e); }
    }
    // 全部作品封面同步出场：同一时刻、同一节奏，一次性整体浮现
    const cards = document.querySelectorAll('#works-grid .project-card');
    if (G && cards.length) {
      G.set(cards, { opacity: 0, y: 32 });
      G.to(cards, { opacity: 1, y: 0, duration: 1, ease: 'power3.out', overwrite: true });
    }
    if (window.__lenis && window.__lenis.start) window.__lenis.start();
    document.body.classList.remove('is-preloading');

    const cleanup = () => {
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

      // 特殊处理：size-910x672 且 span-2 的卡片需要 grid-row: span 2
      const extraStyle = work.ratio === 'size-910x672' && work.span === 2
        ? ' style="grid-row: span 2;"' : '';
      const wrapperExtraStyle = work.ratio === 'size-910x672' && work.span === 2
        ? ' style="height: 100%;"' : '';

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
        <a href="detail.html?id=${work.id}" class="project-card ${spanClass} g-fade-up" data-id="${work.id}"${extraStyle} style="text-decoration:none;color:inherit;">
          <div class="project-img-wrapper ${work.ratio || 'size-small'}"${wrapperExtraStyle}>
            ${finalMediaTag}
          </div>
          <div class="project-info">
            <h3>${translate(work.title)}</h3>
            <p>${work.time || ''}&nbsp;&nbsp;&nbsp;${translate('Type')}: ${translate(work.type || '')}</p>
          </div>
        </a>`;
    }).join('');

    if (!hasPreloader || !document.body.classList.contains('is-preloading')) {
      // 回访时无需等待封面，但动态插入作品后要重新计算滚动位置。
      window.ScrollTrigger?.refresh();
      return;
    }

    const media = [...document.querySelectorAll('#works-grid img, #works-grid video, .marquee-section img')];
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

    let loaded = 0;
    await Promise.all(media.map(async item => {
      try { await ready(item); } catch { /* 单个素材损坏不阻塞整页 */ }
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
