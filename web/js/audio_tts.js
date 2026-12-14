import { ref, computed } from './vue_exports.js';
import { stripBrackets } from './text_utils.js';
import { createSpeakerState, getSpeakerIcon } from './speaker_store.js';

export const API_BASE = window.location.origin.startsWith('http')
  ? window.location.origin
  : 'http://localhost:8000';

export function cardExamples(card) {
  if (!card) return [];
  if (Array.isArray(card.examples) && card.examples.length) return card.examples;
  if (card.example && card.example.japanese) return [card.example];
  return [];
}

export function createAudioTts({ allCards, activeList, currentIndex, currentLesson, speechRate, sanitizeLessonName }) {
  const customTtsText = ref('');
  const showTtsBar = ref(false);
  const edgeStatus = ref('synced');
  const edgeSyncMsg = ref('VOICEVOX GPU Streaming (RAM Cache)');
  const edgeUpdatedCount = ref(0);
  let activeAudio = null;
  let activeResolve = null;

  function updateAudioPaths() {
    const speakerId = spk.selectedSpeakerId.value || 3;
    allCards.value.forEach((card) => {
      const cleanWord = stripBrackets(card.reading || card.term || '').replace(/<[^>]*>/g, '').trim();
      card.audioWord = `${API_BASE}/api/voicevox?text=${encodeURIComponent(cleanWord)}&speaker=${speakerId}&is_word=1`;
      card.audioExamples = cardExamples(card).map((ex) => {
        const exText = (ex?.japanese || '').replace(/<[^>]*>/g, '').trim();
        return `${API_BASE}/api/voicevox?text=${encodeURIComponent(exText)}&speaker=${speakerId}&is_word=0`;
      });
      card.audioExample = card.audioExamples[0] || '';
    });
  }

  const spk = createSpeakerState({
    API_BASE, speechRate, updateAudioPaths,
    getActiveAudio: () => activeAudio,
    setActiveAudio: (a) => { activeAudio = a; },
  });

  const edgeIcon = computed(() => getSpeakerIcon(spk.selectedSpeakerName.value));
  const edgeStatusText = computed(() => `${spk.selectedSpeakerName.value} (${spk.selectedSpeakerStyle.value}) - VOICEVOX GPU Stream`);
  const edgeBadgeClass = computed(() => {
    if (edgeStatus.value === 'syncing') return 'bg-amber-50 text-amber-700 border-amber-200 animate-pulse';
    if (spk.selectedSpeakerName.value.includes('ずんだもん')) return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    if (spk.selectedSpeakerName.value.includes('めたん')) return 'bg-pink-50 text-pink-700 border-pink-200';
    if (spk.selectedSpeakerName.value.includes('つむぎ')) return 'bg-amber-50 text-amber-700 border-amber-200';
    return 'bg-purple-50 text-purple-700 border-purple-200';
  });

  function playAudioSequence(urlList) {
    return new Promise((resolve) => {
      if (activeAudio) { activeAudio.pause(); activeAudio.currentTime = 0; }
      if (activeResolve) { const prevDone = activeResolve; activeResolve = null; prevDone(); }
      if (!urlList || !urlList.length) { resolve(); return; }
      let idx = 0, settled = false;
      const done = () => { if (!settled) { settled = true; if (activeResolve === done) activeResolve = null; resolve(); } };
      activeResolve = done;
      function tryNext() {
        if (idx >= urlList.length) { done(); return; }
        const audio = new Audio(urlList[idx++]);
        audio.playbackRate = speechRate.value;
        activeAudio = audio;
        audio.onended = done;
        audio.onerror = () => tryNext();
        const p = audio.play();
        if (p !== undefined) p.catch(() => tryNext());
      }
      tryNext();
    });
  }

  function prefetchNextCard() {
    const nextIdx = currentIndex.value + 1;
    if (!activeList.value || nextIdx >= activeList.value.length) return;
    const nextCardObj = activeList.value[nextIdx];
    const word = nextCardObj ? stripBrackets(nextCardObj.reading || nextCardObj.term || '').replace(/<[^>]*>/g, '').trim() : '';
    if (word) fetch(`${API_BASE}/api/voicevox?text=${encodeURIComponent(word)}&speaker=${spk.selectedSpeakerId.value || 3}&is_word=1`, { cache: 'force-cache' }).catch(() => {});
  }

  async function speak(text, isSentence = false) {
    if (!text) return;
    const cleanText = isSentence ? text.replace(/<[^>]*>/g, '').trim() : stripBrackets(text).replace(/<[^>]*>/g, '').trim();
    if (!cleanText) return;
    const url = `${API_BASE}/api/voicevox?text=${encodeURIComponent(cleanText)}&speaker=${spk.selectedSpeakerId.value || 3}&is_word=${isSentence ? 0 : 1}`;
    prefetchNextCard();
    await playAudioSequence([url]);
  }

  async function verifySessionCache(_lesson, cards) {
    if (!cards || !cards.length) return null;
    edgeStatus.value = 'synced';
    edgeSyncMsg.value = 'VOICEVOX GPU Streaming (RAM Cache)';
    return null;
  }

  return {
    ...spk, customTtsText, showTtsBar, toggleTtsBar: () => { showTtsBar.value = !showTtsBar.value; },
    edgeStatus, edgeSyncMsg, edgeUpdatedCount, edgeIcon, edgeStatusText, edgeBadgeClass,
    speakCustomText: () => { const t = (customTtsText.value || '').trim(); if (t) speak(t, true); },
    updateAudioPaths, attachAudioPaths: (lesson) => { currentLesson.value = sanitizeLessonName(lesson); updateAudioPaths(); },
    speak, speakExample: (text) => speak(text, true), prefetchNextCard,
    verifySessionCache, syncEdgeAudio: verifySessionCache,
    retrySyncAudio: () => verifySessionCache(currentLesson.value, allCards.value),
  };
}
