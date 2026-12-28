import { el } from '../utils/dom.js';
import { sanitizeUrl } from '../utils/path.js';
import { renderProjectCard } from './ProjectCard.js';

const NAV_ITEMS = [
  { href: '#projects', label: '制作実績' },
  { href: '#about', label: '私について' },
  { href: '#skills', label: '使用技術' },
  { href: '#career', label: '経歴' }
];

export function renderHeader(settings) {
  let menuOpen = false;
  const navList = el(
    'nav',
    { id: 'site-nav', className: 'site-nav', attributes: { 'aria-label': 'メインナビゲーション' } },
    [
      el(
        'ul',
        { className: 'site-nav-list' },
        NAV_ITEMS.map((item) =>
          el('li', {}, [
            el('a', {
              className: 'site-nav-link',
              href: item.href,
              textContent: item.label,
              onClick: () => {
                menuOpen = false;
                navList.classList.remove('is-open');
                menuBtn.setAttribute('aria-expanded', 'false');
              }
            })
          ])
        )
      )
    ]
  );

  const menuBtn = el('button', {
    type: 'button',
    className: 'site-menu-btn',
    attributes: {
      'aria-expanded': 'false',
      'aria-controls': 'site-nav',
      'aria-label': 'メニューを開く'
    },
    textContent: 'メニュー',
    onClick: () => {
      menuOpen = !menuOpen;
      navList.classList.toggle('is-open', menuOpen);
      menuBtn.setAttribute('aria-expanded', String(menuOpen));
    }
  });

  return el('header', { className: 'site-header' }, [
    settings.site.dummyBanner
      ? el('div', { className: 'dummy-notice-bar', role: 'status' }, [
          el('div', { className: 'container dummy-notice-inner' }, [
            el('span', {
              textContent:
                '現在、動作確認用のサンプル実績・ダミー経歴を表示しています（npm run clean:dummy で一括削除可能）'
            })
          ])
        ])
      : null,
    el('div', { className: 'container site-header-inner' }, [
      el('a', { className: 'site-brand', href: '#top', textContent: settings.site.brandName }),
      menuBtn,
      navList
    ])
  ]);
}

export function renderHero(settings) {
  const { hero } = settings;
  return el('section', { id: 'top', className: 'hero-section' }, [
    el('div', { className: 'container hero-grid' }, [
      el('div', { className: 'hero-identity' }, [
        hero.eyebrow ? el('p', { className: 'hero-eyebrow', textContent: hero.eyebrow }) : null,
        el('h1', { className: 'hero-title', textContent: hero.name }),
        hero.role ? el('p', { className: 'hero-role', textContent: hero.role }) : null
      ]),
      el('div', { className: 'hero-overview' }, [
        hero.summary ? el('p', { className: 'hero-summary', textContent: hero.summary }) : null,
        el('div', { className: 'hero-actions' }, [
          el('a', { className: 'btn btn-primary', href: '#projects', textContent: hero.ctaProjectsLabel })
        ])
      ])
    ])
  ]);
}

export function renderProjectsSection(products, onSelectProduct) {
  const body =
    products.length > 0
      ? el(
          'div',
          { className: 'projects-grid' },
          products.map((product) => renderProjectCard(product, onSelectProduct))
        )
      : el('div', { className: 'empty-state' }, [
          el('p', {
            className: 'empty-state-title',
            textContent: '掲載中の制作実績はまだありません'
          }),
          el('p', {
            className: 'empty-state-desc',
            textContent: 'src/data/products/ にJSONファイルを追加してビルドすると、ここに自動的に表示されます。'
          })
        ]);

  return el('section', { id: 'projects', className: 'page-section projects-section' }, [
    el('div', { className: 'container' }, [
      el('div', { className: 'section-header projects-header' }, [
        el('h2', { className: 'section-title', textContent: '制作実績' }),
        el('p', {
          className: 'section-subtitle',
          textContent: '各作品を選択すると、スクリーンショットや開発背景・技術構成の詳細を開けます。'
        })
      ]),
      body
    ])
  ]);
}

export function renderAboutSection(settings) {
  const { about } = settings;
  let body;

  if (about.sections?.length > 0) {
    body = el('div', { className: 'about-editorial' }, [
      about.lead
        ? el('p', { className: 'about-lead', textContent: about.lead })
        : null,
      el(
        'div',
        { className: 'about-blocks' },
        about.sections.map((section) =>
          el('section', { className: 'about-block' }, [
            el('h3', { className: 'about-block-title', textContent: section.heading }),
            el('p', { className: 'about-block-text', textContent: section.text })
          ])
        )
      )
    ]);
  } else if (about.paragraphs?.length > 0) {
    const [leadParagraph, ...restParagraphs] = about.paragraphs;
    body = el('div', { className: 'about-editorial' }, [
      el('p', { className: 'about-lead', textContent: leadParagraph }),
      restParagraphs.length > 0
        ? el('div', { className: 'about-columns' },
            restParagraphs.map((text) => el('p', { textContent: text }))
          )
        : null
    ]);
  } else {
    body = el('p', {
      className: 'empty-inline-note',
      textContent: '自己紹介文は src/data/settings.json の about から設定できます。'
    });
  }

  return el('section', { id: 'about', className: 'page-section about-section' }, [
    el('div', { className: 'container' }, [
      el('div', { className: 'section-header' }, [
        el('h2', { className: 'section-title', textContent: about.title })
      ]),
      body
    ])
  ]);
}

export function renderSkillsSection(settings) {
  const { skills } = settings;
  const body =
    skills.categories.length > 0
      ? el(
          'div',
          { className: 'skills-columns' },
          skills.categories.map((category) =>
            el('div', { className: 'skill-column' }, [
              el('h3', { className: 'skill-category-title', textContent: category.name }),
              el(
                'ul',
                { className: 'skill-items-list' },
                category.items.map((item) => el('li', { className: 'skill-item', textContent: item }))
              )
            ])
          )
        )
      : el('p', {
          className: 'empty-inline-note',
          textContent: 'スキル情報は src/data/settings.json の skills.categories から設定できます。'
        });

  return el('section', { id: 'skills', className: 'page-section skills-section' }, [
    el('div', { className: 'container' }, [
      el('div', { className: 'section-header' }, [
        el('h2', { className: 'section-title', textContent: skills.title })
      ]),
      body
    ])
  ]);
}

export function renderCareerSection(settings) {
  const { career } = settings;
  const body =
    career.items.length > 0
      ? el(
          'ol',
          { className: 'career-list' },
          career.items.map((item, index) =>
            el('li', { className: 'career-entry' }, [
              el('div', { className: 'career-entry-top' }, [
                item.period ? el('span', { className: 'career-period', textContent: item.period }) : null,
                item.isDummy ? el('span', { className: 'label-dummy', textContent: 'サンプル経歴' }) : null
              ]),
              el('h3', { className: 'career-role', textContent: item.role }),
              item.organization ? el('p', { className: 'career-org', textContent: item.organization }) : null,
              item.description ? el('p', { className: 'career-desc', textContent: item.description }) : null,
              item.highlights.length > 0
                ? el(
                    'ul',
                    { className: 'career-highlights' },
                    item.highlights.map((hl) => el('li', { textContent: hl }))
                  )
                : null
            ])
          )
        )
      : el('p', {
          className: 'empty-inline-note',
          textContent: '職歴・経験は src/data/settings.json の career.items から設定できます。'
        });

  return el('section', { id: 'career', className: 'page-section career-section' }, [
    el('div', { className: 'container' }, [
      el('div', { className: 'section-header' }, [
        el('h2', { className: 'section-title', textContent: career.title })
      ]),
      body
    ])
  ]);
}

export function renderFooter(settings) {
  const year = new Date().getFullYear();
  return el('footer', { className: 'site-footer' }, [
    el('div', { className: 'container site-footer-inner' }, [
      el('p', { textContent: `© ${year} ${settings.site.copyrightName || settings.site.brandName}` }),
      el('a', {
        className: 'site-footer-link',
        href: 'https://github.com/Kyo-Suzuki',
        target: '_blank',
        rel: 'noopener noreferrer',
        textContent: 'GitHub ↗'
      }),
      settings.site.footerText ? el('p', { className: 'site-footer-sub', textContent: settings.site.footerText }) : null
    ])
  ]);
}
