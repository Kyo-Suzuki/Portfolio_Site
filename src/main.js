import './styles/main.css';
import { loadWorkspaceProducts } from './utils/projectLoader.js';
import { loadWorkspaceSettings } from './utils/settingsLoader.js';
import { createLightbox } from './components/Lightbox.js';
import { createProjectModal } from './components/ProjectModal.js';
import { renderIntro } from './components/Intro.js';
import {
  renderAboutSection,
  renderCareerSection,
  renderFooter,
  renderHeader,
  renderProjectsSection,
  renderSkillsSection
} from './components/Sections.js';
import { el } from './utils/dom.js';

function initApp() {
  const root = document.getElementById('app');
  if (!root) {
    return;
  }

  const settings = loadWorkspaceSettings();
  const products = loadWorkspaceProducts();

  document.title = settings.site.title || 'Portfolio';

  const lightbox = createLightbox();
  const modal = createProjectModal({
    openLightbox: (items, startIndex) => lightbox.open(items, startIndex),
    isLightboxOpen: () => lightbox.isOpen()
  });

  const header = renderHeader(settings);
  const intro = renderIntro(settings, {
    onEnter: () => {
      const prefersReducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      const projectsEl = document.getElementById('projects');
      const headerEl = document.querySelector('.site-header');
      const headerHeight = headerEl ? headerEl.getBoundingClientRect().height : 60;

      if (projectsEl) {
        const rect = projectsEl.getBoundingClientRect();
        const targetY = window.pageYOffset + rect.top - headerHeight;
        window.scrollTo({
          top: targetY,
          behavior: prefersReducedMotion ? 'auto' : 'smooth'
        });
      } else {
        header.scrollIntoView({
          behavior: prefersReducedMotion ? 'auto' : 'smooth',
          block: 'start'
        });
      }
    }
  });

  const main = el('main', { id: 'main-content' }, [
    renderProjectsSection(products, (product, triggerEl) => modal.open(product, triggerEl)),
    renderAboutSection(settings),
    renderSkillsSection(settings),
    renderCareerSection(settings)
  ]);

  root.replaceChildren(
    intro,
    header,
    main,
    renderFooter(settings),
    modal.element,
    lightbox.element
  );
}

initApp();
