// NACKL Miner (Telegram Mini App) - v32 "measure" (2026-11-23)
//
// v32 = v31 delivery behaviour, UNCHANGED (hedged send + hedged reads, 130 s, 70 taps, 1.714 s +-3%, MIN_CYCLE_MS = 330 s,
// SUBMIT_POLICY, no premine, get_reward rule, 30 s retry after an abort before mining). Registry 73-75 (F224-F244): the
// goblingames log of 22.11 and our v31 log show the same delivery numbers (F238-F242), so nothing in delivery is touched.
// v32 is measurement and accounting only. What changes, and why:
//   1. get_miner_data fields (F196). The call returns a wasm-bindgen object; JSON.stringify of it printed only
//      {"__wbg_ptr":N}. The prototype getters are now read one by one and the method names are listed (not called).
//      Purpose: see whether the contract exposes an accumulated reward next to tap_sum.
//   2. Balance (F195, F223, F234). Status button only (never at run start / end). First the names the SDK exports
//      (logSdkExports, nothing is called; goblingames reads its balance with an SDK method), then the schema of
//      blockchain.account found by introspection, then balance with account_id and dapp_id (6 combinations, first hit wins).
//   3. Verdict by interval (F194, F226): ЗАЧТЕНА / ЗАЧТЕНА частично / НЕ ЗАЧТЕНА from the credit seen between
//      (proof - 90 s) and (accepted + 300 s) instead of the growth after the acceptance (S23 of 22.11 was a false
//      НЕ ЗАЧТЕНА: its credit landed 41 s before the SDK event). New line «Сверка прогона»: taps of the accepted
//      sessions against the growth of tap_sum.
//   4. PROBES_ENABLED (F209). true: the balance probe runs only from the status button, the commit_data probe after a
//      failed root runs ONCE, 150 s after it, and not more often than every 10 min (was 20 s + 150 s every time).
//      false: neither runs, for a control run in the same hours. The v22 start / end commit_data reads stay.
//   5. «Продюсер в рассылке» (F205): every session line and every «не доставлен» line says whether the block-producer
//      host was among the recipients of the hedged sends (да / нет / частично, with counts).
//   6. Tap-queue warning (F202): when the queue holds fewer than 20 sessions of taps, once per run and at the start.
//   7. The epoch time grid is removed (F198, F212: the window is not a constant length). Kept: the chain window read at
//      the next session's root and the line «по цепи то же окно ... лимит 70 делится».
// Not changed on purpose: root persistence (owner's decision pending, F231), premine, tap scheduling, SUBMIT_POLICY.
//
// ---- v31 header (history) ----
//
// v31 = v30 delivery behaviour, UNCHANGED (hedged send + hedged reads, 130 s, 70 taps, 1.714 s +-3%, MIN_CYCLE_MS = 330 s,
// SUBMIT_POLICY, no premine, get_reward rule). Registry 68 (F173-F188). What changes:
//   1. «Зачтено сессий» counter fixed (F185): v30 showed floor(credited taps / 70), i.e. 26 for 1851 taps although 30
//      sessions were credited. Now it counts credit events (every rise of tap_sum, a jump of about two sessions counts 2).
//   2. A session killed BEFORE mining (complexity_unknown / preflight_failed within 30 s of launch, F182) no longer
//      burns a whole 330 s cycle: the next start comes 30 s later (the v21 proposal of the registry, never tried).
//      After 4 such aborts in a row the full cycle is used again.
//   3. Balance / reward diagnostics, READ ONLY (the owner asked for the balance and the mining rewards to be shown):
//      the full get_miner_data answer is logged once per run and on the status button; a balance probe asks the
//      node's GraphQL for the account balance (two candidate schemas + two introspection queries) and prints the
//      RAW answers. If a balance is found it is shown in the «Баланс» row with the note that the unit is unconfirmed.
//   4. Probe after a failed root (F183 is a hypothesis; F66 says a failed root leaves nothing on the chain): the
//      contract's commit_data is read 20 s and 150 s after «root не доставлен» and printed.
// Not changed on purpose: root persistence, premine, tap scheduling (each is a separate experiment).
//
// ---- v30 header (history) ----
//
// v30 = v29 behaviour, UNCHANGED (hedged send + hedged reads, 130 s, 70 taps, 1.714 s +-3%, MIN_CYCLE_MS = 330 s,
// SUBMIT_POLICY, no premine). Only the measurement block changes (registry 66, F169, F170):
//   * The epoch grid of F144 (step 342.75 s) was wrong: in the v29 log it predicted 0 shared epochs, the chain showed 2.
//     New constants fitted on 18 acceptances of two devices over 17 h: step 343.83 s, boundary of window 102806000 at
//     17.11.2026 14:35:54 UTC. The grid now prints the WINDOW number (same scale as epoch_5m_start).
//   * New "🧭 Проверка сетки" line: when the NEXT session delivers its root, epoch_5m_start is read; it is the chain's
//     window of the previous accepted session. The grid forecast is compared with it (hit / miss), and two accepted
//     sessions in one chain window are reported as a shared epoch. Counted in "Телеметрия за прогон".
//   * New CPU calibration probe: a fixed amount of arithmetic (800k square roots, about 3-8 ms) every 10 s; its time
//     goes into every "📊" line and the run totals. If the phone throttles (hypothesis H1) the time grows.
// Nothing here changes what is mined, sent or when.
//
// ---- v29 notes ----
//
// v29 = v28.1 repaired. The v28.1 file committed to the repository on 2026-11-17 was cut off at line 2572 (in the middle of
// the status_updated handler), so the page did not start in the bot. The cut-off tail is restored from v27: v28.1 added
// nothing to it except two calls, telemLogEpoch(no) after session_accepted and logTelemetryTotals() after logLedger(),
// which are put back. Behaviour is the same as v27 (see the v28.1 notes below). Version string only is new.
//
// ---- v28.1 notes (unchanged) ----
//
// v28.1 = v27 behaviour, UNCHANGED (hedged send + hedged reads, 130 s, 70 taps, 1.714 s +-3%, MIN_CYCLE_MS = 330 s,
// SUBMIT_POLICY, no premine, light log, coalesced tap-queue writes) + a measurement-only telemetry block
// (registry 61-63). Nothing here changes what is mined, sent or when, so the next log is directly comparable with v27.
//   * v28 (first 2915 lines) also changed MIN_CYCLE_MS to 343 s. Taken back in v28.1: a Monte Carlo replay of the
//     v27 log (registry 63, F155) gives about -2% taps per hour for 343 s and no collision gain, and a build whose
//     point is measurement should not carry a behaviour change.
//   * TELEMETRY (log lines only): per session one "📊" line written at computation_completed with battery level /
//     charging, page visibility changes, lateness of the 1 s and 0.25 s timers, how late taps left against their
//     due time, long tasks (PerformanceObserver), JS heap, DOM node count, tap-queue length, network; separate lines
//     for page visibility / focus / freeze / resume / wake lock released / battery level and charging changes while
//     mining; "🔧" device banner at start; "🧭" line after session_accepted with the epoch number on the F144 grid
//     and a warning when two accepted sessions share one epoch; "Телеметрия за прогон" line (with the count of
//     accepted sessions that shared an epoch) in "Проверить статус майнера".
//   * NOT changed: premine OFF, SUBMIT_POLICY, send hedge, read hedge, tap pacing (no catch-up burst: the SDK
//     minimum tap spacing is not known), ledger, probes, MIN_CYCLE_MS.
// Measured in the next log: what happens at the moment credited taps per session fall (hard_count vs late timers,
// long tasks, page visibility, battery, charging, heap), and whether the epoch grid F144 still predicts which
// accepted sessions share one epoch on a new day.
//
// NACKL Miner (Telegram Mini App) - v27 "light" (2026-11-14)
//
// v27 = v26 behaviour (hedged send, 130 s, 70 taps, 1.714 s, MIN_CYCLE_MS, SUBMIT_POLICY, no premine) with the
// app's own overhead removed and the account reads hedged (registry 58, F131-F134). Protocol and timing unchanged.
//   * LOG: log() no longer rewrites the innerHTML of up to 3000 lines on every line; one <div> is inserted at the
//     top and the oldest are dropped past LOG_MAX_LINES (same 3000 lines, same newest-first order).
//   * TAP QUEUE: savePendingTaps() no longer serialises the whole queue (13.7 thousand taps) into localStorage on
//     every tap; the write is coalesced (at most one per PENDING_TAPS_SAVE_MS) and forced when the page is hidden
//     or closed. The queue itself (the reserve of clicks) is NOT capped or changed.
//   * GRID: openCell() renders the field once per click (v26 re-rendered the whole field for every cell of a
//     flood fill and could log "field complete" more than once).
//   * READS: window.fetch is also wrapped for POST .../graphql (SDK account / state reads, 45% failed in the v26
//     log with "Failed to fetch"). The same request goes to both public hosts in parallel, repeated every ~1 s
//     (1.5 s after 429 / 3 s after 5 network errors) for up to HEDGE_READ_CAP_MS; first good answer wins, a GraphQL
//     "errors" answer or a 4xx stops that host. Not logged per read, only failures and the totals line.
//   * NOT changed: premine OFF, 330 s timer, send hedge, SUBMIT_POLICY, ledger, probes.
// Measured in the next log: freezes ("заморожено") and the credited taps per session (hard_count), the read
// failure share ("чтений аккаунта ... неудачных"), preflight state_unreadable.
//
// NACKL Miner (Telegram Mini App) - v26 "hedge" (2026-11-14)
//
// v26 = v25 behaviour (130 s, 70 taps, 1.714 s, MIN_CYCLE_MS, SUBMIT_POLICY, no premine, get_reward after 700 s,
// BUSY_RECREATE_MS, epoch probe, ledger) + ONE change (registry 56, F119-F125, log of goblingames 2.0.0 on our wallet):
//   * HEDGED SEND. window.fetch is wrapped for POST .../v2/messages only (that is what the SDK uses to deliver
//     root / proof / cancel / get_reward). Each such request is sent IN PARALLEL to every known host: both public
//     hosts (mainnet, mainnet-cf) and the block-producer host the SDK was last redirected to (taken from the URL the
//     SDK itself sends to). Per host the same body (same signed BOC, same message id) is repeated every ~1 s
//     (1.5 s after HTTP 429, 3 s after 5 network errors in a row) until: some host answers OK (first OK wins, the
//     other requests are aborted), a host reports TVM_ERROR (executed and failed, resending cannot help), every host
//     is terminal, or 55 s have passed. DUPLICATE_MESSAGE / WRONG_PRODUCER / THREAD_MISMATCH / TOKEN_EXPIRED stop
//     that host only. Whatever is returned to the SDK is a real node answer (or TypeError for "no host reachable"),
//     so the SDK's own classification, confirm-on-chain, backoff and redirect/token logic work unchanged.
//   * Log: one line per send ("hedge <id>: ..."), per-host tries and first/last outcome, plus a summary with the
//     run's hedge totals next to the hourly table. HEDGE_ENABLED = false switches the wrapper off (v25 path).
//   * NOT changed: premine stays OFF, cadence stays a 330 s timer (registry 56: separate experiments, one at a time).
// Not verified (first log shows it): that the producer host is reachable from the Telegram WebView (CORS) and
// does not rate-limit this IP harder than the single stream did.
//
// NACKL Miner (Telegram Mini App) - v25 "epoch-probe" (2026-11-13)
//
// v25 = v24 behaviour, UNCHANGED. Measurement only (registry 52, 52a, F95, F98 + log of v24):
//   * FIX of my v24 mistake: the ledger used localStorage key 'nackl_ledger_v1', which an older build had
//     already filled (48 old entries, printed as "undefined С3 ..."). New key 'nackl_credit_ledger_v1';
//     only entries with a verdict are printed.
//   * EPOCH PROBE: get_session_state() is read (up to 4 tries, 3 s apart, not awaited) right after the root and
//     right after the proof of a session were delivered; epoch_5m_start and mbi_cur of both moments go to the
//     ledger. Tests the idea that a proof landing in a later reward epoch than its root is not credited.
//   * The gap root -> proof (seconds) is part of the ledger line, the accepted payload is printed up to 1500 characters.
//
// NACKL Miner (Telegram Mini App) - v24 "credit-ledger" (2026-11-12)
//
// v24 = v23 behaviour, UNCHANGED (130 s, 70 taps, 1.714 s, MIN_CYCLE_MS, SUBMIT_POLICY, no premine,
// get_reward after 700 s, tap_sum read frequency, BUSY_RECREATE_MS). MEASUREMENT ONLY (registry 52, 52a, F95, F98):
//   * SESSION LEDGER: for every session the times of end of computation, root delivered, proof delivered and
//     SDK "accepted", counted from the end of computation, plus the taps. After "accepted" the app reads tap_sum
//     again and again (every 10 s until a read succeeds, the app-wide 60 s refresh is not trusted: 73% of reads
//     fail) and logs the first value and the value 5 min later, with delta against the last known tap_sum.
//     Result line per session: ЗАЧТЕНА / НЕ ЗАЧТЕНА. Entries are kept across runs (localStorage 'nackl_ledger_v1')
//     and printed at the end of a run and by "Проверить статус майнера": this is how the late-proof threshold
//     (S16 proof +360 s credited, S13 +511 s probably not) is found.
//   * The payload of session_accepted / session_rejected is printed once per event.
//   * Both hourly tables now use the UTC hour the session was LAUNCHED in (v23: SDK verdicts used the verdict hour).
//     The verdict tally has a new storage key (nackl_results_v4): its old numbers are not carried over.
//   * A line "proof подписан заново" when the message id of a proof changes inside one session (patch 0005 at work).
// SDK is not touched: READ_ATTEMPTS 6 -> 12 (patch 0006) is a separate experiment.
//
//
// v23 "proof-window" (2026-11-11)
//
// v23 = v22.1 + the app side of SDK patch 0005 (registry sections 46-47). Behaviour of the session loop is
// UNCHANGED (130 s, 70 taps, 1.714 s, MIN_CYCLE_MS, no premine, get_reward after 700 s). Three changes only:
//   * SUBMIT_POLICY [210000, 240000, ...] -> [238000, 600000, ...]. Root may use the whole message lifetime
//     (238 s = 240 s - 2 s margin, was 210 s). The proof window of 600 s only has an effect with patch 0005
//     (the SDK then signs acceptTap again every 240 s instead of cancelling the commit at ~222 s); with an
//     SDK without 0005 the proof still ends at 238 s, as before, so this app.js is safe with the old SDK.
//   * BUSY_RECREATE_MS 15 -> 25 min: a session may now stay in Submitting for up to ~18 min (see the constant).
//   * EVERY root / proof / cancel send attempt is logged (v22.1 printed only 1, 4, 8, ... of root and proof),
//     with the last 6 characters of the message id: a changed id inside one proof = the SDK re-signed it.
//
// v22.1 "keep-clearing" (2026-11-10)
//
// v22.1 = v22 + ONE fix of the start path (registry section 38, F70). Log of the failed v22 start: Miner.new()
// itself sends the cancel of a stale commit left by an earlier session ("Cancel stale session data"), it failed
// with QUEUE_OVERFLOW (621), isTransientNetworkError() did not know QUEUE_OVERFLOW, so getOrCreateMiner() threw
// at once and the mining loop gave up after 5 errors (~5 min): mining never started. Now QUEUE_OVERFLOW is a
// transient error: Miner.new() is retried (backoff 5/10/20/30 s) until a cancel gets through or Stop is pressed
// (run 1 of v20 left the same loop by itself after 62 min). Also: the status line says what is going on, the
// retry line shows elapsed minutes, and the first raw error text is logged once (shortError hides it).
//
// v22 "hourly" (2026-11-09)
//
// v22 = v21 behaviour, UNCHANGED. Only measurement is added (registry section 36, F66, F67):
//   * HOURLY OUTCOME TABLE (F67): every session outcome from the SDK events (started, root delivered / not,
//     proof delivered / not, accepted, rejected, preflight_failed, complexity_unknown, stale commit dead),
//     counted by the UTC hour the session was LAUNCHED in, kept across runs (localStorage 'nackl_fates_v1').
//     Printed at the end of a run and by "Проверить статус майнера". The old "Результаты: принято X из Y"
//     line counted only SDK verdicts (accepted/rejected), so it showed 100% after 39 sessions; it is kept
//     but relabelled as "вердикты SDK".
//   * commit_data probe (F66): get_session_state() is read once at run start and once at run end, and the
//     commit_data field is logged (empty / not empty, length). A stored commit from an earlier session is what
//     starts the stale-commit loop (F61); this shows it before the first session instead of after the loop.
//
// v21 measurement kept as is: outcome counter per run, account-read counter, every cancel attempt logged,
// network type, "root доставлен: N" in the sent-taps field.
//
// Not changed (do not touch without a registry entry): session 130 s, 70 taps, 1.714 s, MIN_CYCLE_MS 330 s,
// SUBMIT_POLICY, no premine, get_reward after 700 s, tap_sum read frequency, Miner recreation after 15 min.
//
// v20 base: one Miner, NewGoblin SDK delivers root/proof (one signed message resent with backoff,
// 240 s lifetime), the app only decides WHEN to start a session and feeds it taps.
//   * NO PREMINE (F53). ALLOW_PREMINE = false keeps the old path one flag away.
//   * discard_premine() on Stop / reset / recreate.
//   * "Зачтено сессий" from the chain's tap_sum (baseline at run start, a drop = epoch reset).
//   * set_epoch_deadline is NOT called (late acceptance is real, registry F28-F29, F59).

let init;
let Miner;
let gen_mining_keys;
let ensure_mining_keys_propagated;
let get_miner_address_by_wallet_name;
let Wallet; // v33: read-only wallet calls
let multisig_balances; // v33
let sdkMod = null; // v32: the loaded SDK module, read only by logSdkExports
let sdkKind = 'stock'; // 'newgoblin' (set_submit_policy + premine) | 'old-patched' | 'stock'

async function loadSdk() {
  try {
    const mod = await import('./sdk/bee_sdk.js');
    const proto = mod.Miner?.prototype || {};
    const kind =
      typeof proto.set_submit_policy === 'function' && typeof proto.premine === 'function'
        ? 'newgoblin'
        : 'old-patched';
    return { mod, wasm: new URL('./sdk/bee_sdk_bg.wasm', import.meta.url).href, kind };
  } catch (e) {
    log('SDK из ./sdk/ не загружен: ' + ((e && e.message) || e) + ' — использую стоковый.');
    const mod = await import('./bee_sdk.js');
    return {
      mod,
      wasm: 'https://cdn.jsdelivr.net/npm/@teamgosh/bee-sdk@6.0.0/bee_sdk_bg.wasm',
      kind: 'stock',
    };
  }
}

// ---------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------

const APP_VERSION = '2026-12-23-v37-badtoken';
// v33: owner wallet name for reading NACKL (registry F81, F82). The name is checked against the stored miner address
// before anything is read. Override: localStorage 'nackl_wallet_name_v1'.
const WALLET_NAME_KEY = 'nackl_wallet_name_v1';
const WALLET_NAME_DEFAULT = 'krnik';

const APP_ID = '0x0000000000000000000000000000000000000000000000000000000000000033';

// Wallet / key calls keep the endpoint form that has always worked here.
const GRAPHQL_URL = 'https://mainnet.ackinacki.org/graphql';
const CLIENT_CONFIG = { network: { endpoints: [GRAPHQL_URL] } };
// The miner gets bare hosts, as in the official example and in both reference miners: the patched SDK
// sends to <endpoint>/v2/messages itself, and uses the second endpoint as a failover.
const MINER_ENDPOINTS_ALL = ['https://mainnet.ackinacki.org', 'https://mainnet-cf.ackinacki.org'];
let minerEndpoints = MINER_ENDPOINTS_ALL.slice();

// v26: hedged send (see header). Off switch for A/B comparison with v25.
const HEDGE_ENABLED = true;
const HEDGE_CAP_MS = 55_000; // one hedged send, like goblingames (capped:true at ~55 s)
const HEDGE_RETRY_MS = 1_000; // pause between tries on one host
const HEDGE_RETRY_429_MS = 1_500;
const HEDGE_RETRY_NET_MS = 3_000; // after HEDGE_NET_STREAK network errors in a row on a host
const HEDGE_NET_STREAK = 5;
const HEDGE_READ_CAP_MS = 20_000; // v27: hedged GraphQL read, whole call
const PENDING_TAPS_SAVE_MS = 3_000; // v27: coalesced localStorage write of the tap queue

const WALLET_SESSION_KEY = 'nackl_miner_session_v1';
const PENDING_TAPS_KEY = 'nackl_pending_taps_v1';
const PENDING_KEYS_KEY = 'nackl_pending_keys_v1';
const MAX_PENDING_KEYS = 5;
const RESULTS_KEY = 'nackl_results_v4'; // v24: counted by launch hour (v3: by verdict hour)
const LEDGER_KEY = 'nackl_credit_ledger_v1'; // v25: 'nackl_ledger_v1' was already taken by an older build (48 old entries)
const MAX_LEDGER_ENTRIES = 120;
// v22: hourly table of ALL session outcomes (not only SDK verdicts)
const FATES_KEY = 'nackl_fates_v1';

// Reference parameters (goblingames config: burstMs 130000, tapsPerEpoch 70; Nackl-Digger: a tap every
// 1.714 s, "70 taps over about 2 minutes count per epoch of ~5.5 min").
const SESSION_DURATION_MS = 130_000;
const MAX_TAPS_PER_ROUND = 70;
const TAP_INTERVAL_MS = 1_714;
const MAX_ROUNDS = 100_000;
// One 70-tap session per reward epoch (~5.5 min) is all the contract counts: do not start sooner.
const MIN_CYCLE_MS = 330_000;
const ABORT_RETRY_MS = 30_000; // v31: a session killed before mining is retried after this, not after a full cycle
const ABORT_MAX_MS = 30_000; // v31: only if the session lived shorter than this
const ABORT_STREAK_MAX = 4; // v31: after this many aborts in a row the full cycle is used again
const BALANCE_PROBE_TIMEOUT_MS = 15_000;
// v32 (F209): the two probes that add GraphQL reads. false = no balance probe and no commit_data probe after a failed
// root (the start / end commit_data reads of v22 stay). For a control run in the same hours of the day.
const PROBES_ENABLED = true;
const FAIL_PROBE_AT_MS = 150_000; // v32: ONE commit_data read per failed root, this long after the failure
const FAIL_PROBE_GAP_MS = 600_000; // v32: and not more often than this
const TAP_QUEUE_WARN_SESSIONS = 20; // v32 (F202): warn when the tap queue is shorter than this many sessions
const VERDICT_BEFORE_PROOF_MS = 90_000; // v32 (F194, F226): a credit counts for a session from this long before its proof...
const VERDICT_AFTER_ACCEPT_MS = 300_000; // ...until this long after its acceptance
// SDK delivery policy: root deadline, proof deadline, resend backoff min/max (ms).
// v23: root up to the message lifetime (240 s - 2 s); proof window 600 s (the SDK clamp), used by patch 0005.
// v36: with SDK patch 0007 (late root) a root may be signed again after its 240 s message ran out and the chain shows it never
// landed (up to 3 renewals), so the root window is 720 s like the proof window. Registry 86-88. With an SDK without 0007
// the windows are clamped to 600 s and root renewal is absent (root behaviour expected as before, not tested).
const SUBMIT_POLICY = [720_000, 720_000, 1_000, 30_000];
// Premine is OFF: it only works when the previous session gets accepted, which is the exception.
const ALLOW_PREMINE = false;
// Rebuild the Miner only when it has been not startable for this long.
// v23: 15 -> 25 min. With patch 0005 one session may legitimately stay in Submitting for up to ~18 min
// (root <= ~247 s, interval <= 60 s, proof <= 600 s, result 90 s; or a proof_failed cancel of <= 238 s on top).
// A recreate frees the Miner and ends the worker that is still delivering a proof, so it must come later.
// v36: root window 720 s and proof window 720 s (patch 0007): one session may stay in Submitting up to ~27 min
// (root 720 + interval 60 + proof 720 + result 90 s), so 25 -> 35 min.
const BUSY_RECREATE_MS = 35 * 60_000;
// An accepted session that no later accepted session has paid out gets a get_reward after this.
const REWARD_CLAIM_AFTER_MS = 700_000;
const CREATE_BACKOFF_MS = [5_000, 10_000, 20_000, 30_000];
// tap_sum (credited sessions) is re-read this often while a run is tracked, and for this long after Stop
// (a late acceptance can still land).
const TAP_STATS_REFRESH_MS = 60_000;
const TAP_STATS_AFTER_STOP_MS = 45 * 60_000;

const MINESWEEPER_SIZE = 8;
const MINESWEEPER_MINE_COUNT = 10;

const tg = window.Telegram?.WebApp;
tg?.ready?.();
tg?.expand?.();

// Closing the mini app while a session computes or a root/proof is still being sent is the main
// suspect for the stale on-chain session that makes the next start take 20-78 min (registry hypothesis
// H). Ask Telegram to confirm before closing in that case.
let closingConfirmationOn = false;
function updateClosingConfirmation() {
  try {
    const busy = state.autoContinueRounds || minerIsBusy();
    if (busy && !closingConfirmationOn) {
      tg?.enableClosingConfirmation?.();
      closingConfirmationOn = true;
    } else if (!busy && closingConfirmationOn) {
      tg?.disableClosingConfirmation?.();
      closingConfirmationOn = false;
    }
  } catch {
    // best effort
  }
}

// ---------------------------------------------------------------------
// DOM references
// ---------------------------------------------------------------------

const ui = {
  walletDot: document.getElementById('wallet-dot'),
  walletStatus: document.getElementById('wallet-status'),
  miningDot: document.getElementById('mining-dot'),
  miningStatus: document.getElementById('mining-status'),
  walletNameInput: document.getElementById('wallet-name-input'),
  btnConnect: document.getElementById('btn-connect'),
  deepLink: document.getElementById('deep-link'),
  btnConfirmed: document.getElementById('btn-confirmed'),
  btnMine: document.getElementById('btn-mine'),
  btnStop: document.getElementById('btn-stop'),
  btnStatus: document.getElementById('btn-status'),
  btnForget: document.getElementById('btn-forget'),
  log: document.getElementById('log'),
  minesweeper: document.getElementById('minesweeper'),
  msGrid: document.getElementById('ms-grid'),
  msMines: document.getElementById('ms-mines'),
  tapCount: document.getElementById('tap-count'),
  cellCount: document.getElementById('cell-count'),
  btnRestart: document.getElementById('btn-restart'),
  connectCard: document.getElementById('connect-card'),
};

// "Зачтено сессий" line: created here so index.html does not need to change. It sits right above the log.
const balanceEl = document.getElementById('balance'); // v31
const creditedEl = (() => {
  const el = document.createElement('div');
  el.id = 'credited-line';
  el.style.cssText = 'margin:8px 0;font-size:14px;font-weight:600;line-height:1.35;';
  el.textContent = 'Зачтено сессий: — (запусти майнинг)';
  try {
    ui.log.parentNode.insertBefore(el, ui.log);
  } catch {
    // purely cosmetic
  }
  return el;
})();

// ---------------------------------------------------------------------
// Logging
// ---------------------------------------------------------------------

const LOG_MAX_LINES = 3000;
let logCleared = false;
function log(message) {
  const time = new Date().toLocaleTimeString();
  if (!logCleared) {
    ui.log.innerHTML = '';
    logCleared = true;
  }
  ui.log.insertAdjacentHTML('afterbegin', `<div>[${time}] ${message}</div>`);
  while (ui.log.childElementCount > LOG_MAX_LINES) ui.log.lastElementChild.remove();
  console.log(message);
}

// Mirror whatever the WASM module (or anything else) writes to
// console.error into the visible log, so nothing silent gets lost.
(function captureConsoleErrors() {
  const original = console.error;
  console.error = (...args) => {
    try {
      const text = args
        .map((a) => {
          try {
            if (typeof a === 'string') return a;
            if (a instanceof Error) return a.message || String(a);
            return JSON.stringify(a);
          } catch {
            return String(a);
          }
        })
        .join(' ');
      if (text && text !== '{}') log(`[console.error] ${text}`);
    } catch {
      // never let the logger itself throw
    }
    original.apply(console, args);
  };
})();

// ---------------------------------------------------------------------
// v26: hedged send for POST .../v2/messages (registry 56)
// ---------------------------------------------------------------------

const hedgeTotals = { sends: 0, ok: {}, tvm: 0, cap: 0, allTerminal: 0, netFail: 0, duplicateOnly: 0 };
const hedgeReadTotals = { calls: 0, ok: {}, retried: 0, failed: 0 };
const hedgeSendLog = []; // v32 (F205): one entry per hedged send {t, bp}: was the block-producer host among the recipients

// v32: 'да (7 из 7 попыток)' / 'нет (0 из 6 попыток)' / 'частично (3 из 7 попыток)' for the sends between two moments
function hedgeBpSummary(fromMs, toMs) {
  const a = hedgeSendLog.filter((e) => e.t >= fromMs && e.t <= toMs);
  if (!a.length) return 'нет отправок';
  const yes = a.filter((e) => e.bp).length;
  return `${yes === a.length ? 'да' : yes === 0 ? 'нет' : 'частично'} (${yes} из ${a.length} попыток)`;
}
// v35: the block-producer origin is remembered between runs (registry F85). Until the SDK itself talks to a producer
// (the first accepted send) the hedge used only the two public hosts; in the 01.12 run that cost the first 45 minutes.
// A stale origin is harmless: that host answers WRONG_PRODUCER and drops out of that one send only.
const BP_ORIGIN_KEY = 'nackl_bp_origin_v1';
const BP_ORIGIN_MAX_AGE_MS = 36 * 3600 * 1000;
const BP_ORIGIN_REFRESH_MS = 3600 * 1000;

function readStoredBpOrigin() {
  try {
    const raw = localStorage.getItem(BP_ORIGIN_KEY);
    if (!raw) return null;
    const v = JSON.parse(raw);
    if (!v || typeof v.origin !== 'string' || typeof v.t !== 'number') return null;
    const u = new URL(v.origin);
    if (u.protocol !== 'https:' || u.origin !== v.origin) return null;
    if (MINER_ENDPOINTS_ALL.some((pub) => new URL(pub).origin === u.origin)) return null;
    if (Date.now() - v.t > BP_ORIGIN_MAX_AGE_MS || v.t > Date.now() + 60000) return null;
    return { origin: u.origin, t: v.t };
  } catch {
    return null;
  }
}

function storeBpOrigin(origin) {
  try {
    localStorage.setItem(BP_ORIGIN_KEY, JSON.stringify({ origin, t: Date.now() }));
  } catch {
    // optional
  }
}

const storedBp = readStoredBpOrigin();
let hedgeBpOrigin = storedBp ? storedBp.origin : null; // producer origin: remembered from a previous run, then the one the SDK was last redirected to
let hedgeBpConfirmed = false; // true once the SDK itself has talked to a producer in this page
let bpStoredAt = storedBp ? storedBp.t : 0;

function bpOriginBanner() {
  if (!hedgeBpOrigin) return 'Хост продюсера: не известен, пока SDK его не назовёт (hedge идёт на mainnet и mainnet-cf).';
  const mins = storedBp ? Math.round((Date.now() - storedBp.t) / 60000) : 0;
  return (
    `Хост продюсера на старте: ${hedgeHostName(hedgeBpOrigin)}` +
    (hedgeBpConfirmed ? '.' : ` (запомнен ${mins} мин назад; если сменился, ответит WRONG_PRODUCER и выпадет из рассылки).`)
  );
}

function hedgeHostName(origin) {
  try {
    return new URL(origin).hostname.split('.')[0];
  } catch {
    return origin;
  }
}

// kind: ok | duplicate | tvm | redirect | token | fatal | busy
function hedgeClassify(status, text) {
  let json = null;
  try {
    json = JSON.parse(text);
  } catch {
    json = null;
  }
  const err = json && json.error;
  if (err && typeof err === 'object') {
    const code = String(err.code || '');
    if (code === 'DUPLICATE_MESSAGE') return { kind: 'duplicate', code };
    if (code === 'TVM_ERROR') return { kind: 'tvm', code };
    if (code === 'WRONG_PRODUCER' || code === 'THREAD_MISMATCH') return { kind: 'redirect', code };
    if (code === 'TOKEN_EXPIRED') return { kind: 'token', code };
    // v37: BAD_TOKEN comes from a stale remembered producer host (it does not know our token). It must not reach the SDK:
    // the SDK treats BAD_TOKEN as fatal and drops the whole session after one attempt (13.12 / 23.12 logs).
    if (code === 'BAD_TOKEN') return { kind: 'badtoken', code };
    if (code === 'QUEUE_OVERFLOW' || code === 'INTERNAL_ERROR') return { kind: 'busy', code };
    return { kind: status >= 500 || status === 429 ? 'busy' : 'fatal', code: code || 'HTTP' + status };
  }
  if (status === 429) return { kind: 'busy', code: '429' };
  if (status >= 500) return { kind: 'busy', code: 'HTTP' + status };
  if (status === 200 && json && typeof json === 'object') return { kind: 'ok', code: 'ok' };
  if (status === 200) return { kind: 'busy', code: 'not-json' };
  return { kind: 'fatal', code: 'HTTP' + status };
}

function hedgeSend(nativeFetch, request) {
  return new Promise((resolve, reject) => {
    const t0 = Date.now();
    const origUrl = new URL(request.url);
    const origOrigin = origUrl.origin;
    const publicOrigins = MINER_ENDPOINTS_ALL.map((u) => new URL(u).origin);
    if (!publicOrigins.includes(origOrigin)) {
      const changed = origOrigin !== hedgeBpOrigin;
      if (changed) {
        log(
          hedgeBpOrigin
            ? `Хост продюсера: ${hedgeHostName(hedgeBpOrigin)} → ${hedgeHostName(origOrigin)}${hedgeBpConfirmed ? '' : ' (запомненный не подошёл)'}.`
            : `Хост продюсера определён: ${hedgeHostName(origOrigin)}.`
        );
      }
      if (changed || !hedgeBpConfirmed || Date.now() - bpStoredAt > BP_ORIGIN_REFRESH_MS) {
        storeBpOrigin(origOrigin);
        bpStoredAt = Date.now();
      }
      hedgeBpOrigin = origOrigin;
      hedgeBpConfirmed = true;
    }
    const origins = [];
    for (const o of [origOrigin, ...publicOrigins, hedgeBpOrigin]) {
      if (o && !origins.includes(o)) origins.push(o);
    }
    hedgeSendLog.push({ t: t0, bp: origins.some((o) => !publicOrigins.includes(o)) }); // v32 (F205)
    if (hedgeSendLog.length > 400) hedgeSendLog.shift();
    const path = origUrl.pathname + origUrl.search;
    const headers = {};
    request.headers.forEach((v, k) => {
      headers[k] = v;
    });

    const stats = new Map(); // origin -> { tries, first, last }
    const candidates = []; // terminal answers { origin, kind, code, status, text }
    const controllers = [];
    let done = false;
    let capTimer = null;
    let msgId = '?';
    let badToken = null; // v37: last BAD_TOKEN answer (leg ends, never forwarded as such)

    const statLine = () =>
      origins
        .map((o) => {
          const st = stats.get(o) || { tries: 0 };
          return `${hedgeHostName(o)}:${st.tries}x ${st.first || '-'}>${st.last || '-'}`;
        })
        .join(' | ');

    const reply = (c, how) => {
      const resp = new Response(c.text, {
        status: c.status,
        headers: { 'content-type': 'application/json' },
      });
      resolve(resp);
      return how;
    };

    const finish = (action) => {
      if (done) return;
      done = true;
      clearTimeout(capTimer);
      for (const c of controllers) {
        try {
          c.abort();
        } catch {
          // ignore
        }
      }
      action();
    };

    const settle = (why) => {
      hedgeTotals.sends += 1;
      const pick = (kind) => candidates.find((c) => c.kind === kind);
      const chosen = pick('tvm') || pick('redirect') || pick('duplicate') || pick('token') || pick('fatal');
      const secs = ((Date.now() - t0) / 1000).toFixed(1);
      if (chosen) {
        if (chosen.kind === 'tvm') hedgeTotals.tvm += 1;
        if (chosen.kind === 'duplicate') hedgeTotals.duplicateOnly += 1;
        if (why === 'cap') hedgeTotals.cap += 1;
        else if (why === 'all-terminal') hedgeTotals.allTerminal += 1;
        log(`hedge ${msgId}: ${chosen.kind} (${chosen.code}) ${secs} с, ${why} [${statLine()}]`);
        reply(chosen);
        return;
      }
      // Only busy answers / network errors. Give the SDK a real node-style answer instead of letting its transport
      // retry loop (3 x) start another 55 s round: the SDK classifies QUEUE_OVERFLOW as ambiguous and backs off.
      const lastBusy = stats.lastBusy;
      if (lastBusy) {
        hedgeTotals.cap += 1;
        log(`hedge ${msgId}: busy (${lastBusy.code}) ${secs} с, ${why} [${statLine()}]`);
        reply({
          status: 200,
          text: JSON.stringify({
            result: null,
            error: {
              code: 'QUEUE_OVERFLOW',
              message: `hedged send: no host accepted in ${secs} s (last: ${lastBusy.code})`,
              data: null,
            },
          }),
        });
        return;
      }
      if (badToken) {
        // v37: nobody accepted and the only terminal answer was BAD_TOKEN: tell the SDK the token is no good (it fetches a new
        // one and retries) instead of a fatal that ends the session.
        hedgeTotals.cap += 1;
        log(`hedge ${msgId}: badtoken ${secs} с, ${why} [${statLine()}]`);
        reply({
          status: 200,
          text: JSON.stringify({
            result: null,
            error: { code: 'TOKEN_EXPIRED', message: 'hedged send: BAD_TOKEN from ' + hedgeHostName(badToken.origin), data: null },
          }),
        });
        return;
      }
      hedgeTotals.netFail += 1;
      log(`hedge ${msgId}: нет связи ни с одним хостом ${secs} с, ${why} [${statLine()}]`);
      reject(new TypeError('Failed to fetch'));
    };

    let body = null;
    request
      .clone()
      .text()
      .then((text) => {
        body = text;
        try {
          const arr = JSON.parse(text);
          msgId = String((arr && arr[0] && arr[0].id) || '?').slice(0, 8);
        } catch {
          // keep '?'
        }
        capTimer = setTimeout(() => finish(() => settle('cap')), HEDGE_CAP_MS);
        let live = origins.length;
        const hostEnded = () => {
          live -= 1;
          if (live === 0) finish(() => settle('all-terminal'));
        };
        for (const origin of origins) {
          (async () => {
            const st = { tries: 0, first: '', last: '' };
            stats.set(origin, st);
            let netStreak = 0;
            while (!done) {
              const ctl = new AbortController();
              controllers.push(ctl);
              let outcome;
              try {
                const resp = await nativeFetch(origin + path, {
                  method: 'POST',
                  headers,
                  body,
                  signal: ctl.signal,
                });
                const text = await resp.text();
                const c = hedgeClassify(resp.status, text);
                outcome = { ...c, status: resp.status, text, origin };
                netStreak = 0;
              } catch (e) {
                if (done) return;
                outcome = { kind: 'net', code: 'net', origin };
                netStreak += 1;
              }
              if (done) return;
              st.tries += 1;
              if (!st.first) st.first = outcome.code;
              st.last = outcome.code;
              if (outcome.kind === 'ok') {
                finish(() => {
                  hedgeTotals.sends += 1;
                  const h = hedgeHostName(origin);
                  hedgeTotals.ok[h] = (hedgeTotals.ok[h] || 0) + 1;
                  log(`hedge ${msgId}: ok via ${h} ${((Date.now() - t0) / 1000).toFixed(1)} с [${statLine()}]`);
                  reply(outcome);
                });
                return;
              }
              if (outcome.kind === 'tvm') {
                candidates.push(outcome);
                finish(() => settle('tvm'));
                return;
              }
              if (outcome.kind === 'badtoken') {
                badToken = outcome;
                hostEnded();
                return;
              }
              if (['duplicate', 'redirect', 'token', 'fatal'].includes(outcome.kind)) {
                candidates.push(outcome);
                hostEnded();
                return;
              }
              if (outcome.kind === 'busy') stats.lastBusy = outcome;
              const pause =
                outcome.code === '429'
                  ? HEDGE_RETRY_429_MS
                  : netStreak >= HEDGE_NET_STREAK
                    ? HEDGE_RETRY_NET_MS
                    : HEDGE_RETRY_MS;
              const until = Date.now() + pause + Math.random() * 250;
              while (!done && Date.now() < until) {
                await new Promise((r) => setTimeout(r, 100));
              }
            }
          })();
        }
      })
      .catch((e) => {
        finish(() => reject(e));
      });
  });
}

// v27: hedged GraphQL read (idempotent POST .../graphql), both public hosts in parallel.
function hedgeReadClassify(status, text) {
  let json = null;
  try {
    json = JSON.parse(text);
  } catch {
    json = null;
  }
  if (status === 429 || status >= 500) return 'busy';
  if (status === 200 && json && typeof json === 'object') return json.errors ? 'terminal' : 'ok';
  if (status === 200) return 'busy';
  return 'terminal';
}

function hedgeRead(nativeFetch, request) {
  return new Promise((resolve, reject) => {
    const t0 = Date.now();
    const origUrl = new URL(request.url);
    const publicOrigins = MINER_ENDPOINTS_ALL.map((u) => new URL(u).origin);
    const origins = [];
    for (const o of [origUrl.origin, ...publicOrigins]) {
      if (o && !origins.includes(o)) origins.push(o);
    }
    const path = origUrl.pathname + origUrl.search;
    const headers = {};
    request.headers.forEach((v, k) => {
      headers[k] = v;
    });
    const stats = new Map();
    const controllers = [];
    let terminal = null;
    let lastBusy = null;
    let done = false;
    let capTimer = null;
    let live = origins.length;
    let totalTries = 0;

    const statLine = () =>
      origins
        .map((o) => {
          const st = stats.get(o) || { tries: 0 };
          return `${hedgeHostName(o)}:${st.tries}x ${st.first || '-'}>${st.last || '-'}`;
        })
        .join(' | ');

    const finish = (action) => {
      if (done) return;
      done = true;
      clearTimeout(capTimer);
      for (const c of controllers) {
        try {
          c.abort();
        } catch {
          // ignore
        }
      }
      action();
    };

    const giveUp = (why) => {
      hedgeReadTotals.failed += 1;
      const secs = ((Date.now() - t0) / 1000).toFixed(1);
      const answer = terminal || lastBusy;
      log(`hedge-read: нет хорошего ответа ${secs} с, ${why}${answer ? ' (HTTP ' + answer.status + ')' : ''} [${statLine()}]`);
      if (answer) resolve(new Response(answer.text, { status: answer.status, headers: { 'content-type': 'application/json' } }));
      else reject(new TypeError('Failed to fetch'));
    };

    request
      .clone()
      .text()
      .then((body) => {
        hedgeReadTotals.calls += 1;
        capTimer = setTimeout(() => finish(() => giveUp('cap')), HEDGE_READ_CAP_MS);
        for (const origin of origins) {
          (async () => {
            const st = { tries: 0, first: '', last: '' };
            stats.set(origin, st);
            let netStreak = 0;
            while (!done) {
              const ctl = new AbortController();
              controllers.push(ctl);
              let outcome;
              try {
                const resp = await nativeFetch(origin + path, { method: 'POST', headers, body, signal: ctl.signal });
                const text = await resp.text();
                outcome = { kind: hedgeReadClassify(resp.status, text), status: resp.status, text, code: String(resp.status) };
                netStreak = 0;
              } catch {
                if (done) return;
                outcome = { kind: 'busy', code: 'net', net: true };
                netStreak += 1;
              }
              if (done) return;
              st.tries += 1;
              totalTries += 1;
              if (!st.first) st.first = outcome.code;
              st.last = outcome.code;
              if (outcome.kind === 'ok') {
                finish(() => {
                  const h = hedgeHostName(origin);
                  hedgeReadTotals.ok[h] = (hedgeReadTotals.ok[h] || 0) + 1;
                  if (totalTries > 1) hedgeReadTotals.retried += 1;
                  resolve(new Response(outcome.text, { status: outcome.status, headers: { 'content-type': 'application/json' } }));
                });
                return;
              }
              if (outcome.kind === 'terminal') {
                if (!terminal) terminal = outcome;
                live -= 1;
                if (live === 0) finish(() => giveUp('all-terminal'));
                return;
              }
              if (!outcome.net) lastBusy = outcome;
              const pause =
                outcome.code === '429' ? HEDGE_RETRY_429_MS : netStreak >= HEDGE_NET_STREAK ? HEDGE_RETRY_NET_MS : HEDGE_RETRY_MS;
              const until = Date.now() + pause + Math.random() * 250;
              while (!done && Date.now() < until) {
                await new Promise((r) => setTimeout(r, 100));
              }
            }
          })();
        }
      })
      .catch((e) => {
        finish(() => reject(e));
      });
  });
}

(function installHedgedFetch() {
  if (!HEDGE_ENABLED || window.__nacklHedgeInstalled) return;
  window.__nacklHedgeInstalled = true;
  const nativeFetch = window.fetch.bind(window);
  window.fetch = function (input, init) {
    try {
      if (
        input instanceof Request &&
        input.method === 'POST' &&
        /\/v2\/messages\/?$/.test(new URL(input.url).pathname)
      ) {
        return hedgeSend(nativeFetch, input);
      }
      if (input instanceof Request && input.method === 'POST' && /\/graphql\/?$/.test(new URL(input.url).pathname)) {
        return hedgeRead(nativeFetch, input);
      }
    } catch (e) {
      console.log('hedge: wrapper skipped: ' + ((e && e.message) || e));
    }
    return nativeFetch(input, init);
  };
})();

function logHedge() {
  if (!HEDGE_ENABLED) return;
  const t = hedgeTotals;
  const okParts = Object.entries(t.ok)
    .map(([h, n]) => `${h} ${n}`)
    .join(', ');
  log(
    `hedge итого: отправок ${t.sends}; ok по хостам: ${okParts || '—'}; ` +
      `TVM_ERROR ${t.tvm}; только duplicate ${t.duplicateOnly}; потолок/все хосты закончили ${t.cap}/${t.allTerminal}; без связи ${t.netFail}`
  );
  const r = hedgeReadTotals;
  const rOk = Object.entries(r.ok)
    .map(([h, n]) => `${h} ${n}`)
    .join(', ');
  log(`hedge чтения: вызовов ${r.calls}; ok по хостам: ${rOk || '—'}; из них с повторами ${r.retried}; без ответа ${r.failed}`);
}

// The contract rejected the message itself (compute phase, exit code 402 =
// ERR_NOT_OWNER): the key we sign with is not the owner key stored on-chain
// for this app. A bare includes('402') would also fire on "402" inside hashes
// of unrelated errors, so only the exit_code field (or the name) counts.
function isNotOwnerError(text) {
  return /NOT_OWNER/i.test(text) || /exit_code\D{0,16}402(?!\d)/i.test(text);
}

function hintIfNotOwner(message) {
  if (!message) return;
  const text = String(message);
  if (!isNotOwnerError(text)) return;
  state.notOwnerStreak = (state.notOwnerStreak || 0) + 1;
  if (state.notOwnerStreak < 3) {
    log(
      `⚠️ Контракт отклонил сообщение: ERR_NOT_OWNER (402), подряд: ${state.notOwnerStreak}/3. ` +
        'Если это повторится, ключ в блокчейне не совпадает с сохранённым.'
    );
    return;
  }
  // stop burning taps on a key that the contract keeps rejecting
  state.autoContinueRounds = false;
  log(
    '🛑 ERR_NOT_OWNER (402) три раза: контракт принимает сообщения, но отклоняет нашу подпись — ' +
      'ключ в блокчейне не совпадает с сохранённым. Майнинг остановлен. Нажми «Забыть кошелёк и ' +
      'переподключить заново» и подтверди ключ в AN Wallet (приложение ждёт его до 15 минут).'
  );
}

// The start() callback may deliver either a JSON string or an already
// parsed object, depending on the build. Handle both safely.
function parseMinerEvent(raw) {
  if (!raw) return null;
  if (typeof raw === 'string') {
    try {
      return JSON.parse(raw);
    } catch (e) {
      log('Не удалось распарсить событие майнера: ' + e.message);
      return null;
    }
  }
  return raw;
}

// A network/queue error we should transparently retry, rather than
// surface as a hard failure.
function isTransientNetworkError(message) {
  // Besides queue-full / fetch failures: the gateway could not hand the message to the Block
  // Producer ("redirection to the Block Producer has failed ... client error (Connect)",
  // INTERNAL_ERROR), a saturated GraphQL pool, and DUPLICATE_MESSAGE (the node already has this
  // exact message, e.g. the stale-session cancel went through earlier). These ended mining at 17/100 and 3/100.
  return /message queue is full|QUEUE_OVERFLOW|failed to fetch|timeout|redirection to the Block Producer|client error \(Connect\)|INTERNAL_ERROR|pool timed out|DUPLICATE_MESSAGE/i.test(
    message || ''
  );
}

// The SDK wraps node errors in very long debug strings; keep the log readable.
function shortError(message) {
  const text = String(message || '');
  // Gateway (Block Manager) could not hand the message to the Block Producer: keep the whole
  // reason, the interesting part is at the end of the long wrapper string.
  const redir = text.search(/redirection to the Block Producer/i);
  if (redir >= 0) return 'BM→BP: ' + text.slice(redir, redir + 450);
  if (/QUEUE_OVERFLOW|message queue is full/i.test(text)) {
    const stage = /Cancel stale session data/i.test(text) ? ' (при очистке зависшей сессии)' : '';
    return 'QUEUE_OVERFLOW (621): очередь сообщений ноды переполнена' + stage;
  }
  if (/failed to fetch/i.test(text)) {
    const code = /code:\s*(\d+)/i.exec(text);
    return (
      'Failed to fetch' +
      (code ? ` (код ${code[1]})` : '') +
      ': запрос к GraphQL-эндпоинту не дошёл (сеть / VPN / эндпоинт недоступен)'
    );
  }
  return text.length > 220 ? text.slice(0, 220) + '…' : text;
}

// One-shot reachability check of the GraphQL endpoint, to tell a network
// problem apart from a node-side error when the SDK reports "Failed to fetch".
async function probeEndpoint() {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 10_000);
  try {
    const t0 = Date.now();
    const res = await fetch(GRAPHQL_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query: '{__typename}' }),
      signal: controller.signal,
    });
    log(`Проверка эндпоинта: HTTP ${res.status} за ${Date.now() - t0} мс.`);
  } catch (e) {
    log(
      'Проверка эндпоинта: запрос не дошёл (' +
        (e.name === 'AbortError' ? 'таймаут 10 с' : e.message || e) +
        ') — проблема сети/VPN/CORS или эндпоинт недоступен.'
    );
  } finally {
    clearTimeout(timer);
  }
}

// ---------------------------------------------------------------------
// App state
// ---------------------------------------------------------------------

const state = {
  wasmReady: false,
  connected: false,
  mining: false,
  minerAddress: null,
  miningPublic: null,
  miningSecret: null,
  miner: null,
  tapCount: 0,
  networkTapsSent: 0,
  pendingWalletName: null,
  pendingKeys: null,
  currentRound: 0,
  tapsThisRound: 0,
  autoContinueRounds: false,
  pendingTaps: [],
  lastTapNetworkTime: 0,
  nextTapGapMs: TAP_INTERVAL_MS,
  notOwnerStreak: 0,
  keyOk: null,
  keyWarned: false,
  endpointProbed: false,
  failedTaps: 0,
  fullRounds: 0,
  tapCap: MAX_TAPS_PER_ROUND,
  computing: false, // the CURRENT session's worker is mining right now (taps are accepted)
  sessionDone: null, // resolves the wait in launchSession()
  lastLaunchAt: 0,
  lastAcceptedAt: 0,
  lastRewardAt: 0,
  // credited-sessions tracking for the current run (from the chain's tap_sum)
  tapBase: null, // tap_sum at run start (null = not read yet)
  tapLast: 0, // last tap_sum seen
  tapCredited: 0, // taps credited since the baseline (reset-aware)
  creditEvents: 0, // v31: number of credit events (rises of tap_sum) since the baseline
  abortStreak: 0, // v31: sessions killed before mining, in a row
  exportsLogged: false, // v32: SDK exports listed (once per page load)
  tapEvents: [], // v32: credit events {t, d} (every rise of tap_sum) of this run, for the verdict by interval
  acceptedTaps: 0, // v32: taps of the sessions accepted in this run (for the reconciliation line)
  queueWarned: false, // v32: tap-queue warning shown
  lastFailProbeAt: 0, // v32: last commit_data probe after a failed root
  balanceLast: null, // v31: last balance (BigInt, raw units) the probe found
  fullDataLogged: false, // v31: get_miner_data full answer printed in this run
  acceptedEvents: 0, // session_accepted events seen in this run
  stoppedAt: 0,
  // v21 measurement (does not influence behaviour)
  fates: {}, // outcome counters per run, from SDK events
  reads: { ok: 0, fail: 0 }, // get_miner_data reads done by the app, per run
  rootDelivered: 0, // submit_session_root events without error, per run
  // v22 measurement (does not influence behaviour)
  startStateLogged: false, // commit_data probe at run start done for this run
  // v24 measurement (does not influence behaviour)
  ledger: {}, // per session: launchAt, endAt, taps, rootAt, proofAt, acceptedAt, proofIds
};

function minerIsBusy() {
  try {
    return !!state.miner && !state.miner.can_start();
  } catch {
    return false;
  }
}

// ---------------------------------------------------------------------
// Measurement helpers (read-only: they never change what the app does)
// ---------------------------------------------------------------------

// v22: countFate(key, hour) also adds the outcome to the hourly table, in the hour the session was launched.
function countFate(key, hour) {
  state.fates[key] = (state.fates[key] || 0) + 1;
  if (hour !== undefined) bumpHour(hour, key);
}

const FATE_LABELS = [
  ['session_accepted', 'принята'],
  ['session_rejected', 'отклонена'],
  ['root_ok', 'root доставлен'],
  ['root_fail', 'root не доставлен'],
  ['proof_ok', 'proof доставлен'],
  ['proof_fail', 'proof не доставлен'],
  ['preflight_failed', 'preflight_failed'],
  ['complexity_unknown', 'complexity_unknown'],
  ['stale_commit_cancelled_ok', 'stale cancel принят'],
  ['stale_commit_cancelled_fail', 'stale cancel не принят'],
  ['stale_commit_uncancellable', 'stale_commit_uncancellable'],
];

function fatesSummary() {
  const parts = [];
  for (const [key, label] of FATE_LABELS) {
    if (state.fates[key]) parts.push(`${label}: ${state.fates[key]}`);
  }
  return parts.length ? parts.join('; ') : 'пока нет событий';
}

function readsSummary() {
  const total = state.reads.ok + state.reads.fail;
  if (!total) return 'чтений аккаунта: 0';
  return (
    `чтений аккаунта (get_miner_data): ${total}, неудачных ${state.reads.fail} ` +
    `(${Math.round((state.reads.fail / total) * 100)}%)`
  );
}

function networkInfo() {
  try {
    const c = globalThis.navigator && (navigator.connection || navigator.mozConnection || navigator.webkitConnection);
    if (!c) return 'тип сети: WebView не сообщает (navigator.connection нет)';
    const parts = [];
    if (c.type) parts.push('type=' + c.type);
    if (c.effectiveType) parts.push('effectiveType=' + c.effectiveType);
    if (Number.isFinite(c.rtt)) parts.push('rtt=' + c.rtt + ' мс');
    if (Number.isFinite(c.downlink)) parts.push('downlink=' + c.downlink + ' Мбит/с');
    if (c.saveData) parts.push('saveData');
    return 'тип сети: ' + (parts.join(', ') || 'нет данных');
  } catch {
    return 'тип сети: ошибка чтения';
  }
}

function renderTapCount() {
  ui.tapCount.textContent =
    `${state.networkTapsSent || 0} (сессия ${state.currentRound}: ` +
    `${state.tapsThisRound}/${state.tapCap}, в очереди: ${(state.pendingTaps || []).length})` +
    ` · root доставлен: ${state.rootDelivered}`;
}

// ---------------------------------------------------------------------
// v22: hourly table of all session outcomes (F67). Key = UTC hour the session was launched in.
// Keys of each hour: started + the same outcome keys as the per-run counter (countFate).
// ---------------------------------------------------------------------

function loadFates() {
  try {
    const raw = localStorage.getItem(FATES_KEY);
    const parsed = raw ? JSON.parse(raw) : null;
    return parsed && parsed.byHour ? parsed : { byHour: {} };
  } catch {
    return { byHour: {} };
  }
}

function bumpHour(hour, key) {
  try {
    const f = loadFates();
    const h = String(Number.isFinite(hour) ? hour : new Date().getUTCHours());
    if (!f.byHour[h]) f.byHour[h] = {};
    f.byHour[h][key] = (f.byHour[h][key] || 0) + 1;
    localStorage.setItem(FATES_KEY, JSON.stringify(f));
  } catch {
    // a tally is never worth breaking mining for
  }
}

function hourlyLines() {
  const f = loadFates();
  return Object.keys(f.byHour)
    .map(Number)
    .sort((a, b) => a - b)
    .map((h) => {
      const v = f.byHour[h] || {};
      const n = (k) => v[k] || 0;
      const rootAll = n('root_ok') + n('root_fail');
      const proofAll = n('proof_ok') + n('proof_fail');
      return (
        `${String(h).padStart(2, '0')}:00 UTC — запущено ${n('started')} · ` +
        `root ${n('root_ok')}/${rootAll} · proof ${n('proof_ok')}/${proofAll} · ` +
        `принято ${n('session_accepted')} · отклонено ${n('session_rejected')} · ` +
        `preflight ${n('preflight_failed')} · complexity ${n('complexity_unknown')} · ` +
        `stale ${n('stale_commit_uncancellable')}`
      );
    });
}

// the log shows the newest line on top: print the hours in reverse, then the header
function logHourly() {
  const lines = hourlyLines();
  if (!lines.length) {
    log('Исходы по часам запуска (UTC): пока нет данных.');
    return;
  }
  for (let i = lines.length - 1; i >= 0; i--) log(lines[i]);
  log('Исходы по часам запуска, все прогоны (root x/y = доставлен / были попытки):');
}

// ---------------------------------------------------------------------
// v22: commit_data probe. A commit left on the contract by an earlier session is what makes the next start
// go into the cancel loop (F61); reading it before the first session shows it before the loop, not after.
// A read only (get_session_state), never awaited by the loop.
// ---------------------------------------------------------------------

async function logContractState(tag) {
  if (!state.miner || typeof state.miner.get_session_state !== 'function') return;
  try {
    let st = await state.miner.get_session_state();
    if (typeof st === 'string') {
      try {
        st = JSON.parse(st);
      } catch {
        // keep the string
      }
    }
    const cd = st && st.commit_data;
    const text =
      cd === undefined || cd === null
        ? 'поля нет'
        : `${JSON.stringify(String(cd)).slice(0, 34)} (длина ${String(cd).length})`;
    log(`Контракт (${tag}): commit_data = ${text}.`);
  } catch (e) {
    log(`Контракт (${tag}): чтение не удалось — ${shortError((e && e.message) || e)}`);
  }
}

// ---------------------------------------------------------------------
// Credited sessions (from the chain's own tap_sum, not from "taps sent")
// ---------------------------------------------------------------------

function creditedSessions() {
  // v31 (F185): credit events, not taps / 70 (v30 gave 26 for 30 credited sessions)
  return state.creditEvents;
}

function renderCredited() {
  if (state.tapBase === null) {
    creditedEl.textContent = state.mining
      ? 'Зачтено сессий: считаю базу tap_sum…'
      : 'Зачтено сессий: — (запусти майнинг)';
    return;
  }
  creditedEl.textContent =
    `Зачтено сессий: ${creditedSessions()} из ${state.currentRound} запущено · ` +
    `Δtap_sum ${state.tapCredited} (tap_sum ${state.tapLast}) · принято по событиям SDK: ${state.acceptedEvents}`;
}

// v32 (F226): taps of the sessions accepted in this run against the growth of tap_sum. A per-session verdict can move a
// credit to a neighbour; the sum cannot.
function logCreditReconcile() {
  try {
    if (state.tapBase === null) return;
    const diff = state.tapCredited - state.acceptedTaps;
    log(
      `Сверка прогона: тапов в принятых сессиях ${state.acceptedTaps} (${state.acceptedEvents} сессий), Δtap_sum ${state.tapCredited}, ` +
        `разница ${diff > 0 ? '+' : ''}${diff} (минус: тапы принятых сессий не зачтены; плюс: зачтено сверх принятых).`
    );
  } catch {
    // a log line is never worth breaking mining for
  }
}

// v32 (F202): the queue is drained by the sessions and refilled only by playing «Новое поле» (about 30 taps a field).
function warnTapQueue() {
  try {
    const n = (state.pendingTaps && state.pendingTaps.length) || 0;
    const sessions = Math.floor(n / MAX_TAPS_PER_ROUND);
    if (sessions >= TAP_QUEUE_WARN_SESSIONS) {
      state.queueWarned = false;
      return;
    }
    if (state.queueWarned) return;
    state.queueWarned = true;
    log(
      `⚠️ Очередь тапов ${n}: хватит на ${sessions} сессий (порог ${TAP_QUEUE_WARN_SESSIONS}). Когда она кончится, майнинг встанет на «Очередь тапов пуста»; ` +
        'пополнить можно игрой в «Новое поле».'
    );
  } catch {
    // a log line is never worth breaking mining for
  }
}

// ---------------------------------------------------------------------
// v31: balance / reward diagnostics (read only, never awaited by the mining loop)
// ---------------------------------------------------------------------

function safeJson(v, max) {
  try {
    return JSON.stringify(v, (k, x) => (typeof x === 'bigint' ? x.toString() + 'n' : x)).slice(0, max);
  } catch (e) {
    return '[не сериализуется: ' + ((e && e.message) || e) + ']';
  }
}

// v32 (F196): get_miner_data returns a wasm-bindgen object, JSON.stringify of it gives only {"__wbg_ptr":N}. Its fields
// are getters on the prototype: read each one (a bare getter can throw), and only list the method names, never call them.
function minerDataFields(data) {
  const fields = {};
  const methods = [];
  try {
    const proto = Object.getPrototypeOf(data);
    for (const name of Object.getOwnPropertyNames(proto)) {
      if (name === 'constructor' || name === 'free' || name.startsWith('__')) continue;
      const desc = Object.getOwnPropertyDescriptor(proto, name);
      if (desc && typeof desc.get === 'function') {
        try {
          fields[name] = data[name];
        } catch (e) {
          fields[name] = '[ошибка: ' + ((e && e.message) || e) + ']';
        }
      } else if (desc && typeof desc.value === 'function') {
        methods.push(name);
      }
    }
  } catch {
    // keep what was read
  }
  return { fields, methods };
}

function logMinerDataFields(data, tag) {
  if (tag === 'база прогона') {
    if (state.fullDataLogged) return;
    state.fullDataLogged = true;
  }
  const r = minerDataFields(data);
  log(`get_miner_data, поля (${tag}): ${safeJson(r.fields, 1500)}; методы (не вызывал): ${r.methods.join(', ') || '—'}`);
}

async function gqlProbe(label, query, opts) {
  const quiet = !!(opts && opts.quiet);
  const max = (opts && opts.max) || 700;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), BALANCE_PROBE_TIMEOUT_MS);
  try {
    const t0 = Date.now();
    const res = await fetch(GRAPHQL_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query }),
      signal: controller.signal,
    });
    const text = await res.text();
    if (!quiet) log(`Баланс-проба ${label}: HTTP ${res.status} за ${Date.now() - t0} мс: ${text.slice(0, max)}`);
    try {
      return JSON.parse(text);
    } catch {
      if (quiet) log(`Баланс-проба ${label}: ответ не JSON (HTTP ${res.status}): ${text.slice(0, 200)}`);
      return null;
    }
  } catch (e) {
    log(`Баланс-проба ${label}: запрос не дошёл (${e.name === 'AbortError' ? 'таймаут ' + secs(BALANCE_PROBE_TIMEOUT_MS) + ' с' : (e && e.message) || e}).`);
    return null;
  } finally {
    clearTimeout(timer);
  }
}

// v32: the first field called balance, anywhere in the answer, that holds a number (decimal or 0x hex) as a string
function findBalance(node, depth) {
  try {
    if (!node || typeof node !== 'object' || (depth || 0) > 6) return null;
    for (const k of Object.keys(node)) {
      const v = node[k];
      if (k === 'balance' && typeof v === 'string' && /^(0x[0-9a-fA-F]+|[0-9]+)$/.test(v)) return BigInt(v);
      const r = findBalance(v, (depth || 0) + 1);
      if (r !== null) return r;
    }
  } catch {
    // not a number
  }
  return null;
}

function formatUnits(raw) {
  // raw units assumed to be 1e-9; the assumption is not confirmed, the UI says so
  const whole = raw / 1000000000n;
  const frac = (raw % 1000000000n).toString().padStart(9, '0').slice(0, 4);
  return `${whole}.${frac}`;
}

// v32 (F195, F223): names exported by the loaded SDK module, nothing is called. goblingames reads its balance with an
// SDK method; if this SDK has one, its name shows in the «Совпадения» line.
function logSdkExports() {
  if (state.exportsLogged || !sdkMod) return;
  state.exportsLogged = true;
  try {
    const fns = [];
    const classes = [];
    for (const k of Object.keys(sdkMod)) {
      const v = sdkMod[k];
      if (k.startsWith('__') || typeof v !== 'function') continue;
      (/^class\b/.test(Function.prototype.toString.call(v)) ? classes : fns).push(k);
    }
    log(`SDK экспорты: функции ${fns.join(', ') || '—'}; классы ${classes.join(', ') || '—'}.`);
    const all = [...fns];
    for (const c of classes) {
      const own = Object.getOwnPropertyNames(sdkMod[c].prototype || {}).filter((n) => n !== 'constructor' && !n.startsWith('__'));
      const stat = Object.getOwnPropertyNames(sdkMod[c]).filter((n) => {
        if (['length', 'name', 'prototype'].includes(n) || n.startsWith('__')) return false;
        const d = Object.getOwnPropertyDescriptor(sdkMod[c], n);
        return d && typeof d.value === 'function';
      });
      log(`SDK класс ${c}: методы и поля ${own.join(', ') || '—'}; статические ${stat.join(', ') || '—'}.`.slice(0, 1800));
      all.push(...own.map((n) => c + '.' + n), ...stat.map((n) => c + '.' + n));
    }
    log(`SDK, совпадения balance|reward|account|wallet: ${all.filter((n) => /balance|reward|account|wallet/i.test(n)).join(', ') || 'нет'}.`);
  } catch (e) {
    log('SDK экспорты: ' + ((e && e.message) || e));
  }
}

const TYPE_REF = 'kind name ofType { kind name ofType { kind name ofType { kind name } } }';

function typeStr(t) {
  if (!t) return '?';
  if (t.kind === 'NON_NULL') return typeStr(t.ofType) + '!';
  if (t.kind === 'LIST') return '[' + typeStr(t.ofType) + ']';
  return t.name || '?';
}

function baseTypeName(t) {
  let x = t;
  while (x && !x.name && x.ofType) x = x.ofType;
  return (x && x.name) || null;
}

function fieldLine(f) {
  const args = f.args && f.args.length ? '(' + f.args.map((a) => a.name + ': ' + typeStr(a.type)).join(', ') + ')' : '';
  return f.name + args + ': ' + typeStr(f.type);
}

async function gqlTypeFields(name) {
  const r = await gqlProbe('схема ' + name, `{ __type(name: "${name}") { fields { name args { name type { ${TYPE_REF} } } type { ${TYPE_REF} } } } }`, { quiet: true });
  return (r && r.data && r.data.__type && r.data.__type.fields) || null;
}

// v32 (F195): what blockchain.account takes and returns, found from the schema, then where its balance field is.
// Once per page load (only a read schema is kept), and only from the status button. Returns the path to wrap «balance» in:
// '' or 'info'; null when the schema could not be read.
async function introspectBalancePath() {
  const q = await gqlTypeFields('BlockchainQuery');
  if (!q) {
    log('Схема BlockchainQuery: нет ответа, повторю при следующем нажатии.');
    return null;
  }
  const acc = q.find((f) => f.name === 'account');
  log('Схема BlockchainQuery.account: ' + (acc ? fieldLine(acc) : 'не найдено'));
  const t1 = acc && baseTypeName(acc.type);
  const f1 = t1 ? await gqlTypeFields(t1) : null;
  if (f1) log(`Схема ${t1}: ${f1.map(fieldLine).join('; ')}`.slice(0, 1400));
  if (f1 && f1.some((f) => f.name === 'balance')) return '';
  const info = f1 && f1.find((f) => f.name === 'info');
  const t2 = info && baseTypeName(info.type);
  const f2 = t2 ? await gqlTypeFields(t2) : null;
  if (f2) log(`Схема ${t2}: ${f2.map(fieldLine).join('; ')}`.slice(0, 1400));
  return 'info';
}

let balanceProbing = false;
async function probeBalance(tag) {
  if (!PROBES_ENABLED) {
    log(`Баланс-проба (${tag}): выключена (PROBES_ENABLED = false).`);
    return;
  }
  if (balanceProbing || !state.minerAddress) return;
  balanceProbing = true;
  try {
    const bare = String(state.minerAddress).replace(/^0:/, '');
    log(`Баланс-проба (${tag}): запрашиваю balance аккаунта майнера (account_id и dapp_id по схеме, F195).`);
    if (state.balancePath === undefined) {
      const p = await introspectBalancePath();
      if (p !== null) state.balancePath = p;
    }
    const path = state.balancePath === undefined ? 'info' : state.balancePath;
    const wrap = (inner) => (path ? `${path} { ${inner} }` : inner);
    const dapp1 = '0'.repeat(63) + '1'; // dapp_id of the miner in every KitError
    let bal = null;
    outer: for (const dapp of ['0x' + dapp1, dapp1, APP_ID]) {
      for (const acc of ['0:' + bare, bare]) {
        bal = findBalance(
          await gqlProbe(`B account_id=${acc === bare ? 'без 0:' : 'с 0:'} dapp_id=${dapp === APP_ID ? 'APP_ID' : dapp.startsWith('0x') ? '0x…01' : '…01'}`,
            `{ blockchain { account(account_id: "${acc}", dapp_id: "${dapp}") { ${wrap('balance')} } } }`)
        );
        if (bal !== null) break outer;
      }
    }
    if (bal !== null) {
      const prev = state.balanceLast;
      state.balanceLast = bal;
      const text = formatUnits(bal);
      if (balanceEl) {
        balanceEl.textContent = `${text} (поле balance аккаунта; единицы и что это NACKL не подтверждены)`;
        try {
          if (balanceEl.previousElementSibling) balanceEl.previousElementSibling.textContent = 'Баланс аккаунта';
        } catch {
          // cosmetic only
        }
      }
      log(
        `Баланс-проба (${tag}): balance=${bal.toString()} (≈ ${text} при 1e9). ` +
          (prev === null ? 'Первое чтение в этой странице.' : `Δ с прошлого чтения: ${(bal - prev).toString()}.`)
      );
    } else {
      log(`Баланс-проба (${tag}): число balance не найдено ни в одном из вариантов, смотри схему и сырые ответы выше.`);
    }
  } catch (e) {
    log('Баланс-проба: ' + ((e && e.message) || e));
  } finally {
    balanceProbing = false;
  }
}

// v33: NACKL of the owner wallet, where mining rewards arrive (third-party wallet bot screenshot, registry F81, F82).
// Read only by the status button. The wallet name is checked against the stored miner address first, and every step
// is logged, so a wrong name or a wrong method shows up in the log instead of a wrong number on the screen.
let walletReading = false;
let walletCache = null; // { name, address, ep, w }

function normAddr(a) {
  return String(a || '').replace(/^0:/, '').toLowerCase();
}

function parseTxTime(v) {
  const s = String(v);
  if (/^\d+$/.test(s)) {
    const n = Number(s);
    return n < 1e12 ? n * 1000 : n;
  }
  const t = Date.parse(s);
  return Number.isNaN(t) ? null : t;
}

function fmtNackl(raw) {
  try {
    return formatUnits(BigInt(raw));
  } catch {
    return String(raw);
  }
}

// v34: wallet check shared by the status button and the rewards poll. The name is verified against the stored miner
// address first; one init at a time.
let walletInit = null;
async function ensureWallet(tag) {
  const name = (localStorage.getItem(WALLET_NAME_KEY) || WALLET_NAME_DEFAULT).trim();
  if (walletCache && walletCache.name === name) return walletCache;
  if (!state.minerAddress) return null;
  if (walletInit) return walletInit;
  walletInit = (async () => {
    try {
      walletCache = null;
      log(`Кошелёк (${tag}): проверяю имя «${name}» по адресу майнера.`);
      const own = await get_miner_address_by_wallet_name({ client_config: CLIENT_CONFIG, wallet_name: name });
      if (normAddr(own) !== normAddr(state.minerAddress)) {
        log(`Кошелёк: имя «${name}» даёт адрес майнера ${own}, не наш ${state.minerAddress}. Чтение отменено.`);
        return null;
      }
      let found = null;
      for (const ep of [[GRAPHQL_URL], ['mainnet.ackinacki.org'], MINER_ENDPOINTS_ALL]) {
        try {
          const w = new Wallet(ep, null, MINER_ENDPOINTS_ALL[0], APP_ID);
          const d = await w.get_multifactor_data_by_name(name);
          if (d && d.address) {
            found = { name, address: d.address, ep, w };
            break;
          }
          log(`Кошелёк: endpoints ${JSON.stringify(ep)}: адрес мультифактора не получен.`);
        } catch (e) {
          log(`Кошелёк: endpoints ${JSON.stringify(ep)}: ${(e && e.message) || e}`);
        }
      }
      if (!found) {
        log('Кошелёк: адрес мультифактора не получен ни с одним вариантом endpoints. Чтение отменено.');
        return null;
      }
      walletCache = found;
      log(`Кошелёк: имя подтверждено, адрес мультифактора ${found.address} (endpoints ${JSON.stringify(found.ep)}).`);
      return found;
    } catch (e) {
      log('Кошелёк: ' + ((e && e.message) || e));
      return null;
    } finally {
      walletInit = null;
    }
  })();
  return walletInit;
}

async function readWalletNackl(tag) {
  if (walletReading || !state.minerAddress) return;
  walletReading = true;
  try {
    const wc = await ensureWallet(tag);
    if (!wc) return;
    const name = wc.name;
    const { address, ep, w } = walletCache;
    let nackl = null;
    try {
      const b = await multisig_balances({ endpoints: ep, address });
      log('Кошелёк: multisig_balances = ' + JSON.stringify(b));
      if (b && b[1] !== undefined) nackl = BigInt(b[1]);
    } catch (e) {
      log('Кошелёк: multisig_balances: ' + ((e && e.message) || e));
    }
    try {
      const nb = await w.get_multifactor_balances({ multifactor_address: address });
      log('Кошелёк: ecc = ' + JSON.stringify(nb.ecc) + ', popitgame = ' + JSON.stringify(nb.popitgame));
      if (nackl === null && nb.ecc && nb.ecc[1] !== undefined) nackl = BigInt(nb.ecc[1]);
      // v33b: which of the two balances grows after accepted sessions (registry F83)
      if (nb.popitgame && nb.popitgame[1] !== undefined) {
        const pg = BigInt(nb.popitgame[1]);
        const pgPrev = state.popitNacklLast;
        state.popitNacklLast = pg;
        log(
          `Кошелёк: popitgame NACKL = ${pg.toString()} (≈ ${formatUnits(pg)} при 1e9). ` +
            (pgPrev === undefined ? 'Первое чтение в этой странице.' : `Δ с прошлого чтения: ${(pg - pgPrev).toString()}.`)
        );
      }
    } catch (e) {
      log('Кошелёк: get_multifactor_balances: ' + ((e && e.message) || e));
    }
    if (nackl !== null) {
      const prev = state.walletNacklLast;
      state.walletNacklLast = nackl;
      log(
        `Кошелёк: NACKL = ${nackl.toString()} (≈ ${formatUnits(nackl)} при 1e9). ` +
          (prev === undefined ? 'Первое чтение в этой странице.' : `Δ с прошлого чтения: ${(nackl - prev).toString()}.`)
      );
    }
    try {
      const h = await w.get_history({ multifactor_address: address, token_id: '1', page_size: 40 });
      const rows = Array.from(h.data || []);
      log(`Кошелёк: история NACKL, записей ${rows.length}, следующая страница: ${h.has_next_page}.`);
      const now = Date.now();
      const hours = [3, 6, 24];
      const sums = hours.map(() => 0n);
      const cnts = hours.map(() => 0);
      rows.forEach((r, i) => {
        let val = 0n;
        try {
          val = BigInt(r.value);
        } catch {
          // keep 0n
        }
        const t = parseTxTime(r.created_at);
        if (i < 25) log(`  ${r.created_at} | ${r.tx_type} | ${r.src_name === undefined ? '-' : r.src_name} | ${fmtNackl(r.value)}`);
        if (t !== null) {
          hours.forEach((hh, k) => {
            if (now - t <= hh * 3600 * 1000) {
              sums[k] += val;
              cnts[k] += 1;
            }
          });
        }
      });
      log('Кошелёк: сумма записей ' + hours.map((hh, k) => `за ${hh} ч ${formatUnits(sums[k])} (${cnts[k]} шт.)`).join('; ') + '.');
    } catch (e) {
      log('Кошелёк: get_history: ' + ((e && e.message) || e));
    }
  } catch (e) {
    log('Кошелёк: ' + ((e && e.message) || e));
  } finally {
    walletReading = false;
  }
}

// v34: NACKL payouts of this run on the page with a count-up effect (owner request 30.11). Source: Wallet.get_history
// (token_id 1, records of type Mining), the same records a third-party wallet bot shows (registry F83). The sum is
// recomputed from scratch on every poll, so a missed poll or a late payout fixes itself on the next one. The poll runs
// every REWARD_POLL_MS while mining, 25 s after an accepted session, and REWARD_TAIL_MS after the stop (late payouts).
const REWARD_POLL_MS = 60000;
const REWARD_TAIL_MS = 10 * 60000;
const REWARD_MAX_PAGES = 6;
const REWARD_ANIM_MS = 1800;
let rewardStartMs = null;
let rewardTimer = null;
let rewardStopAt = null;
let rewardPolling = false;
let rewardShown = 0;
let rewardCount = 0;
let rewardAnimId = null;
let rewardFails = 0;
let rewardSoonTimer = null;

function renderRewards(note) {
  const el = document.getElementById('balance');
  if (!el) return;
  try {
    if (el.previousElementSibling) el.previousElementSibling.textContent = 'Начислено за прогон';
  } catch {
    // cosmetic only
  }
  el.textContent = `+${rewardShown.toFixed(4)} NACKL · выплат: ${rewardCount}${note ? ' · ' + note : ''}`;
}

function animateRewards(target) {
  const from = rewardShown;
  if (Math.abs(target - from) < 0.00005) {
    rewardShown = target;
    renderRewards();
    return;
  }
  if (rewardAnimId) cancelAnimationFrame(rewardAnimId);
  const t0 = performance.now();
  const step = (now) => {
    const k = Math.min(1, (now - t0) / REWARD_ANIM_MS);
    const ease = 1 - Math.pow(1 - k, 3);
    rewardShown = from + (target - from) * ease;
    renderRewards();
    if (k < 1) {
      rewardAnimId = requestAnimationFrame(step);
    } else {
      rewardShown = target;
      rewardAnimId = null;
      renderRewards();
    }
  };
  rewardAnimId = requestAnimationFrame(step);
}

async function pollRewards(tag) {
  if (rewardPolling || rewardStartMs === null) return;
  rewardPolling = true;
  try {
    const wc = await ensureWallet(tag);
    if (!wc) {
      if (!rewardAnimId) renderRewards('кошелёк не подтверждён, см. лог');
      return;
    }
    let sum = 0n;
    let count = 0;
    let cursor;
    let miningCursor;
    for (let page = 0; page < REWARD_MAX_PAGES; page++) {
      const params = { multifactor_address: wc.address, token_id: '1', page_size: 40 };
      if (cursor) params.cursor = cursor;
      if (miningCursor) params.mining_cursor = miningCursor;
      const h = await wc.w.get_history(params);
      const rows = Array.from(h.data || []);
      let anyBefore = false;
      for (const r of rows) {
        const t = parseTxTime(r.created_at);
        if (t === null) continue;
        if (t < rewardStartMs) {
          anyBefore = true;
        } else if (String(r.tx_type) === 'Mining') {
          sum += BigInt(r.value);
          count += 1;
        }
      }
      if (anyBefore || !h.has_next_page) break;
      cursor = h.next_cursor;
      miningCursor = h.next_mining_cursor;
    }
    rewardFails = 0;
    rewardCount = count;
    animateRewards(Number(sum) / 1e9);
  } catch (e) {
    rewardFails += 1;
    if (rewardFails === 1 || rewardFails % 5 === 0) {
      log(`Начисления: чтение не удалось (${rewardFails} подряд): ${(e && e.message) || e}`);
    }
    if (!rewardAnimId) renderRewards('обновление не удалось, повторю');
  } finally {
    rewardPolling = false;
  }
}

function rewardsStart() {
  rewardStartMs = Date.now();
  rewardStopAt = null;
  rewardShown = 0;
  rewardCount = 0;
  rewardFails = 0;
  if (rewardAnimId) {
    cancelAnimationFrame(rewardAnimId);
    rewardAnimId = null;
  }
  renderRewards('жду первую выплату');
  if (rewardTimer) clearInterval(rewardTimer);
  rewardTimer = setInterval(() => {
    if (rewardStopAt !== null && Date.now() > rewardStopAt) {
      clearInterval(rewardTimer);
      rewardTimer = null;
      return;
    }
    pollRewards('таймер');
  }, REWARD_POLL_MS);
  setTimeout(() => pollRewards('старт'), 45000); // not at the very start: session 1 reads the account then
}

function rewardsStop() {
  if (rewardStartMs === null) return;
  rewardStopAt = Date.now() + REWARD_TAIL_MS;
  pollRewards('остановка');
}

function rewardsSoon() {
  if (rewardStartMs === null || rewardSoonTimer) return;
  rewardSoonTimer = setTimeout(() => {
    rewardSoonTimer = null;
    pollRewards('после принятия');
  }, 25000);
}

function rewardsIdle() {
  rewardShown = 0;
  rewardCount = 0;
  renderRewards('запусти майнинг');
}

// v31/v32: F183 probe. F66 and F229 say a failed root leaves no commit on the chain; this prints commit_data after a failure.
// v32 (F209): ONE read per failure, 150 s after it, and not more often than every FAIL_PROBE_GAP_MS.
function scheduleRootFailProbe(no) {
  try {
    if (!PROBES_ENABLED) return;
    const L = ledgerOf(no);
    if (L.failProbe) return;
    L.failProbe = true;
    if (Date.now() - state.lastFailProbeAt < FAIL_PROBE_GAP_MS) return;
    state.lastFailProbeAt = Date.now();
    setTimeout(() => {
      logContractState(`после провала root С${no}, через ${secs(FAIL_PROBE_AT_MS)} с`);
    }, FAIL_PROBE_AT_MS);
  } catch {
    // a probe is never worth breaking mining for
  }
}

function applyTapSum(cur) {
  if (!Number.isFinite(cur)) return;
  if (state.tapBase === null) {
    state.tapBase = cur;
    state.tapLast = cur;
    state.tapCredited = 0;
    renderCredited();
    return;
  }
  let delta;
  if (cur < state.tapLast) {
    // the counter resets with the epoch (about 08:10-08:25 UTC, registry F12): what is there now was
    // earned after the reset
    delta = cur;
    log(`tap_sum стал ниже прежнего (${state.tapLast} → ${cur}): сброс эпохи, ${cur} считаю заработанным после сброса.`);
  } else {
    delta = cur - state.tapLast;
  }
  state.tapLast = cur;
  if (delta > 0) {
    state.tapCredited += delta;
    state.creditEvents += Math.max(1, Math.round(delta / MAX_TAPS_PER_ROUND)); // v31
    state.tapEvents.push({ t: Date.now(), d: delta }); // v32: for the verdict by interval
    if (state.tapEvents.length > 300) state.tapEvents.shift();
    log(`✅ Зачтено по tap_sum: +${delta}. За прогон: ${creditedSessions()} сессий (Δtap_sum ${state.tapCredited}).`);
  }
  renderCredited();
}

let tapRefreshing = false;
async function refreshTapSum(withLog) {
  if (tapRefreshing || !state.miner) return false;
  tapRefreshing = true;
  try {
    const data = await state.miner.get_miner_data();
    state.reads.ok += 1;
    const first = state.tapBase === null;
    applyTapSum(Number(data.tap_sum));
    if (first) log(`База прогона: tap_sum=${data.tap_sum}, tap_sum_5m=${data.tap_sum_5m}.`);
    logMinerDataFields(data, 'база прогона'); // v32: once per run
    return true;
  } catch (e) {
    state.reads.fail += 1;
    if (withLog) log('Чтение tap_sum: ' + shortError((e && e.message) || e));
    return false;
  } finally {
    tapRefreshing = false;
  }
}

// ---------------------------------------------------------------------
// Boot
// ---------------------------------------------------------------------

async function boot() {
  try {
    log('Загрузка Bee Engine SDK…');
    // Loaded straight from the public npm CDN — no need to host this
    // 9MB binary in this repo at all.
    const sdk = await loadSdk();
    ({
      default: init,
      Miner,
      gen_mining_keys,
      ensure_mining_keys_propagated,
      get_miner_address_by_wallet_name,
      Wallet,
      multisig_balances,
    } = sdk.mod);
    sdkKind = sdk.kind;
    sdkMod = sdk.mod; // v32
    await init({ module_or_path: sdk.wasm });
    state.wasmReady = true;
    log(
      'SDK готов (' +
        (sdkKind === 'newgoblin'
          ? 'NewGoblin: доставка с повтором того же сообщения' + (ALLOW_PREMINE ? ', premine' : ', без premine')
          : sdkKind === 'old-patched'
            ? 'СТАРЫЙ патч — запусти сборку SDK (workflow), без неё v22 работает вполсилы'
            : 'стоковый') +
        ').'
    );
    log('Патч 0005 виден по строке «proof подписан заново» (смена #id у proof внутри одной сессии).');
    state.pendingTaps = loadPendingTaps();
    if (state.pendingTaps.length > 0) {
      log(
        `В очереди с прошлого раза: ${state.pendingTaps.length} неотправленных тапов — ` +
          'досошлём в ближайших сессиях.'
      );
    }
    restoreWalletSession();
    setTimeout(async () => {
      const ok = state.connected ? await checkKeyOnChain() : false;
      if (ok !== true && loadPendingKeys().length > 0) await adoptPendingKeys();
    }, 1500);
    // the wallet's transaction may land minutes later: keep looking while the page is open
    setInterval(() => {
      if (!state.mining && state.keyOk !== true && loadPendingKeys().length > 0) adoptPendingKeys();
    }, 45_000);
    setInterval(tick, 1000);
    setInterval(() => {
      telemDrainTick(); // v28: measurement only
      drainTapQueue();
    }, 250);
    initTelemetry(); // v28: measurement only
    // credited sessions: re-read tap_sum while a run is tracked (and for a while after Stop)
    setInterval(() => {
      if (state.tapBase === null || !state.miner) return;
      if (!state.mining && Date.now() - state.stoppedAt > TAP_STATS_AFTER_STOP_MS) return;
      refreshTapSum(false);
    }, TAP_STATS_REFRESH_MS);
  } catch (e) {
    log('Ошибка загрузки SDK: ' + e.message);
  }
}

// ---------------------------------------------------------------------
// Wallet session persistence
// ---------------------------------------------------------------------

function restoreWalletSession() {
  try {
    const raw = localStorage.getItem(WALLET_SESSION_KEY);
    if (!raw) return;
    const saved = JSON.parse(raw);
    state.minerAddress = saved.minerAddress;
    state.miningPublic = saved.miningPublic;
    state.miningSecret = saved.miningSecret;
    state.connected = true;
    ui.walletDot.className = 'dot on';
    ui.walletStatus.textContent = 'Подключен (сохранённая сессия)';
    ui.btnMine.disabled = false;
    ui.btnStatus.disabled = false;
    ui.connectCard.style.display = 'none';
    log('Восстановлена предыдущая сессия кошелька.');
  } catch (e) {
    log('Не удалось восстановить сессию: ' + e.message);
  }
}

function loadPendingKeys() {
  try {
    const raw = localStorage.getItem(PENDING_KEYS_KEY);
    const list = raw ? JSON.parse(raw) : [];
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

function rememberPendingKeys(walletName, keys) {
  try {
    const list = loadPendingKeys().filter((p) => p.public !== keys.public);
    list.push({ walletName, public: keys.public, secret: keys.secret, at: Date.now() });
    localStorage.setItem(PENDING_KEYS_KEY, JSON.stringify(list.slice(-MAX_PENDING_KEYS)));
  } catch {
    // not fatal: the normal confirm flow still works while the page stays open
  }
}

function clearPendingKeys() {
  try {
    localStorage.removeItem(PENDING_KEYS_KEY);
  } catch {
    // ignore
  }
}

function showConnectedUi(statusText) {
  ui.walletDot.className = 'dot on';
  ui.walletStatus.textContent = statusText;
  ui.deepLink.style.display = 'none';
  ui.btnConfirmed.style.display = 'none';
  ui.btnMine.disabled = false;
  ui.btnStatus.disabled = false;
  ui.connectCard.style.display = 'none';
}

// If a pending pair's public key is now the owner key on-chain (the wallet's
// transaction finally went through), adopt that pair as the active session.
let adoptingKeys = false;
async function adoptPendingKeys() {
  if (adoptingKeys || state.mining) return false;
  const list = loadPendingKeys();
  if (list.length === 0) return false;
  adoptingKeys = true;
  try {
    for (const p of list.slice().reverse()) {
      try {
        const address =
          state.minerAddress ||
          (await get_miner_address_by_wallet_name({
            client_config: CLIENT_CONFIG,
            wallet_name: p.walletName,
          }));
        await ensure_mining_keys_propagated({
          client_config: CLIENT_CONFIG,
          miner_address: address,
          app_id: APP_ID,
          expected_owner_public: p.public,
          max_attempts: 1,
          interval_ms: 1000,
        });
        state.miner?.free?.();
        state.miner = null;
        state.minerAddress = address;
        state.miningPublic = p.public;
        state.miningSecret = p.secret;
        state.connected = true;
        state.keyOk = true;
        state.keyWarned = false;
        state.notOwnerStreak = 0;
        saveWalletSession();
        clearPendingKeys();
        showConnectedUi('Подключен (ключ появился в блокчейне)');
        log('✅ Ключ из ожидавшей пары появился в блокчейне — кошелёк подключён, можно майнить.');
        return true;
      } catch {
        // this pair is not on-chain (yet); try the next one
      }
    }
    return false;
  } finally {
    adoptingKeys = false;
  }
}

function saveWalletSession() {
  localStorage.setItem(
    WALLET_SESSION_KEY,
    JSON.stringify({
      minerAddress: state.minerAddress,
      miningPublic: state.miningPublic,
      miningSecret: state.miningSecret,
    })
  );
}

// ---------------------------------------------------------------------
// Pending-tap queue persistence + draining
// ---------------------------------------------------------------------

function loadPendingTaps() {
  try {
    const raw = localStorage.getItem(PENDING_TAPS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

let pendingTapsSaveTimer = null;
function savePendingTapsNow() {
  if (pendingTapsSaveTimer) {
    clearTimeout(pendingTapsSaveTimer);
    pendingTapsSaveTimer = null;
  }
  try {
    localStorage.setItem(PENDING_TAPS_KEY, JSON.stringify(state.pendingTaps || []));
  } catch {
    // storage full / unavailable — not fatal, taps just won't survive a reload
  }
}

// v27: the whole queue was serialised on every tap; now at most one write per PENDING_TAPS_SAVE_MS.
function savePendingTaps() {
  if (pendingTapsSaveTimer) return;
  pendingTapsSaveTimer = setTimeout(savePendingTapsNow, PENDING_TAPS_SAVE_MS);
}

document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden') savePendingTapsNow();
});
window.addEventListener('pagehide', savePendingTapsNow);

function queueTap(x, y) {
  state.pendingTaps = state.pendingTaps || [];
  state.pendingTaps.push([x, y]);
  savePendingTaps();
  drainTapQueue();
}

// ---------------------------------------------------------------------
// v28: telemetry (registry 62). MEASUREMENT ONLY: nothing in this block changes mining behaviour, timing or
// what is sent to the SDK / network. Every function is wrapped so that a telemetry error can never stop mining.
// Goal: find out why from ~06:00 phone time of the v27 run the credited taps per session fell from ~66 to ~49
// while "заморожено" warnings rose from ~1 to ~5 per session (registry 61, F145, F150, F151).
// ---------------------------------------------------------------------

const TELEM_CAL_EVERY_TICKS = 10; // calibration probe period, in 1 s ticks
const TELEM_CAL_ITER = 800_000; // fixed amount of work of one probe
const TELEM_LATE_MS = 500; // a timer firing later than this (beyond its period) counts as a stall

function telemTotalsNew() {
  return { accepted: 0, sessions: 0, tickLateN: 0, tickLateSumMs: 0, tickMaxMs: 0, tapLateN: 0, tapLateSumMs: 0, tapLateMaxMs: 0, ltN: 0, ltSumMs: 0, ltMaxMs: 0, visChanges: 0, wakeReleases: 0, suspendMs: 0, sharedChain: 0, calN: 0, calSumMs: 0, calMinMs: 0, calMaxMs: 0 };
}
const telem = {
  battery: null,
  ltSupported: false,
  win: null,
  lastTickPn: 0,
  lastTickWall: 0,
  lastDrainPn: 0,
  lastAccNo: null,
  lastChainWin: null,
  calTicks: 0,
  calSink: 0,
  totals: telemTotalsNew(),
};

function telemPn() {
  try {
    return globalThis.performance && typeof performance.now === 'function' ? performance.now() : Date.now();
  } catch {
    return Date.now();
  }
}
function telemSec(ms) {
  return (ms / 1000).toFixed(1).replace('.', ',');
}

function telemOpenWindow(no) {
  try {
    telem.win = {
      no,
      tickN: 0, tickLateN: 0, tickLateSumMs: 0, tickMaxMs: 0, suspendMs: 0,
      drainN: 0, drainLateN: 0, drainLateSumMs: 0, drainMaxMs: 0, drainSecondN: 0,
      tapN: 0, tapLateN: 0, tapLateSumMs: 0, tapLateMaxMs: 0,
      ltN: 0, ltSumMs: 0, ltMaxMs: 0,
      vis: 0, wakeReleased: 0,
      calN: 0, calSumMs: 0, calMinMs: 0, calMaxMs: 0,
    };
  } catch {
    telem.win = null;
  }
}

// 1 s heartbeat (called from tick()): lateness of the timer, and time the monotonic clock did not see
// (wall clock minus performance.now: the process / device was suspended).
function telemTick() {
  try {
    const pn = telemPn();
    const wall = Date.now();
    const prevPn = telem.lastTickPn;
    const prevWall = telem.lastTickWall;
    telem.lastTickPn = pn;
    telem.lastTickWall = wall;
    const w = telem.win;
    if (!w || !prevPn) return;
    w.tickN += 1;
    const late = pn - prevPn - 1000;
    if (late > TELEM_LATE_MS) {
      w.tickLateN += 1;
      w.tickLateSumMs += late;
      if (late > w.tickMaxMs) w.tickMaxMs = late;
    }
    const unseen = wall - prevWall - (pn - prevPn);
    if (unseen > 1000) w.suspendMs += unseen;
  } catch {
    // never break mining
  }
}

// v30: CPU calibration. A fixed amount of arithmetic is timed every TELEM_CAL_EVERY_TICKS seconds. The work does not
// depend on the page state, so a slower result means a slower processor (throttling), not a busier page.
function telemCalProbe() {
  try {
    const t0 = telemPn();
    let x = 0;
    for (let i = 1; i <= TELEM_CAL_ITER; i++) x += Math.sqrt(i) * 1.0000001;
    const dt = telemPn() - t0;
    telem.calSink = x; // keeps the loop from being optimised away
    const add = (o) => {
      o.calN += 1;
      o.calSumMs += dt;
      if (o.calMinMs === 0 || dt < o.calMinMs) o.calMinMs = dt;
      if (dt > o.calMaxMs) o.calMaxMs = dt;
    };
    if (telem.win) add(telem.win);
    add(telem.totals);
  } catch {
    // never break mining
  }
}
function telemCalTick() {
  try {
    telem.calTicks += 1;
    if (telem.calTicks % TELEM_CAL_EVERY_TICKS === 0 && state.mining) telemCalProbe();
  } catch {
    // never break mining
  }
}
function telemCalText(o) {
  if (!o || !o.calN) return 'калибровка ЦП: нет замеров';
  return `калибровка ЦП ${(o.calSumMs / o.calN).toFixed(1).replace('.', ',')} мс (мин ${o.calMinMs.toFixed(1).replace('.', ',')}, макс ${o.calMaxMs.toFixed(1).replace('.', ',')}, замеров ${o.calN})`;
}

// 250 ms timer of the tap drain: a throttled background page fires it about once per second.
function telemDrainTick() {
  try {
    const pn = telemPn();
    const prev = telem.lastDrainPn;
    telem.lastDrainPn = pn;
    const w = telem.win;
    if (!w || !prev) return;
    w.drainN += 1;
    const gap = pn - prev;
    const late = gap - 250;
    if (late > TELEM_LATE_MS) {
      w.drainLateN += 1;
      w.drainLateSumMs += late;
      if (late > w.drainMaxMs) w.drainMaxMs = late;
      if (gap >= 900 && gap <= 1100) w.drainSecondN += 1;
    }
  } catch {
    // never break mining
  }
}

// How late each tap left compared with its due time (previous tap + gap): lost time in taps.
function telemTapLate(lateMs) {
  try {
    const w = telem.win;
    if (!w) return;
    w.tapN += 1;
    if (lateMs > TELEM_LATE_MS) {
      w.tapLateN += 1;
      w.tapLateSumMs += lateMs;
      if (lateMs > w.tapLateMaxMs) w.tapLateMaxMs = lateMs;
    }
  } catch {
    // never break mining
  }
}

function telemInitLongTasks() {
  try {
    if (typeof PerformanceObserver !== 'function') return;
    const supported = PerformanceObserver.supportedEntryTypes || [];
    if (!supported.includes('longtask')) return;
    const obs = new PerformanceObserver((list) => {
      try {
        for (const e of list.getEntries()) {
          const d = e.duration || 0;
          const w = telem.win;
          if (w) {
            w.ltN += 1;
            w.ltSumMs += d;
            if (d > w.ltMaxMs) w.ltMaxMs = d;
          }
          telem.totals.ltN += 1;
          telem.totals.ltSumMs += d;
          if (d > telem.totals.ltMaxMs) telem.totals.ltMaxMs = d;
        }
      } catch {
        // never break mining
      }
    });
    obs.observe({ entryTypes: ['longtask'] });
    telem.ltSupported = true;
  } catch {
    // longtask is not available in this WebView
  }
}

async function telemInitBattery() {
  try {
    if (!globalThis.navigator || typeof navigator.getBattery !== 'function') return;
    const b = await navigator.getBattery();
    telem.battery = b;
    let lastPct = Math.round(b.level * 100);
    b.addEventListener('levelchange', () => {
      const pct = Math.round(b.level * 100);
      if (pct === lastPct) return;
      lastPct = pct;
      if (state.mining) log(`🔋 Заряд ${pct}% (${b.charging ? 'заряжается' : 'не заряжается'}).`);
    });
    b.addEventListener('chargingchange', () => {
      if (state.mining) log(`🔌 ${b.charging ? 'Зарядка подключена' : 'Зарядка отключена'} (заряд ${Math.round(b.level * 100)}%).`);
    });
  } catch {
    // getBattery is not available in this WebView
  }
}
function telemBatteryText() {
  try {
    const b = telem.battery;
    if (!b) return 'заряд: WebView не сообщает';
    return `заряд ${Math.round(b.level * 100)}% (${b.charging ? 'заряжается' : 'не заряжается'})`;
  } catch {
    return 'заряд: ошибка чтения';
  }
}

function telemInitLifecycle() {
  try {
    document.addEventListener('visibilitychange', () => {
      try {
        if (telem.win) telem.win.vis += 1;
        telem.totals.visChanges += 1;
        if (state.mining) {
          const focus = typeof document.hasFocus === 'function' && !document.hasFocus() ? ', без фокуса' : '';
          log(`👁 Страница: ${document.visibilityState}${focus}.`);
        }
      } catch {
        // never break mining
      }
    });
    document.addEventListener('freeze', () => {
      try {
        if (state.mining) log('🧊 Система заморозила страницу (событие freeze).');
      } catch {
        // never break mining
      }
    });
    document.addEventListener('resume', () => {
      try {
        if (state.mining) log('▶ Страница возобновлена системой (событие resume).');
      } catch {
        // never break mining
      }
    });
    window.addEventListener('blur', () => {
      try {
        if (state.mining) log('◌ Окно потеряло фокус.');
      } catch {
        // never break mining
      }
    });
    window.addEventListener('focus', () => {
      try {
        if (state.mining) log('● Окно получило фокус.');
      } catch {
        // never break mining
      }
    });
  } catch {
    // never break mining
  }
}

function telemOnWakeRelease() {
  try {
    if (!state.mining) return;
    telem.totals.wakeReleases += 1;
    if (telem.win) telem.win.wakeReleased += 1;
    log(`🔓 Wake lock снят (страница ${document.visibilityState}).`);
  } catch {
    // never break mining
  }
}

function telemMemText() {
  try {
    const m = globalThis.performance && performance.memory;
    if (!m) return 'куча JS: нет данных';
    return `куча JS ${Math.round(m.usedJSHeapSize / 1048576)}/${Math.round(m.totalJSHeapSize / 1048576)} МБ`;
  } catch {
    return 'куча JS: ошибка чтения';
  }
}
function telemNetText() {
  try {
    const c = globalThis.navigator && (navigator.connection || navigator.mozConnection || navigator.webkitConnection);
    if (!c) return 'сеть: нет данных';
    const parts = [];
    if (c.effectiveType) parts.push(c.effectiveType);
    if (Number.isFinite(c.downlink)) parts.push(c.downlink + ' Мбит/с');
    if (Number.isFinite(c.rtt)) parts.push('rtt ' + c.rtt + ' мс');
    return 'сеть ' + (parts.join(', ') || 'нет данных');
  } catch {
    return 'сеть: ошибка чтения';
  }
}

// One line per session, written when the worker reports computation_completed (end of the 130 s window).
function telemCloseWindow(no, taps) {
  try {
    const w = telem.win;
    if (!w || w.no !== no) return;
    telem.win = null;
    const t = telem.totals;
    t.sessions += 1;
    t.tickLateN += w.tickLateN;
    t.tickLateSumMs += w.tickLateSumMs;
    if (w.tickMaxMs > t.tickMaxMs) t.tickMaxMs = w.tickMaxMs;
    t.tapLateN += w.tapLateN;
    t.tapLateSumMs += w.tapLateSumMs;
    if (w.tapLateMaxMs > t.tapLateMaxMs) t.tapLateMaxMs = w.tapLateMaxMs;
    t.suspendMs += w.suspendMs;
    const parts = [
      `тапов ${taps === undefined || taps === null ? '?' : taps}`,
      telemBatteryText(),
      `страница ${document.visibilityState}, смен ${w.vis}, wake lock снят ${w.wakeReleased}`,
      `таймер 1 с: опозданий ${w.tickLateN} из ${w.tickN} (макс ${telemSec(w.tickMaxMs)} с, сумма ${telemSec(w.tickLateSumMs)} с)`,
      `таймер 0,25 с: опозданий ${w.drainLateN} из ${w.drainN} (макс ${telemSec(w.drainMaxMs)} с, сумма ${telemSec(w.drainLateSumMs)} с, «раз в секунду» ${w.drainSecondN})`,
      `тапы позже срока: ${w.tapLateN} из ${w.tapN} (макс ${telemSec(w.tapLateMaxMs)} с, сумма ${telemSec(w.tapLateSumMs)} с)`,
      telem.ltSupported
        ? `long tasks ${w.ltN} (макс ${Math.round(w.ltMaxMs)} мс, сумма ${telemSec(w.ltSumMs)} с)`
        : 'long tasks: нет в этом WebView',
    ];
    if (w.suspendMs > 0) parts.push(`часы сна (не виденные монотонными) ${telemSec(w.suspendMs)} с`);
    parts.push(telemCalText(w));
    parts.push(telemMemText());
    parts.push(`DOM ${document.getElementsByTagName('*').length} узлов`);
    parts.push(`очередь тапов ${(state.pendingTaps && state.pendingTaps.length) || 0}`);
    parts.push(telemNetText());
    log(`📊 Сессия ${no}: ${parts.join(' · ')}`);
  } catch {
    // never break mining
  }
}

// v32 (F198, F212): the time grid is gone (the window length is not a constant: 336-341 s on the chain). The window is
// read from the chain: epoch_5m_start taken when the NEXT session delivers its root is the window of the previous accepted
// session. Two accepted sessions in one chain window share the 70-tap limit (F144, F168).
function telemMarkAccepted(no) {
  try {
    telem.lastAccNo = no;
    telem.totals.accepted += 1;
  } catch {
    // never break mining
  }
}

function telemCheckChainWindow(chainWin) {
  try {
    const no = telem.lastAccNo;
    if (no === null) return;
    const L = ledgerOf(no);
    if (!L || L.chainChecked) return;
    const y = Number(chainWin);
    if (!Number.isFinite(y)) return;
    L.chainChecked = true;
    if (telem.lastChainWin !== null && telem.lastChainWin === y) {
      telem.totals.sharedChain += 1;
      log(`🧭 Сессия ${no}: по цепи то же окно ${y}, что у предыдущей принятой: лимит 70 делится.`);
    }
    telem.lastChainWin = y;
  } catch {
    // never break mining
  }
}

function telemBanner() {
  try {
    const nav = globalThis.navigator || {};
    const parts = [
      `ядер ${nav.hardwareConcurrency === undefined ? '?' : nav.hardwareConcurrency}`,
      `память ${nav.deviceMemory === undefined ? '?' : nav.deviceMemory + ' ГБ'}`,
      telemBatteryText(),
      `long tasks: ${telem.ltSupported ? 'да' : 'нет'}`,
      `события freeze/resume: ${'onfreeze' in document ? 'да' : 'нет'}`,
      `performance.memory: ${globalThis.performance && performance.memory ? 'да' : 'нет'}`,
      `UA: ${String(nav.userAgent || '').slice(0, 140)}`,
    ];
    return '🔧 Телеметрия v32: ' + parts.join(', ') + '.';
  } catch {
    return '🔧 Телеметрия v32: ошибка чтения устройства.';
  }
}

// Totals for the run (printed by "Проверить статус майнера").
function logTelemetryTotals() {
  try {
    const t = telem.totals;
    log(
      `Телеметрия за прогон: принято ${t.accepted}, из них в одном окне по цепи с предыдущей принятой ${t.sharedChain}; ${telemCalText(t)}; сессий с окном ${t.sessions}; таймер 1 с опозданий ${t.tickLateN} (макс ${telemSec(t.tickMaxMs)} с, сумма ${telemSec(t.tickLateSumMs)} с); ` +
        `тапов позже срока ${t.tapLateN} (макс ${telemSec(t.tapLateMaxMs)} с, сумма ${telemSec(t.tapLateSumMs)} с); ` +
        (telem.ltSupported ? `long tasks ${t.ltN} (макс ${Math.round(t.ltMaxMs)} мс, сумма ${telemSec(t.ltSumMs)} с); ` : 'long tasks нет; ') +
        `смен видимости ${t.visChanges}; wake lock снят ${t.wakeReleases}; ${telemBatteryText()}; ${telemMemText()}.`
    );
  } catch {
    // never break mining
  }
}

function initTelemetry() {
  telemInitLongTasks();
  telemInitBattery();
  telemInitLifecycle();
}

// One-second heartbeat: notices when the app was frozen (screen off / app in background).
let lastTickAt = Date.now();
function tick() {
  const now = Date.now();
  const gap = now - lastTickAt;
  lastTickAt = now;
  telemTick(); // v28: measurement only
  telemCalTick(); // v30: measurement only
  if (gap > 5000) {
    log(
      `⚠️ Приложение было заморожено на ~${Math.round(gap / 1000)} с (экран выключен или приложение в фоне).` +
        (state.mining ? ' Идущая сессия могла пострадать.' : '')
    );
  }
  updateClosingConfirmation();
}

// Keep the screen on while mining (best effort: not every WebView allows it).
let wakeLock = null;
let wakeLockWarned = false;
async function acquireWakeLock() {
  try {
    const api = globalThis.navigator && globalThis.navigator.wakeLock;
    if (!api || wakeLock) {
      if (!api && !wakeLockWarned) {
        wakeLockWarned = true;
        log('Удержание экрана включённым в этом окне недоступно — не блокируй телефон во время майнинга.');
      }
      return;
    }
    wakeLock = await api.request('screen');
    wakeLock.addEventListener?.('release', () => {
      wakeLock = null;
      telemOnWakeRelease(); // v28: measurement only
    });
    log('Экран не будет гаснуть, пока идёт майнинг.');
  } catch (e) {
    if (!wakeLockWarned) {
      wakeLockWarned = true;
      log('Не удалось удержать экран включённым (' + ((e && e.message) || e) + ') — не блокируй телефон.');
    }
  }
}
function releaseWakeLock() {
  try {
    wakeLock?.release?.();
  } catch {
    // ignore
  }
  wakeLock = null;
}
document.addEventListener?.('visibilitychange', () => {
  if (document.visibilityState !== 'visible') return;
  if (keyWaitWake) keyWaitWake(); // back from the wallet: check the key right now
  if (state.autoContinueRounds) acquireWakeLock();
});

// Called every 250 ms. Taps go to the SDK only while the current session's worker is mining.
function drainTapQueue() {
  if (
    !state.mining ||
    !state.miner ||
    !state.computing ||
    !state.pendingTaps ||
    state.pendingTaps.length === 0 ||
    state.tapsThisRound >= state.tapCap
  ) {
    return;
  }
  const now = Date.now();
  if (now - (state.lastTapNetworkTime || 0) < (state.nextTapGapMs || TAP_INTERVAL_MS)) return;

  if (state.lastTapNetworkTime) telemTapLate(now - (state.lastTapNetworkTime + (state.nextTapGapMs || TAP_INTERVAL_MS))); // v28
  const [x, y] = state.pendingTaps.shift();
  savePendingTaps();
  try {
    state.miner.add_tap(x, y);
    state.lastTapNetworkTime = now;
    state.nextTapGapMs = Math.round(TAP_INTERVAL_MS * (0.97 + Math.random() * 0.06));
    state.tapsThisRound += 1;
    state.networkTapsSent = (state.networkTapsSent || 0) + 1;
    renderTapCount();
  } catch (e) {
    state.pendingTaps.unshift([x, y]);
    savePendingTaps();
    state.lastTapNetworkTime = now; // do not hammer: try again after one gap
    log('Ошибка отправки тапа: ' + ((e && e.message) || e));
  }
}

// ---------------------------------------------------------------------
// Results tally (UTC hour), from the chain's own session_accepted / session_rejected events.
// Counts SDK verdicts ONLY: a root or proof that never got delivered gives no verdict and is not in here
// (F67). The all-outcomes table is the hourly table above (FATES_KEY).
// ---------------------------------------------------------------------

function loadResults() {
  try {
    const raw = localStorage.getItem(RESULTS_KEY);
    return raw ? JSON.parse(raw) : { byHour: {}, ok: 0, fail: 0 };
  } catch {
    return { byHour: {}, ok: 0, fail: 0 };
  }
}

function recordResult(ok, launchHour) {
  try {
    const r = loadResults();
    const h = String(launchHour !== undefined ? launchHour : new Date().getUTCHours());
    if (!r.byHour[h]) r.byHour[h] = { ok: 0, fail: 0 };
    r.byHour[h][ok ? 'ok' : 'fail'] += 1;
    r[ok ? 'ok' : 'fail'] += 1;
    localStorage.setItem(RESULTS_KEY, JSON.stringify(r));
  } catch {
    // a tally is never worth breaking mining for
  }
}

function resultsSummary() {
  const r = loadResults();
  const total = r.ok + r.fail;
  const hours = Object.keys(r.byHour)
    .map(Number)
    .sort((a, b) => a - b)
    .map((h) => {
      const v = r.byHour[h];
      return `${String(h).padStart(2, '0')}:00 UTC ${v.ok}/${v.ok + v.fail}`;
    })
    .join('; ');
  return (
    `вердикты SDK по часу запуска (только принята/отклонена, недоставленные root и proof сюда не входят): ` +
    `принято ${r.ok} из ${total}${total ? ` (${Math.round((r.ok / total) * 100)}%)` : ''}` +
    (hours ? ` — ${hours}` : '')
  );
}

function secs(ms) {
  return Math.round(ms / 1000);
}

// ---------------------------------------------------------------------
// v24: session ledger (read-only measurement, never changes what the app does)
// ---------------------------------------------------------------------

function ledgerOf(no) {
  if (!state.ledger[no]) state.ledger[no] = { launchAt: 0, endAt: 0, taps: null, rootAt: 0, proofAt: 0, acceptedAt: 0, proofIds: [] };
  return state.ledger[no];
}

function loadLedger() {
  try {
    const raw = localStorage.getItem(LEDGER_KEY);
    const a = raw ? JSON.parse(raw) : [];
    return Array.isArray(a) ? a : [];
  } catch {
    return [];
  }
}

function saveLedgerEntry(entry) {
  try {
    const a = loadLedger();
    a.push(entry);
    while (a.length > MAX_LEDGER_ENTRIES) a.shift();
    localStorage.setItem(LEDGER_KEY, JSON.stringify(a));
  } catch {
    // a ledger is never worth breaking mining for
  }
}

// v25: where is the contract's epoch when the root / the proof of session `no` was delivered
async function probeEpoch(no, which) {
  const L = ledgerOf(no);
  for (let i = 0; i < 4; i++) {
    try {
      if (!state.miner || typeof state.miner.get_session_state !== 'function') return;
      const st = await state.miner.get_session_state();
      const rec = { ep: st && st.epoch_5m_start, mbi: st && st.mbi_cur };
      if (which === 'root') L.epRoot = rec;
      else L.epProof = rec;
      log(`Сессия ${no}: эпоха при ${which}: epoch_5m_start=${rec.ep}, mbi_cur=${rec.mbi}.`);
      if (which === 'root') telemCheckChainWindow(rec.ep); // v32: measurement only
      return;
    } catch {
      await sleep(3000);
    }
  }
}

function logLedger() {
  const a = loadLedger().filter((e) => e && e.verdict);
  if (!a.length) {
    log('Журнал принятых сессий: пока пуст.');
    return;
  }
  log(`Журнал принятых сессий (последние ${Math.min(a.length, 15)} из ${a.length}; секунды от конца вычисления):`);
  for (const e of a.slice(-15)) {
    const f = (v) => (v === null || v === undefined ? '?' : v);
    log(
      `  ${e.day} С${e.no}: тапов ${f(e.taps)} · root +${f(e.rootS)} · proof +${f(e.proofS)} · принята +${f(e.acceptedS)} · ` +
        `root→proof ${f(e.gapS)} · эпоха root/proof ${f(e.ep0)}/${f(e.ep1)} · Δ после принятия ${f(e.d1)} · Δ через 5 мин ${f(e.d5)} · Δ окна ${f(e.dI)} · продюсер ${f(e.bp)} · ${e.verdict}`
    );
  }
}

// One tap_sum read that does not depend on the 60 s refresh and is not dropped when another read runs.
async function readTapNow() {
  if (!state.miner) return null;
  try {
    const data = await state.miner.get_miner_data();
    state.reads.ok += 1;
    applyTapSum(Number(data.tap_sum));
    return data;
  } catch {
    state.reads.fail += 1;
    return null;
  }
}

async function readTapUntil(maxTries, gapMs) {
  for (let i = 0; i < maxTries; i++) {
    if (!state.miner) return null;
    const data = await readTapNow();
    if (data) return data;
    await sleep(gapMs);
  }
  return null;
}

// After SDK "accepted": is it really in tap_sum? Delta is against the last tap_sum known at the moment of
// acceptance, so it can also contain a neighbouring session when two are accepted within minutes.
async function confirmCredit(no) {
  const L = ledgerOf(no);
  if (L.confirming) return;
  L.confirming = true;
  const before = state.tapLast;
  const base = L.endAt || L.launchAt || L.acceptedAt;
  const rel = (t) => (t && base ? secs(t - base) : null);
  const entry = {
    day: new Date().toISOString().slice(5, 10),
    no,
    taps: L.taps,
    rootS: rel(L.rootAt),
    proofS: rel(L.proofAt),
    acceptedS: rel(L.acceptedAt),
    gapS: L.rootAt && L.proofAt ? secs(L.proofAt - L.rootAt) : null,
    ep0: null,
    ep1: null,
    d1: null,
    d5: null,
    dI: null, // v32: credit seen between (proof - 90 s) and (accepted + 300 s)
    bp: null, // v32: sends with the block-producer host among the recipients / all sends of the session
    verdict: 'нет чтения',
  };
  {
    const sends = hedgeSendLog.filter((e) => e.t >= (L.endAt || L.launchAt || 0) && e.t <= L.acceptedAt);
    entry.bp = sends.length ? `${sends.filter((e) => e.bp).length}/${sends.length}` : null;
  }
  log(
    `Журнал сессии ${no}: тапов ${L.taps ?? '?'} · от конца вычисления: root +${entry.rootS ?? '?'} с, ` +
      `proof +${entry.proofS ?? '?'} с, принята +${entry.acceptedS ?? '?'} с (proof подписей: ${L.proofIds.length || '?'}). ` +
      `Продюсер в рассылке: ${hedgeBpSummary(L.endAt || L.launchAt || 0, L.acceptedAt)}.`
  );
  const first = await readTapUntil(36, 10_000);
  if (first) {
    const cur = Number(first.tap_sum);
    entry.d1 = cur < before ? 'сброс эпохи' : cur - before;
    log(
      `Журнал сессии ${no}: через ${secs(Date.now() - L.acceptedAt)} с после принятия tap_sum=${cur} ` +
        `(было ${before}, Δ ${entry.d1}), tap_sum_5m=${first.tap_sum_5m}.`
    );
  } else {
    log(`Журнал сессии ${no}: за 6 мин после принятия ни одно чтение tap_sum не прошло.`);
  }
  const wait = L.acceptedAt + 300_000 - Date.now();
  if (wait > 0) await sleep(wait);
  const second = await readTapUntil(12, 10_000);
  if (second) {
    const cur = Number(second.tap_sum);
    entry.d5 = cur < before ? 'сброс эпохи' : cur - before;
    log(
      `Журнал сессии ${no}: через ${secs(Date.now() - L.acceptedAt)} с после принятия tap_sum=${cur} ` +
        `(было ${before}, Δ ${entry.d5}), tap_sum_5m=${second.tap_sum_5m}.`
    );
  }
  entry.ep0 = L.epRoot ? L.epRoot.ep : null;
  entry.ep1 = L.epProof ? L.epProof.ep : null;
  // v32 (F194, F226): the verdict is the credit seen between (proof - 90 s) and (accepted + 300 s), not the growth after
  // the acceptance: a credit can land before the SDK event (S23 of 22.11: 41 s before) or be seen by a neighbour's read.
  const from = (L.proofAt || L.acceptedAt) - VERDICT_BEFORE_PROOF_MS;
  const to = L.acceptedAt + VERDICT_AFTER_ACCEPT_MS;
  entry.dI = state.tapEvents.filter((e) => e.t >= from && e.t <= to).reduce((sum, e) => sum + e.d, 0);
  if (entry.dI > 0) {
    entry.verdict = typeof L.taps === 'number' && entry.dI * 2 < L.taps ? 'ЗАЧТЕНА частично' : 'ЗАЧТЕНА';
  } else if (first || second) {
    entry.verdict = 'НЕ ЗАЧТЕНА';
  }
  log(
    `Журнал сессии ${no}: ${entry.verdict} (Δ в окне [proof −${secs(VERDICT_BEFORE_PROOF_MS)} с; приём +${secs(VERDICT_AFTER_ACCEPT_MS)} с] = ${entry.dI}` +
      `${typeof L.taps === 'number' ? ' из ' + L.taps + ' тапов' : ''}).`
  );
  saveLedgerEntry(entry);
}


async function connectWallet() {
  if (!state.wasmReady) {
    log('SDK ещё не готов, подожди секунду и попробуй снова.');
    return;
  }
  const walletName = ui.walletNameInput.value.trim();
  if (!walletName) {
    log('Введи имя своего AN Wallet (точно как в самом кошельке).');
    return;
  }
  try {
    ui.btnConnect.disabled = true;
    ui.walletDot.className = 'dot pending';
    ui.walletStatus.textContent = 'Генерация ключей…';
    const keys = await gen_mining_keys(APP_ID);
    log('Mining-ключи сгенерированы.');
    state.pendingWalletName = walletName;
    state.pendingKeys = keys;
    rememberPendingKeys(walletName, keys);
    ui.deepLink.href = keys.deep_link;
    ui.deepLink.style.display = 'block';
    ui.btnConfirmed.style.display = 'block';
    ui.walletStatus.textContent = 'Открой AN Wallet и подтверди';
    log('Открой AN Wallet по кнопке ниже, подтверди регистрацию, ЗАТЕМ нажми «Я подтвердил».');
  } catch (e) {
    ui.walletDot.className = 'dot off';
    ui.walletStatus.textContent = 'Ошибка';
    log('Ошибка генерации ключей: ' + e.message);
    ui.btnConnect.disabled = false;
  }
}

// The wallet's confirmation is itself a transaction to the shared dApp, so
// under queue congestion the key can take minutes to land (another miner app
// waited 120 x 2 s and still timed out). Check one attempt at a time and keep
// the user informed instead of giving up after 30 s.
const KEY_WAIT_MS = 15 * 60_000; // wall-clock limit, not a count of checks
const KEY_CHECK_INTERVAL_MS = 2000;
let keyWaitWake = null; // lets a visibilitychange cut the pause short

// The wait is measured in real time on purpose: while the user is in the
// wallet approving the key, this app is in the background and its timers are
// throttled or frozen (another WebView miner logged a 508 s freeze in the
// middle of its 120-check loop, so the loop ran out of checks right after the
// user came back). On return we also check immediately.
async function waitForKeyOnChain(minerAddress, keys) {
  const startedAt = Date.now();
  let lastReportAt = startedAt;
  let lastError = '';
  let checks = 0;
  while (Date.now() - startedAt < KEY_WAIT_MS) {
    checks += 1;
    try {
      await ensure_mining_keys_propagated({
        client_config: CLIENT_CONFIG,
        miner_address: minerAddress,
        app_id: APP_ID,
        expected_owner_public: keys.public,
        max_attempts: 1,
        interval_ms: 1000,
      });
      return;
    } catch (e) {
      lastError = (e && e.message) || String(e);
    }
    const now = Date.now();
    if (now - lastReportAt >= 20_000) {
      lastReportAt = now;
      const sec = Math.round((now - startedAt) / 1000);
      ui.walletStatus.textContent = `Жду ключ в блокчейне… ${sec}с`;
      log(`Жду, пока ключ из AN Wallet появится в блокчейне… ${sec} с (проверок: ${checks}).`);
    }
    await new Promise((resolve) => {
      keyWaitWake = resolve;
      setTimeout(resolve, KEY_CHECK_INTERVAL_MS);
    });
    keyWaitWake = null;
  }
  throw new Error(
    `Ключ не появился в блокчейне за ${Math.round((Date.now() - startedAt) / 1000)} с: ${lastError}`
  );
}

// Read-only check that the key we hold is the one registered on-chain for this
// app. It is a GraphQL read, so it works even while the message queue is full.
async function checkKeyOnChain() {
  if (!state.minerAddress || !state.miningPublic) return null;
  let negatives = 0;
  for (let attempt = 1; attempt <= 5; attempt++) {
    try {
      await ensure_mining_keys_propagated({
        client_config: CLIENT_CONFIG,
        miner_address: state.minerAddress,
        app_id: APP_ID,
        expected_owner_public: state.miningPublic,
        max_attempts: 1,
        interval_ms: 1000,
      });
      state.keyOk = true;
      log('✅ Ключ майнинга подтверждён в блокчейне: сохранённый ключ совпадает с зарегистрированным.');
      return true;
    } catch (e) {
      const msg = (e && e.message) || String(e);
      if (!/fetch|timeout|queue is full/i.test(msg)) negatives += 1;
      if (negatives >= 2) {
        if (loadPendingKeys().length > 0 && (await adoptPendingKeys())) return true;
        state.keyOk = false;
        log(
          '🛑 Сохранённого ключа майнинга НЕТ среди зарегистрированных в блокчейне для этого приложения ' +
            `(${shortError(msg)}). Скорее всего, ключ был удалён или заменён. Сообщения с ним контракт ` +
            'отклонит (ERR_NOT_OWNER). Нажми «Забыть кошелёк и переподключить заново».'
        );
        return false;
      }
    }
    await new Promise((resolve) => setTimeout(resolve, 3000));
  }
  log('Не удалось проверить ключ в блокчейне (сеть недоступна) — продолжаю без проверки.');
  return null;
}

async function confirmWallet() {
  if (!state.pendingKeys && !(state.minerAddress && state.miningPublic && state.miningSecret)) {
    log('Сначала нажми «Подключить AN Wallet».');
    return;
  }
  try {
    ui.btnConfirmed.disabled = true;
    ui.walletStatus.textContent = 'Проверка авторизации…';

    let minerAddress = state.minerAddress;
    const keys = state.pendingKeys || { public: state.miningPublic, secret: state.miningSecret };

    if (minerAddress) {
      log('Авторизация уже подтверждена ранее.');
    } else {
      const walletName = state.pendingWalletName;
      minerAddress = await get_miner_address_by_wallet_name({
        client_config: CLIENT_CONFIG,
        wallet_name: walletName,
      });
      log('Адрес Miner-контракта получен.');
      try {
        localStorage.setItem(WALLET_NAME_KEY, String(walletName || '').trim());
      } catch {
        // optional
      }
      await waitForKeyOnChain(minerAddress, keys);
      log('Авторизация подтверждена в блокчейне.');
      state.minerAddress = minerAddress;
      state.miningPublic = keys.public;
      state.miningSecret = keys.secret;
    }

    // Connecting only needs the key to be on-chain. The Miner is created lazily
    // when mining starts; creating it here sent a "cancel stale session" message
    // into the crowded queue, and a QUEUE_OVERFLOW there made a perfectly good
    // connection look failed (and could overwrite a successful adoption).
    state.connected = true;
    state.keyOk = true;
    state.keyWarned = false;
    saveWalletSession();
    clearPendingKeys();
    state.rnRetries = 0;
    showConnectedUi('Подключен');
    log('Кошелёк успешно подключен! Miner будет создан при старте майнинга.');
  } catch (e) {
    if (state.connected && state.keyOk === true) {
      // the key was adopted (or confirmed) in the meantime: do not show an error
      showConnectedUi('Подключен');
      return;
    }
    ui.walletDot.className = 'dot off';
    ui.walletStatus.textContent = 'Ошибка подключения';
    const message = e.message || String(e);

    if (isTransientNetworkError(message) && (state.rnRetries = (state.rnRetries || 0) + 1) <= 6) {
      const delay = Math.min(5000 * state.rnRetries, 30_000);
      log(
        `Ошибка авторизации (сеть): ${message} — попробую сам через ` +
          `${Math.round(delay / 1000)}с (попытка ${state.rnRetries}/6).`
      );
      ui.walletStatus.textContent = `Сеть нестабильна, повтор через ${Math.round(delay / 1000)}с…`;
      setTimeout(() => confirmWallet(), delay);
    } else {
      log('Ошибка авторизации: ' + message);
      if (state.minerAddress) {
        log(
          'Авторизация уже была подтверждена ранее — просто нажми «Я подтвердил» ещё раз, ' +
            'повторять шаги в AN Wallet не нужно.'
        );
      } else {
        log(
          'Ключ не дошёл до блокчейна за отведённое время: либо подтверждение в AN Wallet не нажато, ' +
            'либо сеть перегружена (транзакция кошелька идёт в ту же очередь). ' +
            'Проверь, что подтвердил в кошельке, и нажми «Я подтвердил» ещё раз — позже, если сеть занята.'
        );
      }
    }
  } finally {
    ui.btnConfirmed.disabled = false;
    ui.btnConnect.disabled = false;
  }
}

function forgetWallet() {
  if (state.mining) {
    log('Сначала останови майнинг, потом переподключай кошелёк.');
    return;
  }
  // a retry may be waiting on a timer: stop it before the keys disappear
  state.autoContinueRounds = false;
  localStorage.removeItem(WALLET_SESSION_KEY);
  discardPremine(state.miner);
  state.miner?.free();
  state.miner = null;
  state.connected = false;
  state.minerAddress = null;
  state.miningPublic = null;
  state.miningSecret = null;
  state.pendingKeys = null;
  state.pendingWalletName = null;
  state.tapBase = null;
  renderCredited();

  ui.walletDot.className = 'dot off';
  ui.walletStatus.textContent = 'Не подключен';
  ui.btnMine.disabled = true;
  ui.btnStatus.disabled = true;
  ui.deepLink.style.display = 'none';
  ui.btnConfirmed.style.display = 'none';
  ui.btnConnect.disabled = false;
  ui.connectCard.style.display = 'block';
  log('Сохранённая сессия кошелька забыта. Введи имя AN Wallet и подключись заново — это создаст новую пару ключей.');
}

// ends a queued/mining/held premine worker quietly (nothing is sent); false when there is none
function discardPremine(miner) {
  try {
    if (miner && typeof miner.discard_premine === 'function' && miner.discard_premine()) {
      log('Premine снят (discard_premine).');
    }
  } catch (e) {
    log('discard_premine: ' + ((e && e.message) || e));
  }
}

// ---------------------------------------------------------------------
// Miner instance (single creation in flight, retried with backoff)
// ---------------------------------------------------------------------

let minerCreationInFlight = null;

async function getOrCreateMiner() {
  if (state.miner) return state.miner;
  if (minerCreationInFlight) return minerCreationInFlight;

  minerCreationInFlight = (async () => {
    const createdFrom = Date.now();
    for (let attempt = 1; state.autoContinueRounds || !state.mining; attempt++) {
      try {
        const miner = await Miner.new(
          minerEndpoints,
          APP_ID,
          state.minerAddress,
          state.miningPublic,
          state.miningSecret
        );
        if (typeof miner.set_submit_policy === 'function') {
          try {
            miner.set_submit_policy(...SUBMIT_POLICY);
          } catch (e) {
            log('set_submit_policy: ' + ((e && e.message) || e));
          }
        }
        state.miner = miner;
        return miner;
      } catch (e) {
        const msg = (e && e.message) || String(e);
        hintIfNotOwner(msg);
        if (!isTransientNetworkError(msg)) throw e;
        const delay = CREATE_BACKOFF_MS[Math.min(attempt - 1, CREATE_BACKOFF_MS.length - 1)];
        const mins = Math.round(((Date.now() - createdFrom) / 60_000) * 10) / 10;
        if (attempt === 1) log('Создание майнера, текст ошибки целиком (первые 300 знаков): ' + String(msg).slice(0, 300));
        if (/Cancel stale session data/i.test(msg)) ui.miningStatus.textContent = 'Очищаю зависшую сессию…';
        log(`Создание майнера: ${shortError(msg)} (попытка ${attempt}, ${mins} мин). Повтор через ${secs(delay)} с…`);
        if (/failed to fetch/i.test(msg) && !state.endpointProbed) {
          state.endpointProbed = true;
          await probeEndpoint();
        }
        await new Promise((resolve) => setTimeout(resolve, delay));
        if (!state.autoContinueRounds) throw new Error('остановлено во время создания майнера');
      }
    }
    throw new Error('остановлено во время создания майнера');
  })();

  try {
    return await minerCreationInFlight;
  } finally {
    minerCreationInFlight = null;
  }
}

// ---------------------------------------------------------------------
// Mining loop. The SDK delivers root and proof (same signed message, resent with backoff, until it is
// accepted, seen on chain or its 240 s life ends). The app only decides WHEN to start a session and
// feeds it taps. A session starts only when the previous one is through (can_start), no premine.
// ---------------------------------------------------------------------

let loopRunning = false;

async function startMining() {
  if (!state.connected) return;
  if (state.keyOk !== true) {
    ui.btnMine.disabled = true;
    const ok = await checkKeyOnChain();
    ui.btnMine.disabled = false;
    if (ok === false && !state.keyWarned) {
      state.keyWarned = true;
      ui.miningStatus.textContent = 'Ключ не подтверждён';
      log('Чтобы всё равно запустить майнинг, нажми «Начать майнинг» ещё раз.');
      return;
    }
  }
  if (loopRunning) return;
  state.notOwnerStreak = 0;
  state.autoContinueRounds = true;
  state.mining = true;
  acquireWakeLock();
  updateClosingConfirmation();
  state.currentRound = 0;
  state.fullRounds = 0;
  state.tapCount = 0;
  state.lastLaunchAt = 0;
  // a new run: new credited-sessions baseline
  state.tapBase = null;
  state.tapLast = 0;
  state.tapCredited = 0;
  state.creditEvents = 0; // v31
  state.abortStreak = 0; // v31
  state.tapEvents = []; // v32
  state.acceptedTaps = 0; // v32
  state.queueWarned = false; // v32
  state.fullDataLogged = false; // v31
  state.acceptedEvents = 0;
  // a new run: new measurement counters
  state.fates = {};
  state.reads = { ok: 0, fail: 0 };
  state.rootDelivered = 0;
  state.startStateLogged = false;
  renderCredited();
  ui.cellCount.textContent = '0';
  ui.tapCount.textContent = '0';
  ui.btnMine.disabled = true;
  ui.btnStop.disabled = false;
  ui.minesweeper.classList.add('active');
  ui.miningDot.className = 'dot on';
  newField();
  log(`Старт. Сессия ${secs(SESSION_DURATION_MS)} с, до ${MAX_TAPS_PER_ROUND} тапов раз в ${TAP_INTERVAL_MS / 1000} с, не чаще одной за ${secs(MIN_CYCLE_MS)} с, следующая только после завершения предыдущей.`);
  log(networkInfo());
  telem.totals = telemTotalsNew(); // v28
  log(telemBanner());
  log(bpOriginBanner()); // v35
  rewardsStart(); // v34
  miningLoop();
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// 'start' | 'premine' (only if ALLOW_PREMINE) | 'recreate' | null (stopped)
async function waitForSlot(miner) {
  const t0 = Date.now();
  let logged = false;
  while (state.autoContinueRounds) {
    let canStart = false;
    let canPremine = false;
    try {
      canStart = miner.can_start();
      canPremine =
        ALLOW_PREMINE && !canStart && typeof miner.can_premine === 'function' && miner.can_premine();
    } catch (e) {
      log('can_start: ' + ((e && e.message) || e));
      return 'recreate';
    }
    if (canStart) return 'start';
    if (canPremine) return 'premine';
    if (!logged && Date.now() - t0 > 20_000) {
      logged = true;
      ui.miningStatus.textContent = 'Жду завершения предыдущей сессии…';
      log('Предыдущая сессия ещё отправляется — жду, следующая стартует после неё (SDK повторяет отправку сам).');
    }
    if (Date.now() - t0 > BUSY_RECREATE_MS) {
      log(`Майнер не готов ${secs(BUSY_RECREATE_MS)} с — пересоздаю.`);
      return 'recreate';
    }
    await sleep(1000);
  }
  return null;
}

async function waitForCadence() {
  while (state.autoContinueRounds) {
    const left = state.lastLaunchAt + MIN_CYCLE_MS - Date.now();
    if (left <= 0) return;
    ui.miningStatus.textContent = `Следующая сессия через ${secs(left)} с`;
    await sleep(Math.min(1000, left));
  }
}

async function waitForTaps() {
  if (state.pendingTaps.length > 0) return;
  ui.miningStatus.textContent = 'Жду тапов…';
  log('Очередь тапов пуста — жду первый тап, чтобы начать сессию.');
  while (state.autoContinueRounds && state.pendingTaps.length === 0) await sleep(1000);
}

async function maybeClaimReward(miner) {
  if (typeof miner.get_reward !== 'function') return;
  if (!state.lastAcceptedAt || state.lastRewardAt >= state.lastAcceptedAt) return;
  if (Date.now() - state.lastAcceptedAt < REWARD_CLAIM_AFTER_MS) return;
  state.lastRewardAt = Date.now();
  try {
    log('💰 Принятая сессия не выплачена следующей — отправляю get_reward.');
    await miner.get_reward();
  } catch (e) {
    log('get_reward: ' + shortError((e && e.message) || e));
  }
}

async function miningLoop() {
  if (loopRunning) return;
  loopRunning = true;
  let errorStreak = 0;
  try {
    while (state.autoContinueRounds && state.fullRounds < MAX_ROUNDS) {
      try {
        const miner = await getOrCreateMiner();
        // baseline for "credited sessions": tap_sum before the first session of this run
        for (let i = 0; i < 3 && state.autoContinueRounds && state.tapBase === null; i++) {
          if (await refreshTapSum(true)) break;
          await sleep(3000);
        }
        // v22: commit_data probe, once per run, before the first session (read only, not awaited)
        if (!state.startStateLogged) {
          state.startStateLogged = true;
          logContractState('старт прогона');
        }
        warnTapQueue(); // v32 (F202); the balance probe at the start is gone (F209), it runs only from the status button
        await waitForCadence();
        if (!state.autoContinueRounds) break;
        const slot = await waitForSlot(miner);
        if (!slot) break;
        if (slot === 'recreate') {
          state.miner = null;
          discardPremine(miner);
          try {
            miner.free();
          } catch {
            // already gone
          }
          continue;
        }
        if (slot === 'start') await maybeClaimReward(miner);
        await waitForTaps();
        if (!state.autoContinueRounds) break;
        refreshTapSum(false); // not awaited: a read must never delay a start
        await launchSession(miner, slot);
        errorStreak = 0;
      } catch (e) {
        const msg = (e && e.message) || String(e);
        if (!state.autoContinueRounds) break;
        errorStreak += 1;
        hintIfNotOwner(msg);
        if (errorStreak >= 5 && !isTransientNetworkError(msg)) {
          log('Ошибка майнинга, остановка: ' + shortError(msg));
          break;
        }
        const delay = Math.min(5_000 * errorStreak, 30_000);
        log(`Ошибка цикла: ${shortError(msg)} — повтор через ${secs(delay)} с (подряд: ${errorStreak}).`);
        await sleep(delay);
      }
    }
  } finally {
    loopRunning = false;
    finishMining();
  }
}

async function launchSession(miner, slot) {
  state.currentRound += 1;
  state.fullRounds += 1;
  const no = state.currentRound;
  state.tapsThisRound = 0;
  state.lastTapNetworkTime = 0;
  state.nextTapGapMs = TAP_INTERVAL_MS;
  state.computing = false;
  state.lastLaunchAt = Date.now();
  ledgerOf(no).launchAt = state.lastLaunchAt;
  telemOpenWindow(no); // v28: measurement only
  // v22: the hour (UTC) this session is launched in; all its outcomes go to this hour of the hourly table
  const launchHour = new Date().getUTCHours();
  bumpHour(launchHour, 'started');
  ui.miningStatus.textContent = `Сессия ${no}: запуск…`;
  renderCredited();
  log(`▶ Сессия ${no} (${slot === 'premine' ? 'premine: майнится, пока уходит предыдущая' : 'старт'}).`);

  const done = new Promise((resolve) => {
    state.sessionDone = resolve;
  });
  const guard = setTimeout(() => {
    if (state.sessionDone) {
      log(`⚠️ Сессия ${no}: нет завершения майнинга за ${secs(SESSION_DURATION_MS + 120_000)} с — иду дальше.`);
      state.sessionDone();
    }
  }, SESSION_DURATION_MS + 120_000);

  const callback = (raw) => handleMinerEvent(no, raw, launchHour);
  if (slot === 'premine') {
    miner.premine(SESSION_DURATION_MS, callback);
    try {
      miner.release_submit(); // safe early: the SDK submits only after the previous session is through
    } catch (e) {
      log('release_submit: ' + ((e && e.message) || e));
    }
  } else {
    miner.start(SESSION_DURATION_MS, callback);
  }
  try {
    await done;
  } finally {
    clearTimeout(guard);
    state.sessionDone = null;
    state.computing = false;
  }
  telemCloseWindow(no, state.tapsThisRound); // v28: no-op when computation_completed already closed it
  log(`Сессия ${no}: майнинг окончен, отправлено ${state.tapsThisRound} тапов. SDK отправляет её сам.`);
}

function endSessionWait() {
  if (state.sessionDone) state.sessionDone();
}

function handleMinerEvent(no, raw, launchHour) {
  const ev = parseMinerEvent(raw);
  if (!ev || !ev.action) return;
  const a = ev.action;
  const d = ev.data || {};
  const current = no === state.currentRound;

  // v31: a session killed before mining does not burn a full cycle (registry v21 proposal, F182)
  try {
    if ((a === 'complexity_unknown' || a === 'preflight_failed') && current) {
      const lived = Date.now() - (ledgerOf(no).launchAt || state.lastLaunchAt);
      if (lived < ABORT_MAX_MS) {
        state.abortStreak += 1;
        if (state.abortStreak <= ABORT_STREAK_MAX) {
          state.lastLaunchAt = Date.now() - MIN_CYCLE_MS + ABORT_RETRY_MS;
          log(`Сессия ${no}: оборвана до майнинга (${a}, ${secs(lived)} с) — следующая попытка через ${secs(ABORT_RETRY_MS)} с, не через полный цикл (v31). Подряд: ${state.abortStreak}.`);
        } else {
          log(`Сессия ${no}: оборвана до майнинга ${state.abortStreak} раз подряд — дальше полный цикл ${secs(MIN_CYCLE_MS)} с.`);
        }
      }
    } else if (a === 'session_accepted' || a === 'computation_completed') {
      state.abortStreak = 0;
    }
  } catch {
    // never worth breaking mining for
  }

  // measurement: outcome counters per run + hourly table (no effect on behaviour)
  try {
    if (a === 'session_accepted' || a === 'session_rejected') countFate(a, launchHour);
    else if (a === 'preflight_failed' || a === 'complexity_unknown' || a === 'stale_commit_uncancellable')
      countFate(a, launchHour);
    else if (a === 'stale_commit_cancelled')
      countFate(d.ok ? 'stale_commit_cancelled_ok' : 'stale_commit_cancelled_fail', launchHour);
    else if (a === 'submit_session_root') {
      countFate(ev.error ? 'root_fail' : 'root_ok', launchHour);
      if (!ev.error) {
        state.rootDelivered += 1;
        renderTapCount();
      }
    } else if (a === 'submit_session_proof') countFate(ev.error ? 'proof_fail' : 'proof_ok', launchHour);
  } catch {
    // a counter is never worth breaking mining for
  }

  // v24: session ledger
  try {
    const L = ledgerOf(no);
    if (a === 'computation_completed') {
      L.endAt = Date.now();
      if (Number.isFinite(Number(d.taps))) L.taps = Number(d.taps);
      telemCloseWindow(no, Number.isFinite(Number(d.taps)) ? Number(d.taps) : undefined); // v28
      warnTapQueue(); // v32 (F202)
    } else if (a === 'submit_session_root' && !ev.error) {
      L.rootAt = Date.now();
      probeEpoch(no, 'root');
    } else if (a === 'submit_session_proof' && !ev.error) {
      L.proofAt = Date.now();
      probeEpoch(no, 'proof');
    }
    else if (a === 'send_attempt' && /proof/i.test(String(d.kind || '')) && d.message_id) {
      const id = String(d.message_id).slice(-6);
      const last = L.proofIds[L.proofIds.length - 1];
      if (id !== last) {
        L.proofIds.push(id);
        if (last) log(`🔁 Сессия ${no}: proof подписан заново (#${last} → #${id}): патч 0005 работает.`);
      }
    }
  } catch {
    // a ledger is never worth breaking mining for
  }

  if (a === 'tap_computed') {
    if (d.error) {
      state.failedTaps = (state.failedTaps || 0) + 1;
      log(`❌ Тап отклонён локально: ${d.error}`);
    }
    return;
  }

  if (a === 'status_updated') {
    const status = d.status;
    if (current) {
      if (status === 'computing') {
        state.computing = true;
        ui.miningStatus.textContent = `Сессия ${no}: майнинг`;
      } else if (status) {
        state.computing = false;
        if (status === 'submitting' || status === 'held' || status === 'finished' || status === 'removed') {
          ui.miningStatus.textContent = `Сессия ${no}: ${status}`;
          endSessionWait();
        }
      }
    }
    if (status && status !== 'computing') log(`Сессия ${no}: статус ${status}.`);
    return;
  }

  if (a === 'send_attempt') {
    const n = d.attempt || 0;
    // v23: every root / proof / cancel attempt is logged (v22.1: root and proof only 1, 4, 8, ...);
    // proof lines carry the tail of the message id, a change of it means the SDK re-signed the proof (patch 0005)
    const isAll = /cancel|root|proof/i.test(String(d.kind || ''));
    if (d.outcome !== 'ambiguous' || n === 1 || n % 4 === 0 || isAll) {
      const mid = d.message_id ? ` #${String(d.message_id).slice(-6)}` : '';
      log(
        `↻ Сессия ${no}: ${d.kind} попытка ${n}${mid} — ${d.outcome}` +
          (d.node_code ? ` (${d.node_code})` : '') +
          (d.error ? `: ${shortError(d.error)}` : '')
      );
    }
    return;
  }

  if (a === 'session_accepted' || a === 'session_rejected') {
    const ok = a === 'session_accepted';
    recordResult(ok, launchHour);
    if (ok) {
      state.lastAcceptedAt = Date.now();
      state.acceptedEvents += 1;
      renderCredited();
      refreshTapSum(false); // the chain's tap_sum is the real confirmation
      ledgerOf(no).acceptedAt = state.lastAcceptedAt;
      if (typeof ledgerOf(no).taps === 'number') state.acceptedTaps += ledgerOf(no).taps; // v32: for the reconciliation line
      confirmCredit(no); // v24: not awaited, repeats the read until it succeeds
      telemMarkAccepted(no); // v32 (was telemLogEpoch)
    }
    try {
      log(`Сессия ${no}: ${a} payload ${JSON.stringify({ d, error: ev.error || null }).slice(0, 1500)}`);
    } catch {
      // printing is never worth breaking mining for
    }
    log(
      ok
        ? `✅ Сессия ${no}: ПРИНЯТА сетью. ${resultsSummary()}`
        : `⛔ Сессия ${no}: отклонена${ev.error ? ': ' + shortError(ev.error) : ''}. ${resultsSummary()}`
    );
    if (ok) rewardsSoon(); // v34
    return;
  }

  if (a === 'submit_session_root' || a === 'submit_session_proof') {
    const stage = a === 'submit_session_root' ? 'root' : 'proof';
    if (ev.error) {
      hintIfNotOwner(`${ev.error} ${JSON.stringify(d)}`);
      log(
        `Сессия ${no}: ${stage} не доставлен: ${shortError(ev.error)} · продюсер в рассылке: ` +
          hedgeBpSummary(ledgerOf(no).endAt || ledgerOf(no).launchAt || 0, Date.now())
      );
      if (stage === 'root') scheduleRootFailProbe(no); // v31
    } else {
      log(`📨 Сессия ${no}: ${stage} доставлен.`);
    }
    return;
  }

  // everything else the patched SDK reports (premine_*, preflight_failed, stale_commit_*, ...): one short line
  const short = JSON.stringify(d).slice(0, 220);
  if (ev.error) {
    log(`Сессия ${no}: ${a} — ошибка: ${shortError(ev.error)} ${short}`);
  } else {
    log(`Сессия ${no}: ${a} ${short === '{}' ? '' : short}`);
  }
}

function finishMining() {
  state.autoContinueRounds = false;
  state.mining = false;
  state.computing = false;
  state.stoppedAt = Date.now();
  releaseWakeLock();
  ui.miningDot.className = 'dot off';
  ui.miningStatus.textContent = 'Остановлен';
  ui.btnMine.disabled = false;
  ui.btnStop.disabled = true;
  log(`Майнинг остановлен. Сессий запущено: ${state.currentRound}. ${resultsSummary()}`);
  rewardsStop(); // v34
  if (state.tapBase !== null) {
    log(
      `Итог прогона: зачтено ${creditedSessions()} сессий из ${state.currentRound} запущено ` +
        `(Δtap_sum ${state.tapCredited}). Поздний приём возможен: строка «Зачтено сессий» обновляется, пока приложение открыто.`
    );
  }
  log(`Исходы за прогон: ${fatesSummary()}.`);
  log(`${readsSummary()}. ${networkInfo()}.`);
  logHourly();
  logHedge();
  logLedger();
  logTelemetryTotals(); // v28: measurement only (log line)
  renderCredited();
  refreshTapSum(false);
  logContractState('конец прогона'); // v22: is a commit left on the contract (read only, not awaited)
  logCreditReconcile(); // v32
  if (minerIsBusy()) {
    log('⏳ Последняя сессия ещё отправляется — не закрывай приложение, пока не придёт итог.');
  }
  updateClosingConfirmation();
}

async function requestStop() {
  state.autoContinueRounds = false;
  ui.btnStop.disabled = true;
  discardPremine(state.miner);
  if (state.computing && state.miner) {
    log('Остановка: вызываю miner.stop() — накопленные тапы уйдут в контракт сразу.');
    try {
      state.miner.stop();
    } catch (e) {
      log('miner.stop(): ' + ((e && e.message) || e));
    }
    endSessionWait();
    return;
  }
  log('Остановка запрошена — новая сессия не начнётся.');
  endSessionWait();
}

async function checkStatus() {
  try {
    ui.btnStatus.disabled = true;
    const miner = await getOrCreateMiner();
    let data;
    try {
      data = await miner.get_miner_data();
      state.reads.ok += 1;
    } catch (e) {
      state.reads.fail += 1;
      throw e;
    }
    log(
      `Статус майнера: tap_sum=${data.tap_sum}, tap_sum_5m=${data.tap_sum_5m}, ` +
        `epoch_start=${data.epoch_start}, epoch_5m_start=${data.epoch_5m_start}`
    );
    logMinerDataFields(data, 'кнопка статуса'); // v32
    if (state.tapBase !== null) applyTapSum(Number(data.tap_sum));
    log(`Результаты: ${resultsSummary()}`);
    log(creditedEl.textContent);
    logCreditReconcile(); // v32
    log(`Исходы за прогон: ${fatesSummary()}.`);
    log(`${readsSummary()}. ${networkInfo()}.`);
    logHourly();
    logHedge();
    logLedger();
    logTelemetryTotals(); // v28: measurement only (log line)
    if (typeof miner.get_session_state === 'function') {
      try {
        const st = await miner.get_session_state();
        log('Состояние контракта: ' + JSON.stringify(st).slice(0, 400));
      } catch (e) {
        log('get_session_state: ' + ((e && e.message) || e));
      }
    }
    await checkKeyOnChain();
    await readWalletNackl('кнопка статуса'); // v33: wallet NACKL instead of the miner account balance (F81, F82)
  } catch (e) {
    log('Ошибка проверки статуса: ' + ((e && e.message) || e));
  } finally {
    ui.btnStatus.disabled = false;
  }
}

// ---------------------------------------------------------------------
// Minesweeper (the UI used to generate (x, y) tap coordinates)
// ---------------------------------------------------------------------

let grid = [];
let fieldOver = false;
let needsMinePlacement = true;

function newField() {
  fieldOver = false;
  needsMinePlacement = true;
  grid = Array.from({ length: MINESWEEPER_SIZE }, () =>
    Array.from({ length: MINESWEEPER_SIZE }, () => ({ mine: false, open: false, flag: false, count: 0 }))
  );
  ui.msMines.textContent = MINESWEEPER_MINE_COUNT;
  renderGrid();
}

function plantMines(safeRow, safeCol) {
  let placed = 0;
  while (placed < MINESWEEPER_MINE_COUNT) {
    const r = Math.floor(Math.random() * MINESWEEPER_SIZE);
    const c = Math.floor(Math.random() * MINESWEEPER_SIZE);
    const tooCloseToFirstClick = Math.abs(r - safeRow) <= 1 && Math.abs(c - safeCol) <= 1;
    if (!grid[r][c].mine && !tooCloseToFirstClick) {
      grid[r][c].mine = true;
      placed++;
    }
  }
  for (let r = 0; r < MINESWEEPER_SIZE; r++) {
    for (let c = 0; c < MINESWEEPER_SIZE; c++) {
      if (!grid[r][c].mine) {
        grid[r][c].count = neighborsOf(r, c).filter(([nr, nc]) => grid[nr][nc].mine).length;
      }
    }
  }
}

function neighborsOf(row, col) {
  const result = [];
  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      if (dr === 0 && dc === 0) continue;
      const r = row + dr;
      const c = col + dc;
      if (r >= 0 && r < MINESWEEPER_SIZE && c >= 0 && c < MINESWEEPER_SIZE) result.push([r, c]);
    }
  }
  return result;
}

// v27: one click = one render. The recursion (flood fill) only changes the grid; the field is drawn once.
function openCellInner(row, col) {
  const cell = grid[row][col];
  if (cell.open || cell.flag) return false;

  if (needsMinePlacement) {
    plantMines(row, col);
    needsMinePlacement = false;
  }

  recordTap(row, col);
  cell.open = true;

  if (cell.mine) {
    fieldOver = true;
    revealAllMines();
    return true;
  }

  if (cell.count === 0) {
    for (const [nr, nc] of neighborsOf(row, col)) {
      if (!grid[nr][nc].open && !grid[nr][nc].flag) openCellInner(nr, nc);
    }
  }
  return false;
}

function openCell(row, col) {
  if (fieldOver || !state.autoContinueRounds) return;
  const cell = grid[row][col];
  if (cell.open || cell.flag) return;
  const exploded = openCellInner(row, col);
  renderGrid();
  if (exploded) {
    log('💥 Подрыв! Жми «Новое поле», чтобы продолжить майнить.');
    return;
  }
  checkFieldComplete();
}

function recordTap(row, col) {
  if (!state.autoContinueRounds) return;
  state.tapCount += 1;
  ui.cellCount.textContent = state.tapCount;
  tg?.HapticFeedback?.impactOccurred?.('light');
  queueTap(row, col);
}

function toggleFlag(row, col, event) {
  event.preventDefault();
  if (fieldOver || !state.autoContinueRounds) return;
  const cell = grid[row][col];
  if (cell.open) return;
  cell.flag = !cell.flag;
  const minesLeft = MINESWEEPER_MINE_COUNT - grid.flat().filter((c) => c.flag).length;
  ui.msMines.textContent = minesLeft;
  renderGrid();
}

function revealAllMines() {
  for (let r = 0; r < MINESWEEPER_SIZE; r++) {
    for (let c = 0; c < MINESWEEPER_SIZE; c++) {
      if (grid[r][c].mine) grid[r][c].open = true;
    }
  }
}

function checkFieldComplete() {
  if (grid.flat().every((c) => c.mine || c.open)) {
    fieldOver = true;
    log('🎉 Поле пройдено! Жми «Новое поле».');
  }
}

function renderGrid() {
  ui.msGrid.innerHTML = '';
  for (let r = 0; r < MINESWEEPER_SIZE; r++) {
    for (let c = 0; c < MINESWEEPER_SIZE; c++) {
      const cell = grid[r][c];
      const el = document.createElement('div');
      el.className = 'ms-cell';
      if (cell.open) {
        el.classList.add('open');
        if (cell.mine) {
          el.classList.add('mine');
          el.textContent = '💣';
        } else if (cell.count > 0) {
          el.textContent = cell.count;
        }
      } else if (cell.flag) {
        el.classList.add('flag');
        el.textContent = '🚩';
      }
      el.addEventListener('click', () => openCell(r, c));
      el.addEventListener('contextmenu', (e) => toggleFlag(r, c, e));
      ui.msGrid.appendChild(el);
    }
  }
}

// ---------------------------------------------------------------------
// Wire up buttons and boot
// ---------------------------------------------------------------------

ui.btnConnect.addEventListener('click', connectWallet);
ui.btnConfirmed.addEventListener('click', confirmWallet);
ui.btnMine.addEventListener('click', startMining);
ui.btnStop.addEventListener('click', requestStop);
ui.btnStatus.addEventListener('click', checkStatus);
ui.btnForget.addEventListener('click', forgetWallet);
ui.btnRestart.addEventListener('click', () => {
  if (state.autoContinueRounds) {
    newField();
    log('Новое поле создано.');
  }
});

log(
  'Приложение загружено. Инициализация SDK… [сборка: ' +
    APP_VERSION +
    ', bee-sdk 6.0.0, запуск ' +
    new Date().toISOString() +
    ']'
);
rewardsIdle(); // v34
boot();
