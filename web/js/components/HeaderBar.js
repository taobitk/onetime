import { inject } from '../vue_exports.js';

export const HeaderBar = {
  setup() {
    return inject('app');
  },
  template: `
    <div>
      <div v-if="isFocusMode" class="fixed top-3 right-3 z-40">
        <button type="button" data-bind-id="btn-focus-exit" @click="toggleFocusMode"
          class="btn-focus min-h-[44px] px-4 text-white rounded-full shadow-md text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
          style="background: var(--primary)">
          <span>Thoát tập trung</span>
          <kbd v-if="getBind('btn-focus-exit')" class="px-1.5 py-0.5 text-xs rounded border bg-white/20 border-white/40 text-white">{{ getBind('btn-focus-exit') }}</kbd>
        </button>
      </div>
      <div v-else-if="isHeaderHidden" class="fixed top-0 left-1/2 -translate-x-1/2 z-40">
        <button type="button" data-bind-id="btn-header-show" @click="toggleHeader"
          class="btn-focus card-surface min-h-[40px] rounded-b-xl px-4 py-1.5 shadow-xs inline-flex items-center gap-1.5 text-xs font-semibold cursor-pointer"
          style="color: var(--fg)">
          <span>Hiện tiêu đề</span>
        </button>
      </div>

      <header v-show="!isFocusMode && !isHeaderHidden" class="card-surface border-b sticky top-0 z-30 shadow-xs">
        <div class="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 rounded-xl flex items-center justify-center font-extrabold text-sm shrink-0 uppercase border"
              style="background: var(--accent-bg); color: var(--accent-fg); border-color: var(--primary)">
              {{ currentLessonBadge }}
            </div>
            <div>
              <div class="flex items-center gap-2">
                <h1 class="text-2xl font-extrabold tracking-tight leading-tight" style="color: var(--fg)">Từ vựng</h1>
                <span class="text-xs font-semibold px-2.5 py-0.5 rounded-lg hidden md:inline"
                  style="background: var(--accent-bg); color: var(--accent-fg)">{{ currentLessonDisplay }}</span>
              </div>
              <div class="text-xs font-medium flex items-center gap-2 mt-0.5 tabular-nums" style="color: var(--muted-fg)">
                <span>{{ currentLessonTitle }}</span>
                <span aria-hidden="true">•</span>
                <span>{{ allCards.length }} mục từ</span>
              </div>
            </div>
          </div>

          <div class="flex items-center gap-3">
            <div class="hidden md:flex flex-col items-end gap-1 w-36">
              <div class="flex justify-between w-full text-xs font-semibold" style="color: var(--muted-fg)">
                <span>Tiến độ</span>
                <span class="font-bold tabular-nums" style="color: var(--accent-fg)">{{ stats.progressPercent }}%</span>
              </div>
              <div class="w-full h-2 rounded-full overflow-hidden border" style="background: var(--muted); border-color: var(--border)">
                <div class="h-full rounded-full transition-colors" style="background: var(--primary)" :style="{ width: stats.progressPercent + '%' }"></div>
              </div>
            </div>

            <div class="flex items-center gap-2 px-3 py-1.5 rounded-xl border text-center" style="background: var(--card); border-color: var(--border)">
              <div class="px-1">
                <div class="text-xs font-bold" style="color: var(--accent-fg)">Đã nhớ</div>
                <div class="text-sm sm:text-base font-extrabold tabular-nums" style="color: var(--accent-fg)">{{ stats.learned }}</div>
              </div>
              <div class="h-6 w-px" style="background: var(--border)"></div>
              <div class="px-1">
                <div class="text-xs font-bold" style="color: var(--muted-fg)">Cần ôn</div>
                <div class="text-sm sm:text-base font-extrabold tabular-nums" style="color: var(--fg)">{{ stats.unlearned }}</div>
              </div>
            </div>

            <button type="button" data-bind-id="btn-header-hide" @click="toggleHeader" aria-label="Thu gọn thanh tiêu đề"
              class="btn-focus min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-xl border cursor-pointer"
              style="background: var(--card); color: var(--fg); border-color: var(--input-border)">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="18 15 12 9 6 15"/></svg>
            </button>
          </div>
        </div>
      </header>
    </div>
  `,
};
