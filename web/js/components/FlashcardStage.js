import { inject } from '../vue_exports.js';
import { FlashcardPrompt } from './FlashcardPrompt.js';
import { FlashcardTyping } from './FlashcardTyping.js';
import { FlashcardAnswer } from './FlashcardAnswer.js';

export const FlashcardStage = {
  components: { FlashcardPrompt, FlashcardTyping, FlashcardAnswer },
  setup() {
    return inject('app');
  },
  template: `
    <div v-if="currentCard" class="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 items-stretch">
      <div class="lg:col-span-6 xl:col-span-6 card-surface rounded-2xl p-4 sm:p-6 flex flex-col justify-between gap-4 relative">
        <div class="flex flex-wrap items-center justify-between gap-2 text-xs pb-2">
          <div class="font-semibold flex items-center gap-2 tabular-nums text-slate-700">
            <span class="px-2.5 py-1 rounded-lg bg-slate-100">Thẻ {{ currentIndex + 1 }} / {{ activeList.length }}</span>
            <span class="font-mono text-xs text-slate-500">(#{{ currentCard.id }})</span>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <button type="button" data-bind-id="btn-focus" @click="toggleFocusMode"
              :class="isFocusMode ? 'bg-indigo-100 text-indigo-800' : 'bg-slate-100 hover:bg-slate-200 text-slate-700'"
              class="btn-focus min-h-[44px] sm:min-h-[36px] px-3 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer">
              <span>{{ isFocusMode ? 'Thoát Focus' : 'Tập trung' }}</span>
              <kbd v-if="getBind('btn-focus')" class="px-1 text-xs rounded bg-white">{{ getBind('btn-focus') }}</kbd>
            </button>
            <span class="px-2.5 py-1 rounded-lg text-xs font-bold uppercase tracking-wide bg-indigo-50 text-indigo-800">{{ currentCard.type }}</span>
            <span v-if="isCardMastered(currentCard.term)" class="px-2.5 py-1 rounded-lg bg-indigo-50 text-indigo-800 font-bold text-xs">✓ Đã thuộc</span>
            <span v-else class="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 font-bold text-xs">● Cần ôn</span>
          </div>
        </div>

        <flashcard-prompt></flashcard-prompt>
        <flashcard-typing></flashcard-typing>

        <div v-if="isAnswerRevealed" class="lg:hidden flex flex-col gap-3 pt-4 border-t border-slate-200">
          <div class="flex flex-col gap-1.5">
            <div class="flex items-center justify-between gap-2">
              <div class="flex items-baseline flex-wrap gap-2">
                <span class="text-lg font-extrabold font-jp">{{ currentCard.term }}</span>
                <span class="text-xs font-semibold font-jp text-indigo-700">({{ currentCard.reading }})</span>
                <span class="text-xs font-mono text-slate-500">/{{ currentCard.romaji }}/</span>
              </div>
              <button type="button" @click="speak(currentCard.reading || currentCard.term)" aria-label="Nghe từ vựng"
                class="btn-focus min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-xl bg-slate-100 hover:bg-slate-200 cursor-pointer">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>
              </button>
            </div>
            <div class="text-sm font-bold pt-1">{{ currentCard.meaning }}</div>
          </div>
          <div v-if="cardExamples(currentCard).length" class="flex flex-col gap-3 pt-3 border-t border-slate-200">
            <div v-for="(ex, exIdx) in cardExamples(currentCard)" :key="exIdx" class="flex flex-col gap-1.5">
              <div class="flex items-center justify-between text-xs font-bold text-indigo-700">
                <span>Ví dụ {{ exIdx + 1 }}</span>
                <button type="button" @click="speakExample(ex.japanese, currentCard, exIdx)" class="btn-focus min-h-[36px] px-2.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer">Nghe câu</button>
              </div>
              <div class="text-sm font-jp leading-relaxed" v-html="ex.ruby || ex.japanese"></div>
              <div class="text-xs italic text-slate-600">{{ ex.vietnamese }}</div>
            </div>
          </div>
        </div>

        <div class="flex flex-wrap items-center justify-between gap-2 pt-2">
          <button type="button" data-bind-id="btn-prev" @click="prevCard" :disabled="currentIndex === 0"
            class="btn-focus min-h-[44px] px-3.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold disabled:opacity-40 inline-flex items-center gap-1.5 cursor-pointer">
            <span>← Trước</span>
            <kbd v-if="getBind('btn-prev')" class="px-1 text-xs rounded bg-white">{{ getBind('btn-prev') }}</kbd>
          </button>
          <button type="button" data-bind-id="btn-check" @click="handleCheckOrNext"
            class="btn-focus flex-1 sm:flex-none min-h-[44px] px-5 rounded-xl text-white text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
            style="background: var(--primary)">
            <span>{{ isAnswerRevealed ? (isLastCheckPassed ? 'Tiếp theo →' : 'Kiểm tra lại') : 'Xem đáp án' }}</span>
            <kbd v-if="getBind('btn-check')" class="px-1.5 py-0.5 text-xs rounded bg-white/20 text-white">{{ getBind('btn-check') }}</kbd>
          </button>
          <button type="button" data-bind-id="btn-mastery" @click="toggleCardMastery(currentCard.term)"
            :class="isCardMastered(currentCard.term) ? 'bg-indigo-50 text-indigo-800' : 'bg-slate-100 hover:bg-slate-200 text-slate-700'"
            class="btn-focus min-h-[44px] px-3.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer">
            <span>{{ isCardMastered(currentCard.term) ? '✓ Đã thuộc' : '● Cần ôn' }}</span>
            <kbd v-if="getBind('btn-mastery')" class="px-1 text-xs rounded bg-white">{{ getBind('btn-mastery') }}</kbd>
          </button>
          <button type="button" data-bind-id="btn-next" @click="nextCard" :disabled="currentIndex >= activeList.length - 1"
            class="btn-focus min-h-[44px] px-3.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold disabled:opacity-40 inline-flex items-center gap-1.5 cursor-pointer">
            <span>Tiếp →</span>
            <kbd v-if="getBind('btn-next')" class="px-1 text-xs rounded bg-white">{{ getBind('btn-next') }}</kbd>
          </button>
        </div>

        <div class="hidden sm:flex text-xs items-center justify-center text-slate-500">
          <span>Rê chuột giữ 0.7s trên bất kỳ nút hoặc ô nhập nào để gán phím tắt tự do</span>
        </div>
      </div>

      <flashcard-answer></flashcard-answer>
    </div>

    <div v-else-if="allCards.length > 0" class="card-surface rounded-2xl p-10 text-center flex flex-col items-center gap-3">
      <div class="text-base font-bold">Không có thẻ nào trong mục này!</div>
      <div class="text-sm text-slate-600">Bạn đã hoàn thành hoặc chưa có thẻ phù hợp với bộ lọc hiện tại.</div>
      <button type="button" @click="setScope('all')" class="btn-focus min-h-[44px] px-5 text-white rounded-xl text-sm font-semibold cursor-pointer" style="background: var(--primary)">Xem tất cả ({{ enabledCards.length }} từ)</button>
    </div>
  `,
};
