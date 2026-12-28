/**
 * サイト全体設定(settings.json)の読み込み・検証・正規化
 */

const DEFAULT_SETTINGS = {
  site: {
    title: 'ポートフォリオ',
    brandName: 'Portfolio',
    footerText: '',
    dummyBanner: false
  },
  hero: {
    eyebrow: 'ソフトウェア開発ポートフォリオ',
    name: '氏名を設定してください',
    role: 'ソフトウェアエンジニア',
    summary: 'settings.json を編集して、自己紹介や開発に取り組む背景・制作内容を設定できます。',
    ctaProjectsLabel: '制作実績を見る',
    ctaContactLabel: '連絡先へ'
  },
  about: {
    title: '私について',
    paragraphs: []
  },
  skills: {
    title: '使用技術・開発環境',
    categories: []
  },
  career: {
    title: '経歴',
    items: []
  },
  contact: {
    title: '連絡先',
    message: '',
    email: '',
    links: []
  }
};

/**
 * 生の設定JSONを安全に正規化する
 * @param {unknown} raw
 * @returns {typeof DEFAULT_SETTINGS}
 */
export function normalizeSettings(raw) {
  const obj = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};

  const site = obj.site && typeof obj.site === 'object' ? obj.site : {};
  const hero = obj.hero && typeof obj.hero === 'object' ? obj.hero : {};
  const about = obj.about && typeof obj.about === 'object' ? obj.about : {};
  const skills = obj.skills && typeof obj.skills === 'object' ? obj.skills : {};
  const career = obj.career && typeof obj.career === 'object' ? obj.career : {};
  const contact = obj.contact && typeof obj.contact === 'object' ? obj.contact : {};

  return {
    site: {
      title: asString(site.title, DEFAULT_SETTINGS.site.title),
      brandName: asString(site.brandName, DEFAULT_SETTINGS.site.brandName),
      footerText: asString(site.footerText, DEFAULT_SETTINGS.site.footerText),
      dummyBanner: Boolean(site.dummyBanner)
    },
    hero: {
      eyebrow: asString(hero.eyebrow, DEFAULT_SETTINGS.hero.eyebrow),
      name: asString(hero.name, DEFAULT_SETTINGS.hero.name),
      role: asString(hero.role, DEFAULT_SETTINGS.hero.role),
      summary: asString(hero.summary, DEFAULT_SETTINGS.hero.summary),
      ctaProjectsLabel: asString(hero.ctaProjectsLabel, DEFAULT_SETTINGS.hero.ctaProjectsLabel),
      ctaContactLabel: asString(hero.ctaContactLabel, DEFAULT_SETTINGS.hero.ctaContactLabel)
    },
    about: {
      title: asString(about.title, DEFAULT_SETTINGS.about.title),
      lead: asString(about.lead, ''),
      sections: Array.isArray(about.sections)
        ? about.sections
            .filter((section) => section && typeof section === 'object')
            .map((section) => ({
              heading: asString(section.heading, ''),
              text: asString(section.text, '')
            }))
            .filter((section) => section.heading || section.text)
        : [],
      paragraphs: asStringArray(about.paragraphs)
    },
    skills: {
      title: asString(skills.title, DEFAULT_SETTINGS.skills.title),
      categories: Array.isArray(skills.categories)
        ? skills.categories
            .filter((c) => c && typeof c === 'object')
            .map((c) => ({
              name: asString(c.name, 'その他'),
              items: asStringArray(c.items)
            }))
            .filter((c) => c.items.length > 0)
        : []
    },
    career: {
      title: asString(career.title, DEFAULT_SETTINGS.career.title),
      items: Array.isArray(career.items)
        ? career.items
            .filter((item) => item && typeof item === 'object')
            .map((item) => ({
              period: asString(item.period, ''),
              role: asString(item.role, ''),
              organization: asString(item.organization, ''),
              description: asString(item.description, ''),
              highlights: asStringArray(item.highlights),
              isDummy: Boolean(item.isDummy)
            }))
            .filter((item) => item.role || item.organization || item.description)
        : []
    },
    contact: {
      title: asString(contact.title, DEFAULT_SETTINGS.contact.title),
      message: asString(contact.message, ''),
      email: asString(contact.email, ''),
      links: Array.isArray(contact.links)
        ? contact.links
            .filter((link) => link && typeof link === 'object')
            .map((link) => ({
              label: asString(link.label, ''),
              url: asString(link.url, '')
            }))
            .filter((link) => link.label && link.url)
        : []
    }
  };
}

function asString(value, fallback = '') {
  return typeof value === 'string' && value.trim() ? value.trim() : fallback;
}

function asStringArray(value) {
  if (!Array.isArray(value)) {
    return [];
  }
  return value.filter((v) => typeof v === 'string' && v.trim()).map((v) => v.trim());
}

/**
 * Viteのビルド時に src/data/settings.json を読み込む
 * @returns {typeof DEFAULT_SETTINGS}
 */
export function loadWorkspaceSettings() {
  const globbed = import.meta.glob('../data/settings.json', { eager: true });
  const firstEntry = Object.values(globbed)[0];
  const raw = firstEntry && typeof firstEntry === 'object' && 'default' in firstEntry ? firstEntry.default : firstEntry;
  return normalizeSettings(raw);
}

export { DEFAULT_SETTINGS };
