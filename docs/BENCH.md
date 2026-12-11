# Benchmarks & Verification Gates

All numbers below are measured from automated offline gates and live production `metrics.jsonl` telemetry (v3.1 / R18).

## 1. Automated Quality Gates

| Suite | Command | Result | What It Verifies |
|---|---|---|---|
| Regression Smoke Gate | `node tools/smoke-gate.mjs` | **13/13 PASS** (~13s) | H1–H12: `thoughtSignature`/`functionCall` non-empty guard, SAFETY regex, CRLF exponential keepalive, mid-stream splice, anchor-only hedge + 10m SHA1 dedup, parallel proxy failover, ASCII lexicon boundary guard, multi-field `foldToolResp` pairing & signature immutability |
| Property-Based Invariants | `node tools/prop-invariants.mjs` | **5/5 PASS (2,100 trials)** | Randomized lexicon ASCII boundary preservation, verdict classification, `foldToolResp` call/response/signature conservation & idempotency, `trimCtx` bidirectional pairing, `repClean` sanitization |
| Runtime Health Check | `node tools/health.mjs` | **17/17 PASS** | Port 50100 listening, proxy CONNECT + TLSv1.3 reachability, lexicon integrity, config sanity, live stream keepalive (`FIRST_BYTE < 12s`, `HAS_KA=true`, `HAS_BODY=true`), watchdog heartbeat |

## 2. Historical Tool-Response Folding (`foldToolResp`, Live Metrics)

Measured on live multi-turn Agent traffic (`new_schema_n=185`, `folded_n=131`, `ORPHAN=0`, `SIG_EQ=true`):

| Turn Bucket | Folded Samples | Total Body Drop (P50) | `functionResponse` Drop (P50) | `FR >= 40%` Ratio | TTFB Delta (Same Bucket) |
|---|---|---|---|---|---|
| `< 20` turns | 12 | -25.1% | -69.5% | 10/12 | **-30.3%** (`10803ms → 7526ms`) |
| `20–60` turns | 40 | -32.3% | -73.6% | **40/40** | — |
| `60–120` turns | 55 | **-40.9%** | **-75.0%** | **55/55** | — |
| `> 120` turns | 24 | -13.2% | -63.7% | **24/24** | — |

> Note: `thoughtSignature` (~28.5%), `functionCall` (~22.3%), and `systemInstruction`/tool schemas (~13.5%) are strictly untouched to guarantee zero HTTP 400 errors during multi-turn replay.

## 3. Quota Amplification & First-Pass Stability (R18)

| Window | Requests (`n`) | Amplification (`upCalls / n`) | First-Pass Clean (`at=0, esc=""`) | Pass Rate (`v=pass`) |
|---|---|---|---|---|
| `last_50_generate` (post-R18) | 50 | **1.02** | **98.0% (49/50)** | **100.0%** |

Default open-source config ships with `hedgeMs: 0` (`amp = 1.00`, zero extra quota amplification). Advanced users may opt in to anchor-only hedging (`hedgeMs: 7500`, `hedgeAnchorOnly: true`, `hedgeDedupMs: 600000`) via hot-reloaded `config.json`.
