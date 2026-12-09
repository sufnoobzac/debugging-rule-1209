# Candidate debugging rules

Drafts for make.fun "The One-Sentence Debugging Rule". Judge order: C1 subject → C2 specific trap → C3 concrete same-day move → C4 crisp/memorable → C5 leverage.

## Raw drafts (24)

| # | Rule | chars | Trap | Move |
|---|------|------:|------|------|
| 1 | Grep the failing path for empty catch blocks before you blame upstream; swallowed errors masquerade as bad data or flakes. | 122 | Swallowed exception / silent failure | `grep` empty catches on the path |
| 2 | When data flickers between right and wrong, read once from the primary; replica lag is flaky state you cannot reproduce locally. | 128 | Replica lag / flaky reads | Force read from primary once |
| 3 | Log the raw value before defaults, casts, or fallbacks run; wrong-default bugs are usually missing or renamed fields upstream. | 126 | Wrong assumption at default | Log pre-default raw value |
| 4 | Capture one raw request and response on the wire before editing client or server; one side is lying about the contract. | 119 | Client/server split-brain | One wire capture, then choose side |
| 5 | If prod fails but unit tests pass, swap the mock for a live capture and rerun; fixtures drift faster than production code. | 122 | Tests pass / mock drift | Replace mock with live capture |
| 6 | When a job returns success but output is wrong, trace every early return 0 on the path before rewriting the happy path. | 119 | Failure that returns success | Trace early `return 0` paths |
| 7 | If your fix changes nothing in prod, rebuild once with cache disabled; stale artifacts burn hours before bad logic does. | 120 | Stale build/cache | One no-cache rebuild |
| 8 | If it fails only in CI, diff env vars and lockfile hash against local before you touch application code. | 104 | Environment drift (CI) | Diff env + lockfile |
| 9 | When client and server disagree, log both sides' payload for the same ID at the handoff; fix the contract, not either guess. | 124 | Contract mismatch | Log both payloads at handoff |
| 10 | Before the next edit, rerun the exact failing command and paste stdout, stderr, and exit code; narrated success hides wrong fixes. | 130 | Unverified fix claims (agents/humans) | Rerun + paste output |
| 11 | If the bug vanishes under a debugger, timestamp lock acquire and release in logs and replay the trace; races hide when you slow time. | 133 | Race under load / heisenbug | Timestamped lock logs + replay |
| 12 | Treat green CI on a red prod symptom as unverified until you run the same check against prod-like data and paste the output. | 124 | False confidence from CI | Prod-like rerun + paste |
| 13 | When dates break only at midnight in prod, log UTC and local offset at the boundary before chasing format or timezone logic. | 124 | Timezone / boundary dates | Log UTC + offset at boundary |
| 14 | If duplicates appear under retries, log idempotency keys at accept and persist boundaries to catch double delivery, not bad math. | 129 | Double delivery / retries | Log idempotency keys at boundaries |
| 15 | When the UI shows success but data is wrong, read the mutation response body; optimistic clients toast before the server confirms. | 130 | Optimistic UI / silent failure | Read mutation response body |
| 16 | Compare deployed commit SHA to your branch tip before another code change; missing deploys look exactly like broken fixes. | 122 | Deploy drift | Compare SHAs |
| 17 | Log typeof on both operands at a suspicious comparison before rewriting the algorithm; coercion bugs feel like logic bugs. | 122 | Type coercion assumption | Log `typeof` at comparison |
| 18 | On a test you cannot flake locally, run it with repeat-each 100 before changing prod; reproduce the race in the test harness first. | 131 | Flaky test / race | `--repeat-each=100` before prod edits |
| 19 | If errors spike only under load, log connection pool wait and active count; saturation mimics random logic failures. | 116 | Pool saturation under load | Log pool wait + active count |
| 20 | Before you distrust an API, curl the origin with cache-bypass headers; CDN or proxy staleness looks like application bugs. | 122 | Wrong layer (CDN/proxy) | curl origin with bypass |
| 21 | When logs contradict the debugger, print the variable on the exact line you believe runs; shadowing and stale closures fool everyone. | 133 | Debugging from wrong mental model | Print on exact executing line |
| 22 | If behavior differs by user, log feature-flag variant and config version on the request before debugging business rules. | 120 | Feature-flag / config drift | Log flag + config version |
| 23 | When integration fails but mocks pass, diff mock fixtures against a fresh live response; silent mock drift ships wrong assumptions. | 131 | Mock drift | Diff fixture vs live |
| 24 | Assert the invariant prod needs in the test, not that the mock was called; tests that pass for the wrong reason waste a deploy. | 127 | Tests pass for wrong reason | Assert prod invariant, not mock call |

## Survivor ratings (C1–C5 vs peers)

Dropped none: all ≤200 chars, one sentence, named trap + move. Weaker on C2/C3 (more familiar): 8, 16, 20. Strong shortlist: **1, 3, 4, 5, 6, 10**.

| # | C1 | C2 | C3 | C4 | C5 |
|---|----|----|----|----|-----|
| 1 | strong | strong | strong | strong | strong |
| 3 | strong | strong | strong | strong | strong |
| 4 | strong | strong | strong | strong | strong |
| 5 | strong | strong | strong | adequate | strong |
| 6 | strong | strong | strong | adequate | strong |
| 10 | strong | strong | strong | strong | strong (agents) |

## Pairwise shortlist (first differing criterion wins unless later criterion differs by much more)

| A | B | Verdict | Reason |
|---|---|---------|--------|
| 1 | 3 | **1** | C2: silent failure (judge-named trap) edges missing-field defaults for breadth of misreads |
| 1 | 4 | **1** | C4: "empty catch" + grep is faster to recall mid-debug than "wire capture" |
| 1 | 10 | **1** | C2: trap applies to production code paths, not only agent narration |
| 1 | 6 | **1** | C3: grep is same-minute; tracing every return 0 is slower same-day |
| 1 | 5 | **1** | C5: empty catch misleads entire upstream/debug direction more often than mock-only drift |
| 3 | 4 | **3** | C3: one log line at boundary vs setup for wire capture—faster same day |
| 3 | 10 | **3** | C2: wrong-default assumption is a distinct production trap |
| 4 | 10 | **4** | C2: split-brain contract beats meta verification |
| 10 | 6 | **10** | C5: saves wasted edits for humans and agents; exit-0 trace is narrower |

Round-robin winner: **#1** (beats 3, 4, 5, 6, 10 in bracket).

## Grill log (winner #1, self Q&A)

**Q: Would a staff engineer say this saves real time on the next bug?**  
Yes: hours often go to blaming APIs, data, or flakes when `catch {}` or `catch (e) {}` swallowed the real exception one frame upstack.

**Q: Specific trap or general advice in disguise?**  
Specific: empty catch blocks on the active failure path—not "read the error" or "add logs" generically.

**Q: Concrete enough to apply today?**  
Yes: ripgrep/IDE search for `catch` on the stack path; empty bodies are visible in seconds.

**Q: Recallable mid-debug?**  
Yes: verb-first "Grep… empty catch" before blaming upstream.

**Q: One sentence, under 200 chars?**  
Yes (122 draft; revised final 133).

**Q: Beat prior top-11% style (checkable behavior)?**  
Same checkable spirit; targets code traps rather than agent narration—complements without copying.

**Q: Sharp phrasing without a move underneath?**  
Move is explicit: grep empty catches *before* blaming upstream.

## Post-grill revision (paired vs draft #1)

Revised wording for C4/C5: name **data or APIs** (common mis-blame targets) and **flakes and bad inputs** (how swallowing presents).

| Draft | Revised |
|-------|---------|
| …blame **upstream**; …**bad data or flakes** | …blame **data or upstream**; …**flakes and bad inputs** |

Pairwise revised vs draft: **revised** wins C4 (clearer mis-blame nouns) without losing C2/C3.

**Final ENTRY_LINE:** `Grep the failing path for empty catch blocks before you blame data or upstream; swallowed errors masquerade as flakes and bad inputs.` (133 chars)