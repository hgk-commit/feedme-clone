# Clipboard write is denied in the Claude desktop built-in browser

**Symptom**: In the Claude desktop app's built-in browser, 복사하기 and the long-text ChatGPT/Claude path fail because `navigator.clipboard.writeText` rejects with `NotAllowedError: Write permission denied`, even right after a real click.

**Observed evidence**: 2026-12-09, `http://localhost:3000/` in the built-in browser (pane hidden), Claude로 열기 on `paulgraham.com/greatwork.html`. Console: `Uncaught (in promise) NotAllowedError: Failed to execute 'writeText' on 'Clipboard': Write permission denied.` The same flow passes in agent-browser's Chrome.

**Suspected cause**: The embedded browser's permission policy (or the hidden pane lacking focus) denies `clipboard-write`; not an app defect.

**What was tried**: The app now catches the rejection and shows "클립보드에 복사하지 못했습니다" with a hint to use `.md` 다운로드, instead of failing silently. No fallback copy method was added.

**Proposed next step**: Re-check with the pane visible and focused; if it still fails, decide whether a `document.execCommand("copy")` fallback is worth adding.
