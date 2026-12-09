# ChatGPT `?q=` sends the message instead of only prefilling the input

**Symptom**: Opening `https://chatgpt.com/?q=<text>` submits the text as a message right away and ChatGPT answers it. Acceptance criterion 16 of `docs/specs/url-to-markdown/spec.md` expects the input to be prefilled only, and the app's toast says "프롬프트와 본문이 입력창에 채워져 있습니다." for ChatGPT too.

**Observed evidence**: 2026-12-09, Claude desktop built-in browser (signed out of ChatGPT): `https://chatgpt.com/?q=프리필 테스트 ABC123` redirected to `/?model=auto`, then to a `/uc/<id>` conversation showing the message as sent and a reply. Length is not the issue: `curl` with a browser user agent got 200 from both `chatgpt.com/?q=` and `claude.ai/new?q=` at 7,953, 15,883, 23,813 and 31,743 characters.

**Suspected cause**: ChatGPT treats `q` as "ask now" rather than "draft". This is an undocumented behavior of the service (the spec already lists it as a remaining risk), not something the app's URL controls.

**What was tried**: Nothing changed in the app. Claude's `/new?q=` could not be checked end-to-end because the built-in browser was signed out of claude.ai; the login redirect kept `q` in `returnTo`.

**Proposed next step**: The spec owner decides whether auto-send is acceptable for ChatGPT. If it is, change the ChatGPT prefill toast wording (and AC 16) to say it was sent; if not, route ChatGPT through the clipboard path for every length. Then check Claude's `?q=` while signed in.
