#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Comprehensive Playwright E2E test for instant-hover keybind assignment across all tabs/modes on / and /chia."""

import json
import sys
from playwright.sync_api import sync_playwright

BASE_URL = "http://127.0.0.1:8000"

KEY_POOL = [
    "1", "2", "3", "4", "5", "6", "7", "8", "9", "0", "-", "=",
    "F2", "F3", "F4", "F6", "F7", "F8", "F9", "F10",
    "Alt+1", "Alt+2", "Alt+3", "Alt+4", "Alt+5", "Alt+6", "Alt+7", "Alt+8", "Alt+9", "Alt+0",
    "Alt+Q", "Alt+W", "Alt+E", "Alt+R", "Alt+T", "Alt+Y", "Alt+U", "Alt+I", "Alt+O", "Alt+P",
    "Alt+A", "Alt+S", "Alt+D", "Alt+F", "Alt+G", "Alt+H", "Alt+J", "Alt+K", "Alt+L",
    "Shift+F2", "Shift+F3", "Shift+F4", "Shift+F6", "Shift+F7", "Shift+F8",
]


def assign_and_verify(page, bind_id, key_combo, storage_key):
    """Hover [data-bind-id], verify instant popover, assign key_combo, and test trigger."""
    el = page.locator(f'[data-bind-id="{bind_id}"]').first
    el.scroll_into_view_if_needed()
    assert el.is_visible(), f"[{bind_id}] is not visible"

    # Blur any focused input first
    page.evaluate("() => document.activeElement?.blur?.()")

    # Hover and verify popover appears after ~0.7s delay
    el.hover()
    pop = page.locator("[data-keybind-popover]")
    pop.wait_for(state="visible", timeout=1500)

    # Click 'Gán phím' or 'Đổi phím'
    btn = pop.locator("button:has-text('Gán phím'), button:has-text('Đổi phím')").first
    btn.click()
    assert pop.locator("text=Nhấn phím").is_visible(), f"[{bind_id}] did not enter capture mode"

    page.keyboard.press(key_combo)
    pop.wait_for(state="hidden", timeout=1000)

    saved = page.evaluate(f"() => JSON.parse(localStorage.getItem('{storage_key}') || '{{}}')")
    assert bind_id in saved, f"[{bind_id}] not saved in {storage_key}: {saved}"
    expected_combo = saved[bind_id]

    # Trigger via keyboard and verify effect
    tag = el.evaluate("e => e.tagName")
    if tag == "INPUT":
        page.evaluate("() => document.activeElement?.blur?.()")
        page.keyboard.press(key_combo)
        active_id = page.evaluate("() => document.activeElement?.dataset?.bindId || ''")
        assert active_id == bind_id, f"[{bind_id}] key {key_combo} did not focus input (got '{active_id}')"
        page.evaluate("() => document.activeElement?.blur?.()")
    else:
        page.evaluate(
            f"""() => {{
                window.__kbClicked = false;
                const t = document.querySelector('[data-bind-id="{bind_id}"]');
                if (t) t.addEventListener('click', () => {{ window.__kbClicked = true; }}, {{ once: true }});
            }}"""
        )
        page.keyboard.press(key_combo)
        clicked = page.evaluate("() => window.__kbClicked === true")
        assert clicked, f"[{bind_id}] key {key_combo} ({expected_combo}) did not trigger click"

    return expected_combo


def test_instant_hover_and_az_ban(page):
    """Verify ~0.7s hover delay (no accidental flash on quick pass), plain a-z ban, and Escape cancel."""
    el = page.locator('[data-bind-id="btn-furigana"]').first
    pop = page.locator("[data-keybind-popover]")

    # Quick swipe (<200ms) must NOT pop up the keybind menu
    el.hover()
    page.wait_for_timeout(150)
    page.mouse.move(10, 10)
    page.wait_for_timeout(150)
    assert not pop.is_visible(), "Quick mouse swipe accidentally triggered keybind popover"

    # Holding hover ~0.7s shows the popover
    el.hover()
    pop.wait_for(state="visible", timeout=1500)
    pop.locator("button:has-text('Gán phím')").click()
    page.keyboard.press("a")
    assert pop.locator("text=Cấm gán a–z đơn!").is_visible(), "Plain a-z key was not rejected"
    page.keyboard.press("Escape")
    pop.wait_for(state="hidden", timeout=500)
    print("[PASS] Hover delay (~0.7s) + no accidental swipe + plain a-z ban + Escape cancel")


def test_root_all_tabs(page):
    """Test every [data-bind-id] across vocab, verbs3, qa, modals, focus, header, toolbar on /."""
    page.goto(f"{BASE_URL}/", wait_until="networkidle", timeout=15000)
    page.evaluate("() => localStorage.removeItem('minna_keybinds')")
    page.reload(wait_until="networkidle")
    page.wait_for_timeout(400)

    test_instant_hover_and_az_ban(page)

    idx = 0
    tested = set()

    def next_key():
        nonlocal idx
        k = KEY_POOL[idx]
        idx += 1
        return k

    # 1. Header & Toolbar controls
    toolbar_ids = [
        "btn-scope-all", "btn-scope-unlearned", "btn-scope-learned",
        "btn-mode-vn", "btn-mode-jp",
        "btn-furigana", "btn-shuffle", "btn-blind", "btn-vn",
        "btn-rate", "btn-tts-bar",
    ]
    for bid in toolbar_ids:
        assign_and_verify(page, bid, next_key(), "minna_keybinds")
        tested.add(bid)

    # Restore scope to 'all' and turn off blind mode so flashcard stage & word prompt are visible
    page.locator('[data-bind-id="btn-scope-all"]').click()
    if "BẬT" in page.locator('[data-bind-id="btn-blind"]').inner_text():
        page.locator('[data-bind-id="btn-blind"]').click()
    page.wait_for_timeout(150)

    # 1b. Vocab flashcard stage controls
    stage_ids = [
        "btn-speak-word", "inp-question", "inp-meaning",
        "btn-ans-reveal", "btn-mastery", "btn-check", "btn-next", "btn-prev",
    ]
    for bid in stage_ids:
        assign_and_verify(page, bid, next_key(), "minna_keybinds")
        tested.add(bid)

    # Also verify ANY button/select without explicit data-bind-id works via auto-ID (e.g. select studyMode)
    sel = page.locator("select").nth(1)
    sel.hover()
    pop = page.locator("[data-keybind-popover]")
    pop.wait_for(state="visible", timeout=1500)
    pop.locator("button:has-text('Gán phím')").click()
    page.keyboard.press(next_key())
    pop.wait_for(state="hidden", timeout=1000)
    tested.add("auto:select:studyMode")

    # Test 'Bật Ôn 3 thể' on a verb card (filter type to Động từ so currentForms exists)
    page.evaluate("""() => {
        const sel = document.querySelector('select[aria-label="Lọc loại từ"]');
        const opt = [...sel.options].find(o => o.textContent.includes('Động từ'));
        if (opt) { sel.value = opt.value; sel.dispatchEvent(new Event('change')); }
    }""")
    page.locator('[data-bind-id="btn-enable-verbs3"]').wait_for(state="visible", timeout=1500)
    assign_and_verify(page, "btn-enable-verbs3", next_key(), "minna_keybinds")
    tested.add("btn-enable-verbs3")

    # Modals (assign -> press key -> close with Escape)
    for modal_bid, modal_text in [
        ("btn-vocab-modal", "Kho Từ Vựng"),
        ("btn-speaker-modal", "Kho Model & Phong Cách VOICEVOX"),
    ]:
        assign_and_verify(page, modal_bid, next_key(), "minna_keybinds")
        page.wait_for_timeout(150)
        assert page.locator(f"text={modal_text}").is_visible(), f"{modal_bid} modal did not open"
        page.keyboard.press("Escape")
        page.wait_for_timeout(150)
        tested.add(modal_bid)

    # Toolbar hide/show toggle
    assign_and_verify(page, "btn-toolbar-hide", next_key(), "minna_keybinds")
    tested.add("btn-toolbar-hide")
    page.locator('[data-bind-id="btn-toolbar-show"]').wait_for(state="visible", timeout=1000)
    assign_and_verify(page, "btn-toolbar-show", next_key(), "minna_keybinds")
    tested.add("btn-toolbar-show")

    # Header hide/show toggle
    assign_and_verify(page, "btn-header-hide", next_key(), "minna_keybinds")
    tested.add("btn-header-hide")
    page.locator('[data-bind-id="btn-header-show"]').wait_for(state="visible", timeout=1000)
    assign_and_verify(page, "btn-header-show", next_key(), "minna_keybinds")
    tested.add("btn-header-show")

    # Focus mode enter/exit toggle
    assign_and_verify(page, "btn-focus", next_key(), "minna_keybinds")
    tested.add("btn-focus")
    page.locator('[data-bind-id="btn-focus-exit"]').wait_for(state="visible", timeout=1000)
    assign_and_verify(page, "btn-focus-exit", next_key(), "minna_keybinds")
    tested.add("btn-focus-exit")

    # 2. Verbs3 tab
    page.locator("select").nth(1).select_option("verbs3")
    page.locator("text=LUYỆN GÕ 3 THỂ ĐỘNG TỪ").wait_for(state="visible", timeout=2000)
    for bid in ["btn-play-3", "inp-masu", "btn-speak-masu", "inp-vru", "btn-speak-vru", "inp-vte", "btn-speak-vte"]:
        assign_and_verify(page, bid, next_key(), "minna_keybinds")
        tested.add(bid)

    # 3. Q&A tab (upload a synthetic Q&A card so all Q&A controls render)
    qa_payload = json.dumps([{
        "id": 999,
        "term": "あさ",
        "reading": "あさ",
        "romaji": "asa",
        "meaning": "buổi sáng",
        "type": "Danh từ",
        "level": "N5",
        "question": "なんじにおきますか。",
        "question_reading": "なんじにおきますか。",
        "question_romaji": "nanji ni okimasu ka",
        "question_meaning": "Mấy giờ thức dậy?",
        "answer": "ろくじにおきます。",
        "answer_reading": "ろくじにおきます。",
        "answer_romaji": "rokuji ni okimasu",
        "answer_meaning": "Thức dậy lúc 6 giờ.",
    }]).encode("utf-8")
    page.locator('input[type="file"]').set_input_files({
        "name": "qa_test.json",
        "mimeType": "application/json",
        "buffer": qa_payload,
    })
    page.wait_for_timeout(250)
    page.locator('select[aria-label="Lọc loại từ"]').select_option("all")
    page.locator("select").nth(1).select_option("qa")
    page.locator("text=LUYỆN GÕ PHẢN XẠ Q&A").wait_for(state="visible", timeout=2000)

    assign_and_verify(page, "btn-input-mode", next_key(), "minna_keybinds")
    tested.add("btn-input-mode")
    # Ensure dual mode is active so inp-question & btn-speak-q are visible
    if not page.locator('[data-bind-id="btn-speak-q"]').is_visible():
        page.locator('[data-bind-id="btn-input-mode"]').click()
        page.wait_for_timeout(150)

    for bid in ["inp-question", "btn-speak-q", "inp-answer", "btn-speak-a"]:
        assign_and_verify(page, bid, next_key(), "minna_keybinds")
        tested.add(bid)

    # 4. Shared key across 3 speaker buttons in 3 tabs (qa -> verbs3 -> vocab)
    shared_key = "Alt+M"
    assign_and_verify(page, "btn-speak-q", shared_key, "minna_keybinds")
    page.locator("select").nth(1).select_option("verbs3")
    page.locator("text=LUYỆN GÕ 3 THỂ ĐỘNG TỪ").wait_for(state="visible", timeout=2000)
    page.wait_for_function("() => !document.querySelector('[data-bind-id=\"btn-play-3\"]')?.disabled", timeout=15000)
    assign_and_verify(page, "btn-play-3", shared_key, "minna_keybinds")
    page.locator("select").nth(1).select_option("vocab")
    page.locator('[data-bind-id="btn-speak-word"]').wait_for(state="visible", timeout=2000)
    assign_and_verify(page, "btn-speak-word", shared_key, "minna_keybinds")

    saved_shared = page.evaluate("() => JSON.parse(localStorage.getItem('minna_keybinds') || '{}')")
    for bid in ["btn-speak-word", "btn-play-3", "btn-speak-q"]:
        assert saved_shared.get(bid) == shared_key, f"Shared key overwritten for {bid}: {saved_shared}"
    print("[PASS] Shared key (Alt+M) works across all 3 speaker modes without overwriting")

    # Verify reload persistence & remove bind ('Xóa')
    page.reload(wait_until="networkidle")
    persisted = page.evaluate("() => JSON.parse(localStorage.getItem('minna_keybinds') || '{}')")
    assert len(persisted) >= 25, f"Expected >=25 persisted binds on /, got {len(persisted)}"

    el = page.locator('[data-bind-id="btn-furigana"]').first
    el.hover()
    pop = page.locator("[data-keybind-popover]")
    pop.wait_for(state="visible", timeout=1500)
    pop.locator("button:has-text('Xóa')").click()
    after_del = page.evaluate("() => JSON.parse(localStorage.getItem('minna_keybinds') || '{}')")
    assert "btn-furigana" not in after_del, "Xóa did not remove btn-furigana bind"

    print(f"[PASS] / (all tabs: vocab, modals, focus, header, toolbar, verbs3, qa): {len(tested)} controls tested")


def test_chia_all_tabs(page):
    """Test every [data-bind-id] across drill, table, and source/target tabs on /chia."""
    page.goto(f"{BASE_URL}/chia", wait_until="networkidle", timeout=15000)
    page.evaluate("() => localStorage.removeItem('chia_keybinds')")
    page.reload(wait_until="networkidle")
    page.wait_for_timeout(400)

    idx = 0
    tested = set()

    def next_key():
        nonlocal idx
        k = KEY_POOL[idx]
        idx += 1
        return k

    # Drill mode controls
    drill_ids = [
        "mode-table", "mode-drill",
        "tgt-masu", "tgt-nai", "tgt-te",
        "speak-src", "play-chain",
        "btn-submit", "btn-reveal", "btn-next", "btn-prev",
    ]
    # Make sure targets are all selected before testing inputs/speakers
    for bid in drill_ids:
        assign_and_verify(page, bid, next_key(), "chia_keybinds")
        tested.add(bid)
        if bid.startswith("tgt-"):
            # Re-enable target if clicking toggled it off
            pressed = page.locator(f'[data-bind-id="{bid}"]').get_attribute("aria-pressed")
            if pressed == "false":
                page.locator(f'[data-bind-id="{bid}"]').click()

    for key in ["masu", "nai", "te"]:
        for bid in [f"inp-{key}", f"speak-{key}"]:
            assign_and_verify(page, bid, next_key(), "chia_keybinds")
            tested.add(bid)

    # Switch source form to 'masu' so tgt-vru appears and test tgt-vru, inp-vru, speak-vru too
    page.locator("#sel-source").select_option("masu")
    page.locator('[data-bind-id="tgt-vru"]').wait_for(state="visible", timeout=1000)
    assign_and_verify(page, "tgt-vru", next_key(), "chia_keybinds")
    tested.add("tgt-vru")
    if page.locator('[data-bind-id="tgt-vru"]').get_attribute("aria-pressed") == "false":
        page.locator('[data-bind-id="tgt-vru"]').click()
    for bid in ["inp-vru", "speak-vru"]:
        assign_and_verify(page, bid, next_key(), "chia_keybinds")
        tested.add(bid)

    # Verify table mode renders cleanly when triggered via keybind
    table_combo = page.evaluate("() => JSON.parse(localStorage.getItem('chia_keybinds') || '{}')['mode-table']")
    page.keyboard.press(table_combo)
    page.locator('[aria-label="Bảng chia 4 thể động từ"]').wait_for(state="visible", timeout=1500)

    # Verify reload persistence & remove bind ('Xóa')
    page.reload(wait_until="networkidle")
    persisted = page.evaluate("() => JSON.parse(localStorage.getItem('chia_keybinds') || '{}')")
    assert "mode-table" in persisted and "btn-submit" in persisted, f"Persisted binds missing on /chia: {persisted}"

    el = page.locator('[data-bind-id="mode-drill"]').first
    el.hover()
    pop = page.locator("[data-keybind-popover]")
    pop.wait_for(state="visible", timeout=1500)
    pop.locator("button:has-text('Xóa')").click()
    after_del = page.evaluate("() => JSON.parse(localStorage.getItem('chia_keybinds') || '{}')")
    assert "mode-drill" not in after_del, "Xóa did not remove mode-drill bind on /chia"

    print(f"[PASS] /chia (drill, table, all source/target tabs): {len(tested)} controls tested")


def main():
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        page = browser.new_page(viewport={"width": 1440, "height": 900})
        errors, console_errs = [], []
        page.on("pageerror", lambda err: errors.append(str(err)))
        page.on("console", lambda msg: console_errs.append(msg.text) if msg.type == "error" else None)

        test_root_all_tabs(page)
        test_chia_all_tabs(page)

        assert not errors, f"Page errors: {errors}"
        assert not console_errs, f"Console errors: {console_errs}"
        browser.close()
    print("ALL KEYBIND TESTS ACROSS ALL TABS AND PAGES PASSED!")


if __name__ == "__main__":
    try:
        main()
    except Exception as exc:
        print(f"[FAIL] {exc}")
        sys.exit(1)
