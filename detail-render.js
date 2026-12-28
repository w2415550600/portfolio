// 前台和编辑预览都会动态插入视频。使用捕获监听，避免每次渲染重复绑定。
const detailVideoSelector = '.work-detail video.detail-video';
const hasMouse = window.matchMedia('(hover: hover) and (pointer: fine)');

function showVideoControls(event) {
  if (event.target.matches?.(detailVideoSelector)) event.target.controls = true;
}

function hideVideoControls(event) {
  const video = event.target;
  if (!video.matches?.(detailVideoSelector) || !hasMouse.matches) return;
  if (event.pointerType === 'touch' || document.fullscreenElement || video.webkitDisplayingFullscreen) return;
  video.controls = false;
}

document.addEventListener('pointerenter', showVideoControls, true);
document.addEventListener('pointerdown', showVideoControls, true);
document.addEventListener('focus', showVideoControls, true);
document.addEventListener('keydown', showVideoControls, true);
document.addEventListener('pointerleave', hideVideoControls, true);
document.addEventListener('blur', event => {
  if (!event.target.matches?.(':hover')) hideVideoControls(event);
}, true);

window.renderWork = (source, translate = value => value, progressive = false) => {
  const work = window.safePortfolioData(source);
  const detail = work.detail || {};
  const content = detail.content || [];

  // 构建详情页HTML
  let html = '';

  // Basic Information
  html += `
    <section class="basic-information">
      <div class="basic-info-divider"></div>
      <div class="basic-info-content">
        <div class="basic-info-left">
          <span class="info-label">${translate(detail.category || 'Creative')}</span>&nbsp;&nbsp;&nbsp;<span class="info-value">${translate(detail.date || '')}</span>
        </div>
        <div class="basic-info-right">
          <div class="info-introduce">
            <h2 class="introduce-title">${translate(work.title || '')}</h2>
            ${detail.intro ? `<p class="introduce-desc">${translate(detail.intro)}</p>` : ''}
          </div>
          ${detail.role ? `
          <div class="info-role">
            <h3 class="role-title">${translate('Role')}</h3>
            <p class="role-desc">${translate(detail.role)}</p>
          </div>` : ''}
        </div>
      </div>
    </section>`;

  const src = progressive ? 'data-src' : 'src';
  // Work Detail Content
  if (content.length > 0) {
    html += '<section class="work-detail">';
    content.forEach(item => {
      if (item.type === 'video') {
        html += `
          <div class="detail-img-wrapper">
            <video class="detail-video" ${src}="${item.src}" tabindex="0" ${hasMouse.matches ? '' : 'controls'} playsinline></video>
          </div>`;
      } else {
        html += `
          <div class="detail-img-wrapper">
            <img ${src}="${item.src}" alt="${translate(work.title || '')}">
          </div>`;
      }
    });
    html += '</section>';
  } else {
    // 无详情内容时显示封面
    if (work.cover) {
      html += `
        <section class="work-detail">
          <div class="detail-img-wrapper">
            ${work.coverType === 'video'
              ? `<video class="detail-video" ${src}="${work.cover}" muted playsinline style="width:100%;"></video>`
              : `<img ${src}="${work.cover}" alt="${translate(work.title || '')}">`}
          </div>
        </section>`;
    }
  }

  return html;

};
