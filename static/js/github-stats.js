(() => {
  const REPO = 'SingerRuv/DDLC-Template';
  const CACHE_KEY = 'ryu:github-stats:v1';
  const TTL = 10 * 60 * 1000;
  const API = `https://api.github.com/repos/${REPO}`;
  const lang = document.documentElement.lang === 'en' ? 'en' : 'es';

  const versionEl = document.querySelector('[data-stat="version"]');
  if (!versionEl) return;

  const setText = (name, value) => {
    if (value === null || value === undefined || value === '') return;
    document.querySelectorAll(`[data-stat="${name}"]`).forEach((el) => {
      el.textContent = value;
    });
  };

  const formatSize = (bytes) => {
    if (!bytes) return '';
    return bytes >= 1048576
      ? `${(bytes / 1048576).toFixed(1)} MB`
      : `${Math.round(bytes / 1024)} KB`;
  };

  const formatDate = (iso) => {
    if (!iso) return '';
    return new Intl.DateTimeFormat(lang, {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }).format(new Date(iso));
  };

  const formatRelative = (iso) => {
    if (!iso) return '';
    const minutes = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
    const rtf = new Intl.RelativeTimeFormat(lang, { numeric: 'auto' });
    let value = -minutes;
    let unit = 'minute';
    if (Math.abs(minutes) >= 60) {
      value = -Math.round(minutes / 60);
      unit = 'hour';
    }
    if (Math.abs(value) >= 24 && unit === 'hour') {
      value = -Math.round(minutes / 1440);
      unit = 'day';
    }
    if (Math.abs(value) >= 30 && unit === 'day') {
      value = -Math.round(minutes / 43200);
      unit = 'month';
    }
    return rtf.format(value, unit);
  };

  const pickZip = (assets) => {
    const list = assets || [];
    return list.find((asset) => (asset.name || '').toLowerCase().endsWith('.zip')) || list[0] || null;
  };

  const applyRepo = (repo) => {
    if (!repo) return;
    setText('stars', repo.stargazers_count);
    setText('forks', repo.forks_count);
    setText('issues', repo.open_issues_count);

    const support = document.querySelector('[data-stat-support]');
    if (support && typeof repo.stargazers_count === 'number') {
      support.hidden = repo.stargazers_count >= 10;
    }

    const updated = document.querySelector('[data-stat="updated"]');
    const relative = formatRelative(repo.pushed_at);
    if (updated && relative) {
      updated.textContent = lang === 'en' ? `Updated ${relative}` : `Actualizado ${relative}`;
      updated.setAttribute('datetime', repo.pushed_at);
      updated.setAttribute('title', formatDate(repo.pushed_at));
    }
  };

  const applyRelease = (release) => {
    if (!release) return;
    const tag = (release.tag_name || '').replace(/^v/i, '');
    if (tag) setText('version', `v${tag}`);
    if (release.published_at) setText('release-date', formatDate(release.published_at));

    const asset = pickZip(release.assets);
    if (asset) {
      if (typeof asset.download_count === 'number') setText('downloads', asset.download_count);
      const size = formatSize(asset.size);
      if (size) setText('size', size);
      const download = document.querySelector('[data-stat-link="download"]');
      if (download && asset.browser_download_url) download.href = asset.browser_download_url;
    }

    const releaseLink = document.querySelector('[data-stat-link="release"]');
    if (releaseLink && release.html_url) releaseLink.href = release.html_url;
  };

  const slimRepo = (repo) => repo && {
    stargazers_count: repo.stargazers_count,
    forks_count: repo.forks_count,
    open_issues_count: repo.open_issues_count,
    pushed_at: repo.pushed_at,
  };

  const slimRelease = (release) => release && {
    tag_name: release.tag_name,
    published_at: release.published_at,
    html_url: release.html_url,
    assets: (release.assets || []).map((asset) => ({
      name: asset.name,
      size: asset.size,
      download_count: asset.download_count,
      browser_download_url: asset.browser_download_url,
    })),
  };

  const readCache = () => {
    try {
      const cached = JSON.parse(localStorage.getItem(CACHE_KEY));
      return cached && typeof cached.ts === 'number' ? cached : null;
    } catch (error) {
      return null;
    }
  };

  const writeCache = (repo, release) => {
    try {
      localStorage.setItem(CACHE_KEY, JSON.stringify({ ts: Date.now(), repo, release }));
    } catch (error) {
      // localStorage puede estar deshabilitado; se ignora.
    }
  };

  const fetchJson = async (url) => {
    const response = await fetch(url, { headers: { Accept: 'application/vnd.github+json' } });
    if (!response.ok) throw new Error(String(response.status));
    return response.json();
  };

  const cached = readCache();
  if (cached) {
    applyRepo(cached.repo);
    applyRelease(cached.release);
    if (Date.now() - cached.ts < TTL) return;
  }

  Promise.allSettled([fetchJson(API), fetchJson(`${API}/releases/latest`)]).then(
    ([repoResult, releaseResult]) => {
      const repo = repoResult.status === 'fulfilled' ? slimRepo(repoResult.value) : null;
      const release = releaseResult.status === 'fulfilled' ? slimRelease(releaseResult.value) : null;

      if (repo) applyRepo(repo);
      if (release) applyRelease(release);

      const nextRepo = repo || (cached && cached.repo) || null;
      const nextRelease = release || (cached && cached.release) || null;
      if (nextRepo || nextRelease) writeCache(nextRepo, nextRelease);
    },
  );
})();
