# AI Infrastructure & Bare-Metal Local Inference Chronicle Dossier

- Reference date: 2026-12-26
- Scope: Local LLM inference, bare-metal accelerator kernel tuning, two-node LiteLLM OSS routing, hook-driven local knowledge memory, and end-to-end coding benchmarks (2026-05 to 2026-12)
- De-identification & scope status: Complete (zero personal legal names, affiliations, emails, private IPs, internal hostnames, local filesystem paths, credentials, or workplace domain references; only the public Hugging Face handle `yunsooJ` and public Apache-2.0 repository links are retained)
- Node aliases: `Spark-Node` (NVIDIA DGX Spark GB10, 128 GiB unified memory), `QB2-Node` (Tenstorrent QuietBox 2, 2x Blackhole P300c = 4x Blackhole ASIC, 480 Tensix cores, 128 GiB GDDR6, Ryzen 7 9700X + 249 GiB DDR5), `Dev-Workstation` (Windows 11 + RTX 4070 Laptop 8 GB), `NPU-Laptop` (Intel Core Ultra Lunar Lake NPU 4000, 32 GB RAM)

---

## 1. Verified Executive Metrics

| Axis | Baseline | Final Breakthrough (2026-12-26) | Measured Gain |
|---|---|---|---|
| **748.5B MoE Decode & On-Chip Chain (`DeepSeek-V4.1-Flash-1214`, `QB2-Node`)** | Pure CPU (`Ryzen 7 9700X`): `3.49 tok/s` (worst spin contention `0.92 tok/s`), PP=4: `14.85 tok/s` | `v6.2 (M12 v4.2 + SmartQueue)`, full **1M** context, `--experts 6`, 100% GDDR6 (15,744 experts): **`116.20 avg / 150.86 peak tok/s`** (`0` decode regression from `v5.1` 256K `116.66 / 153.43`), Zero-PCIe chain **`13.56 ms/L`** (`3.05x`), **`92.4%-98.2%`** BH util | **33.3x** vs CPU / **7.82x** vs PP=4 / **3.05x** attention chain (`41.4 -> 13.56 ms/L`) |
| **748.5B 1M Cold Prefill, Warm TTFT & SmartQueue Multi-User** | PP=4 100% GDDR6 hybrid: `143.09 s` 1K TTFT, max `8K`, `~373 s` FIFO HOL block | `1K 2.43 s` (**`58.9x`**), **`64K 61.99 s (1,057 t/s)`**, **`256K 247.11 s (1,061 t/s)`**, **`1M 1,121.67 s (18m 42s)`** lossless / **`953.70 s (15m 54s, 1,099 t/s)`** M11 Fast; real 1M warm **`129 ms`** (`dT=4`) / **`599 ms`** (`0.98 GB` RAM restore); `SmartQueue` `P0 10.48 s` (`fast_lcp` **`116 ms`** @ `99.93%`); Vision **`1.80 s`** (`0 MiB` VRAM) | **58.9x** 1K TTFT / **128x** context (`8K -> 1M`) / **1.51x** prefill vs `v6.0` / FIFO HOL eliminated |
| **1M-Context Cold Prefill (`Qwen4-35B-A3B`, `QB2-Node`)** | `tt-metal/ttnn`: `497.60 s` / baseline `tt-lab` Default: `228.99 s` (`--fast`: `166.45 s`) | Bare-metal `tt-lab` tuned (`Min-Heap` + `chunk=7680` + `1300-1325 MHz` + `blk4`): **`63.09 s`** (peak tuning `58.35 s`, `17,960 tok/s`) | **7.89x** vs `ttnn` / **3.63x** vs baseline `tt-lab` |
| **1M Cross-Document Restore (`Q4PrefixCache`)** | Recompute 1M each query (`166.45-497.60 s`), BAR0 MMIO save `171.5 s` (`67 MB/s`) | 8-channel device-driven PCIe DMA save `3.80 s` (`45x`) + Host RAM restore **`3.39 s`** (`341,107 tok/s` eff.) / NVMe restart restore **`6.35 s`** | **49x - 146x** faster warm TTFT |
| **Video Generation E2E (`MiniMax-H3`, `1344x768`, 4-step)** | Reference `74.57-77.7 s` (cold `105.49 s`, boot `578 s`, single `5.2 s` clip) | Arm I tuned: warm **`48.89 s`**, cold **`48.98 s`**, boot `101.3 s`, chained max **`30.79 s`** (`739f`, Zero-OOM) | **1.58x** warm / **2.15x** cold / **5.7x** boot / **5.9x** duration |
| **30B Multimodal Inference (`Muse-Glimmer-1.5-30B`, `QB2-Node`)** | Single-user without DFlash-2: `43.4 tok/s` | Native 4-chip DFlash-2 + `CandidateSelector`: Python **`205.2 tok/s`** (`4.73x`), B=32 **`792.3 tok/s`**, 1M context + 0-DRAM CPU Vision | **4.73x** single / **95/100** real coding agent pilot (0 hallucinations) |
| **Local Engineering Memory (`Decision DB` + `LocalKnowledge`)** | Scattered session logs and notes, polling cron proposals | 5 lifecycle hooks + `RTX 4070` `BGE-M3` (1024d) + SQLite FTS5 hybrid: **1,297 sessions -> 2,119 normalized decisions**, `3,638` vectors in `5.08 s` | 0 LLM cron calls, 0 console popups (150 s check), blocks rejected-option loops |

---

## 2. Three-Era Chronicle (2026-05 to 2026-12)

### Era 1 (2026-05 to 2026-11): Unified-Memory Wall, Visible TTFT, Storage Hygiene & Five-Hook Local RAG

1. **DGX Spark Bandwidth Ceiling & `Unsloth NVFP4 + vLLM MTP` 2.50x Breakthrough (2026-08)**
   - **Symptom**: Serving `Qwen3.8-27B-NVFP4` on `Spark-Node` via SGLang (MTP OFF) stalled at **`12.165 tok/s`**, too slow for responsive coding agents, while a 32K context window truncated large codebases.
   - **Root Cause**: On GB10 unified memory (`273 GB/s`), single-token decode is strictly memory-bandwidth-bound, BF16 KV at 256K risks OOM, and early `sm_121` paths fell back to slower Marlin kernels.
   - **Fix**: Enabled `FP8 E4M3` KV cache (~1.01M token KV pool) + 256K context + 32K output cap, paired with `Unsloth NVFP4` checkpoints and vLLM nightly **`MTP speculative tokens=5`**.
   - **Impact**: Single-stream decode jumped `12.165 -> 30.407 tok/s` (**2.50x**), unlocking end-to-end OpenCode workflows.
2. **Exposing the TTFT Illusion -> Dual `Visible TTFT` Telemetry (2026-08)**
   - **Symptom**: Standard first-SSE TTFT read **`0.186 s`** (5-run avg `0.297 s`), yet users waited over 4 seconds before seeing text.
   - **Root Cause**: Reasoning models emitted 94 hidden thinking tokens before the first visible character (`4.245 s`, avg `4.364 s`).
   - **Fix**: Standardized dual logging of both first-SSE TTFT and first-visible-character Visible TTFT across all local benchmarks.
3. **Model-Cache Disk Recovery & Non-Root Systemd (`Spark-Node`, 2026-05 to 2026-06)**
   - Parallel tests of `Nemotron-3-Super-120B-A12B-NVFP4` (86 GB), `Nemotron-3-Nano-30B-A3B-FP8` (31 GB), and `Devstral-Small-2-24B` (25 GB) filled 840 GB of a 916 GB volume down to 30 GB free. Cleaning 11 GB of aborted `.incomplete` files and 67 GB of stale HF caches restored 107 GB free, while `loginctl linger` + user systemd units provided rootless auto-start.
4. **Replacing LLM Crons with Five-Hook Local RAG & Harness Pruning (`LocalKnowledge`, 2026-10 to 2026-11)**
   - **Symptom**: A 4-hour LLM cron wasted tokens on idle days, Windows background workers flashed console windows, and 147 dormant agent skills bloated context budgets.
   - **Fix**: Wired 5 global lifecycle hooks (`SessionStart`, `PostToolUse`, `Stop`, `SessionEnd`, `Interrupt`) into a single 30 s coalescing worker using local `RTX 4070` `BGE-M3` FP16 (1024-dim) + SQLite FTS5 bigram RRF with `CREATE_NO_WINDOW`. Pruned 147 dormant skills down to 24 and locked a single `<24 KB` synced global ruleset.
   - **Impact**: **0 console popups** across 150 s continuous observation and **34/34** regression tests PASS.

---

### Era 2 (2026-12-01 to 2026-12-14): Two-Node Local AI Lab & Bare-Metal 1M Prefill on QuietBox 2

1. **Two-Node Personal AI Lab & LiteLLM OSS Router (2026-12-01 to 12-10)**
   - Split the always-on local gateway (`Spark-Node`: Caddy, Open WebUI, LiteLLM `v1.112.2` OSS `:4000`, Postgres, Qdrant, Tika, n8n + isolated Code Sandbox + SearXNG, `bge-m3` RAG, `GLM-OCR`, `_gpu_lock`-serialized `Qwen-Image`/`Anima`, `spark-fallback` LLM) from heavy 4x Blackhole inference silicon (`QB2-Node`).
   - Audited the live LiteLLM `v1.112.2` OSS container source directly to stick strictly to pure OSS routing features (`allowed_routes`, `max_parallel_requests`, automatic `spark-fallback`), fixed OpenCode `v2.4.5`'s custom provider `auth.json` key bug via `{file:...}` indirection, and eliminated 22-31 s image GPU swap thrashing.
2. **Video DiT (`MiniMax-H3`) Arm A->I Silicon Tuning (2026-12-03, HF #1)**
   - Documented negative results: `Arm D1` (`bfloat8_b` activations) regressed `+0.56 s`, `Arm D2` (`trace_denoise=True`) OOMed past 31.83 GiB/chip, and `DiT SDPA LoFi` dropped PCC to `0.79-0.93`.
   - Kept SDPA at `HiFi2`, applied `LoFi` strictly to linear matmuls, recovered `+4.14 GB/chip` CCL ping-pong leaks, and added a dynamic arena (`preamble 7.9 -> 0.1 s`, `79x`).
   - Results: 5.2 s `1344x768` warm `74.57 -> 48.89 s` (`1.58x`), cold `105.49 -> 48.98 s` (`2.15x`), boot `578 -> 101.3 s` (`5.7x`), chained `ref2va` **`30.79 s` (`739f`, `5.9x`)** Zero-OOM.
3. **vLLM + 110-Core C++ GDN Kernel, Block FP8 Loader & CJK Shield (`Qwen4-35B-A3B`, 2026-12-04 to 12-05, HF #2-#3)**
   - Wrote a 110-core single-launch C++ Gated DeltaNet kernel (`PCC=1.000000`, `B=32: 759.4 tok/s`), BFP8 Paged KV (`2.1M` tokens in `10.65 GiB/chip`), flat `32.28 tok/s` at 65K via Block-128 QSA Sparse Indexer, on-the-fly `[128,128]` block FP8 loader (`113.6 -> 60.2 GB`, `96/96` parity), and 55,328-token Hanzi CJK Shield (`-1e4` penalty).
4. **Silicon X-Ray: Bare-Metal `tt-lab` 1M Prefill `497.60 / 228.99 -> 58.35 s` / RAM Cache `3.39 s` (2026-12-12, HF #4)**
   - On-chip cycle timers in `brisc_q4_pf.cpp` revealed DRAM multicast took `2.68 s` and FPU matmul `10.63 s`, while `sync_bar` wasted **`43.85 s`** due to 480-thread `quickselect(1024)` Jensen inequality serialization (`1 - (1-p)^480 ~ 100%`).
   - Five stacked fixes: (1) SFPU `strip_max` skip + 512 Binary Min-Heap (`sync_bar 43.85 -> 2.57 s`, `17.1x`), (2) `7,680` chunk alignment (120 cores x 4 batches, `-Os` I-cache win of `2.5 s` over `-O2`), (3) stable `1,300-1,325 MHz` DVFS (`47.9-49.8 °C`) + `112-strip big_slab`, (4) `--pf-idx-blk4` coalescing (`63.09 s`, peak `58.35 s` / `17,960 tok/s`), (5) 64 MiB pinned 8-channel device-driven PCIe DMA (`171.5 -> 3.80 s`, `45x`) giving **`3.39 s` RAM restore** (`341,107 tok/s` eff.) and **`6.35 s` NVMe restore**, passing 3/3 1M Needle and 195/200 (97.5%) GSM8K.
5. **Intel Lunar Lake NPU 4000 (`onw`) Surgical Merge, BF16 F3, Thinking Guard & KVM VM Bridge (2026-12-12 to 12-14, HF #5-#6)**
   - Merged 6,708 matrices into Hadamard-rotated NF4/INT4/INT8 with exact GGUF `[2,16,128]` -> HF/onw `[16,2,128]` V-head inverse permutation (max logit error `0.00072`, 0 Korean corruption, 53 downloads, `ONW_EXPERT_GB=11` under WDDM 50% cap).
   - Shipped lossless BF16 F3 single-rounding merge, `Thinking Guard` (`4096` budget + loop detect), and `qb2-vm-bridge` isolating Slot 0 for interactive traffic and capping KVM VM bursts to Slot 1.

---

### Era 3 (2026-12-15 to 2026-12-26): Local Decision DB, 95/100 Agent Pilot & 748.5B 1M Zero-PCIe TP=4 (`v6.2`)

1. **Local Lab Self-Amplification: Unified Decision DB (2026-12-20)**
   - Consolidated 1,297 sessions (169 Claude Code, 19 Cowork, 1,109 Codex; excluding 2,328 duplicate subagent records) and 222 notes into SQLite + FTS5 + BGE-M3.
   - **85.5%** of extraction ran locally on `QB2-Node` + `Spark-Node`; `RTX 4070` embedded 3,638 vectors in `5.08 s`, followed by cosine `>= 0.92` merge (-23) and 344-pair chronological audit (-79, 44 `SUPERSEDES`), yielding **2,119 normalized decisions** (0 secret hits) injected on `SessionStart`.
2. **30B Multimodal Port & 95/100 Real Coding Agent Pilot (`Muse-Glimmer-1.5-30B`, 2026-12-20 to 12-21, HF #7)**
   - Native 4-chip DFlash-2 with exact host inverse transforms for `output_multiplier(0.1961)` and `tanh(20.0)` softcap delivered **100% mathematically lossless** `43.4 -> 205.2 tok/s` (`4.73x`, B=32 `792.3 tok/s`), 1M KV, 0-DRAM 50L ViT-G/14 CPU Vision, and APC-preserving tail `fast/think` switching.
   - Full raw JSON trace audit resolved a regex mis-grade (OpenCode `v2.5.0` `execute` wrapper around MCP calls such as `tools.local_knowledge.decision_search(...)`), confirming **95/100** (`482.97 s`, 47 tool calls, 9/9 real `decision_id` citations, 100/100 unit tests passed on isolated code edits).
3. **748.5B `DeepSeek-V4.1-Flash-1214` on 4x Blackhole: `3.49` -> `v5.1 M8.2-v3` -> `v6.2 M12 v4.2` 1M + SmartQueue (2026-12-23 to 12-26, HF #8)**
   - Held all **15,744 experts** (15,360 main + 384 DSpark-3) 100% in 128 GiB GDDR6 (`0` CPU lane) via Zipf tiering (`2,828` HOT `BFP2_b` + `12,916` COLD 5-core RISC-V `BH-TQ1_75`), progressing from `0.92 tok/s` spin regression -> `3.49` CPU -> `6.25` Hybrid -> `14.85/18.03` PP=4 (`143.09 s` 1K TTFT) -> `85.10/112.47` M7.2 -> `116.66/153.43` `v5.1 M8.2-v3` (256K, `3.59 s` 1K TTFT).
   - **Dec 25-26 `v6.0 -> v6.1 -> v6.2 (M12 v4.2)` breakthrough**: Expanded context 4x to full **1M (`1,048,576`)**, added **`M10c` `73.3 TFLOP/s BFP8_K` on-chip `INDEX_TOPK` (`26.4x`)** + `85-186x` incremental 1M tokenizer, built in-process **4-lane `SmartQueue` (`P0-P3`)** with bit-exact YOCO `kv_only=1` slicing (`max_diff=0.00e+00`, `16K` idle / `8K` contended), doubling-chunk exact `fast_lcp()` (`116 ms` @ `99.93%`, fixing token-23 collision), per-user DRR, and **`80 GiB / 64-slot` `FastSlotBuf`** eliminating `~373 s` FIFO HOL blocking (`S4a` `P0 10.48 s < P1 14.05-17.58 s < P2 51.68 s`, `0` errors).
   - Fused **`M12 v4.2` Zero-PCIe On-Chip Sparse Attention Chain** (`wq_b -> SPARSE_ATTN [Hardware SFPU O_ACC + 4-core BFP8_KV + persistent L1 weight cache] -> wo_chain` at **`13.56 ms/L` / `3.05x`**, `cos=0.9999974`, `0/480` canary) + host-gap elimination -> **`92.4%-98.2%` BH util**, **`116.20 avg / 150.86 peak tok/s`** decode (zero regression, 7/7 PASS), lossless cold prefill **`1K 2.43 s (58.9x vs PP=4)`**, **`64K 61.99 s (1,057 t/s)`**, **`256K 247.11 s (1,061 t/s)`**, **`512K 518.96 s (1,010 t/s)`**, **`1M 1,121.67 s (18m 42s, 934 t/s)`** (opt-in `M11 Fast` **`1M 953.70 s / 15m 54s / 1,099 t/s`** preserving exact `e=6` decode), real 1M warm **`129 ms`** (`dT=4`) / **`554 ms`** (`dT=31`) / **`599 ms`** (`0.98 GB` RAM restore, `4/4` needles PASS, `94.27-98.0 GiB` free RAM), **`1.80 s`** 0-VRAM CPU Vision (`143.66 t/s` post-text), zero NVMe cache repack (`~25 s` warm reload), standalone OpenAI `/v1/chat/completions` + Anthropic `/v1/messages`. Evaluated and rejected `Hybrid CLS-v2` Online-TTT LoRA for QB2's `0.98 GB/1M` lossless engine.
4. **End-to-End 0->1 Local Coding Benchmarks (2026-12-09 to 12-25)**
   - Built four complete applications locally from scratch: `racing-game` (Three.js r187 1.7 km procedural track), `roguelike` (zero-dependency dungeon + `node --test`), `slash-goal` (deterministic physics + Web Audio + 16/16 unit tests PASS), and `voxel-sandbox` (64x48x64 world, 206 chunks / 38,742 culled triangles, DDA raycast, 5/5 tests PASS, 0 browser errors).

---

## 3. Verified Public Hugging Face Portfolio (8 Apache-2.0 Repositories)

Profile: `https://huggingface.co/yunsooJ` (all 8 verified `private=false`, `gated=false`, `Apache-2.0` via unauthenticated Hub API).

1. [`yunsooJ/minimax-h3-tenstorrent-qb2-opt`](https://huggingface.co/yunsooJ/minimax-h3-tenstorrent-qb2-opt) (2026-12-03, 36 dl) - MiniMax-H3 Arm I 1.58x warm / 30.79 s Zero-OOM.
2. [`yunsooJ/qwen4-35b-a3b-tenstorrent-qb2`](https://huggingface.co/yunsooJ/qwen4-35b-a3b-tenstorrent-qb2) (2026-12-04) - vLLM 0.31.0 1M KV + 110-core C++ GDN kernel (`B=32: 759.4 tok/s`).
3. [`yunsooJ/Qwen4-35B-A3B-FP8`](https://huggingface.co/yunsooJ/Qwen4-35B-A3B-FP8) (2026-12-05) - 60.2 GB `[128,128]` block FP8 loader + 23 fused C++ kernels + CJK Shield.
4. [`yunsooJ/Qwen4-35B-A3B-SC117-GSQ-RCO-QB2`](https://huggingface.co/yunsooJ/Qwen4-35B-A3B-SC117-GSQ-RCO-QB2) (2026-12-12) - Bare-metal `tt-lab` 58.35 s 1M cold prefill / 3.39 s RAM cache.
5. [`yunsooJ/Qwen4-35B-A3B-abliterated-multilingual-nf4-onw`](https://huggingface.co/yunsooJ/Qwen4-35B-A3B-abliterated-multilingual-nf4-onw) (2026-12-12, 53 dl) - Intel Lunar Lake NPU 4000 6,708-tensor surgical NF4 LoRA merge.
6. [`yunsooJ/Qwen4-35B-A3B-SC117-BF16-F3-QB2`](https://huggingface.co/yunsooJ/Qwen4-35B-A3B-SC117-BF16-F3-QB2) (2026-12-13) - Lossless BF16 + FP16 LoRA single-rounding reference line.
7. [`yunsooJ/muse-glimmer-1.5-30b-tenstorrent-uncensored-qb2`](https://huggingface.co/yunsooJ/muse-glimmer-1.5-30b-tenstorrent-uncensored-qb2) (2026-12-21) - 1M multimodal + lossless 4-chip DFlash-2 (`205.2 tok/s`).
8. [`yunsooJ/DeepSeek-V4.1-Flash-1214-GSQ-RCO-QB2`](https://huggingface.co/yunsooJ/DeepSeek-V4.1-Flash-1214-GSQ-RCO-QB2) (2026-12-26, `v6.2 M12 v4.2 + SmartQueue`) - 748.5B MoE Virtual 1-GPU TP=4 (`116.20 avg / 150.86 peak tok/s` decode, full `1M` context, `>1,050 t/s` lossless prefill, `1M` in `18m 42s` / `15m 54s` M11 Fast, `129 ms` / `599 ms` warm, 4-lane `SmartQueue`, `1.80 s` 0-VRAM Vision).
