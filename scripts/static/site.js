import { searchTerm } from './search-utils.js';
const base = document.documentElement.dataset.base || '';
const dialog = document.querySelector('#search-dialog');
let searchReady = false;
async function openSearch() {
  if (!searchReady) {
    try {
      const mod = await import(`${base}/pagefind/pagefind-component-ui.js`);
      const instance = mod.getInstanceManager?.().getInstance('default');
      if (instance && !instance.__waslAliased) {
        const origSearch = instance.triggerSearch.bind(instance);
        const origFiltered = instance.triggerSearchWithFilters.bind(instance);
        instance.triggerSearch = term => origSearch(searchTerm(term));
        instance.triggerSearchWithFilters = (term, filters) => origFiltered(searchTerm(term), filters);
        instance.__waslAliased = true;
      }
      searchReady = true;
    } catch {
      document.querySelector('#search').textContent = 'Search could not load. Reload the page and try again.';
    }
  }
  dialog.showModal();
  document.querySelector('#open-search').setAttribute('aria-expanded', 'true');
  dialog.querySelector('pagefind-input')?.focus();
}
document.querySelector('#open-search').addEventListener('click', openSearch);
dialog.addEventListener('close', () => { document.querySelector('#open-search').setAttribute('aria-expanded', 'false'); document.querySelector('#open-search').focus(); });
document.querySelector('#close-search').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => { if (event.target === dialog) {
  const rect = dialog.getBoundingClientRect();
  if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
} });
document.addEventListener('keydown', event => {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
    event.preventDefault(); if (dialog.open) dialog.close(); else openSearch();
  }
});
document.querySelector('#theme-toggle').addEventListener('click', () => {
  const theme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  document.documentElement.dataset.theme = theme;
  try { localStorage.setItem('wasl-docs-theme', theme); } catch { /* Optional preference. */ }
  renderDiagrams();
});
const menu = document.querySelector('#menu-toggle');
menu.addEventListener('click', () => {
  const expanded = menu.getAttribute('aria-expanded') !== 'true';
  menu.setAttribute('aria-expanded', String(expanded));
  document.querySelector('#sidebar').classList.toggle('is-open', expanded);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    menu.click(); menu.focus();
  }
});
for (const button of document.querySelectorAll('.copy-code')) {
  const label = button.querySelector('span:last-child') ?? button;
  button.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(button.closest('.code-block').querySelector('pre code').textContent);
      label.textContent = 'Copied'; button.classList.add('is-copied');
    } catch { label.textContent = 'Select code to copy'; }
    setTimeout(() => { label.textContent = 'Copy'; button.classList.remove('is-copied'); }, 2000);
  });
}
for (const heading of document.querySelectorAll('.prose h2[id], .prose h3[id]')) {
  const anchor = document.createElement('a');
  anchor.className = 'heading-anchor'; anchor.href = `#${heading.id}`; anchor.textContent = '#';
  anchor.setAttribute('aria-label', `Link to ${heading.textContent}`);
  heading.prepend(anchor);
}
if ('IntersectionObserver' in window) {
  const links = [...document.querySelectorAll('.toc a')];
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) if (entry.isIntersecting) {
      for (const link of links) link.classList.toggle('active', link.hash === `#${entry.target.id}`);
    }
  }, { rootMargin: '-10% 0px -65% 0px' });
  for (const heading of document.querySelectorAll('.prose h2[id], .prose h3[id]')) observer.observe(heading);
}
const diagrams = document.querySelectorAll('code.language-mermaid');
let mermaidMod = null;
let diagramRenderSeq = 0;
async function renderDiagrams() {
  if (!diagrams.length) return;
  try {
    if (!mermaidMod) mermaidMod = (await import(`${base}/assets/mermaid/mermaid.esm.min.mjs`)).default;
    mermaidMod.initialize({ startOnLoad: false, securityLevel: 'strict', suppressErrorRendering: true,
      theme: document.documentElement.dataset.theme === 'dark' ? 'dark' : 'neutral' });
    for (const code of diagrams) {
      try {
        const { svg } = await mermaidMod.render(`diagram-${diagramRenderSeq++}`, code.textContent);
        let view = code.parentElement.previousElementSibling;
        if (!view || !view.classList.contains('mermaid-diagram')) {
          view = document.createElement('div');
          view.className = 'mermaid-diagram';
          code.parentElement.before(view);
        }
        view.innerHTML = svg;
        code.parentElement.hidden = true;
      } catch {
        if (!code.parentElement.previousElementSibling?.classList.contains('diagram-status')) {
          const status = document.createElement('p'); status.className = 'diagram-status';
          status.textContent = 'Diagram source shown below.'; code.parentElement.before(status);
        }
      }
    }
  } catch { /* Keep the readable diagram source if the renderer fails to load. */ }
}
renderDiagrams();

// Close mobile navigation after following a page link. Escape remains keyboard-accessible.
document.querySelector('#sidebar').addEventListener('click', event => { if (event.target.closest('a') && menu.getAttribute('aria-expanded') === 'true') menu.click(); });

// "/" opens search, as in other documentation sites; ⌘K/Ctrl+K still works.
document.addEventListener('keydown', event => {
  if (event.key === '/' && !event.metaKey && !event.ctrlKey && !event.altKey
      && !event.target.closest('input, textarea, select, [contenteditable]') && !dialog.open) {
    event.preventDefault(); openSearch();
  }
});

// Sidebar filter: hide pages whose title does not match, keep matching groups open.
const filter = document.querySelector('#nav-filter');
if (filter) {
  const tree = document.querySelector('.nav-tree');
  const empty = document.querySelector('.nav-empty');
  const initiallyOpen = new Map([...tree.querySelectorAll('details')].map(d => [d, d.open]));
  filter.addEventListener('input', () => {
    const term = filter.value.trim().toLowerCase();
    let matches = 0;
    for (const link of tree.querySelectorAll('a')) {
      const hit = !term || link.textContent.toLowerCase().includes(term);
      link.classList.toggle('is-filtered-out', !hit); if (hit) matches++;
    }
    for (const details of [...tree.querySelectorAll('details')].reverse()) {
      const visible = !term || details.querySelector('a:not(.is-filtered-out)');
      details.classList.toggle('is-filtered-out', !visible);
      details.open = term ? Boolean(visible) : initiallyOpen.get(details);
    }
    for (const section of tree.querySelectorAll('.nav-section')) {
      section.classList.toggle('is-filtered-out', Boolean(term) && !section.querySelector('a:not(.is-filtered-out)'));
    }
    empty.hidden = !term || matches > 0;
  });
}

// Accessible tabs with keyboard navigation and same-title syncing across a page.
function activateTab(group, index, focus = false) {
  const triggers = [...group.querySelectorAll(':scope > .tab-list > [role="tab"]')];
  const panels = [...group.querySelectorAll(':scope > .tab-panels > [role="tabpanel"]')];
  triggers.forEach((trigger, i) => {
    const active = i === index;
    trigger.setAttribute('aria-selected', String(active));
    trigger.tabIndex = active ? 0 : -1;
    if (panels[i]) panels[i].hidden = !active;
  });
  if (focus && triggers[index]) triggers[index].focus();
}

for (const group of document.querySelectorAll('[data-tabs]')) {
  const triggers = [...group.querySelectorAll(':scope > .tab-list > [role="tab"]')];
  triggers.forEach((trigger, index) => {
    trigger.addEventListener('click', () => {
      activateTab(group, index);
      const label = trigger.dataset.tabTitle;
      if (!label) return;
      for (const other of document.querySelectorAll('[data-tabs]')) {
        if (other === group) continue;
        const match = [...other.querySelectorAll(':scope > .tab-list > [role="tab"]')]
          .findIndex(item => item.dataset.tabTitle === label);
        if (match >= 0) activateTab(other, match);
      }
    });
    trigger.addEventListener('keydown', event => {
      const last = triggers.length - 1;
      let next = null;
      if (event.key === 'ArrowRight') next = index === last ? 0 : index + 1;
      else if (event.key === 'ArrowLeft') next = index === 0 ? last : index - 1;
      else if (event.key === 'Home') next = 0;
      else if (event.key === 'End') next = last;
      if (next !== null) {
        event.preventDefault();
        activateTab(group, next, true);
      }
    });
  });
}
