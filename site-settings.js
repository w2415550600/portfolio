// Escape text and quoted attributes before inserting portfolio data in HTML.
window.safePortfolioData = source => JSON.parse(JSON.stringify(source), (_, value) =>
  typeof value === 'string' ? value.replaceAll('&', '&amp;').replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&#39;') : value
);

// Local previews use local data. Production falls back to the deployed snapshot.
window.portfolioData = async key => {
  if (['www.wangjianyu.art', 'wangjianyu.art'].includes(location.hostname)) {
    try {
      const response = await fetch('https://admin.wangjianyu.art/api/published?key=' + key, {
        signal: AbortSignal.timeout(6000)
      });
      if (response.ok && response.headers.get('content-type')?.includes('application/json')) return response;
    } catch { /* Fall through to the static snapshot. */ }
  }
  return fetch('./data/' + key + '.json');
};

document.addEventListener('DOMContentLoaded', async () => {
  try {
    const response = await window.portfolioData('site');
    if (!response.ok) return;
    const settings = await response.json();
    if (settings.name) document.querySelectorAll('.logo').forEach(el => el.textContent = settings.name);
    if (settings.email) document.querySelectorAll('a[href^="mailto:"]').forEach(el => {
      el.href = 'mailto:' + settings.email;
      el.textContent = settings.email;
    });
    if (settings.title && document.body.classList.contains('page-work')) document.title = settings.title;
    if (settings.description) {
      const meta = document.createElement('meta');
      meta.name = 'description';
      meta.content = settings.description;
      document.head.append(meta);
    }
    document.querySelectorAll('a[href*="assets/resume.pdf"]').forEach(el => {
      if (settings.hideResume) el.remove();
      else if (settings.resumeUrl) el.href = settings.resumeUrl;
      else if (settings.resumeVersion) el.href = './assets/resume.pdf?v=' + settings.resumeVersion;
    });
  } catch { /* Keep the static page usable offline. */ }
});
