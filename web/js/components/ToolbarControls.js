import { inject } from '../vue_exports.js';

export const ToolbarControls = {
  setup() {
    return inject('app');
  },
  template: `
    <div>
      <div v-if="allCards.length > 0 && isToolbarHidden && !isFocusMode" class="flex justify-center">
        <button type="button" data-bind-id="btn-toolbar-show" @click="toggleToolbar"
          class="btn-focus card-surface min-h-[44px] px-4 rounded-full text-xs font-semibold inline-flex items-center gap-2 cursor-pointer"
          style="color: var(--fg)">
          <span>Hiện thanh công cụ</span>
        </button>
      </div>

      <div v-show="allCards.length > 0 && !isFocusMode && !isToolbarHidden" class="card-surface rounded-2xl p-3 flex flex-col gap-2.5">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="flex items-center flex-wrap gap-2">
            <button type="button" data-bind-id="btn-scope-all" @click="setScope('all')"
              :class="scopeFilter === 'all' ? 'bg-indigo-50 text-indigo-800' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'"
              class="btn-focus min-h-[44px] px-3 rounded-xl text-xs font-semibold cursor-pointer inline-flex items-center gap-1.5 tabular-nums">
              <span>Tất cả ({{ enabledCards.length }})</span>
              <kbd v-if="getBind('btn-scope-all')" class="px-1 text-xs rounded bg-white">{{ getBind('btn-scope-all') }}</kbd>
            </button>
            <button type="button" data-bind-id="btn-scope-unlearned" @click="setScope('unlearned')"
              :class="scopeFilter === 'unlearned' ? 'bg-indigo-50 text-indigo-800' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'"
              class="btn-focus min-h-[44px] px-3 rounded-xl text-xs font-semibold cursor-pointer inline-flex items-center gap-1.5 tabular-nums">
              <span>Cần ôn ({{ stats.unlearned }})</span>
              <kbd v-if="getBind('btn-scope-unlearned')" class="px-1 text-xs rounded bg-white">{{ getBind('btn-scope-unlearned') }}</kbd>
            </button>
            <button type="button" data-bind-id="btn-scope-learned" @click="setScope('learned')"
              :class="scopeFilter === 'learned' ? 'bg-indigo-50 text-indigo-800' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'"
              class="btn-focus min-h-[44px] px-3 rounded-xl text-xs font-semibold cursor-pointer inline-flex items-center gap-1.5 tabular-nums">
              <span>Đã nhớ ({{ stats.learned }})</span>
              <kbd v-if="getBind('btn-scope-learned')" class="px-1 text-xs rounded bg-white">{{ getBind('btn-scope-learned') }}</kbd>
            </button>

            <select v-model="selectedTypeFilter" @change="setTypeFilter(selectedTypeFilter)" aria-label="Lọc loại từ"
              class="ctrl-border min-h-[44px] px-3 rounded-xl text-base sm:text-xs font-semibold cursor-pointer">
              <option v-for="t in typeFiltersList" :key="t.key" :value="t.key">{{ t.label }} ({{ t.count }})</option>
            </select>
          </div>

          <div class="flex flex-wrap items-center gap-2">
            <button type="button" data-bind-id="btn-vocab-modal" @click="showLookupModal = true"
              class="btn-focus min-h-[44px] px-3.5 text-xs font-semibold rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 inline-flex items-center gap-2 cursor-pointer tabular-nums">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/></svg>
              <span>Kho từ</span>
              <span class="px-1.5 py-0.5 rounded-md text-xs font-bold bg-white text-slate-800">{{ enabledCards.length }}</span>
              <kbd v-if="getBind('btn-vocab-modal')" class="px-1 text-xs rounded bg-white">{{ getBind('btn-vocab-modal') }}</kbd>
            </button>
            <label class="btn-focus min-h-[44px] px-3.5 text-xs font-semibold rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-800 inline-flex items-center gap-1.5 cursor-pointer">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
              <span>Nạp bài</span>
              <input type="file" multiple accept=".json" class="hidden" @change="handleFileUpload" aria-label="Nạp file bài học JSON">
            </label>
            <button type="button" data-bind-id="btn-toolbar-hide" @click="toggleToolbar" aria-label="Thu gọn thanh công cụ"
              class="btn-focus min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="18 15 12 9 6 15"/></svg>
            </button>
          </div>
        </div>

        <div class="h-px w-full bg-slate-100"></div>

        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="flex items-center flex-wrap gap-2">
            <button type="button" data-bind-id="btn-mode-jp" @click="setMode('jp-to-vn')"
              :class="practiceMode === 'jp-to-vn' ? 'bg-indigo-50 text-indigo-800' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'"
              class="btn-focus min-h-[44px] px-3 text-xs font-semibold rounded-xl cursor-pointer">JP → VN</button>
            <button type="button" data-bind-id="btn-mode-vn" @click="setMode('vn-to-jp')"
              :class="practiceMode === 'vn-to-jp' ? 'bg-indigo-50 text-indigo-800' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'"
              class="btn-focus min-h-[44px] px-3 text-xs font-semibold rounded-xl cursor-pointer">VN → JP</button>

            <button type="button" data-bind-id="btn-furigana" @click="toggleFurigana"
              :class="showFurigana ? 'bg-indigo-50 text-indigo-800' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'"
              class="btn-focus min-h-[44px] px-3 text-xs font-semibold rounded-xl inline-flex items-center gap-1.5 cursor-pointer">
              <span class="font-jp font-bold">ふ</span><span>{{ showFurigana ? 'BẬT' : 'TẮT' }}</span>
              <kbd v-if="getBind('btn-furigana')" class="px-1 text-xs rounded bg-white">{{ getBind('btn-furigana') }}</kbd>
            </button>

            <button type="button" data-bind-id="btn-shuffle" @click="toggleShuffle"
              :class="isShuffle ? 'bg-indigo-50 text-indigo-800' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'"
              class="btn-focus min-h-[44px] px-3 text-xs font-semibold rounded-xl inline-flex items-center gap-1.5 cursor-pointer">
              <span>Trộn thẻ</span>
              <kbd v-if="getBind('btn-shuffle')" class="px-1 text-xs rounded bg-white">{{ getBind('btn-shuffle') }}</kbd>
            </button>

            <button type="button" data-bind-id="btn-blind" @click="toggleBlindMode"
              :class="isBlindMode ? 'bg-indigo-50 text-indigo-800' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'"
              class="btn-focus min-h-[44px] px-3 text-xs font-semibold rounded-xl inline-flex items-center gap-1.5 cursor-pointer">
              <span>Nghe ẩn: {{ isBlindMode ? 'BẬT' : 'TẮT' }}</span>
              <kbd v-if="getBind('btn-blind')" class="px-1 text-xs rounded bg-white">{{ getBind('btn-blind') }}</kbd>
            </button>

            <button type="button" data-bind-id="btn-vn" @click="toggleVietnamese"
              :class="showVietnamese ? 'bg-indigo-50 text-indigo-800' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'"
              class="btn-focus min-h-[44px] px-3 text-xs font-semibold rounded-xl inline-flex items-center gap-1.5 cursor-pointer">
              <span>Dịch: {{ showVietnamese ? 'BẬT' : 'TẮT' }}</span>
              <kbd v-if="getBind('btn-vn')" class="px-1 text-xs rounded bg-white">{{ getBind('btn-vn') }}</kbd>
            </button>

            <select :value="studyMode" @change="setStudyMode($event.target.value)" aria-label="Chọn chế độ học"
              class="ctrl-border min-h-[44px] text-base sm:text-xs font-semibold px-3 rounded-xl cursor-pointer">
              <option value="vocab">Chế độ: Học từ mới</option>
              <option value="qa">Chế độ: Phản xạ Q&amp;A</option>
              <option value="verbs3">Chế độ: Ôn 3 thể động từ</option>
            </select>
          </div>

          <div class="flex items-center flex-wrap gap-2">
            <button type="button" data-bind-id="btn-speaker-modal" @click="showSpeakerModal = true"
              class="btn-focus min-h-[44px] px-3.5 text-xs font-semibold rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-800 inline-flex items-center gap-1.5 cursor-pointer">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="22"/></svg>
              <span class="font-bold max-w-[110px] sm:max-w-[140px] truncate">{{ selectedSpeakerName || 'Shikoku Metan' }}</span>
              <kbd v-if="getBind('btn-speaker-modal')" class="px-1 text-xs rounded bg-white">{{ getBind('btn-speaker-modal') }}</kbd>
            </button>
            <button type="button" data-bind-id="btn-rate" @click="cycleSpeechRate"
              class="btn-focus min-h-[44px] px-3 text-xs font-semibold rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 inline-flex items-center gap-1.5 cursor-pointer tabular-nums">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>
              <span>{{ speechRate }}x</span>
            </button>
            <button type="button" data-bind-id="btn-tts-bar" @click="toggleTtsBar"
              :class="showTtsBar ? 'bg-indigo-50 text-indigo-800' : 'bg-slate-100 hover:bg-slate-200 text-slate-700'"
              class="btn-focus min-h-[44px] px-3 text-xs font-semibold rounded-xl inline-flex items-center gap-1.5 cursor-pointer">
              <span>Thử giọng</span>
            </button>
          </div>
        </div>
      </div>

      <div v-show="showTtsBar && !isFocusMode" class="mt-3 card-surface rounded-2xl p-3 flex items-center gap-2">
        <input v-model="customTtsText" @keyup.enter="speakCustomText" type="text" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" aria-label="Nhập câu tiếng Nhật để đọc thử"
          placeholder="Nhập bất kỳ từ hoặc câu tiếng Nhật nào để nghe đọc thử (Enter)..."
          class="ctrl-border flex-1 min-h-[44px] rounded-xl px-3.5 py-2 text-base sm:text-sm">
        <button type="button" @click="speakCustomText" :disabled="!customTtsText.trim()"
          class="btn-focus min-h-[44px] px-4 disabled:opacity-40 text-white rounded-xl text-xs font-bold cursor-pointer shrink-0"
          style="background: var(--primary)">Đọc luôn</button>
      </div>
    </div>
  `,
};
