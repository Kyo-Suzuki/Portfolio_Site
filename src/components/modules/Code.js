import { el } from '../../utils/dom.js';

/**
 * コード・技術解説モジュール (type: "code")
 * @param {{ title?: string, description?: string, language?: string, code?: string }} mod
 */
export function renderCodeModule(mod) {
  const code = typeof mod.code === 'string' ? mod.code : '';
  const description = typeof mod.description === 'string' ? mod.description.trim() : '';
  const language = typeof mod.language === 'string' ? mod.language.trim() : '';

  if (!code.trim() && !description) {
    return null;
  }

  const copyBtn = code.trim()
    ? el('button', {
        type: 'button',
        className: 'code-copy-btn',
        textContent: 'コピー',
        onClick: async () => {
          try {
            if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
              await navigator.clipboard.writeText(code);
              copyBtn.textContent = 'コピー済み';
              setTimeout(() => {
                copyBtn.textContent = 'コピー';
              }, 1600);
            }
          } catch {
            copyBtn.textContent = 'コピー不可';
            setTimeout(() => {
              copyBtn.textContent = 'コピー';
            }, 1600);
          }
        }
      })
    : null;

  return el('section', { className: 'detail-module detail-module--code' }, [
    mod.title ? el('h3', { className: 'detail-module-title', textContent: mod.title }) : null,
    description ? el('p', { className: 'detail-code-desc', textContent: description }) : null,
    code.trim()
      ? el('div', { className: 'detail-code-block' }, [
          el('div', { className: 'detail-code-header' }, [
            el('span', { className: 'detail-code-lang', textContent: language || 'text' }),
            copyBtn
          ]),
          el('pre', { className: 'detail-code-pre' }, [el('code', { textContent: code })])
        ])
      : null
  ]);
}
