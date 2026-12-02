import { createApp, ref, computed, nextTick, onMounted, onUnmounted, watch } from './vue_exports.js';
import { toHiragana } from './text_utils.js';
import { loadAllVerbsWithMeaning } from './nai_conjugator.js';

const ALL_FORMS = [
  { key: 'masu', short: 'ます', label: 'Thể ます', kanaKey: 'masu_kana', kanjiKey: 'masu_kanji', romajiKey: 'masu_romaji' },
  { key: 'vru', short: '~u', label: 'Thể ~u (Từ điển)', kanaKey: 'vru_kana', kanjiKey: 'vru_kanji', romajiKey: 'vru_romaji' },
  { key: 'nai', short: 'ない', label: 'Thể ない', kanaKey: 'vnai_kana', kanjiKey: 'vnai_kanji', romajiKey: 'vnai_romaji' },
  { key: 'te', short: 'て', label: 'Thể て', kanaKey: 'vte_kana', kanjiKey: 'vte_kanji', romajiKey: 'vte_romaji' },
];

const EMPTY_INPUTS = () => ({ masu: '', vru: '', nai: '', te: '' });
const EMPTY_STATUS = () => ({ masu: 'idle', vru: 'idle', nai: 'idle', te: 'idle' });

createApp({
  setup() {
    const verbs = ref([]);
    const savedLesson = localStorage.getItem('chia_lesson');
    const savedGroup = localStorage.getItem('chia_group');
    const lessonFilter = ref(savedLesson && savedLesson !== 'all' ? Number(savedLesson) : 'all');
    const groupFilter = ref(savedGroup && savedGroup !== 'all' ? Number(savedGroup) : 'all');
    const mode = ref(localStorage.getItem('chia_mode') === 'table' ? 'table' : 'drill');
    const search = ref('');
    const index = ref(Math.max(0, parseInt(localStorage.getItem('chia_index') || '0', 10) || 0));
    const revealed = ref(false);
    const passed = ref(false);
    const isPlaying = ref(false);
    const inputs = ref(EMPTY_INPUTS());
    const statuses = ref(EMPTY_STATUS());

    const savedSrc = localStorage.getItem('chia_source_form') || 'vru';
    const sourceForm = ref(ALL_FORMS.some((f) => f.key === savedSrc) ? savedSrc : 'vru');
    let initTargets = ['masu', 'nai', 'te'];
    try {
      const parsed = JSON.parse(localStorage.getItem('chia_target_forms') || 'null');
      if (Array.isArray(parsed) && parsed.length) initTargets = parsed;
    } catch (_) {}
    const targetKeys = ref(initTargets.filter((k) => k !== sourceForm.value));
    if (!targetKeys.value.length) targetKeys.value = [ALL_FORMS.find((f) => f.key !== sourceForm.value).key];

    let activeAudio = null;
    let pingTimer = null;

    const sourceMeta = computed(() => ALL_FORMS.find((f) => f.key === sourceForm.value) || ALL_FORMS[1]);
    const availableTargets = computed(() => ALL_FORMS.filter((f) => f.key !== sourceForm.value));
    const activeFields = computed(() => ALL_FORMS.filter((f) => targetKeys.value.includes(f.key)));
    const lessons = computed(() => [...new Set(verbs.value.map((v) => v.lesson))].sort((a, b) => a - b));
    const filteredVerbs = computed(() => verbs.value.filter((v) =>
      (lessonFilter.value === 'all' || v.lesson === lessonFilter.value)
      && (groupFilter.value === 'all' || v.group === groupFilter.value)
    ));
    const tableRows = computed(() => {
      const q = search.value.trim().toLowerCase();
      if (!q) return filteredVerbs.value;
      return filteredVerbs.value.filter((v) =>
        v.meaning.toLowerCase().includes(q) || v.vru_kana.includes(q)
        || v.vru_romaji.includes(q) || v.vru_kanji.includes(q)
      );
    });
    const current = computed(() => filteredVerbs.value[index.value] || null);

    watch([lessonFilter, groupFilter], () => {
      localStorage.setItem('chia_lesson', String(lessonFilter.value));
      localStorage.setItem('chia_group', String(groupFilter.value));
      index.value = 0;
      resetInputs();
    });
    watch([index, mode], () => {
      localStorage.setItem('chia_index', String(index.value));
      localStorage.setItem('chia_mode', mode.value);
    });

    function saveFormPrefs() {
      localStorage.setItem('chia_source_form', sourceForm.value);
      localStorage.setItem('chia_target_forms', JSON.stringify(targetKeys.value));
    }

    function onSourceChange() {
      targetKeys.value = targetKeys.value.filter((k) => k !== sourceForm.value);
      if (!targetKeys.value.length) {
        const first = ALL_FORMS.find((f) => f.key !== sourceForm.value);
        if (first) targetKeys.value = [first.key];
      }
      saveFormPrefs();
      resetInputs();
    }

    function toggleTarget(key) {
      if (key === sourceForm.value) return;
      const has = targetKeys.value.includes(key);
      if (has && targetKeys.value.length <= 1) return;
      const next = has ? targetKeys.value.filter((k) => k !== key) : [...targetKeys.value, key];
      targetKeys.value = ALL_FORMS.map((f) => f.key).filter((k) => next.includes(k));
      saveFormPrefs();
      resetInputs();
    }

    function resetInputs() {
      inputs.value = EMPTY_INPUTS();
      statuses.value = EMPTY_STATUS();
      revealed.value = false;
      passed.value = false;
    }

    function speak(text) {
      return new Promise((resolve) => {
        if (!text) { resolve(); return; }
        if (activeAudio) { activeAudio.pause(); activeAudio.currentTime = 0; }
        const spk = localStorage.getItem('preferred_speaker_id') || '3';
        const audio = new Audio(`/api/voicevox?text=${encodeURIComponent(text)}&speaker=${spk}&is_word=1`);
        activeAudio = audio;
        audio.onended = resolve;
        audio.onerror = resolve;
        const p = audio.play();
        if (p) p.catch(resolve);
      });
    }

    async function playChain(v) {
      if (!v || isPlaying.value) return;
      isPlaying.value = true;
      const pause = (ms) => new Promise((r) => setTimeout(r, ms));
      try {
        for (let i = 0; i < activeFields.value.length; i++) {
          if (i > 0) await pause(280);
          await speak(v[activeFields.value[i].kanaKey]);
        }
      } finally {
        isPlaying.value = false;
      }
    }

    function isMatch(val, v, f) {
      const clean = (val || '').trim().toLowerCase().replace(/\s+/g, '');
      if (!clean) return false;
      return [v[f.kanaKey], v[f.kanjiKey], v[f.romajiKey]]
        .some((t) => (t || '').toLowerCase().replace(/\s+/g, '') === clean);
    }

    function onInput(key) {
      if ((inputs.value[key] || '').trim() === '~~') { revealAnswer(); return; }
      const hira = toHiragana(inputs.value[key]);
      if (hira !== inputs.value[key]) inputs.value[key] = hira;
      if (statuses.value[key] === 'wrong') statuses.value[key] = 'idle';
    }

    function onEnter(e) {
      if (!e.isComposing && passed.value) { e.preventDefault(); nextCard(); }
    }

    function releaseFocus() {
      if (document.activeElement && typeof document.activeElement.blur === 'function') {
        document.activeElement.blur();
      }
    }

    function focusFirstInput() {
      nextTick(() => {
        const el = document.querySelector('main form input');
        if (el) el.focus();
      });
    }

    function handleGlobalKeydown(e) {
      if (e.isComposing || mode.value !== 'drill') return;
      if (e.key === '-') { e.preventDefault(); prevCard(); return; }
      if (e.key === '=') { e.preventDefault(); nextCard(); return; }
      if (e.key === '0') { e.preventDefault(); focusFirstInput(); return; }
      if (e.key === 'Enter' && passed.value && document.activeElement?.tagName !== 'BUTTON') {
        e.preventDefault();
        nextCard();
      }
    }

    function checkAnswers() {
      if (!current.value) return;
      if (passed.value) { nextCard(); return; }
      let allOk = true;
      for (const f of activeFields.value) {
        const ok = isMatch(inputs.value[f.key], current.value, f);
        statuses.value[f.key] = ok ? 'correct' : 'wrong';
        if (!ok) allOk = false;
      }
      if (allOk) { revealed.value = true; passed.value = true; releaseFocus(); playChain(current.value); }
    }

    function revealAnswer() {
      if (!current.value) return;
      for (const f of activeFields.value) {
        inputs.value[f.key] = current.value[f.kanaKey];
        statuses.value[f.key] = 'correct';
      }
      revealed.value = true;
      passed.value = true;
      releaseFocus();
      playChain(current.value);
    }

    function nextCard() {
      if (!filteredVerbs.value.length) return;
      index.value = (index.value + 1) % filteredVerbs.value.length;
      resetInputs();
      focusFirstInput();
    }

    function prevCard() {
      if (!filteredVerbs.value.length) return;
      index.value = (index.value - 1 + filteredVerbs.value.length) % filteredVerbs.value.length;
      resetInputs();
      focusFirstInput();
    }

    function inputBorder(st) {
      if (st === 'correct') return 'border-emerald-700 bg-emerald-50 text-emerald-950';
      if (st === 'wrong') return 'border-rose-700 bg-rose-50 text-rose-950';
      return '';
    }

    onMounted(async () => {
      verbs.value = await loadAllVerbsWithMeaning();
      if (index.value >= filteredVerbs.value.length) index.value = 0;
      window.addEventListener('keydown', handleGlobalKeydown);
      pingTimer = setInterval(() => fetch('/api/ping').catch(() => {}), 30000);
    });
    onUnmounted(() => {
      window.removeEventListener('keydown', handleGlobalKeydown);
      if (pingTimer) clearInterval(pingTimer);
    });

    return {
      allForms: ALL_FORMS, lessons, lessonFilter, groupFilter, mode, search, index, revealed, isPlaying,
      sourceForm, targetKeys, sourceMeta, availableTargets, activeFields, inputs, statuses,
      filteredVerbs, tableRows, current, onSourceChange, toggleTarget,
      speak, playChain, onInput, onEnter, checkAnswers, revealAnswer, nextCard, prevCard, inputBorder,
    };
  },
}).mount('#app');
