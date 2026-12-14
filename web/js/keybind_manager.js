import { ref, onMounted, onUnmounted } from './vue_exports.js';

const STORAGE_KEY = 'chia_keybinds';
const MOD_KEYS = new Set(['Alt', 'Control', 'Shift', 'Meta']);
const INTERACTIVE_SEL = '[data-bind-id], button, input:not([type="file"]):not([type="hidden"]), select';

function getBindId(el) {
  if (!el) return '';
  if (el.dataset?.bindId) return el.dataset.bindId;
  const tag = el.tagName.toLowerCase();
  const key = el.id || el.getAttribute('aria-label') || el.getAttribute('placeholder') || el.getAttribute('title') || el.textContent.replace(/\s+/g, ' ').trim().slice(0, 32);
  if (key) {
    const same = [...document.querySelectorAll(tag)].filter((n) => !n.closest('[data-keybind-popover]') && (n.id || n.getAttribute('aria-label') || n.getAttribute('placeholder') || n.getAttribute('title') || n.textContent.replace(/\s+/g, ' ').trim().slice(0, 32)) === key);
    const idx = same.indexOf(el);
    return idx > 0 ? `auto:${tag}:${key}:${idx}` : `auto:${tag}:${key}`;
  }
  return `auto:${tag}:#${[...document.querySelectorAll(tag)].indexOf(el)}`;
}

export function formatCombo(e) {
  if (MOD_KEYS.has(e.key)) return null;
  const parts = [];
  if (e.ctrlKey) parts.push('Ctrl');
  if (e.altKey) parts.push('Alt');
  if (e.shiftKey && e.key.length > 1) parts.push('Shift');
  const k = e.key === ' ' ? 'Space' : (e.key.length === 1 ? e.key.toUpperCase() : e.key);
  parts.push(k);
  return parts.join('+');
}

export function createKeybindManager({ releaseFocus, storageKey = 'chia_keybinds' }) {
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem(storageKey) || '{}') || {}; } catch (_) {}
  const binds = ref(saved);
  const popover = ref({ visible: false, bindId: '', x: 0, y: 0, capturing: false, error: '' });

  let hoverTimer = null;
  let hideTimer = null;
  let hoveredId = '';

  function saveBinds() {
    localStorage.setItem(storageKey, JSON.stringify(binds.value));
  }

  function clearHoverTimer() {
    if (hoverTimer) { clearTimeout(hoverTimer); hoverTimer = null; }
  }

  function clearHideTimer() {
    if (hideTimer) { clearTimeout(hideTimer); hideTimer = null; }
  }

  function showPopoverFor(el, bindId) {
    const r = el.getBoundingClientRect();
    const x = Math.min(window.innerWidth - 190, Math.max(8, r.left));
    const y = r.top > 56 ? r.top - 42 : r.bottom + 8;
    popover.value = { visible: true, bindId: bindId || getBindId(el), x, y, capturing: false, error: '' };
  }

  function onMouseMove(e) {
    if (popover.value.capturing) return;
    const popEl = e.target.closest?.('[data-keybind-popover]');
    if (popEl) { clearHideTimer(); return; }
    const target = e.target.closest?.(INTERACTIVE_SEL);
    if (!target || target.closest?.('[data-keybind-popover]')) {
      hoveredId = '';
      clearHoverTimer();
      if (popover.value.visible && !hideTimer) {
        hideTimer = setTimeout(() => { popover.value.visible = false; hideTimer = null; }, 350);
      }
      return;
    }
    clearHideTimer();
    const id = getBindId(target);
    if (!id || (popover.value.visible && popover.value.bindId === id)) return;
    hoveredId = id;
    clearHoverTimer();
    hoverTimer = setTimeout(() => {
      if (hoveredId === id) showPopoverFor(target, id);
    }, 700);
  }

  function startCapture() {
    popover.value = { ...popover.value, capturing: true, error: '' };
  }

  function removeBind() {
    const next = { ...binds.value };
    delete next[popover.value.bindId];
    binds.value = next;
    saveBinds();
    popover.value.visible = false;
  }

  function closePopover() {
    clearHoverTimer();
    popover.value = { ...popover.value, visible: false, capturing: false, error: '' };
  }

  function handleKeydown(e, onFallbackEnter) {
    if (e.isComposing) return;
    if (popover.value.visible && popover.value.capturing) {
      e.preventDefault();
      e.stopPropagation();
      if (e.key === 'Escape') { closePopover(); return; }
      const combo = formatCombo(e);
      if (!combo) return;
      if (!e.altKey && !e.ctrlKey && /^[a-zA-Z]$/.test(e.key)) {
        popover.value.error = 'Cấm gán a–z đơn!';
        return;
      }
      const next = { ...binds.value };
      next[popover.value.bindId] = combo;
      binds.value = next;
      saveBinds();
      popover.value.visible = false;
      popover.value.capturing = false;
      return;
    }

    const combo = formatCombo(e);
    if (combo) {
      const isVisible = (el) => el && el.getClientRects().length > 0 && !el.disabled && getComputedStyle(el).visibility !== 'hidden';
      const matches = Object.entries(binds.value).filter(([, v]) => v === combo);
      for (const [bindId] of matches) {
        const candidates = bindId.startsWith('auto:')
          ? [...document.querySelectorAll(INTERACTIVE_SEL)].filter((n) => !n.closest('[data-keybind-popover]') && getBindId(n) === bindId)
          : [...document.querySelectorAll(`[data-bind-id="${bindId}"]`)];
        const el = candidates.find(isVisible);
        if (el) {
          e.preventDefault();
          if (el.tagName === 'INPUT' || el.tagName === 'SELECT') el.focus();
          else { releaseFocus?.(); el.click(); }
          return;
        }
      }
    }
    if (e.key === 'Enter' && onFallbackEnter) onFallbackEnter(e);
  }

  onMounted(() => document.addEventListener('mousemove', onMouseMove));
  onUnmounted(() => {
    document.removeEventListener('mousemove', onMouseMove);
    clearHoverTimer();
    clearHideTimer();
  });

  return {
    binds,
    popover,
    getBind: (id) => binds.value[id] || '',
    startCapture,
    removeBind,
    closePopover,
    handleKeydown,
  };
}
