import { inject } from '../vue_exports.js';

export const FlashcardPrompt = {
  setup() {
    return inject('app');
  },
  template: `
    <div class="text-center py-2 flex flex-col items-center justify-center min-h-[100px]">
      <div v-if="practiceMode === 'jp-to-vn'" class="flex flex-col items-center gap-2 w-full">
        <div v-if="studyMode === 'verbs3'" class="w-full flex flex-col items-center gap-2 text-center">
          <div class="flex items-center gap-2 flex-wrap justify-center">
            <span class="text-xs font-bold px-2.5 py-1 rounded-lg" style="background: var(--accent-bg); color: var(--accent-fg)">
              {{ currentForms ? ('NHÓM ' + currentForms.group) : 'ĐỘNG TỪ' }}
            </span>
            <span v-if="currentCard.lesson" class="text-xs font-semibold px-2.5 py-1 rounded-lg border" style="background: var(--muted); border-color: var(--border)">
              Bài {{ currentCard.lesson }}
            </span>
            <button type="button" data-bind-id="btn-play-3" @click="play3FormsChain" :disabled="isPlayingChain"
              class="btn-focus min-h-[36px] px-3 rounded-lg border text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              style="background: var(--card); border-color: var(--input-border)">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>
              <span>{{ isPlayingChain ? 'Đang phát...' : 'Phát 3 thể' }}</span>
              <kbd v-if="getBind('btn-play-3')" class="px-1 text-xs rounded bg-slate-100">{{ getBind('btn-play-3') }}</kbd>
            </button>
          </div>
          <div class="text-2xl sm:text-3xl font-extrabold tracking-tight leading-tight">
            {{ (currentCard.meaning || '').replace(/\\s*\\[Nhóm.*?\\]/, '') }}
          </div>
          <div v-if="isAnswerRevealed && currentForms" class="grid grid-cols-1 sm:grid-cols-3 gap-2 w-full mt-2 pt-3 border-t" style="border-color: var(--border)">
            <div class="p-2.5 rounded-xl border text-left flex items-center justify-between" style="background: var(--card); border-color: var(--border)">
              <div>
                <div class="text-xs font-bold" style="color: var(--accent-fg)">1. MASU</div>
                <div class="text-base font-extrabold font-jp">{{ currentForms.masu.kanji }}</div>
                <div class="text-xs font-jp" style="color: var(--muted-fg)">({{ currentForms.masu.kana }})</div>
              </div>
              <button type="button" @click="speakForm('masu')" aria-label="Nghe thể masu" class="btn-focus min-w-[40px] min-h-[40px] inline-flex items-center justify-center rounded-lg bg-slate-100 hover:bg-slate-200 cursor-pointer">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>
              </button>
            </div>
            <div class="p-2.5 rounded-xl border text-left flex items-center justify-between" style="background: var(--card); border-color: var(--border)">
              <div>
                <div class="text-xs font-bold" style="color: var(--accent-fg)">2. TỪ ĐIỂN (-U)</div>
                <div class="text-base font-extrabold font-jp">{{ currentForms.vru.kanji }}</div>
                <div class="text-xs font-jp" style="color: var(--muted-fg)">({{ currentForms.vru.kana }})</div>
              </div>
              <button type="button" @click="speakForm('vru')" aria-label="Nghe thể từ điển" class="btn-focus min-w-[40px] min-h-[40px] inline-flex items-center justify-center rounded-lg bg-slate-100 hover:bg-slate-200 cursor-pointer">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>
              </button>
            </div>
            <div class="p-2.5 rounded-xl border text-left flex items-center justify-between" style="background: var(--card); border-color: var(--border)">
              <div>
                <div class="text-xs font-bold" style="color: var(--accent-fg)">3. THỂ て</div>
                <div class="text-base font-extrabold font-jp">{{ currentForms.vte.kanji }}</div>
                <div class="text-xs font-jp" style="color: var(--muted-fg)">({{ currentForms.vte.kana }})</div>
              </div>
              <button type="button" @click="speakForm('vte')" aria-label="Nghe thể te" class="btn-focus min-w-[40px] min-h-[40px] inline-flex items-center justify-center rounded-lg bg-slate-100 hover:bg-slate-200 cursor-pointer">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>
              </button>
            </div>
          </div>
        </div>

        <div v-else-if="studyMode === 'qa' && currentCard.question" class="w-full flex flex-col items-center">
          <div v-if="!isAnswerRevealed" class="w-full max-w-lg text-center">
            <div v-if="inputMode === 'single'" class="w-full p-3.5 rounded-xl border flex items-center justify-between gap-3 text-left" style="background: var(--muted); border-color: var(--border)">
              <div class="flex flex-col gap-1">
                <div class="flex items-center gap-2 flex-wrap">
                  <span class="text-xs font-bold px-2 py-0.5 rounded-md" style="background: var(--accent-bg); color: var(--accent-fg)">HỎI</span>
                  <span class="text-lg sm:text-xl font-extrabold font-jp">{{ currentCard.question.short || currentCard.question.polite }}</span>
                  <span class="text-xs font-jp" style="color: var(--muted-fg)">({{ currentCard.question.reading }})</span>
                </div>
                <div v-if="showVietnamese" class="text-xs font-medium" style="color: var(--muted-fg)">"{{ currentCard.question.vietnamese }}"</div>
              </div>
              <button type="button" data-bind-id="btn-speak-q" @click="speakQuestion" aria-label="Nghe câu hỏi"
                class="btn-focus min-w-[44px] min-h-[44px] px-2 rounded-xl border inline-flex items-center justify-center gap-1 shrink-0 cursor-pointer"
                style="background: var(--card); border-color: var(--input-border)">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>
                <kbd v-if="getBind('btn-speak-q')" class="px-1 text-xs rounded bg-slate-100">{{ getBind('btn-speak-q') }}</kbd>
              </button>
            </div>
            <div v-else class="py-2 text-xs font-semibold" style="color: var(--muted-fg)">Bấm loa 1 nghe câu hỏi &amp; loa 2 nghe câu đáp rồi gõ cả 2 ô</div>
          </div>

          <div v-else class="w-full max-w-lg flex flex-col gap-2.5 p-3.5 rounded-xl border text-left" style="background: var(--muted); border-color: var(--border)">
            <div class="flex items-start justify-between gap-2">
              <div>
                <div class="flex items-baseline flex-wrap gap-2">
                  <span class="text-xs font-bold px-2 py-0.5 rounded-md" style="background: var(--accent-bg); color: var(--accent-fg)">HỎI</span>
                  <span class="text-base sm:text-lg font-extrabold font-jp">{{ currentCard.question.short || currentCard.question.polite }}</span>
                  <span class="text-xs font-jp" style="color: var(--muted-fg)">({{ currentCard.question.reading }})</span>
                </div>
                <div v-if="showVietnamese" class="text-xs font-medium mt-1" style="color: var(--muted-fg)">"{{ currentCard.question.vietnamese }}"</div>
              </div>
              <button type="button" data-bind-id="btn-speak-q" @click="speakQuestion" aria-label="Nghe câu hỏi" class="btn-focus min-w-[40px] min-h-[40px] px-2 rounded-xl border inline-flex items-center justify-center gap-1 shrink-0 cursor-pointer" style="background: var(--card); border-color: var(--input-border)">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>
                <kbd v-if="getBind('btn-speak-q')" class="px-1 text-xs rounded bg-slate-100">{{ getBind('btn-speak-q') }}</kbd>
              </button>
            </div>
            <div class="flex items-start justify-between gap-2 pt-2 border-t" style="border-color: var(--border)">
              <div>
                <div class="flex items-baseline flex-wrap gap-2">
                  <span class="text-xs font-bold px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-900">ĐÁP</span>
                  <span class="text-base sm:text-lg font-extrabold font-jp">{{ currentCard.answer.short }}</span>
                  <span class="text-xs font-jp" style="color: var(--muted-fg)">({{ currentCard.answer.reading }})</span>
                </div>
                <div v-if="showVietnamese" class="text-xs font-medium text-emerald-900 mt-1">"{{ currentCard.answer.vietnamese }}"</div>
              </div>
              <button type="button" data-bind-id="btn-speak-a" @click="speakAnswer" aria-label="Nghe câu đáp" class="btn-focus min-w-[40px] min-h-[40px] px-2 rounded-xl border inline-flex items-center justify-center gap-1 shrink-0 cursor-pointer" style="background: var(--card); border-color: var(--input-border)">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>
                <kbd v-if="getBind('btn-speak-a')" class="px-1 text-xs rounded bg-slate-100">{{ getBind('btn-speak-a') }}</kbd>
              </button>
            </div>
          </div>
        </div>

        <div v-else class="flex flex-col items-center gap-2 py-1 w-full">
          <div class="flex items-center justify-center gap-3">
            <div :class="['font-black font-jp tracking-tight text-center vocab-ruby-wrap', getVocabFontSizeClass(currentCard)]"
              v-html="getPromptRubyHtml(currentCard)"></div>
            <button type="button" data-bind-id="btn-speak-word" @click="speak(currentCard.reading || currentCard.term)" aria-label="Nghe phát âm từ vựng"
              class="btn-focus min-w-[44px] min-h-[44px] px-2.5 rounded-xl border inline-flex items-center justify-center gap-1 shrink-0 cursor-pointer"
              style="background: var(--muted); border-color: var(--input-border)">
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>
              <kbd v-if="getBind('btn-speak-word')" class="px-1 text-xs rounded border" style="background: var(--card); border-color: var(--border)">{{ getBind('btn-speak-word') }}</kbd>
            </button>
          </div>
          <div v-if="showVietnamese && isAnswerRevealed" class="text-sm sm:text-base font-semibold text-emerald-900">
            "{{ currentCard.meaning }}"
          </div>
        </div>
      </div>

      <div v-else class="flex flex-col items-center gap-2">
        <div class="text-xs uppercase font-bold tracking-wider" style="color: var(--muted-fg)">Ý NGHĨA TIẾNG VIỆT</div>
        <div class="text-2xl sm:text-3xl font-extrabold leading-tight">{{ currentCard.meaning }}</div>
        <div class="text-xs font-semibold" style="color: var(--accent-fg)">({{ currentCard.type }})</div>
      </div>
    </div>
  `,
};
