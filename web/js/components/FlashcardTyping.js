import { inject } from '../vue_exports.js';

export const FlashcardTyping = {
  setup() {
    return inject('app');
  },
  template: `
    <div>
      <div v-if="studyMode === 'verbs3'" class="pt-4 border-t border-slate-200 flex flex-col gap-3">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <span class="text-xs font-extrabold uppercase tracking-wider text-indigo-800">LUYỆN GÕ 3 THỂ ĐỘNG TỪ (1/VERB)</span>
          <button type="button" data-bind-id="btn-play-3" @click="play3FormsChain" :disabled="isPlayingChain"
            class="btn-focus min-h-[44px] px-3.5 rounded-xl text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-800 inline-flex items-center gap-1.5 cursor-pointer">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>
            <span>Nghe chuỗi 3 thể</span>
            <kbd v-if="getBind('btn-play-3')" class="px-1 text-xs rounded bg-white">{{ getBind('btn-play-3') }}</kbd>
          </button>
        </div>

        <div class="flex flex-col gap-1.5">
          <div class="flex items-center justify-between">
            <label for="inp-masu" class="text-xs font-bold text-slate-800">1. Thể Masu (〜ます)</label>
            <span v-if="statusMasu === 'correct'" class="text-xs font-bold text-indigo-700">✓ Đúng</span>
            <span v-else-if="statusMasu === 'wrong'" class="text-xs font-bold text-rose-700">✗ Sai</span>
          </div>
          <div class="flex items-center gap-2">
            <input id="inp-masu" data-bind-id="inp-masu" :ref="(el) => setInputRef('masu', el)" type="text" v-model="inputMasu" @input="handleInputMasu"
              autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false"
              @keydown.enter.prevent="handleEnterMasu" :disabled="isAnswerRevealed && isLastCheckPassed" placeholder="Gõ thể masu (VD: okimasu)..."
              :class="{'border-indigo-600 bg-indigo-50/40': statusMasu === 'correct', 'border-rose-700 bg-rose-50/40': statusMasu === 'wrong'}"
              class="ctrl-border flex-1 min-h-[48px] px-3.5 py-2 text-base sm:text-sm rounded-xl font-jp">
            <button type="button" data-bind-id="btn-speak-masu" @click="speakForm('masu')" aria-label="Nghe Thể Masu"
              class="btn-focus min-w-[44px] min-h-[44px] px-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 inline-flex items-center justify-center gap-1 shrink-0 cursor-pointer">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>
              <kbd v-if="getBind('btn-speak-masu')" class="px-1 text-xs rounded bg-white">{{ getBind('btn-speak-masu') }}</kbd>
            </button>
          </div>
        </div>

        <div class="flex flex-col gap-1.5">
          <div class="flex items-center justify-between">
            <label for="inp-vru" class="text-xs font-bold text-slate-800">2. Thể -u / Từ điển</label>
            <span v-if="statusVru === 'correct'" class="text-xs font-bold text-indigo-700">✓ Đúng</span>
            <span v-else-if="statusVru === 'wrong'" class="text-xs font-bold text-rose-700">✗ Sai</span>
          </div>
          <div class="flex items-center gap-2">
            <input id="inp-vru" data-bind-id="inp-vru" :ref="(el) => setInputRef('vru', el)" type="text" v-model="inputVru" @input="handleInputVru"
              autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false"
              @keydown.enter.prevent="handleEnterVru" :disabled="isAnswerRevealed && isLastCheckPassed" placeholder="Gõ thể từ điển (VD: okiru)..."
              :class="{'border-indigo-600 bg-indigo-50/40': statusVru === 'correct', 'border-rose-700 bg-rose-50/40': statusVru === 'wrong'}"
              class="ctrl-border flex-1 min-h-[48px] px-3.5 py-2 text-base sm:text-sm rounded-xl font-jp">
            <button type="button" data-bind-id="btn-speak-vru" @click="speakForm('vru')" aria-label="Nghe Thể Từ điển"
              class="btn-focus min-w-[44px] min-h-[44px] px-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 inline-flex items-center justify-center gap-1 shrink-0 cursor-pointer">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>
              <kbd v-if="getBind('btn-speak-vru')" class="px-1 text-xs rounded bg-white">{{ getBind('btn-speak-vru') }}</kbd>
            </button>
          </div>
        </div>

        <div class="flex flex-col gap-1.5">
          <div class="flex items-center justify-between">
            <label for="inp-vte" class="text-xs font-bold text-slate-800">3. Thể て (V-te)</label>
            <span v-if="statusVte === 'correct'" class="text-xs font-bold text-indigo-700">✓ Đúng</span>
            <span v-else-if="statusVte === 'wrong'" class="text-xs font-bold text-rose-700">✗ Sai</span>
          </div>
          <div class="flex items-center gap-2">
            <input id="inp-vte" data-bind-id="inp-vte" :ref="(el) => setInputRef('vte', el)" type="text" v-model="inputVte" @input="handleInputVte"
              autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false"
              @keydown.enter.prevent="handleEnterVte" :disabled="isAnswerRevealed && isLastCheckPassed" placeholder="Gõ thể te (VD: okite)..."
              :class="{'border-indigo-600 bg-indigo-50/40': statusVte === 'correct', 'border-rose-700 bg-rose-50/40': statusVte === 'wrong'}"
              class="ctrl-border flex-1 min-h-[48px] px-3.5 py-2 text-base sm:text-sm rounded-xl font-jp">
            <button type="button" data-bind-id="btn-speak-vte" @click="speakForm('vte')" aria-label="Nghe Thể て"
              class="btn-focus min-w-[44px] min-h-[44px] px-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 inline-flex items-center justify-center gap-1 shrink-0 cursor-pointer">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>
              <kbd v-if="getBind('btn-speak-vte')" class="px-1 text-xs rounded bg-white">{{ getBind('btn-speak-vte') }}</kbd>
            </button>
          </div>
        </div>

        <div v-if="validationFeedback" :class="validationFeedback.passed ? 'bg-indigo-50 text-indigo-900' : 'bg-rose-50 text-rose-900'" class="p-3 rounded-xl text-xs">
          <div class="font-bold">{{ validationFeedback.title }}</div>
          <div class="mt-1" v-html="validationFeedback.desc"></div>
        </div>
      </div>

      <div v-else class="pt-4 border-t border-slate-200 flex flex-col gap-3">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <span class="text-xs font-extrabold uppercase tracking-wider text-slate-700">
            <span v-if="studyMode === 'qa' && currentCard && currentCard.question">LUYỆN GÕ PHẢN XẠ Q&amp;A</span>
            <span v-else>LUYỆN GÕ TỪ VỰNG</span>
          </span>
          <button v-if="studyMode === 'qa' && currentCard && currentCard.question" type="button" data-bind-id="btn-input-mode" @click="toggleInputMode"
            class="btn-focus min-h-[36px] inline-flex items-center gap-1.5 px-3 rounded-xl text-xs font-bold bg-indigo-50 text-indigo-800 cursor-pointer">
            <span v-if="inputMode === 'single'">1 Ô: Trả lời nhanh</span>
            <span v-else>2 Ô: Cả Hỏi &amp; Đáp</span>
          </button>
        </div>

        <div v-if="currentForms" class="flex flex-wrap items-center justify-between py-2 border-y border-slate-100 text-slate-700 text-xs gap-2">
          <span class="font-semibold">Động từ này có đủ 3 thể (Masu, U, Te)</span>
          <button type="button" data-bind-id="btn-enable-verbs3" @click="setStudyMode('verbs3')"
            class="btn-focus min-h-[44px] sm:min-h-[36px] px-3 rounded-lg text-white font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer shrink-0"
            style="background: var(--primary)">
            <span>Bật Ôn 3 thể</span>
            <kbd v-if="getBind('btn-enable-verbs3')" class="px-1 text-xs rounded bg-white/20 text-white">{{ getBind('btn-enable-verbs3') }}</kbd>
          </button>
        </div>

        <div v-if="studyMode === 'vocab' || !currentCard.question || inputMode === 'dual'" class="flex flex-col gap-1.5">
          <div class="flex items-center justify-between gap-2">
            <label for="inp-question" class="text-xs font-bold text-slate-800">
              {{ (studyMode === 'vocab' || !currentCard.question) ? '1. Từ vựng (Romaji hoặc Hiragana)' : '1. Câu hỏi' }}
            </label>
            <span class="text-xs text-slate-500">Gõ "~~" để pass</span>
          </div>
          <div class="flex items-center gap-2">
            <input id="inp-question" data-bind-id="inp-question" :ref="(el) => setInputRef('question', el)" type="text" v-model="inputQuestion"
              autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false"
              @keydown.enter.prevent="handleCheckOrNext" :disabled="isAnswerRevealed && isLastCheckPassed"
              :placeholder="(studyMode === 'qa' && currentCard && currentCard.question) ? 'Nghe câu hỏi rồi gõ Romaji hoặc Hiragana...' : 'Nhập Romaji hoặc Hiragana (VD: kantan, かんたん)...'"
              :class="inputQuestionStatusClass" class="ctrl-border flex-1 min-h-[48px] px-3.5 py-2 text-base sm:text-sm rounded-xl font-jp">
            <button v-if="studyMode === 'qa' && currentCard && currentCard.question" type="button" data-bind-id="btn-speak-q" @click="speakQuestion" aria-label="Nghe câu hỏi"
              class="btn-focus min-w-[44px] min-h-[44px] px-2.5 rounded-xl bg-white hover:bg-slate-100 inline-flex items-center justify-center gap-1 shrink-0 cursor-pointer shadow-2xs">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>
              <kbd v-if="getBind('btn-speak-q')" class="px-1 text-xs rounded bg-slate-100">{{ getBind('btn-speak-q') }}</kbd>
            </button>
          </div>
        </div>

        <div v-if="studyMode === 'qa' && currentCard && currentCard.question" class="flex flex-col gap-1.5">
          <div class="flex items-center justify-between gap-2">
            <label for="inp-answer" class="text-xs font-bold text-slate-800">{{ inputMode === 'single' ? 'Câu trả lời phản xạ' : '2. Câu trả lời' }}</label>
            <span class="text-xs text-slate-500">Gõ "~~" để pass</span>
          </div>
          <div class="flex items-center gap-2">
            <input id="inp-answer" data-bind-id="inp-answer" :ref="(el) => setInputRef('answer', el)" type="text" v-model="inputAnswer" @keydown.enter.prevent="handleCheckOrNext"
              autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false"
              :disabled="isAnswerRevealed && isLastCheckPassed" placeholder="Gõ Romaji hoặc Hiragana câu trả lời..."
              :class="inputAnswerStatusClass" class="ctrl-border flex-1 min-h-[48px] px-3.5 py-2 text-base sm:text-sm rounded-xl font-jp">
            <button type="button" data-bind-id="btn-speak-a" @click="speakAnswer" aria-label="Nghe câu trả lời"
              class="btn-focus min-w-[44px] min-h-[44px] px-2.5 rounded-xl bg-white hover:bg-slate-100 inline-flex items-center justify-center gap-1 shrink-0 cursor-pointer shadow-2xs">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>
              <kbd v-if="getBind('btn-speak-a')" class="px-1 text-xs rounded bg-slate-100">{{ getBind('btn-speak-a') }}</kbd>
            </button>
          </div>
        </div>

        <div class="flex flex-col gap-1.5">
          <div class="flex items-center justify-between gap-2">
            <label for="inp-meaning" class="text-xs font-bold text-slate-800">
              {{ (studyMode === 'qa' && currentCard && currentCard.question && inputMode === 'dual') ? '3. Nghĩa tiếng Việt (tự nhớ)' : '2. Nghĩa tiếng Việt (tự nhớ)' }}
            </label>
            <span class="text-xs text-slate-500 font-medium">Không chấm điểm</span>
          </div>
          <input id="inp-meaning" data-bind-id="inp-meaning" type="text" v-model="inputMeaning" @keydown.enter.prevent="handleCheckOrNext"
            autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false"
            :disabled="isAnswerRevealed && isLastCheckPassed" placeholder="Gõ nghĩa tiếng Việt để tự nhớ (Enter để kiểm tra)..."
            class="ctrl-border w-full min-h-[48px] px-3.5 py-2 text-base sm:text-sm rounded-xl">
        </div>

        <div v-if="validationFeedback" :class="validationFeedback.passed ? 'bg-indigo-50 text-indigo-900' : 'bg-rose-50 text-rose-900'" class="p-3 rounded-xl text-xs">
          <div class="font-bold">{{ validationFeedback.title }}</div>
          <div class="mt-1" v-html="validationFeedback.desc"></div>
        </div>
      </div>
    </div>
  `,
};
