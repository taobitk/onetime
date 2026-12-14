import { inject } from '../vue_exports.js';

export const FlashcardAnswer = {
  setup() {
    return inject('app');
  },
  template: `
    <div class="hidden lg:flex lg:col-span-6 xl:col-span-6 card-surface rounded-2xl p-5 sm:p-6 flex-col justify-between gap-4 min-h-[380px]">
      <div v-if="isAnswerRevealed" class="flex flex-col gap-5 flex-1 justify-between">
        <div class="flex flex-col gap-4">
          <div class="flex items-center justify-between border-b pb-3" style="border-color: var(--border)">
            <span class="text-xs font-extrabold uppercase tracking-wider" style="color: var(--accent-fg)">ĐÁP ÁN CHI TIẾT</span>
            <span class="text-xs font-semibold px-2.5 py-0.5 rounded-lg bg-slate-100 text-slate-700">
              {{ currentCard.level }} • {{ currentCard.type }}
            </span>
          </div>

          <div class="flex flex-col gap-2">
            <div class="text-xs uppercase font-bold tracking-wider" style="color: var(--muted-fg)">TỪ VỰNG &amp; PHIÊN ÂM</div>
            <div class="text-xl sm:text-2xl font-extrabold font-jp flex items-center justify-between gap-2">
              <div class="flex items-center gap-2">
                <span>{{ currentCard.term }}</span>
                <span class="text-sm font-normal font-sans" style="color: var(--muted-fg)">({{ currentCard.reading }})</span>
              </div>
              <button type="button" @click="speak(currentCard.reading || currentCard.term)" aria-label="Nghe lại từ vựng"
                class="btn-focus min-w-[40px] min-h-[40px] inline-flex items-center justify-center rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer shrink-0">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>
              </button>
            </div>
            <div class="text-xs font-mono" style="color: var(--accent-fg)">/{{ currentCard.romaji }}/</div>

            <div v-if="currentCard.meanings && currentCard.meanings.length > 1" class="flex flex-col gap-2 mt-1 pt-3 border-t" style="border-color: var(--border)">
              <div class="text-xs uppercase font-bold tracking-wider" style="color: var(--muted-fg)">CÁC NGHĨA CỦA TỪ:</div>
              <div v-for="(m, mIdx) in currentCard.meanings" :key="mIdx"
                class="text-xs sm:text-sm flex items-start gap-2 py-1">
                <span class="w-5 h-5 rounded-full text-xs font-bold flex items-center justify-center shrink-0 tabular-nums"
                  style="background: var(--accent-bg); color: var(--accent-fg)">{{ mIdx + 1 }}</span>
                <span class="font-medium">{{ m }}</span>
              </div>
            </div>
            <div v-else class="text-sm sm:text-base font-bold mt-1 pt-2.5 border-t flex items-center gap-2" style="border-color: var(--border)">
              <span class="text-xs font-normal" style="color: var(--muted-fg)">Nghĩa:</span>
              <span>{{ currentCard.meaning }}</span>
            </div>
          </div>

          <div v-if="currentCard.tags && currentCard.tags.length" class="flex flex-wrap gap-1.5 items-center pt-3 border-t" style="border-color: var(--border)">
            <span class="text-xs uppercase font-bold mr-1" style="color: var(--muted-fg)">Thẻ:</span>
            <span v-for="tag in currentCard.tags" :key="tag"
              class="text-xs px-2.5 py-0.5 rounded-lg bg-slate-100 text-slate-600 font-medium">{{ tag }}</span>
          </div>
        </div>

        <div v-if="cardExamples(currentCard).length" class="flex flex-col gap-3 pt-4 border-t" style="border-color: var(--border)">
          <div class="text-xs uppercase font-bold tracking-wider" style="color: var(--accent-fg)">
            CÂU VÍ DỤ MINH HỌA ({{ cardExamples(currentCard).length }})
          </div>
          <div v-for="(ex, exIdx) in cardExamples(currentCard)" :key="exIdx"
            class="flex flex-col gap-2" :class="exIdx > 0 ? 'pt-3 border-t' : ''" :style="exIdx > 0 ? 'border-color: var(--border)' : ''">
            <div class="flex items-center justify-between text-xs font-bold" style="color: var(--accent-fg)">
              <span class="px-2.5 py-0.5 rounded-md bg-indigo-50 text-indigo-800">Ví dụ {{ exIdx + 1 }}</span>
              <button type="button" @click="speakExample(ex.japanese, currentCard, exIdx)"
                class="btn-focus min-h-[36px] px-3 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 inline-flex items-center gap-1.5 text-xs font-semibold cursor-pointer">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>
                <span>Nghe câu</span>
              </button>
            </div>
            <div class="text-base sm:text-lg font-jp leading-relaxed" v-html="ex.ruby || ex.japanese"></div>
            <div class="text-xs sm:text-sm italic" style="color: var(--muted-fg)">{{ ex.vietnamese }}</div>
          </div>
        </div>
      </div>

      <div v-else class="h-full min-h-[300px] flex flex-col items-center justify-center text-center p-6 rounded-xl">
        <div class="font-bold text-base text-slate-800">Đáp án chi tiết đang ẩn</div>
        <div class="text-xs sm:text-sm mt-1.5 max-w-xs leading-relaxed text-slate-600">
          Nhập phiên âm ở ô bên trái hoặc bấm nút <b>Xem đáp án</b> để mở khóa câu ví dụ có Furigana &amp; nghĩa tiếng Việt!
        </div>
        <button type="button" data-bind-id="btn-ans-reveal" @click="handleCheckOrNext"
          class="btn-focus mt-4 min-h-[44px] px-4 font-semibold text-xs rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 inline-flex items-center gap-1.5 cursor-pointer">
          <span>Mở đáp án ngay</span>
          <kbd v-if="getBind('btn-ans-reveal')" class="px-1 text-xs rounded bg-white">{{ getBind('btn-ans-reveal') }}</kbd>
        </button>
      </div>
    </div>
  `,
};
