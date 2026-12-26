# Deep Technical Research Context: Local AI Hardware, Bare-Metal Kernels & Agent Memory

> **Summary**
> This reference validates primary hardware and research baselines behind the AI Infrastructure Engineering Chronicle: the memory bandwidth wall between desktop unified memory (NVIDIA DGX Spark) and distributed GDDR6 spatial silicon (Tenstorrent QuietBox 2), 1M-context KV-cache and prefill pressure, sub-2-bit MoE quantization, preemptive single-stream multi-user scheduling (`SmartQueue`), two-node local LiteLLM routing, and event-driven decision memory.

---

## 1. Three-Era Technical Progression Against Primary Literature

### Era 1 (2026.05 - 2026.11): Unified-Memory Wall (DGX Spark) & Hook-Driven Local RAG
- **Hardware context**: [NVIDIA DGX Spark](https://www.nvidia.com/en-us/products/workstations/dgx-spark/) pairs a GB10 Grace Blackwell SoC with 128 GB coherent unified LPDDR5x (256-bit), enabling 200B-class residency on a desktop at **273 GB/s** peak bandwidth. Because autoregressive decode streams active weights once per token, dense large models hit the bandwidth ceiling regardless of FP4 compute (1 PFLOP). Early workstation Blackwell (`sm_120`/`sm_121`) paths also risked falling back to slower Marlin kernels instead of native FlashInfer/CUTLASS schedules.
- **Technical advances**:
  1. **Inference layer**: Bypassed the bandwidth wall with [NVFP4](https://developer.nvidia.com/blog/introducing-nvfp4-for-efficient-and-accurate-low-precision-inference/), FP8 E4M3 KV caching, and vLLM MTP-5 (`12.165 -> 30.407 tok/s`, `2.50x`), and established dual Visible TTFT measurement (`0.186 s` raw SSE vs `4.245 s` first visible character) for reasoning models.
  2. **Agent memory layer**: Replaced polling LLM crons with lifecycle hooks backed by [BGE-M3](https://arxiv.org/abs/2402.03216) dense embeddings and SQLite FTS5 (BM25) hybrid search plus structured ADR records to stop coding agents from re-proposing rejected architectures.

### Era 2 (2026.12.01 - 12.14): Two-Node Local AI Lab & Bare-Metal 1M Prefill
- **Systems context**: Separating an always-on unified-memory router/auxiliary node (`Spark-Node`) from a dedicated 4-chip distributed accelerator (`QB2-Node`) isolates experimental kernel restarts from local clients. For 1M-token prefill, overcoming $O(N^2)$ attention requires combining [FlashAttention-2](https://arxiv.org/abs/2307.08691)/[3](https://arxiv.org/abs/2407.08608) tiling, [Sarathi-Serve](https://arxiv.org/abs/2403.02310) chunked prefill, [Ring Attention](https://arxiv.org/abs/2310.01889), and linear-sparse hybrids like [Gated DeltaNet](https://arxiv.org/abs/2412.06464).
- **Technical advances**:
  1. Unified both nodes behind [LiteLLM Proxy](https://docs.litellm.ai/docs/routing) with route aliases and [Fallbacks](https://docs.litellm.ai/docs/routing/fallbacks) as a clean OpenAI-compatible personal lab router.
  2. Handled KVM/VFIO/IOMMU/`tt-kmd` constraints via a dedicated slot-fenced VM bridge (`qb2-vm-bridge`) and engineered bare-metal `tt-lab` firmware fixes (512 Binary Min-Heap removing the 480-thread Jensen barrier, 7,680 chunk alignment, 1,300-1,325 MHz DVFS, 45x 8-channel PCIe DMA prefix cache) to drop 1M cold prefill from `497.60 s` / `228.99 s` down to `58.35 s` (`3.39 s` warm RAM restore).

### Era 3 (2026.12.15 - 12.26): Multi-Architecture Open Releases & 748.5B 1M Zero-PCIe TP=4 (`v6.2`)
- **Systems context**: Holding a 700B+ MoE model entirely inside 128 GiB GDDR6 on a single workstation at full 1M context requires combining importance-matrix sub-2-bit mixed precision ([ISTA-DASLab GSQ-RCO](https://arxiv.org/abs/2604.18556)), symmetric TP=4 without pipeline bubbles, on-chip RISC-V unpack kernels, fused Zero-PCIe on-chip sparse attention chains, bit-exact YOCO `kv_only=1` preemptive slicing, block-diffusion speculative decoding ([DFlash](https://arxiv.org/abs/2602.06036)), and 0-VRAM vision + host RAM slot pooling.
- **Technical advances**: Loaded all 15,744 experts of 748.5B DeepSeek-V4.1-Flash into 128 GiB GDDR6 (`0` CPU lane) and advanced from PP=4 (`14.85 tok/s`) through `v5.1 M8.2-v3` (256K, `116.66 / 153.43 tok/s`) to **`v6.2 M12 v4.2 + SmartQueue`**: full **1M** context, Zero-PCIe On-Chip Sparse Attention Chain (`13.56 ms/L`, `3.05x` vs `41.4 ms/L`, `cos=0.9999974`), `M10c` `73.3 TFLOP/s BFP8_K` indexer (`26.4x`), **`92.4%-98.2%` BH util**, **`116.20 avg / 150.86 peak tok/s`** decode (zero regression), lossless cold prefill **`>1,050 t/s`** (`64K 61.99 s`, `256K 247.11 s`, `1M 1,121.67 s` / `18m 42s`; opt-in `M11 Fast` `1M 953.70 s` / `15m 54s`), real 1M warm **`129 ms`** (`dT=4`) / **`599 ms`** (`0.98 GB` RAM restore), 4-lane `SmartQueue` (`P0 10.48 s`, `fast_lcp 116 ms` @ `99.93%`), and `1.80 s` 0-VRAM CPU Vision, alongside Intel Lunar Lake NPU 4000 NF4 surgical LoRA merging and lossless 4-chip DFlash-2 multimodal serving (`205.2 tok/s`).

---

## 2. Track A: Desktop & Workstation Local AI Hardware Bandwidth Comparison

$$\text{Decode Throughput (tok/s)} \approx \frac{\text{Effective Memory Bandwidth (GB/s)}}{\text{Active Weight Bytes per Token (GB)} + \text{KV Cache Read per Token (GB)}}$$

| Platform | Memory Capacity & Topology | Peak Bandwidth | Architectural Profile for Local LLMs | Primary Source |
|---|---|---|---|---|
| **NVIDIA DGX Spark (GB10)** | **128 GB** coherent unified memory (LPDDR5x, 256-bit) | **273 GB/s** | 1 PFLOP FP4 sparse, up to 200B residency. Bandwidth-bound on dense 70B (~4.5-5.8 tok/s); strong for small-active MoE, gateways, and auxiliary services. | [NVIDIA DGX Spark](https://www.nvidia.com/en-us/products/workstations/dgx-spark/) |
| **Tenstorrent QuietBox 2 (2x Blackhole P300c)** | **128 GB GDDR6** distributed (32 GB x 4 ASIC) + **256 GB DDR5** | **2,048 GB/s** (512 GB/s/ASIC) | 480 Tensix cores + Ryzen 7 9700X. Custom symmetric TP=4 + M12 v4.2 Zero-PCIe on-chip chain mobilizes 7.5x DGX Spark's theoretical bandwidth at up to 98.2% chip utilization. | [Tenstorrent QuietBox](https://tenstorrent.com/hardware/tt-quietbox), [tt-metal](https://github.com/tenstorrent/tt-metal) |
| **Apple Mac Studio (M3 Ultra)** | 96 GB - **512 GB** unified LPDDR5 | **819 GB/s** | High single-host capacity up to 512 GB. Bandwidth is 3.0x DGX Spark and 0.46x RTX 5090. | [Apple](https://www.apple.com) |
| **NVIDIA GeForce RTX 5090** | **32 GB** dedicated VRAM (GDDR7, 512-bit) | **1,792 GB/s** | Highest single-GPU bandwidth and lowest latency, capped by 32 GB VRAM for 70B+ or 256K+ KV. | [NVIDIA](https://www.nvidia.com) |

---

## 3. Track B: KV-Cache Pressure, Prefix Caching, Preemptive Slicing & Sub-2-Bit MoE Quantization

| Mechanism / Engine | Indexing Structure | Memory Tiering Strategy | Strengths & Trade-Offs | Primary Source |
|---|---|---|---|---|
| **SGLang RadixAttention** | Token-level Radix Tree + LRU | GPU VRAM primary + hierarchical offload | Lowest Warm TTFT for agent workloads with heavy overlapping prefixes. | [SGLang](https://github.com/sgl-project/sglang) |
| **vLLM Automatic Prefix Caching (APC)** | Fixed-block (16/32) hash chain ([PagedAttention](https://arxiv.org/abs/2309.06180)) | GPU VRAM + `--cpu-offload-gb` host RAM swap | High continuous-batching throughput and broad coverage; partial misses on unaligned block boundaries. | [vLLM APC Docs](https://docs.vllm.ai/en/latest/features/automatic_prefix_caching/) |
| **llama.cpp Slot-Cache** | Per-slot sequential matching (`save`/`restore`) | Host RAM + disk + `-nkvo` offload | Flexible personal local GGUF serving; `-nkvo` protects GPU weights with PCIe attention latency. | [llama-server README](https://github.com/ggml-org/llama.cpp/blob/master/tools/server/README.md) |
| **Bare-metal `Strata` `FastSlotBuf` + `SmartQueue` (`v6.2`)** | Exact doubling-chunk `fast_lcp()` (`116 ms` @ `99.93%`) + 4-lane `P0-P3` DRR + `IntervalSet` $O(\log M)$ | 100% GDDR6 MoE residency + `80 GiB / 64-slot` Host DDR5 `FastSlotBuf` (`0.98 GB/1M`) + `16 GiB` prefix + pinned CPU Vision (`0 MiB` GDDR6) | Preserves `--parallel 1` full `1M` & `150+ tok/s` while bit-exact YOCO `kv_only=1` slicing eliminates `~373 s` FIFO HOL (`P0 10.48 s`), delivering `129 ms` active 1M / `599 ms` RAM restore and `1.80 s` Vision TTFT. | [DeepSeek-V4.1-Flash-QB2](https://huggingface.co/yunsooJ/DeepSeek-V4.1-Flash-1214-GSQ-RCO-QB2) |

- **GSQ-RCO + Zipf Heat Tiering**: [ISTA-DASLab GSQ-RCO (arXiv:2604.18556)](https://arxiv.org/abs/2604.18556) and [RCO (arXiv:2605.00649)](https://arxiv.org/abs/2605.00649) allocate mixed-precision budgets by tensor sensitivity. Pairing it with Zipf decode heat tiering keeps 2,828 hot experts in native `BFP2_b` and 12,916 cold experts in 5-core RISC-V `1.75 bpw` (`BH-TQ1_75`), fitting all 748.5B parameters in ~123 GiB GDDR6 with zero NVMe repack across `v5.1 -> v6.2`.
- **Why O(1) Online-TTT KV Compression (`Hybrid CLS-v2`) Was Rejected for QB2**: While O(1) LoRA TTT (`~27-32 MiB`) offers huge compression ratios against 32 GiB BF16 GQA caches, DeepSeek-V4.1-Flash's lossless 1M MLA+YOCO KV is already only `0.98 GB`. Paying 3-4x prefill overhead, lossy Bloom SPILL fallback, and autograd/YOCO-skip conflicts is a net regression on bare-metal QB2.
- **DFlash Block Diffusion Speculative Decoding**: [DFlash (arXiv:2602.06036)](https://arxiv.org/abs/2602.06036) verifies parallel drafted blocks in a single forward pass with mathematically lossless rejection sampling.
- **Intel Lunar Lake NPU 4000 (`onw` / OpenVINO NF4)**: [OpenVINO GenAI](https://docs.openvino.ai/) and [Optimum Intel](https://huggingface.co/docs/optimum/intel/index) support native symmetric NF4 on NPU 4000, where exact Hadamard + GGUF-to-HF V-head inverse permutation merged 6,708 matrices with max logit error `0.00072`.

---

## 4. Track C: Local Lab Routing, Hook Memory & Coding Benchmark Baselines

- **Two-node LiteLLM OSS Router**: Normalizes `vLLM`, `llama.cpp`, and `tt-model` HTTP servers behind one OpenAI-compatible interface with [LiteLLM Proxy Routing](https://docs.litellm.ai/docs/routing), `max_parallel_requests`, and automatic [Fallbacks](https://docs.litellm.ai/docs/routing/fallbacks) to `Spark-Node` during `QB2-Node` model swaps, while `QB2-Node`'s `v6.2` container also runs completely standalone with both OpenAI `/v1/chat/completions` and Anthropic `/v1/messages` plus built-in 4-lane `SmartQueue`.
- **Hybrid Hook Memory**: [BGE-M3 (arXiv:2402.03216)](https://arxiv.org/abs/2402.03216) dense retrieval + SQLite FTS5 BM25 RRF triggered strictly on session/edit lifecycle hooks outperforms polling crons in cost, latency, and freshness.
- **Reproducible Coding Benchmarks**: [EvalPlus](https://github.com/evalplus/evalplus), [LiveCodeBench](https://github.com/LiveCodeBench/LiveCodeBench), [Aider Polyglot](https://github.com/Aider-AI/aider), and [SWE-bench](https://github.com/SWE-bench/SWE-bench) complement local 0->1 end-to-end builds (`temperature=0.0` greedy paired with TTFT, decode tok/s, GDDR6 occupancy, and long-context recall).

---

## 5. Verification Caveats

1. **Hub 30-day download lag**: Recently published Apache-2.0 repositories may show `downloads: 0` due to rolling Hub indexing lag; all 8 repos were verified public (`private: false`, HTTP 200) via unauthenticated Hub API.
2. **Peak vs effective bandwidth**: Vendor figures are theoretical peaks; effective decode lands around 60-85% after DRAM refresh, interconnect overhead, and KV reads, while speculative decoding exceeds the single-token ceiling by emitting multiple tokens per weight load.
3. **Evaluation scope**: Local silicon measurements come from public repository receipts (`code/eval/` and `README.md`) and are explicitly distinguished from third-party external leaderboards.
