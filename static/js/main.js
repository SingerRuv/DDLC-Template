(() => {
  const doc = document;
  const $ = (selector, context = doc) => context.querySelector(selector);
  const $$ = (selector, context = doc) => Array.from(context.querySelectorAll(selector));
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const header = $('#siteHeader');

  let scrollFrame = 0;

  const updateScroll = () => {
    scrollFrame = 0;
    const y = window.scrollY;
    header.classList.toggle('scrolled', y > 12);
  };

  const onScroll = () => {
    if (scrollFrame) return;
    scrollFrame = requestAnimationFrame(updateScroll);
  };

  window.addEventListener('scroll', onScroll, { passive: true });

  const menuBtn = $('#menuBtn');
  const navLinks = $('#navLinks');
  const menuLabel = (name, fallback) => menuBtn.dataset[name] || fallback;

  const closeMenu = () => {
    menuBtn.setAttribute('aria-expanded', 'false');
    menuBtn.setAttribute('aria-label', menuLabel('labelOpen', 'Abrir menú'));
    navLinks.classList.remove('open');
    header.classList.remove('menu-active');
    doc.body.classList.remove('menu-open');
  };

  menuBtn.addEventListener('click', () => {
    const open = menuBtn.getAttribute('aria-expanded') !== 'true';
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute(
      'aria-label',
      open ? menuLabel('labelClose', 'Cerrar menú') : menuLabel('labelOpen', 'Abrir menú'),
    );
    navLinks.classList.toggle('open', open);
    header.classList.toggle('menu-active', open);
    doc.body.classList.toggle('menu-open', open);
    if (open) navLinks.querySelector('a').focus();
  });

  $$('a', navLinks).forEach((link) => link.addEventListener('click', closeMenu));

  doc.addEventListener('click', (event) => {
    if (menuBtn.getAttribute('aria-expanded') !== 'true') return;
    if (navLinks.contains(event.target) || menuBtn.contains(event.target)) return;
    closeMenu();
  });

  doc.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    closeMenu();
    if (navLinks.contains(doc.activeElement)) menuBtn.focus();
  });

  window.addEventListener(
    'resize',
    () => {
      if (window.innerWidth >= 900) closeMenu();
      updateScroll();
    },
    { passive: true },
  );

  const spyLinks = $$('a[data-spy]', navLinks);
  const spySectionIds = [
    'proyecto',
    'features',
    'empezar',
    'faq',
    'comparativa',
    'comunidad',
    'descargar',
  ];
  const spySections = spySectionIds.map((id) => doc.getElementById(id)).filter(Boolean);

  if (spyLinks.length && spySections.length && 'IntersectionObserver' in window) {
    const setActiveSection = (id) => {
      spyLinks.forEach((link) => {
        const active = link.dataset.spy === id;
        link.classList.toggle('is-active', active);
        if (active) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      });
    };

    const spyObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActiveSection(entry.target.id);
        });
      },
      { rootMargin: '-45% 0px -50% 0px', threshold: 0 },
    );

    spySections.forEach((section) => spyObserver.observe(section));
  }

  const revealEls = $$('[data-reveal]');

  if (reduceMotion || !('IntersectionObserver' in window)) {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  } else {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.14, rootMargin: '0px 0px -40px 0px' },
    );

    revealEls.forEach((el) => observer.observe(el));
  }

  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  if (finePointer && !reduceMotion) {
    $$('[data-tilt]').forEach((card) => {
      let frame = 0;
      let pointerX = 0;
      let pointerY = 0;

      const updateTilt = () => {
        frame = 0;
        const rect = card.getBoundingClientRect();
        const x = (pointerX - rect.left) / rect.width;
        const y = (pointerY - rect.top) / rect.height;
        card.style.setProperty('--rx', `${(0.5 - y) * 6}deg`);
        card.style.setProperty('--ry', `${(x - 0.5) * 8}deg`);
        card.style.setProperty('--mx', `${x * 100}%`);
        card.style.setProperty('--my', `${y * 100}%`);
      };

      card.addEventListener(
        'pointermove',
        (event) => {
          pointerX = event.clientX;
          pointerY = event.clientY;
          if (!frame) frame = requestAnimationFrame(updateTilt);
        },
        { passive: true },
      );

      card.addEventListener('pointerleave', () => {
        if (frame) cancelAnimationFrame(frame);
        frame = 0;
        card.style.setProperty('--rx', '0deg');
        card.style.setProperty('--ry', '0deg');
      });
    });
  }

  const dataEl = $('#scenarios-data');
  const output = $('#codeOutput');
  const chips = $$('.chip');

  let scenarios = [];
  try {
    scenarios = JSON.parse(dataEl.textContent);
  } catch (error) {
    scenarios = [];
  }

  let activeScenario = null;
  let token = 0;
  let typeTimer = 0;
  let sceneTimer = 0;
  let isTyping = false;
  const TYPE_DELAY = 18;
  const LINE_PAUSE = 160;
  const SCENE_PAUSE = 2600;
  const loopEnabled = true;

  const buildLine = (line) => {
    const row = doc.createElement('span');
    row.className = 'ln';

    const cmd = doc.createElement('span');
    cmd.className = `cmd ${line.cls || ''}`.trim();
    cmd.textContent = line.cmd;
    row.appendChild(cmd);

    if (line.arg) {
      row.appendChild(doc.createTextNode(' '));
      const arg = doc.createElement('span');
      arg.className = 'arg';
      arg.textContent = line.arg;
      row.appendChild(arg);
    }

    return row;
  };

  const buildTypedLine = (line) => {
    const row = doc.createElement('span');
    row.className = 'ln';
    const tokens = [];

    const cmd = doc.createElement('span');
    cmd.className = `cmd ${line.cls || ''}`.trim();
    row.appendChild(cmd);
    tokens.push({ el: cmd, text: line.cmd });

    if (line.arg) {
      const arg = doc.createElement('span');
      arg.className = 'arg';
      row.appendChild(arg);
      tokens.push({ el: arg, text: ` ${line.arg}` });
    }

    return { row, tokens };
  };

  const setActiveChip = (index) => {
    chips.forEach((chip, chipIndex) => {
      const active = chipIndex === index;
      chip.classList.toggle('is-active', active);
      chip.setAttribute('aria-pressed', String(active));
    });
  };

  const showFullScenario = (scenario) => {
    if (!output) return;
    output.textContent = '';
    (scenario.lines || []).forEach((line) => output.appendChild(buildLine(line)));
    output.classList.add('is-ready');
  };

  const cancelTyping = () => {
    token += 1;
    isTyping = false;
    clearTimeout(typeTimer);
    clearTimeout(sceneTimer);
  };

  const scheduleNext = (delay = SCENE_PAUSE) => {
    clearTimeout(sceneTimer);
    if (!loopEnabled || document.hidden || !scenarios.length) return;
    sceneTimer = setTimeout(() => {
      if (activeScenario === null) return;
      typeScenario((activeScenario + 1) % scenarios.length);
    }, delay);
  };

  const finishScenario = () => {
    isTyping = false;
    scheduleNext();
  };

  const typeScenario = (index, { immediate = false } = {}) => {
    const scenario = scenarios[index];
    if (!output || !scenario) {
      if (output) output.classList.add('is-ready');
      return;
    }

    cancelTyping();
    activeScenario = index;
    setActiveChip(index);
    output.textContent = '';
    output.classList.add('is-ready');

    if (immediate) {
      showFullScenario(scenario);
      finishScenario();
      return;
    }

    isTyping = true;
    const run = token;
    const lines = scenario.lines || [];
    const caret = doc.createElement('span');
    caret.className = 'code-caret';
    caret.setAttribute('aria-hidden', 'true');
    let lineIndex = 0;

    const typeLine = () => {
      if (run !== token) return;
      if (lineIndex >= lines.length) {
        finishScenario();
        return;
      }

      const { row, tokens } = buildTypedLine(lines[lineIndex]);
      output.appendChild(row);
      row.appendChild(caret);
      let tokenIndex = 0;
      let charIndex = 0;

      const typeChar = () => {
        if (run !== token) return;

        if (tokenIndex >= tokens.length) {
          lineIndex += 1;
          if (lineIndex >= lines.length) {
            finishScenario();
            return;
          }
          typeTimer = setTimeout(typeLine, LINE_PAUSE);
          return;
        }

        const current = tokens[tokenIndex];
        if (charIndex < current.text.length) {
          current.el.textContent += current.text[charIndex];
          charIndex += 1;
          typeTimer = setTimeout(typeChar, TYPE_DELAY);
          return;
        }

        tokenIndex += 1;
        charIndex = 0;
        typeChar();
      };

      typeChar();
    };

    typeLine();
  };

  const renderActiveScenario = () => {
    if (activeScenario === null) return;
    typeScenario(activeScenario, { immediate: true });
  };

  chips.forEach((chip) => {
    chip.addEventListener('click', () => {
      activeScenario = Number(chip.dataset.scenario);
      typeScenario(activeScenario);
    });
  });

  doc.addEventListener('visibilitychange', () => {
    if (!document.hidden && !isTyping) scheduleNext(800);
  });

  if (scenarios.length) {
    typeScenario(0);
  } else if (output) {
    output.classList.add('is-ready');
  }

  const i18nMapEl = $('#i18n-map');
  let esToEn = {};
  if (i18nMapEl) {
    try {
      esToEn = JSON.parse(i18nMapEl.textContent);
    } catch (error) {
      esToEn = {};
    }
  }

  const enToEs = {};
  Object.entries(esToEn).forEach(([source, target]) => {
    if (!(target in enToEs)) enToEs[target] = source;
  });

  const translationMaps = { en: esToEn, es: enToEs };
  const hasTranslations = Object.keys(esToEn).length > 0;
  let currentLang = doc.documentElement.lang === 'en' ? 'en' : 'es';

  const translateDeep = (value, map) => {
    if (typeof value === 'string') return map[value] || value;
    if (Array.isArray(value)) return value.map((item) => translateDeep(item, map));
    if (value && typeof value === 'object') {
      return Object.fromEntries(
        Object.entries(value).map(([key, item]) => [key, translateDeep(item, map)]),
      );
    }
    return value;
  };

  const translateTextNodes = (map) => {
    const walker = doc.createTreeWalker(doc.body, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        const parent = node.parentElement;
        if (!parent || ['SCRIPT', 'STYLE', 'NOSCRIPT'].includes(parent.tagName)) {
          return NodeFilter.FILTER_REJECT;
        }
        return NodeFilter.FILTER_ACCEPT;
      },
    });

    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);

    nodes.forEach((node) => {
      const raw = node.nodeValue;
      const key = raw.trim();
      if (!key) return;
      const translated = map[key];
      if (translated && translated !== key) {
        node.nodeValue = raw.replace(key, () => translated);
      }
    });
  };

  const translateAttributes = (map) => {
    const attributes = ['aria-label', 'title', 'alt', 'data-label-open', 'data-label-close', 'data-text'];
    $$(
      '[aria-label], [title], [alt], [data-label-open], [data-label-close], [data-text]',
      doc.body,
    ).forEach((element) => {
      attributes.forEach((attribute) => {
        const value = element.getAttribute(attribute);
        if (value && map[value]) element.setAttribute(attribute, map[value]);
      });
    });
  };

  const translateJsonScript = (id, map) => {
    const element = doc.getElementById(id);
    if (!element) return null;
    try {
      const data = translateDeep(JSON.parse(element.textContent), map);
      element.textContent = JSON.stringify(data);
      return data;
    } catch (error) {
      return null;
    }
  };

  const translateMeta = (map, targetLang, targetUrl) => {
    const target = new URL(targetUrl, location.href);
    const canonicalUrl = new URL(target.href);
    canonicalUrl.hash = '';
    const translate = (value) => map[value] || value;

    doc.documentElement.lang = targetLang;
    doc.title = translate(doc.title);

    [
      'meta[name="description"]',
      'meta[property="og:title"]',
      'meta[property="og:description"]',
      'meta[property="og:image:alt"]',
      'meta[name="twitter:title"]',
      'meta[name="twitter:description"]',
    ].forEach((selector) => {
      const element = $(selector);
      if (element) element.setAttribute('content', translate(element.getAttribute('content')));
    });

    const locale = $('meta[property="og:locale"]');
    const alternateLocale = $('meta[property="og:locale:alternate"]');
    if (locale) locale.setAttribute('content', targetLang);
    if (alternateLocale) alternateLocale.setAttribute('content', targetLang === 'en' ? 'es' : 'en');

    const canonical = $('link[rel="canonical"]');
    if (canonical) canonical.setAttribute('href', canonicalUrl.href);

    const ogUrl = $('meta[property="og:url"]');
    if (ogUrl) ogUrl.setAttribute('content', canonicalUrl.href);

    const replaceImage = (value) =>
      value.replace(/og-cover(?:-en)?\.jpg/, targetLang === 'en' ? 'og-cover-en.jpg' : 'og-cover.jpg');

    ['meta[property="og:image"]', 'meta[name="twitter:image"]'].forEach((selector) => {
      const element = $(selector);
      if (element) element.setAttribute('content', replaceImage(element.getAttribute('content')));
    });

    $$('script[type="application/ld+json"]', doc).forEach((script) => {
      try {
        const data = translateDeep(JSON.parse(script.textContent), map);
        if (data['@type'] === 'SoftwareApplication') {
          data.inLanguage = targetLang;
          data.url = canonicalUrl.href;
        }
        if (data['@type'] === 'FAQPage') {
          data.inLanguage = targetLang;
        }
        script.textContent = JSON.stringify(data);
      } catch (error) {
        // Si el bloque no se puede procesar, se conserva tal como está.
      }
    });
  };

  const captureAnchor = () => {
    const anchorY = window.scrollY;
    const probe = window.innerHeight * 0.35;
    const sections = $$('main section[id]:not(.hero)', doc);
    const section = sections.find((item) => {
      const rect = item.getBoundingClientRect();
      return rect.top <= probe && rect.bottom > probe;
    });

    if (!section) return { y: anchorY, id: null, offset: 0 };

    const top = section.getBoundingClientRect().top + anchorY;
    return { y: anchorY, id: section.id, offset: anchorY - top };
  };

  const restoreAnchor = (anchor) => {
    if (anchor.id) {
      const section = doc.getElementById(anchor.id);
      if (section) {
        const top = section.getBoundingClientRect().top + window.scrollY;
        window.scrollTo({ top: Math.max(0, top + anchor.offset), behavior: 'instant' });
        return;
      }
    }
    window.scrollTo({ top: anchor.y, behavior: 'instant' });
  };

  const applyLanguage = (target, options = {}) => {
    const targetUrl = new URL(target, location.href);
    const targetLang = targetUrl.pathname.startsWith('/en/') ? 'en' : 'es';
    if (targetLang === currentLang) return;

    const map = translationMaps[targetLang];
    if (!map || !Object.keys(map).length) {
      location.assign(targetUrl.href);
      return;
    }

    const anchor = captureAnchor();
    if (options.push !== false && !targetUrl.hash) {
      targetUrl.hash = anchor.id || '';
    }

    cancelTyping();
    translateTextNodes(map);
    translateAttributes(map);

    const translatedScenarios = translateJsonScript('scenarios-data', map);
    if (translatedScenarios) {
      scenarios = translatedScenarios;
      renderActiveScenario();
    }


    translateMeta(map, targetLang, targetUrl.href);

    $$('.lang-switch a', doc).forEach((link) => {
      if (link.getAttribute('lang') === targetLang) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    });

    const status = doc.getElementById('languageStatus');
    if (status) {
      const statusText =
        map['Idioma actualizado'] || (targetLang === 'en' ? 'Language updated' : 'Idioma actualizado');
      if (status.textContent !== statusText) status.textContent = statusText;
    }

    currentLang = targetLang;

    if (options.push !== false) {
      history.pushState({ lang: targetLang }, '', targetUrl.href);
    }

    restoreAnchor(anchor);
    updateScroll();

    if (window.innerWidth < 900 && navLinks.contains(doc.activeElement)) {
      menuBtn.focus({ preventScroll: true });
    }
  };

  if (hasTranslations) {
    $$('.lang-switch a', doc).forEach((link) => {
      link.addEventListener('click', (event) => {
        if (event.defaultPrevented) return;
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;

        const targetUrl = new URL(link.href, location.href);
        const targetLang = targetUrl.pathname.startsWith('/en/') ? 'en' : 'es';
        event.preventDefault();
        if (targetLang === currentLang) return;
        applyLanguage(targetUrl.href);
      });
    });

    window.addEventListener('popstate', () => {
      const targetLang = location.pathname.startsWith('/en/') ? 'en' : 'es';
      if (targetLang === currentLang) return;
      applyLanguage(location.href, { push: false });
    });
  }
})();

