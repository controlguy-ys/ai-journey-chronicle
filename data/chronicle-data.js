/* Verified, 100% de-identified bilingual (EN default / KO) data module for the AI Infrastructure Chronicle.
 * Focused strictly on independent local AI hardware, bare-metal inference, quantization, local routing, and open-weight releases.
 */

window.CHRONICLE_DATA = {
  i18n: {
    en: {
      pageTitle: "AI Infrastructure Engineering Chronicle and Technical Progression",
      pageDescription:
        "A local AI hardware lab chronicle: breaking unified-memory bandwidth walls, 1M-context prefill barriers, and 748.5B MoE bare-metal virtual 1-GPU TP=4 inference on workstation silicon.",
      skipLink: "Skip to chronicle",
      siteWordmark: "AI Infra Chronicle",
      navAria: "Primary sections",
      navChronicle: "Chronicle",
      navProgression: "Progression",
      navExplorer: "Architecture",
      navHuggingFace: "Hugging Face",
      navDeepDive: "748.5B Deep Dive",
      langSwitchAria: "Language",
      heroAria: "Chronicle introduction",
      heroTitle: "From Bare Workstations to 748.5B Bare-Metal Inference",
      heroSubtitlePre:
        "Breaking unified-memory walls, 1M-context prefill bottlenecks, and 4-chip virtual ",
      heroSubtitlePost: " TP=4 across an independent local AI lab.",
      heroCta: "Read the chronicle",

      chronicleHeading: "Dead ends, root-cause autopsies, and bare-metal silicon breakthroughs",
      chronicleIntro:
        "From DGX Spark unified-memory bandwidth walls and hook-driven local RAG to a two-node LiteLLM router, 1M bare-metal prefill, and 748.5B virtual 1-GPU TP=4, recorded in chronological order.",
      eraTablistAria: "Filter chronicle by era",
      eraAllTab: "All eras",
      autopsyToggle: "Expand technical autopsy (Symptom -> Root cause -> Fix -> Impact)",
      autopsySymptom: "Symptom and dead end",
      autopsyRootCause: "Root cause",
      autopsyBreakthrough: "Breakthrough",
      autopsyImpact: "Measured impact",
      storyDeepLink:
        "Open the 748.5B DeepSeek x 4-chip Blackhole hardware simulator and deep dive ->",

      progressionHeading:
        "Technical progression backed by silicon measurements and primary literature",
      progressionIntro:
        "Every jump in throughput came from confronting physical limits directly: memory bandwidth ceilings, long-context barrier stalls, sub-2-bit MoE residency, and event-driven engineering memory.",
      fig1Alt:
        "Decode throughput progression for DeepSeek-V4.1-Flash 748.5B from CPU 3.49 tok/s through M8.2-v3 256K to v6.2 M12 v4.2 1M with Zero-PCIe chain and SmartQueue at 116.20 avg and 150.86 peak tok/s",
      fig1Caption:
        "Measured progression for DeepSeek-V4.1-Flash-1214 (748.5B MoE). Moving past spin-contention regression (0.92 tok/s), PP=4 bubbles (14.85 tok/s), and v5.1 M8.2-v3 (256K: 116.66 / 153.43 tok/s), v6.2 M12 v4.2 holds 116.20 avg / 150.86 peak tok/s decode with zero regression while scaling 4x to full 1M context, >1,050 tok/s lossless prefill (98.2% BH util), and 4-lane SmartQueue preemption.",
      fig1Link: "Open the 4-chip Blackhole hardware simulator and deep dive ->",
      fig2Alt:
        "Qwen4-35B-A3B 1M-context prefill TTFT reduction from 497.60 s down to 58.35 s cold and 3.39 s host RAM prefix cache restore",
      fig2Caption:
        "Qwen4-35B-A3B 1M-token prefill TTFT reduction. Removing the 480-thread Jensen barrier (sync_bar 43.85 -> 2.57 s), balancing chunks at 7,680 tokens, locking 1,325 MHz DVFS, and adding 8-channel device-driven PCIe DMA cut cold TTFT to 58.35 s and cross-document RAM restore to 3.39 s.",
      fig3Alt:
        "Two-node local AI lab topology showing Spark-Node LiteLLM router and fallback node, QB2-Node 4x Blackhole inference silicon, and Dev-Workstation five-hook local RAG",
      fig3Caption:
        "Two-node personal AI lab separating the always-on router and auxiliary services (Spark-Node LiteLLM v1.112.2 OSS), heavy inference silicon (QB2-Node 4x Blackhole P300c), and five-hook local RAG (Dev-Workstation RTX 4070 BGE-M3 + SQLite FTS5).",

      t1Heading: "Desktop and workstation local AI hardware bandwidth comparison",
      t1Intro:
        "Autoregressive decoding streams all active weights once per generated token, making memory bandwidth the primary ceiling. Separating Spark-Node's 128 GB unified memory (273 GB/s) from QB2-Node's 4-chip distributed GDDR6 (2,048 GB/s aggregate, 7.5x theoretical peak) followed directly from that physics.",
      t1ColPlatform: "Platform",
      t1ColMemory: "Memory capacity and topology",
      t1ColBw: "Peak bandwidth",
      t1ColChar: "Architectural profile for local LLMs",
      t1ColSource: "Primary source",
      t1R1Mem: "128 GB coherent unified memory (LPDDR5x, 256-bit)",
      t1R1Char:
        "1 PFLOP FP4 and up to 200B weight capacity. Bandwidth-bound on dense large models; ideal for small-active MoE, gateways, and auxiliary services.",
      srcNvidia: "NVIDIA Specs",
      t1R2Mem: "128 GB distributed GDDR6 (32 GB x 4) + 256 GB DDR5",
      t1R2Bw: "2,048 GB/s (4-chip total)",
      t1R2Char:
        "480 Tensix cores at 512 GB/s per ASIC. Custom symmetric TP=4 kernels mobilize 7.5x DGX Spark's theoretical bandwidth simultaneously.",
      srcTt: "Tenstorrent Specs",
      t1R3Mem: "96 GB - 512 GB unified LPDDR5",
      t1R3Char:
        "Strong single-host capacity up to 512 GB. Bandwidth sits at 3.0x DGX Spark and 0.46x RTX 5090.",
      srcApple: "Apple Specs",
      t1R4Mem: "32 GB dedicated VRAM (GDDR7, 512-bit)",
      t1R4Char:
        "Highest single-GPU bandwidth and lowest latency. The 32 GB ceiling prevents standalone 70B+ weights or 256K+ KV residency.",
      t1Note:
        "Note: Listed bandwidths are vendor theoretical peaks. Effective decode utilization typically lands at 60-85% after DRAM refresh, interconnect overhead, and KV reads. Speculative decoding (DFlash-2, MTP, DSpark-3) emits multiple tokens per weight load, surpassing the single-token bandwidth ceiling.",

      t2Heading: "748.5B DeepSeek-V4.1-Flash (v6.2 M12 v4.2) 1M context scaling on silicon",
      t2Intro:
        "Measured lossless M12 v4.2 cold prefill, opt-in M11 Fast cold prefill, real 1M active KV warm TTFT, and 0.98 GB RAM slot restore across 1K to 1M tokens with all 15,744 experts resident in 128 GiB GDDR6.",
      t2ColCtx: "Context length",
      t2ColTtft: "Cold TTFT",
      t2ColPrefill: "Prefill speed",
      t2ColDecode: "Decode / M11 / warm",
      t2ColState: "Verification and memory state",
      t2R1Decode: "116.20 avg / 150.86 peak",
      t2R1State: "58.9x faster than PP=4 1K TTFT (143.09 s), 7/7 PASS, 0/480 canary",
      t2R2State: "Zero-PCIe on-chip chain (13.56 ms/L, 3.05x vs 41.4 ms/L, cos=0.9999974)",
      t2R3State: "100% GDDR6 residency (15,744 experts), 0 CPU lane, 0 fallbacks",
      t2R4Decode: "54.12 s (1,211 t/s) M11",
      t2R4State: "1.51x vs v6.0 lossless; SmartQueue fast_lcp warm hit 116 ms (99.93%)",
      t2R5Decode: "63.9 tok/s (215.74 s M11)",
      t2R5State: "2.58x vs v5.1 (636.65 s); SmartQueue eliminates ~373 s FIFO HOL block",
      t2R6State: "1.45x vs v6.0 lossless; M10c 73.3 TFLOP/s BFP8_K indexer (26.4x)",
      t2R7Ctx: "1M (Lossless)",
      t2R7Decode: "36.9 tok/s (98.2% util)",
      t2R7State: "7/7 Needle PASS, 94.3-98.0 GiB free RAM (0.01 GiB swap), 253 s faster than v6.0 M11",
      t2R8Ctx: "1M (M11 / Warm)",
      t2R8Decode: "129 ms dT=4 / 599 ms restore",
      t2R8State: "Opt-in M11 Fast (exact e=6 decode); 0.98 GB RAM slot save 0.1 s (4/4 PASS)",

      t3Heading: "Prefix caching and 0-VRAM offload architecture comparison",
      t3Intro:
        "How established inference engines and this bare-metal design protect accelerator memory while minimizing Warm TTFT under concurrent long-context and multimodal workloads.",
      t3ColEngine: "Mechanism / engine",
      t3ColIndex: "Indexing structure",
      t3ColTier: "Memory tiering strategy",
      t3ColTrade: "Strengths and trade-offs",
      t3ColSource: "Primary source",
      t3R1Idx: "Token-level Radix Tree + LRU",
      t3R1Tier: "GPU VRAM primary with hierarchical offload",
      t3R1Trade:
        "Lowest Warm TTFT for agent workloads with heavy overlapping prefixes across tool calls and turns.",
      t3R2Idx: "Fixed-block (16/32) hash chain (PagedAttention)",
      t3R2Tier: "GPU VRAM + host RAM swap",
      t3R2Trade:
        "High continuous-batching throughput and broad model coverage; partial misses occur on unaligned block boundaries.",
      t3R3Idx: "Per-slot sequential matching (save/restore)",
      t3R3Tier: "Host RAM + disk + -nkvo offload",
      t3R3Trade:
        "Flexible for personal local GGUF serving; -nkvo preserves GPU weight budget at the cost of PCIe attention latency.",
      t3R4Eng: "Bare-metal Strata FastSlotBuf + SmartQueue (v6.2)",
      t3R4Idx: "Exact fast_lcp (116 ms) + 4-lane P0-P3 DRR + YOCO kv_only=1",
      t3R4Tier: "100% GDDR6 MoE + 80 GiB / 64-slot DDR5 FastSlotBuf + pinned CPU Vision",
      t3R4Trade:
        "Zero MiB GDDR6 lost to vision or KV; kills ~373 s FIFO HOL (P0 10.48 s) with 129 ms active 1M, 599 ms 0.98 GB RAM restore, and 1.80 s Vision TTFT.",
      srcModelCard: "Model Card",

      ins1Title: "Software-managed SRAM, symmetric TP=4, and Zero-PCIe on-chip chains",
      ins1Body:
        "Unlike CUDA's hardware-managed caches, Blackhole exposes 480 Tensix cores and 2D NoC transfers directly to software. Replacing PP=4's 75% idle bubbles with symmetric virtual 1-GPU TP=4 lifted decode 7.8x, and fusing v6.2 M12 v4.2 wq_b -> SPARSE_ATTN -> wo_chain on-chip (13.56 ms/L, 3.05x) pushed utilization to 92.4%-98.2%.",
      ins2Title: "GSQ-RCO sub-2-bit tiering and lossless speculative decoding",
      ins2Body:
        "Pairing importance-matrix mixed precision (GSQ-RCO) with Zipf hot/cold tiering (HOT BFP2_b plus COLD 1.75 bpw RISC-V unpack) keeps all 748.5B MoE parameters inside 128 GiB GDDR6 with zero NVMe repack across v5.1-v6.2, while DFlash-2 and DSpark-3 (461.0 us) convert spare compute into multi-token acceleration.",
      ins3Title: "Translating 1M-context prefill and preemptive slicing into bare-metal firmware",
      ins3Body:
        "Cycle-level firmware cut Qwen4 1M prefill from 497.60 s to 58.35 s cold (3.39 s RAM), while M10c 73.3 TFLOP/s BFP8_K indexing, M12 v4.2 Zero-PCIe chains, and bit-exact YOCO kv_only=1 SmartQueue pushed 748.5B DeepSeek past 1,050 tok/s lossless prefill (1M in 18m 42s / 15m 54s M11 Fast; 129 ms active warm).",
      ins4Title: "Event-driven decision memory to eliminate architectural drift",
      ins4Body:
        "Replacing polling crons with lifecycle hooks backed by BGE-M3 dense embeddings, SQLite FTS5 lexical search, and 2,119 structured ADRs (including rejected alternatives) prevents long-running coding agents from re-proposing failed architectures.",
      citeLabel: "Sources:",

      explorerHeading: "Measured architecture explorer by node and workload",
      explorerIntro:
        "Switch across the five core profiles behind this chronicle to inspect primary bottlenecks, winning fixes, rejected alternatives, and verified measurements.",
      explorerTablistAria: "Select architecture profile",

      hfHeading: "Verified public Hugging Face portfolio",
      hfIntro:
        "Every custom kernel package, container overlay, and surgical LoRA merge in this chronicle is published on Hugging Face under Apache-2.0. Public availability was verified via unauthenticated Hub API queries.",
      hfProfileTitle: "Public profile: @yunsooJ (9 Apache-2.0 repositories)",
      hfProfileBtn: "Open Hugging Face profile",
      hfCardLink: "Model card and evaluation receipts ->",
      hfSimLink: "Hardware simulator and deep dive ->",

      footerRefsHeading: "Primary sources and technical references",
      footerScopeHeading: "Verification scope and de-identification",
      footerScopeP1:
        "All local benchmark numbers come from silicon evaluation receipts and public repository documentation, clearly separated from third-party leaderboards. Thirty-day download counts on recently published repositories may reflect Hub indexing lag.",
      footerScopeP2:
        "This static HTML5 archive focuses exclusively on independent local AI hardware, bare-metal inference, and open-weight releases, excluding personal legal names, affiliations, emails, private IP addresses, internal hostnames, local paths, and credentials."
    },

    ko: {
      pageTitle: "AI 인프라 삽질 연대기 및 기술적 진보",
      pageDescription:
        "독립 로컬 AI 랩에서 통합 메모리 대역폭 장벽, 1M 컨텍스트 프리필 병목, 748.5B MoE 가상 1-GPU TP=4 베어메탈 추론까지 돌파한 시스템 엔지니어링 기록입니다.",
      skipLink: "본문으로 건너뛰기",
      siteWordmark: "AI 인프라 연대기",
      navAria: "주요 섹션 이동",
      navChronicle: "삽질 연대기",
      navProgression: "기술적 진보",
      navExplorer: "아키텍처",
      navHuggingFace: "허깅페이스",
      navDeepDive: "748.5B 심층 해부",
      langSwitchAria: "언어 선택",
      heroAria: "연대기 소개",
      heroTitle: "워크스테이션에서 748.5B 베어메탈까지, 로컬 AI 인프라 연대기",
      heroSubtitlePre:
        "통합 메모리 장벽, 1M 프리필 병목, 4칩 가상 ",
      heroSubtitlePost: " TP=4까지 돌파한 독립 로컬 AI 랩의 실측 기록입니다.",
      heroCta: "연대기 읽기",

      chronicleHeading: "시행착오, 원인 해부, 그리고 베어메탈 실리콘 돌파 연대기",
      chronicleIntro:
        "DGX Spark 통합 메모리 대역폭 장벽과 훅 기반 로컬 RAG에서 시작해 2-노드 LiteLLM 라우터, 1M 베어메탈 프리필, 748.5B 가상 1-GPU TP=4에 이르는 전 과정을 시간순으로 정리했습니다.",
      eraTablistAria: "연대기 시대 필터",
      eraAllTab: "전체 흐름",
      autopsyToggle: "기술 부검 보기 (증상 -> 원인 -> 해법 -> 실측)",
      autopsySymptom: "증상과 막다른 길",
      autopsyRootCause: "근본 원인",
      autopsyBreakthrough: "해법과 돌파구",
      autopsyImpact: "실측 결과",
      storyDeepLink:
        "748.5B DeepSeek x 4칩 Blackhole 하드웨어 시뮬레이터 및 심층 해부 보기 ->",

      progressionHeading: "실측 수치와 1차 문헌으로 검증한 기술적 진보",
      progressionIntro:
        "단순한 옵션 조정이 아니라 메모리 대역폭 물리 상한, 초장문 프리필 동기화 병목, 초저비트 MoE 상주, 이벤트 기반 지식 메모리라는 시스템 AI의 핵심 제약을 정면으로 해결한 결과입니다.",
      fig1Alt:
        "DeepSeek-V4.1-Flash 748.5B 모델의 CPU 3.49 tok/s에서 M8.2-v3 256K를 거쳐 v6.2 M12 v4.2 1M Zero-PCIe 체인 및 SmartQueue(평균 116.20 / 피크 150.86 tok/s)까지의 단계별 진화 차트",
      fig1Caption:
        "DeepSeek-V4.1-Flash-1214 (748.5B MoE)의 단계별 실측 진화 추이. 스핀 경합 저하(0.92 tok/s), PP=4 직렬 버블(14.85 tok/s), v5.1 M8.2-v3(256K: 116.66 / 153.43 tok/s)을 넘어 v6.2 M12 v4.2는 디코드 회귀 없이(116.20 avg / 150.86 peak tok/s) 풀 1M 컨텍스트, >1,050 tok/s 무손실 프리필(98.2% BH 활용률), 4-레인 SmartQueue 선점을 달성했습니다.",
      fig1Link: "4칩 Blackhole 하드웨어 시뮬레이터 및 심층 해부 보기 ->",
      fig2Alt:
        "Qwen4-35B-A3B 1M 컨텍스트 프리필의 497.60초에서 콜드 58.35초 및 호스트 RAM 프리픽스 캐시 복원 3.39초까지의 TTFT 단축 차트",
      fig2Caption:
        "Qwen4-35B-A3B 1M 토큰 프리필 TTFT 단축 과정. 480-스레드 Jensen 배리어 제거(sync_bar 43.85 -> 2.57 s), 청크 7,680 균등화, 1,325 MHz DVFS 고정, 8채널 디바이스 주도 PCIe DMA로 콜드 58.35 s와 교차 문서 RAM 복원 3.39 s를 달성했습니다.",
      fig3Alt:
        "Spark-Node LiteLLM 로컬 라우터 및 폴백 노드, QB2-Node 4x Blackhole 중량 추론 노드, Dev-Workstation 5대 라이프사이클 훅 로컬 RAG의 2-노드 AI 랩 토폴로지 다이어그램",
      fig3Caption:
        "상시 라우터 및 보조 서비스(Spark-Node LiteLLM v1.112.2 OSS), 전용 중량 추론 실리콘(QB2-Node 4x Blackhole P300c), 5대 라이프사이클 훅 로컬 RAG(Dev-Workstation RTX 4070 BGE-M3 + SQLite FTS5)로 역할을 분리한 2-노드 개인 AI 랩 구조.",

      t1Heading: "데스크톱 및 워크스테이션 로컬 AI 하드웨어 대역폭 비교",
      t1Intro:
        "자동회귀 디코드는 토큰 하나를 생성할 때마다 활성 가중치 전체를 읽어 들이는 메모리 대역폭 지배 작업입니다. Spark-Node의 128 GB 통합 메모리(273 GB/s)와 QB2-Node의 4칩 분산 GDDR6(합산 2,048 GB/s, 이론 상한 7.5x)로 역할을 나눈 물리적 근거입니다.",
      t1ColPlatform: "플랫폼",
      t1ColMemory: "메모리 용량 및 구조",
      t1ColBw: "피크 대역폭",
      t1ColChar: "아키텍처 핵심 및 로컬 LLM 특성",
      t1ColSource: "1차 출처",
      t1R1Mem: "128 GB 일관성 통합 메모리 (LPDDR5x, 256-bit)",
      t1R1Char:
        "1 PFLOP FP4, 최대 200B 적재 지원. 밀집 대형 모델은 대역폭 제약이 크지만 소형 활성 MoE, 게이트웨이, 보조 추론에 적합.",
      srcNvidia: "NVIDIA 공식",
      t1R2Mem: "128 GB 분산 GDDR6 (32 GB x 4) + 256 GB DDR5",
      t1R2Bw: "2,048 GB/s (4칩 합산)",
      t1R2Char:
        "480 Tensix 코어, 칩당 512 GB/s. 커스텀 대칭 TP=4 커널을 적용하면 DGX Spark 대비 7.5x 이론 대역폭을 동시에 활용.",
      srcTt: "Tenstorrent 공식",
      t1R3Mem: "96 GB - 512 GB 통합 LPDDR5",
      t1R3Char:
        "최대 512 GB 초대형 모델 단일 적재가 강점. 대역폭은 DGX Spark의 3.0x, RTX 5090의 0.46x 수준.",
      srcApple: "Apple 공식",
      t1R4Mem: "32 GB 전용 VRAM (GDDR7, 512-bit)",
      t1R4Char:
        "단일 GPU 기준 최고 대역폭과 최저 지연. 32 GB 용량 상한 때문에 70B 이상 모델이나 256K 이상 KV 단독 상주는 불가.",
      t1Note:
        "주: 표의 대역폭은 제조사 공식 피크 스펙입니다. 실효 디코드 대역폭은 DRAM 리프레시, 칩 간 통신, KV 읽기를 거쳐 피크의 60-85% 수준으로 형성됩니다. 투기적 디코딩(DFlash-2, MTP, DSpark-3)은 가중치 1회 로드로 여러 토큰을 생성해 단일 토큰 대역폭 상한을 넘어섭니다.",

      t2Heading: "748.5B DeepSeek-V4.1-Flash (v6.2 M12 v4.2) 1M 컨텍스트 실측 스케일링",
      t2Intro:
        "15,744개 전문가를 128 GiB GDDR6에 100% 상주시킨 상태에서 1K부터 풀 1M(1,048,576)까지 무손실 M12 v4.2 콜드 프리필, 선택형 M11 Fast, 실제 1M 웜 TTFT, 0.98 GB RAM 슬롯 복원을 실측한 결과입니다.",
      t2ColCtx: "컨텍스트 길이",
      t2ColTtft: "콜드 TTFT",
      t2ColPrefill: "프리필 속도",
      t2ColDecode: "디코드 / M11 / 웜",
      t2ColState: "검증 및 메모리 상태",
      t2R1Decode: "평균 116.20 / 피크 150.86",
      t2R1State: "PP=4 1K TTFT(143.09 s) 대비 58.9x 단축, 7/7 PASS, 0/480 canary",
      t2R2State: "Zero-PCIe 온칩 체인 (13.56 ms/L, 41.4 ms/L 대비 3.05x, cos=0.9999974)",
      t2R3State: "15,744 전문가 100% GDDR6 상주, CPU 레인 0, 폴백 0",
      t2R4Decode: "M11 Fast 54.12 s (1,211 t/s)",
      t2R4State: "v6.0 무손실 대비 1.51x; SmartQueue fast_lcp 웜 히트 116 ms (99.93%)",
      t2R5Decode: "63.9 tok/s (M11 215.74 s)",
      t2R5State: "v5.1(636.65 s) 대비 2.58x; SmartQueue로 ~373 s FIFO HOL 제거",
      t2R6State: "v6.0 무손실 대비 1.45x; M10c 73.3 TFLOP/s BFP8_K 인덱서 (26.4x)",
      t2R7Ctx: "1M (무손실)",
      t2R7Decode: "36.9 tok/s (98.2% 활용률)",
      t2R7State: "7/7 Needle PASS, 잔여 RAM 94.3-98.0 GiB (swap 0.01 GiB), v6.0 M11보다 253 s 빠름",
      t2R8Ctx: "1M (M11 / 웜)",
      t2R8Decode: "129 ms (dT=4) / 599 ms 복원",
      t2R8State: "선택형 M11 Fast(정확 e=6 디코드 유지); 0.98 GB RAM 저장 0.1 s (4/4 PASS)",

      t3Heading: "프리픽스 캐싱 및 0-VRAM 오프로드 아키텍처 비교",
      t3Intro:
        "초장문 컨텍스트와 멀티모달 요청이 함께 들어올 때 가속기 메모리를 지키면서 Warm TTFT를 줄이는 주요 추론 엔진들과 본 베어메탈 설계의 차이를 정리했습니다.",
      t3ColEngine: "메커니즘 / 엔진",
      t3ColIndex: "인덱싱 구조",
      t3ColTier: "메모리 계층 전략",
      t3ColTrade: "핵심 강점 및 트레이드오프",
      t3ColSource: "1차 출처",
      t3R1Idx: "토큰 단위 Radix Tree + LRU",
      t3R1Tier: "GPU VRAM 중심 및 계층 확장",
      t3R1Trade:
        "도구 호출과 다중 턴처럼 중첩 프리픽스가 긴 에이전트 워크로드에서 최저 Warm TTFT.",
      t3R2Idx: "고정 블록(16/32) 해시 체인 (PagedAttention)",
      t3R2Tier: "GPU VRAM + 호스트 RAM 스왑",
      t3R2Trade:
        "높은 연속 배칭 처리량과 넓은 모델 호환성. 블록 경계가 어긋나면 부분 미스 발생.",
      t3R3Idx: "슬롯별 순차 매칭 (save/restore)",
      t3R3Tier: "호스트 RAM + 디스크 + -nkvo 오프로드",
      t3R3Trade:
        "개인 로컬 GGUF 서빙에 유연. -nkvo는 GPU 가중치 공간을 지키지만 PCIe 어텐션 지연이 발생.",
      t3R4Eng: "베어메탈 Strata FastSlotBuf + SmartQueue (v6.2)",
      t3R4Idx: "정확 fast_lcp(116 ms) + 4-레인 P0-P3 DRR + YOCO kv_only=1",
      t3R4Tier: "GDDR6 100% MoE + 80 GiB / 64슬롯 DDR5 FastSlotBuf + 고정 CPU Vision",
      t3R4Trade:
        "128 GiB GDDR6 손실 0 MiB로 ~373 s FIFO HOL을 제거(P0 10.48 s)하며 1M 활성 129 ms, 0.98 GB RAM 복원 599 ms, 비전 TTFT 1.80 s를 동시 달성.",
      srcModelCard: "모델 카드",

      ins1Title: "소프트웨어 관리 SRAM, 4칩 대칭 TP=4, 그리고 Zero-PCIe 온칩 체인",
      ins1Body:
        "CUDA의 하드웨어 캐시와 달리 Blackhole은 480개 Tensix 코어와 2D NoC 이동을 소프트웨어가 직접 스케줄링합니다. PP=4의 75% 유휴 버블을 대칭 TP=4로 제거해 7.8x 디코드 가속을 얻었고, v6.2 M12 v4.2에서 wq_b -> SPARSE_ATTN -> wo_chain을 온칩 융합(13.56 ms/L, 3.05x)해 92.4%-98.2% 실칩 활용률에 도달했습니다.",
      ins2Title: "GSQ-RCO 극저비트 티어링과 무손실 투기적 디코딩",
      ins2Body:
        "중요도 행렬 혼합정밀(GSQ-RCO)에 Zipf 열도 티어링(HOT BFP2_b + COLD 1.75 bpw RISC-V 언팩)을 결합해 748.5B MoE 전체를 128 GiB 안에 상주(v5.1-v6.2 NVMe 캐시 재패킹 0회)시키고, DFlash-2와 DSpark-3(461.0 us)로 다중 토큰 가속을 이끌어 냈습니다.",
      ins3Title: "1M 초장문 프리필과 무손실 선점 슬라이싱의 베어메탈 펌웨어 구현",
      ins3Body:
        "사이클 수준 펌웨어로 Qwen4 1M 프리필을 497.60 s에서 58.35 s(RAM 3.39 s)로 단축했고, M10c 73.3 TFLOP/s BFP8_K 인덱서, M12 v4.2 Zero-PCIe 체인, 비트 동일 YOCO kv_only=1 SmartQueue로 748.5B DeepSeek 무손실 프리필 1,050+ tok/s(1M 18m 42s / M11 15m 54s, 활성 웜 129 ms)를 열었습니다.",
      ins4Title: "아키텍처 드리프트를 막는 이벤트 기반 의사결정 메모리",
      ins4Body:
        "폴링 크론 대신 BGE-M3 밀집 임베딩과 SQLite FTS5 어휘 검색을 라이프사이클 훅으로 묶고, 기각된 대안까지 구조화한 2,119건의 ADR 의사결정 DB를 세션 시작 시 자동 주입해 장기 코딩 에이전트의 퇴행과 토큰 낭비를 함께 차단했습니다.",
      citeLabel: "근거:",

      explorerHeading: "노드와 워크로드별 실측 아키텍처 탐색",
      explorerIntro:
        "연대기를 구성하는 5개 핵심 아키텍처 프로파일을 전환하며 실제 병목, 채택한 해법, 기각한 대안, 실측 수치를 바로 대조할 수 있습니다.",
      explorerTablistAria: "아키텍처 프로파일 선택",

      hfHeading: "검증된 공개 Hugging Face 포트폴리오",
      hfIntro:
        "이 연대기에서 개발한 최적화 커널, 컨테이너 오버레이, 외과적 LoRA 병합 패키지는 모두 Apache-2.0 라이선스로 Hugging Face에 공개되어 있습니다. 각 저장소는 비인증 Hub API로 공개 상태를 확인했습니다.",
      hfProfileTitle: "공개 프로필: @yunsooJ (Apache-2.0 공개 저장소 9종)",
      hfProfileBtn: "Hugging Face 프로필 열기",
      hfCardLink: "모델 카드 및 평가 영수증 보기 ->",
      hfSimLink: "하드웨어 시뮬레이터 및 심층 해부 ->",

      footerRefsHeading: "1차 출처 및 주요 참고 문헌",
      footerScopeHeading: "검증 범위 및 비식별화 원칙",
      footerScopeP1:
        "모든 로컬 실측 지표는 공개 저장소의 실리콘 평가 영수증과 프로젝트 기록에 근거하며, 제3자 외부 리더보드 검증과 구분해 표기했습니다. 최근 공개된 저장소의 30일 다운로드 수는 Hub 집계 시차가 반영될 수 있습니다.",
      footerScopeP2:
        "이 정적 HTML5 아카이브는 독립 로컬 AI 하드웨어, 베어메탈 추론, 오픈웨이트 배포 기록에만 집중하며 개인 실명, 소속, 이메일, 사설 IP, 내부 호스트명, 로컬 경로, 인증 키를 일절 포함하지 않습니다."
    }
  },

  eras: {
    en: [
      {
        id: "era-1",
        tabLabel: "Memory Wall & Foundations",
        period: "2026.05 - 2026.11",
        title: "Breaking the unified-memory wall, exposing TTFT illusions, and hook-driven local RAG",
        summary:
          "Running daily coding models on DGX Spark (GB10, 273 GB/s) exposed real bandwidth limits, hidden reasoning-token latency, and storage churn, motivating an event-driven local knowledge engine with zero LLM crons.",
        plate: {
          src: "./assets/era_memory_wall.jpg",
          alt: "Architectural hardware lab photograph of machined dark aluminum unified-memory thermal channels and cobalt optical traces",
          pocket: "left",
          theme: "dark"
        },
        stories: [
          {
            date: "2026.08",
            stack: "Spark-Node / Unsloth NVFP4 / vLLM MTP-5",
            impact: "12.165 -> 30.407 tok/s (2.50x), 256K context",
            title: "Breaking the unified-memory ceiling with NVFP4 and vLLM MTP-5",
            summary:
              "Combined FP8 E4M3 KV caching with Unsloth NVFP4 weights and vLLM MTP-5 speculative decoding on Spark-Node to jump 2.50x in decode throughput while opening a 256K context window.",
            autopsy: {
              symptom:
                "Qwen3.8-27B-NVFP4 on SGLang (MTP OFF) sat at 12.165 tok/s, making interactive coding agents feel sluggish, while a 32K context cap truncated large repositories.",
              rootCause:
                "At 273 GB/s on GB10 unified memory, single-token decode is strictly bandwidth-bound, BF16 KV at 256K risks OOM, and early sm_121 paths silently fell back to slower Marlin kernels.",
              breakthrough:
                "Locked an FP8 E4M3 KV pool (~1.01M tokens) with a 32K output cap for memory safety, then enabled Unsloth NVFP4 checkpoints with vLLM nightly MTP speculative tokens=5.",
              measuredImpact:
                "Lifted single-stream decode from 12.165 to 30.407 tok/s (2.50x), crossing the threshold needed for live OpenCode end-to-end coding sessions."
            }
          },
          {
            date: "2026.08",
            stack: "Reasoning Model UX / SSE Telemetry",
            impact: "0.186 s raw TTFT vs 4.245 s visible TTFT",
            title: "Exposing the TTFT benchmark illusion with dual Visible TTFT telemetry",
            summary:
              "Uncovered a 22x gap between first SSE packet arrival (0.186 s) and first visible character on screen (4.245 s), establishing dual TTFT logging across every local benchmark.",
            autopsy: {
              symptom:
                "Automated harnesses reported instant responsiveness (0.297 s average TTFT, 0.186 s min), yet users stared at a blank prompt for over four seconds on every turn.",
              rootCause:
                "The reasoning model streamed 94 internal thinking tokens before emitting a single visible character, masking actual perceived wait time (4.245 s, 4.364 s over 5 runs).",
              breakthrough:
                "Banned single-prompt averages and raw-TTFT-only reports; standardized dual logging of both first-SSE TTFT and first-visible-text Visible TTFT.",
              measuredImpact:
                "Made perceived responsiveness and runaway thinking tokens immediately separable across all downstream model and gateway evaluations."
            }
          },
          {
            date: "2026.10 - 2026.11",
            stack: "5 Lifecycle Hooks / RTX 4070 BGE-M3 / SQLite FTS5",
            impact: "0 LLM crons, 0 popups (150 s), 34/34 tests PASS",
            title: "Replacing LLM polling crons with five lifecycle hooks and local RAG",
            summary:
              "Built a deterministic local knowledge indexer triggered solely by session and edit hooks, coalescing changes every 30 seconds onto RTX 4070 BGE-M3 and SQLite FTS5 while consolidating bloated agent skills.",
            autopsy: {
              symptom:
                "An initial 4-hour LLM cron burned tokens even on idle days, Windows background workers flashed console windows on every trigger, and 147 dormant agent skills eroded context budgets.",
              rootCause:
                "Relying on timed polling instead of lifecycle events, allowing CPU or remote embedding fallbacks, omitting Windows CREATE_NO_WINDOW flags, and loading unpruned skill definitions across tools.",
              breakthrough:
                "Wired five global hooks (SessionStart, PostToolUse, Stop, SessionEnd, Interrupt) to enqueue events for a single detached worker that coalesces for 30 s and indexes via RTX 4070 BGE-M3 (1024-dim) plus SQLite FTS5 Korean bigram RRF with CREATE_NO_WINDOW.",
              measuredImpact:
                "Verified 0 console popups over 150 s of continuous observation, 34/34 regression tests PASS, pruned 147 dormant skills down to 24, and locked a single <24 KB synced global ruleset."
            }
          },
          {
            date: "2026.05 - 2026.06",
            stack: "Spark-Node Storage Hygiene / Non-Root Systemd",
            impact: "30 -> 107 GB free disk, rootless auto-start",
            title: "Model-cache disk recovery and rootless systemd daemon architecture",
            summary:
              "Reclaimed 77 GB during parallel 24B-120B NVFP4/FP8 model evaluations on Spark-Node and established clean user-level systemd services without needing root privileges.",
            autopsy: {
              symptom:
                "Testing Nemotron-3-Super-120B-A12B-NVFP4 (86 GB), Nemotron-3-Nano-30B-A3B-FP8 (31 GB), and Devstral-Small-2-24B (25 GB) filled 840 GB of a 916 GB volume down to 30 GB free, while non-root restrictions blocked system-wide service registration.",
              rootCause:
                "Aborted Hugging Face .incomplete downloads (11 GB) and stale model caches (67 GB) accumulated silently across experiments, and global systemd unit paths required sudo.",
              breakthrough:
                "Audited and pruned stale Hugging Face caches to restore 107 GB of free headroom, then moved local inference daemons onto user-level systemd units backed by loginctl linger.",
              measuredImpact:
                "Kept unattended local model endpoints resilient across reboots and parallel quantization tests with zero root dependency."
            }
          }
        ]
      },
      {
        id: "era-2",
        tabLabel: "2-Node Lab & 1M Prefill",
        period: "2026.12.01 - 2026.12.14",
        title: "Two-node AI lab routing and bare-metal 1M-context silicon profiling",
        summary:
          "Split the always-on local router and fallback node (Spark-Node) from 4x Blackhole heavy inference (QB2-Node), and dissected a 480-thread barrier stall with on-chip cycle timers to cut 1M prefill to 58.35 s.",
        plate: {
          src: "./assets/era_routing_memory.jpg",
          alt: "Architectural stone-toned topology plate showing a central hexagonal optical switching prism linking four compute nodes",
          pocket: "left",
          theme: "light-stone"
        },
        stories: [
          {
            date: "2026.12.01 - 12.10",
            stack: "Spark-Node LiteLLM v1.112.2 OSS / QB2-Node / Local Ops UI",
            impact: "Zero-downtime model swaps, automatic fallback, _gpu_lock",
            title: "Splitting into a two-node personal AI lab with LiteLLM OSS routing",
            summary:
              "Moved Open WebUI, RAG, OCR, image generation, and LiteLLM onto Spark-Node so QB2-Node can swap bare-metal 4x Blackhole models freely without breaking local clients.",
            autopsy: {
              symptom:
                "Running everything on QB2-Node meant every model switch or kernel reboot took down Open WebUI and RAG, while concurrent image jobs caused 22-31 s GPU swap thrashing and OpenCode v2.4.5 dropped custom provider keys in auth.json.",
              rootCause:
                "Coupling heavy experimental silicon with the gateway on one host created shared downtime, parallel image pipelines competed for memory, and LiteLLM OSS v1.112.2 required source-level verification of supported routing primitives.",
              breakthrough:
                "Dedicated Spark-Node to Caddy, Open WebUI, LiteLLM OSS, Postgres, Qdrant, n8n, OCR, serialized image generation (_gpu_lock), and spark-fallback while freeing QB2-Node for 4x Blackhole serving. Added max_parallel_requests lane caps, file-referenced keys ({file:...}), and a lightweight local ops dashboard.",
              measuredImpact:
                "Web UI, RAG, and automatic fallback stayed uninterrupted through QB2 model swaps and kernel restarts, eliminating 22-31 s image thrashing on pure OSS."
            }
          },
          {
            date: "2026.12.03 - 12.05",
            stack: "MiniMax-H3 / Qwen4-35B-A3B vLLM & FP8 / CJK Shield",
            impact: "1.58x video, 30.79 s Zero-OOM, 55,328 Hanzi blocked",
            title: "DiT video memory recovery, 110-core C++ GDN kernel, and CJK Shield",
            summary:
              "Reclaimed 4.14 GB/chip of CCL leaks on MiniMax-H3 to chain 30.79 s of 768p video without OOM, and shipped a 110-core C++ GDN kernel plus a 55,328-token CJK Shield for Qwen4.",
            autopsy: {
              symptom:
                "MiniMax-H3 took 578 s to boot, 74.57-77.7 s warm E2E for a single 5.2 s clip, and OOMed past 31.83 GiB on Arm D2 (trace_denoise). Qwen4 Korean outputs sporadically injected Simplified Chinese characters.",
              rootCause:
                "Arm D1 (bfloat8_b activations) regressed by +0.56 s because cast cost exceeded savings on the 1.6 Tbps fabric, LoFi SDPA dropped PCC to 0.79-0.93, Python launch overhead stalled GDN, and multilingual tokenizer logits leaked CJK tokens.",
              breakthrough:
                "Applied LoFi strictly to linear matmuls while keeping SDPA at HiFi2, reclaimed CCL caches (+4.14 GB/chip), and added a dynamic arena (preamble 7.9 -> 0.1 s, 79x). For Qwen4, wrote a 110-core single-launch C++ GDN kernel (PCC=1.000000), an on-the-fly [128,128] block FP8 loader (60.2 GB, 96/96 parity), and a -1e4 logit CJK Shield across 55,328 Hanzi tokens.",
              measuredImpact:
                "Hit 48.89 s warm (1.58x), 48.98 s cold (2.15x), 101.3 s boot (5.7x), and 30.79 s (739f) chained Zero-OOM on MiniMax-H3, plus 759.4 tok/s at B=32 and flat 32.28 tok/s at 65K on Qwen4 vLLM."
            }
          },
          {
            date: "2026.12.12",
            stack: "Bare-Metal tt-lab / brisc_q4_pf.cpp / Q4PrefixCache",
            impact: "1M cold 497.60 / 228.99 -> 58.35 s, RAM cache 3.39 s",
            title: "Silicon X-Ray: breaking a 480-thread Jensen barrier and 45x PCIe DMA",
            summary:
              "Instrumented firmware with four cycle timers to prove 43.85 s vanished inside a barrier stall, then stacked five orthogonal fixes and 8-channel device-driven DMA to cut 1M prefill to 58.35 s cold (3.39 s cached).",
            autopsy: {
              symptom:
                "Python/ttnn took 497.60 s for 1M cold prefill; moving to bare-metal C++ tt-lab still took 228.99 s default (166.45 s --fast), and saving an 11.31 GiB prefix over BAR0 MMIO stalled for 171.5 s (67 MB/s).",
              rootCause:
                "On-chip cycle profiling revealed DRAM multicast took only 2.68 s and FPU matmul 10.63 s, while sync_bar consumed 43.85 s. Whenever 480 RV32 threads synced every 32 strips, the probability of at least one quickselect(1024) tail spike hit 1-(1-p)^480 ~ 100% (Jensen's inequality). Meanwhile, 4,096-token chunks unbalanced 120 cores (-28.9%) and 1,350 MHz triggered droop hangs.",
              breakthrough:
                "Applied five stacked fixes: (1) SFPU strip_max skip + 512 Binary Min-Heap cutting sync_bar 43.85 -> 2.57 s (17.1x), (2) 7,680-token chunks for 100% 120-core x 4-batch balance plus -Os I-cache tuning, (3) stable 1,300-1,325 MHz DVFS (47.9-49.8 °C) + 112-strip big_slab, (4) blk4 query coalescing (63.09 s), and (5) 64 MiB pinned 8-channel PCIe DMA (171.5 -> 3.80 s, 45x).",
              measuredImpact:
                "Reached 63.09 s standard (58.35 s peak, 17,960 tok/s, 7.89x over ttnn) for 1M cold prefill, 3.39 s host RAM restore (341,107 tok/s effective), 6.35 s NVMe restore, 3/3 1M Needle, and 195/200 (97.5%) GSM8K."
            }
          },
          {
            date: "2026.12.12 - 12.14",
            stack: "Intel Lunar Lake NPU 4000 / BF16 F3 / Thinking Guard / KVM VM Bridge",
            impact: "6,708-tensor surgical NPU LoRA merge, Slot 0 isolation",
            title: "Surgical NPU 4000 LoRA merging, Thinking Guard, and KVM VM slot fencing",
            summary:
              "Extended the work to ultrabook silicon by surgically merging 6,708 tensors onto Intel Lunar Lake NPU 4000 (onw NF4), while hardening serving with Thinking Guard and a KVM VM slot bridge.",
            autopsy: {
              symptom:
                "Merging GGUF LoRAs directly into Hadamard-rotated NF4 NPU weights collapsed output due to DeltaNet V-head axis mismatch, and Windows 11 WDDM's 50% pinned-memory cap triggered DEVICE_LOST. On QB2, runaway reasoning loops and sandboxed KVM VM traffic risked starving interactive slots.",
              rootCause:
                "V-head permutation mismatch between GGUF [2,16,128] and HF/onw [16,2,128], WDDM allocation ceilings, and missing per-request reasoning budgets and slot fences.",
              breakthrough:
                "Applied exact Hadamard rotation and V-head inverse permutation across 6,708 matrices (max logit error 0.00072) with ONW_EXPERT_GB=11 to stay under WDDM. Enabled Thinking Guard (4096 budget + loop detector) and Slot 0 reservation / Slot 1 VM cap via qb2-vm-bridge.",
              measuredImpact:
                "Shipped 128K + Vision on laptop NPU with zero Korean corruption (53 downloads), paired with a lossless BF16 F3 reference line and resilient multi-slot serving."
            }
          }
        ]
      },
      {
        id: "era-3",
        tabLabel: "748.5B 1M & Releases",
        period: "2026.12.15 - 2026.12.26",
        title: "Self-amplifying memory, 95/100 agent pilot, and 748.5B 1M Zero-PCIe TP=4 (v6.2)",
        summary:
          "Used the local two-node lab to distill 2,119 decisions back into agent memory, verified 95/100 coding quality, and pushed 748.5B MoE (15,744 experts in 128 GiB GDDR6) to v6.2 M12 v4.2: full 1M context, 116.20 / 150.86 tok/s decode, >1,050 tok/s lossless prefill (98.2% BH util), and 4-lane SmartQueue.",
        plate: {
          src: "./assets/era_silicon_longcontext.jpg",
          alt: "Isometric architectural photograph of a multi-die dark silicon tile matrix crossed by coherent cobalt optical paths",
          pocket: "right",
          theme: "dark"
        },
        stories: [
          {
            date: "2026.12.20",
            stack: "Unified Decision DB / 85.5% Local Lab Extraction",
            impact: "1,297 sessions -> 2,119 decisions, 3,638 embeds in 5.08 s",
            title: "Closing the local loop: distilling engineering history into 2,119 ADRs",
            summary:
              "Extracted 85.5% of historical architecture decisions using QB2-Node and Spark-Node instead of paid APIs, deduplicating and time-auditing them into a normalized Decision DB injected at session start.",
            autopsy: {
              symptom:
                "Architecture rationale and rejected options were scattered across 1,297 sessions (169 Claude Code, 19 Cowork, 1,109 Codex) and 222 notes, causing coding agents to re-propose failed paths.",
              rootCause:
                "Raw transcript ingestion failed to filter 2,328 duplicate subagent entries or superseded choices, leaving stale guidance in context.",
              breakthrough:
                "Ran 85.5% of extraction on the local lab, embedded 3,638 vectors in 5.08 s on RTX 4070 BGE-M3, auto-merged cosine >= 0.92 pairs (-23), and ran chronological LLM audits on 344 [0.78, 0.92) pairs (-79, 44 SUPERSEDES links), wired into the SessionStart hook.",
              measuredImpact:
                "Curated 2,119 active engineering decisions with zero secret-scan hits, closing a self-improving loop where local silicon refines its own engineering memory."
            }
          },
          {
            date: "2026.12.20 - 12.21",
            stack: "Muse-Glimmer-1.5-30B / DFlash-2 / Real-World Pilot",
            impact: "43.4 -> 205.2 tok/s (4.73x), 95/100 real agent score",
            title: "Lossless 4-chip DFlash-2 multimodal port and 95/100 coding agent pilot",
            summary:
              "Accelerated Muse-Glimmer-1.5-30B to 205.2 tok/s with lossless 4-chip DFlash-2 and 0-DRAM CPU Vision, then audited raw traces to confirm a 95/100 real-world coding score with zero hallucinations.",
            autopsy: {
              symptom:
                "Single-stream decode stalled at 43.4 tok/s without DFlash-2, and a four-task real-world agent pilot initially scored 60/100 under regex grading, falsely implying model degradation.",
              rootCause:
                "Auditing raw JSON traces showed OpenCode v2.5.0 wrapped MCP tool calls inside an execute code wrapper that the regex missed. The audit also caught a 240 s think timeout and a 65,536 fallback context cap.",
              breakthrough:
                "Implemented exact host inverse transforms for output_multiplier (0.1961) and tanh(20.0) softcap to achieve 100% mathematically lossless DFlash-2 (205.2 tok/s single, 792.3 tok/s at B=32), preserving 100% vLLM APC cache across fast/think switches via tail-only prefill.",
              measuredImpact:
                "Verified 95/100 under full trace audit (482.97 s, 47 tool calls, 9/9 cited decision_ids real, 100/100 unit tests passed on isolated code edits), proving commercial-API-grade utility."
            }
          },
          {
            date: "2026.12.23 - 12.26",
            stack: "DeepSeek-V4.1-Flash 748.5B / bh-gsq-tp4 v6.2 (M12 v4.2 + SmartQueue)",
            impact: "1M ctx, 116.20/150.86 dec, >1,050 t/s prefill, 98.2% util",
            title: "748.5B MoE bare-metal arc: 0.92 tok/s spin failure to v6.2 1M Zero-PCIe TP=4 & SmartQueue",
            summary:
              "Climbed from 0.92 tok/s spin regression and 14.85 tok/s PP=4 bubbles through v5.1 M8.2-v3 (256K) to v6.2 M12 v4.2: full 1M context, 3.05x Zero-PCIe on-chip attention chain, >1,050 tok/s lossless prefill, 129 ms / 599 ms 1M warm restore, and 4-lane SmartQueue preemption.",
            autopsy: {
              symptom:
                "CPU baseline sat at 3.49 tok/s (0.92 tok/s under dynamic BAR4 + 72-thread spin) and 100% GDDR6 PP=4 stalled at 14.85 tok/s / 143.09 s 1K TTFT. Even after v5.1 M8.2-v3 hit 116.66 / 153.43 tok/s at 256K, scaling to 1M hit 41.4 ms/L PCIe attention round-trips, ~373 s FIFO head-of-line blocking, and a sampled fast_lcp() token-23 collision bug.",
              rootCause:
                "PP=4 wasted 75% of 480 Tensix cores; separate wq_b / attention / wo_chain bounced Q/K/V across PCIe; host gaps and GOMP_CPU_AFFINITY=0-7 stalled prefill; continuous batching fragmented 1M KV; and sampled prefix anchoring missed single-token divergence at offset 23 on 65K docs.",
              breakthrough:
                "Held all 15,744 experts in 128 GiB GDDR6 (Zipf HOT BFP2_b + 5-core RISC-V COLD BH-TQ1_75, zero NVMe repack across v5.1-v6.2), added M10c 73.3 TFLOP/s BFP8_K indexing (26.4x), built 4-lane SmartQueue (P0-P3 DRR, bit-exact YOCO kv_only=1 max_diff=0.00e+00, exact doubling-chunk fast_lcp, 80 GiB / 64-slot FastSlotBuf), and fused M12 v4.2 Zero-PCIe wq_b -> SPARSE_ATTN (SFPU O_ACC + 4-core BFP8_KV + L1 cache) -> wo_chain (13.56 ms/L, 3.05x, cos=0.9999974) with host-gap elimination.",
              measuredImpact:
                "Sustained 116.20 avg / 150.86 peak tok/s decode (0 regression, 7/7 PASS, 0/480 canary, 92.4%-98.2% BH util), 1K 2.43 s (58.9x vs PP=4), 64K 61.99 s (1,057 t/s), 256K 247.11 s (1,061 t/s), 1M 1,121.67 s (18m 42s lossless) / 953.70 s (15m 54s M11 Fast, exact e=6 decode), 1M warm 129 ms dT=4 / 599 ms 0.98 GB RAM restore (94.3-98.0 GiB free RAM), SmartQueue S4a P0 10.48 s (fast_lcp 116 ms @ 99.93%), and 1.80 s 0-VRAM Vision."
            }
          },
          {
            date: "2026.12.09 - 12.25",
            stack: "Benchmark E2E / Three.js / Canvas 2D / Node Test",
            impact: "4 zero-to-one apps built, slash-goal 16/16 & voxel 5/5 PASS",
            title: "Beyond tok/s: four end-to-end applications built 0->1 by local models",
            summary:
              "Tested real software engineering reliability by having local Qwen4 and DeepSeek-V4.1-Flash design, build, and test a 3D racer, a roguelike, a 2D arcade game, and a 3D voxel sandbox from scratch.",
            autopsy: {
              symptom:
                "Short synthetic coding prompts could not prove whether sub-2-bit quantization (IQ1_M) or bare-metal firmware silently degraded multi-file architecture, physics loops, or browser runtime stability.",
              rootCause:
                "End-to-end verification required tasks combining long-lived state, 3D geometry math, chunk mesh culling, and testable module boundaries in one coherent codebase.",
              breakthrough:
                "Built four complete projects locally from scratch: racing-game (Three.js r187 1.7 km procedural track), roguelike (zero-dependency dungeon + node --test), slash-goal (deterministic physics + Web Audio + telemetry), and voxel-sandbox (64x48x64 world, 206 chunks / 38,742 culled triangles, DDA raycast).",
              measuredImpact:
                "Passed 16/16 unit tests on slash-goal, 5/5 on voxel-sandbox, and logged zero browser runtime errors, confirming practical engineering fidelity on 748.5B bare-metal quantized silicon."
            }
          }
        ]
      }
    ],

    ko: [
      {
        id: "era-1",
        tabLabel: "통합 메모리와 기초",
        period: "2026.05 - 2026.11",
        title: "통합 메모리 대역폭 돌파, TTFT 착시 규명, 훅 기반 로컬 RAG",
        summary:
          "DGX Spark(GB10, 273 GB/s)에서 실전 코딩 모델을 운영하며 대역폭 장벽, Reasoning 토큰 지연, 모델 캐시 누적 문제를 정면으로 계측하고 LLM 크론 없이 동작하는 이벤트 기반 로컬 지식 엔진을 구축했습니다.",
        plate: {
          src: "./assets/era_memory_wall.jpg",
          alt: "정밀 가공된 다크 알루미늄 통합 메모리 방열 채널과 코발트 광학 경로를 담은 건축적 하드웨어 랩 사진",
          pocket: "left",
          theme: "dark"
        },
        stories: [
          {
            date: "2026.08",
            stack: "Spark-Node / Unsloth NVFP4 / vLLM MTP-5",
            impact: "12.165 -> 30.407 tok/s (2.50x), 256K 컨텍스트",
            title: "NVFP4와 vLLM MTP 투기적 디코딩으로 통합 메모리 대역폭 장벽 돌파",
            summary:
              "Spark-Node에서 12.165 tok/s에 묶여 있던 27B 코딩 모델에 FP8 E4M3 KV 캐시와 vLLM MTP-5를 결합해 2.50배 디코드 가속과 256K 장문 컨텍스트를 확보했습니다.",
            autopsy: {
              symptom:
                "SGLang(MTP OFF)에서 Qwen3.8-27B-NVFP4가 12.165 tok/s에 머물러 실시간 코딩 에이전트 응답이 답답했고, 32K 컨텍스트로는 대형 코드베이스 문맥을 담기 부족했습니다.",
              rootCause:
                "GB10 통합 메모리 대역폭(273 GB/s) 환경에서 단일 토큰 디코드는 순수 메모리 바운드이며, BF16 KV 캐시로 256K를 열면 OOM 위험이 급격히 커집니다. 초기 sm_121 경로에서는 느린 Marlin 커널로 폴백되는 함정도 있었습니다.",
              breakthrough:
                "FP8 E4M3 KV 캐시(약 101만 토큰 KV 풀)와 32K 출력 상한으로 메모리 안전선을 세운 뒤, Unsloth NVFP4 체크포인트와 vLLM nightly MTP speculative tokens=5를 활성화했습니다.",
              measuredImpact:
                "단일 스트림 디코드 속도가 12.165에서 30.407 tok/s(2.50x)로 올라 OpenCode 실전 E2E 코딩 워크플로에 투입할 수 있는 수준에 도달했습니다."
            }
          },
          {
            date: "2026.08",
            stack: "Reasoning Model UX / SSE Telemetry",
            impact: "표준 TTFT 0.186 s vs 가시 TTFT 4.245 s 괴리 규명",
            title: "벤치마크 숫자의 함정: 표준 TTFT 착시를 걷어내고 Visible TTFT 확립",
            summary:
              "첫 SSE 패킷 도착 시간(0.186 s)과 실제 화면에 글자가 뜨는 시간(4.245 s) 사이의 22배 격차를 밝혀내고 이중 TTFT 계측을 표준 벤치마크 규칙으로 고정했습니다.",
            autopsy: {
              symptom:
                "자동화 벤치마크는 평균 TTFT 0.297 s(최소 0.186 s)로 즉각 응답을 보고했지만, 실제 사용자는 질문마다 4초 넘게 빈 화면을 기다려야 했습니다.",
              rootCause:
                "Reasoning 모델이 가시 응답 전에 내부 사고 토큰 94개를 먼저 스트리밍하면서 첫 SSE 이벤트 시점이 실제 체감 지연(4.245 s, 5회 평균 4.364 s)을 가려 버렸습니다.",
              breakthrough:
                "단일 프롬프트 반복 측정과 표준 TTFT 단독 기록을 금지하고, 표준 TTFT와 첫 가시 텍스트 기준 Visible TTFT를 나란히 기록하는 이중 계측 프로토콜을 도입했습니다.",
              measuredImpact:
                "이후 모든 로컬 추론 모델과 게이트웨이 평가에서 체감 응답성과 사고 토큰 과다 출력을 정확히 분리해 진단할 수 있게 되었습니다."
            }
          },
          {
            date: "2026.10 - 2026.11",
            stack: "5 Lifecycle Hooks / RTX 4070 BGE-M3 / SQLite FTS5",
            impact: "LLM 크론 0회, 콘솔 팝업 0건(150 s), 테스트 34/34 PASS",
            title: "LLM 예약 크론을 폐기하고 5대 라이프사이클 훅 기반 로컬 RAG 구축",
            summary:
              "주기적 백그라운드 LLM 호출 대신 세션·편집 훅 이벤트만 30초 단위로 모아 RTX 4070 로컬 BGE-M3와 SQLite FTS5로 증분 색인하고, 비대해진 에이전트 스킬 하네스까지 정비했습니다.",
            autopsy: {
              symptom:
                "초기 4시간 주기 LLM 크론은 변경이 없어도 토큰을 소모했고, Windows 백그라운드 워커는 실행될 때마다 콘솔 창이 번쩍여 작업을 방해했으며, 비활성 스킬 147개가 컨텍스트 예산을 잠식했습니다.",
              rootCause:
                "이벤트 구동 대신 시간 폴링에 의존했고, 원격 서버나 CPU 폴백을 허용하면 지연과 장애 범위가 넓어지며, Windows 자식 프로세스 숨김 플래그와 스킬 정선 규칙이 빠져 있었습니다.",
              breakthrough:
                "SessionStart, PostToolUse, Stop, SessionEnd, Interrupt 5대 전역 훅이 큐만 적재하고 단일 detached 워커가 30초 병합 후 RTX 4070 BGE-M3(1024-dim)와 SQLite FTS5 한국어 bigram RRF로 색인하게 고정했습니다. CREATE_NO_WINDOW 플래그로 콘솔 팝업을 원천 차단했습니다.",
              measuredImpact:
                "150초 연속 관찰에서 콘솔 팝업 0건, 회귀 테스트 34/34 PASS를 기록했고 147개 비활성 스킬을 24종으로 줄이며 24 KB 이내 단일 전역 규칙 동기화 체계를 완성했습니다."
            }
          },
          {
            date: "2026.05 - 2026.06",
            stack: "Spark-Node 스토리지 정리 / 비루트 Systemd",
            impact: "여유 공간 30 -> 107 GB 확보, 비루트 자동 기동",
            title: "대형 모델 캐시 디스크 복구와 비루트 systemd 데몬 구조 정립",
            summary:
              "24B-120B NVFP4/FP8 모델 병행 평가 중 고갈된 Spark-Node 디스크에서 77 GB를 회수하고, 루트 권한 없이 안정적으로 재기동되는 사용자 단위 systemd 추론 데몬 구조를 확립했습니다.",
            autopsy: {
              symptom:
                "Nemotron-3-Super-120B-A12B-NVFP4(86 GB), Nemotron-3-Nano-30B-A3B-FP8(31 GB), Devstral-Small-2-24B(25 GB)를 병행 테스트하다 916 GB 볼륨 중 840 GB가 차 여유 공간이 30 GB로 줄었고, 비루트 환경에서 전역 서비스 등록이 막혔습니다.",
              rootCause:
                "중단된 Hugging Face .incomplete 조각 11 GB와 미사용 모델 캐시 67 GB가 실험마다 누적되었고, 전역 systemd 경로는 sudo 권한이 필요했습니다.",
              breakthrough:
                "오래된 HF 캐시를 정리해 107 GB 여유 공간을 회복하고, loginctl linger 기반 사용자 systemd 유닛으로 로컬 추론 엔드포인트의 자동 기동 경로를 고정했습니다.",
              measuredImpact:
                "루트 권한에 의존하지 않고도 재부팅과 대형 양자화 모델 병행 실험을 안정적으로 이어갈 수 있는 운영 기반을 갖추었습니다."
            }
          }
        ]
      },
      {
        id: "era-2",
        tabLabel: "2-노드 랩 & 1M 프리필",
        period: "2026.12.01 - 2026.12.14",
        title: "2-노드 로컬 AI 랩 라우팅과 1M 베어메탈 실리콘 해부",
        summary:
          "상시 로컬 라우터·폴백 노드(Spark-Node)와 4x Blackhole 중량 추론(QB2-Node)을 물리적으로 분리하고, 칩 내부 사이클 타이머로 480스레드 배리어 병목을 해부해 1M 프리필을 58초대로 줄였습니다.",
        plate: {
          src: "./assets/era_routing_memory.jpg",
          alt: "밝은 건축용 스톤 표면 위의 중앙 육각 광학 스위칭 프리즘과 4개 컴퓨트 노드를 연결하는 토폴로지 사진",
          pocket: "left",
          theme: "light-stone"
        },
        stories: [
          {
            date: "2026.12.01 - 12.10",
            stack: "Spark-Node LiteLLM v1.112.2 OSS / QB2-Node / 로컬 운영 UI",
            impact: "무중단 모델 교체, 자동 폴백, _gpu_lock 직렬화",
            title: "단일 노드 한계를 깨고 2-노드 개인 AI 랩과 LiteLLM OSS 라우터 구축",
            summary:
              "Open WebUI, RAG, OCR, 이미지 생성, LiteLLM을 Spark-Node로 분리해 QB2-Node가 4x Blackhole 베어메탈 모델을 자유롭게 교체해도 로컬 클라이언트가 끊기지 않게 구성했습니다.",
            autopsy: {
              symptom:
                "초기 QB2 단독 환경에서는 모델 교체나 커널 재부팅마다 Open WebUI와 RAG까지 함께 멈췄고, 동시 이미지 생성 시 22-31 s GPU 스왑 스래싱이 발생했으며 OpenCode v2.4.5의 auth.json 커스텀 프로바이더 키 누락 버그도 겹쳤습니다.",
              rootCause:
                "실험용 중량 실리콘과 게이트웨이가 한 노드에 묶여 장애 범위가 겹쳤고, 이미지 파이프라인의 메모리 직렬화가 없었으며, 무료 LiteLLM OSS(v1.112.2) 빌드에서 지원하는 라우팅 경계를 컨테이너 소스로 직접 확인해야 했습니다.",
              breakthrough:
                "Spark-Node에 Caddy, Open WebUI, LiteLLM OSS, Postgres, Qdrant, n8n, OCR, 이미지 생성(_gpu_lock), spark-fallback을 배치하고 QB2-Node는 4x Blackhole 장문 추론에 전념시켰습니다. max_parallel_requests 레인 제한, 파일 참조 키({file:...}), 경량 로컬 운영 대시보드를 붙였습니다.",
              measuredImpact:
                "QB2 모델 전환이나 커널 재시작 중에도 웹 UI·RAG·자동 폴백이 끊기지 않으며, 22-31 s 이미지 스왑 스래싱을 순수 OSS만으로 해소했습니다."
            }
          },
          {
            date: "2026.12.03 - 12.05",
            stack: "MiniMax-H3 / Qwen4-35B-A3B vLLM & FP8 / CJK Shield",
            impact: "비디오 1.58x 및 30.79 s Zero-OOM, 한자 55,328토큰 차단",
            title: "비디오 DiT 메모리 회수, 110코어 커스텀 커널 및 CJK 쉴드 개발",
            summary:
              "MiniMax-H3 Arm A->I 튜닝으로 CCL 메모리 누수 4.14 GB/chip을 회수해 30.79초 연속 생성을 달성했고, Qwen4에 110코어 C++ GDN 커널과 55,328토큰 한자 차단 쉴드를 올렸습니다.",
            autopsy: {
              symptom:
                "MiniMax-H3는 부팅 578 s, 웜 E2E 74.57-77.7 s에 5.2초 단발만 가능했고 Arm D2(trace_denoise)는 31.83 GiB 한계를 넘어 OOM이 났습니다. Qwen4 한국어 출력에서는 간체자와 한자가 불쑥 섞여 나오는 문제가 반복되었습니다.",
              rootCause:
                "Arm D1(activation bfloat8_b)은 1.6 Tbps 패브릭에서 타입캐스트 비용이 통신 절감을 넘어 오히려 0.56 s 느려졌고, DiT SDPA LoFi는 어텐션 PCC를 0.79-0.93으로 떨어뜨렸습니다. Python 런치 오버헤드와 다국어 토크나이저 한자 로짓도 원인이었습니다.",
              breakthrough:
                "선형 matmul만 LoFi로 두고 SDPA는 HiFi2를 유지하며 CCL 캐시 정리(+4.14 GB/chip)와 동적 아레나(preamble 7.9 -> 0.1 s, 79x)를 적용했습니다. Qwen4에는 110코어 1-launch C++ GDN 커널(PCC=1.000000), [128,128] 블록 FP8 로더(60.2 GB, 96/96 패리티), 55,328 한자 토큰에 -1e4 페널티를 주는 CJK Shield를 구현했습니다.",
              measuredImpact:
                "MiniMax-H3 웜 48.89 s(1.58x), 콜드 48.98 s(2.15x), 부팅 101.3 s(5.7x), 체인드 30.79 s(739f) Zero-OOM을 달성했고, Qwen4 vLLM B=32 759.4 tok/s 및 65K 등속(32.28 tok/s)을 입증했습니다."
            }
          },
          {
            date: "2026.12.12",
            stack: "Bare-Metal tt-lab / brisc_q4_pf.cpp / Q4PrefixCache",
            impact: "1M 콜드 497.60 / 228.99 -> 58.35 s, RAM 캐시 3.39 s",
            title: "실리콘 X-Ray 해부: 480-스레드 Jensen 배리어 제거와 45x PCIe DMA",
            summary:
              "펌웨어에 4개 사이클 타이머를 직접 심어 43.85초가 순수 배리어 대기에 소모된다는 사실을 밝혀내고, 5단계 직교 최적화와 8채널 디바이스 주도 DMA로 1M 프리필을 58.35초(캐시 3.39초)까지 줄였습니다.",
            autopsy: {
              symptom:
                "Python/ttnn의 1M 콜드 프리필은 497.60 s, 베어메탈 C++ tt-lab으로 옮겨도 기본 228.99 s(--fast 166.45 s)가 걸렸고, 11.31 GiB 프리픽스 저장은 BAR0 MMIO에서 171.5 s(67 MB/s)나 멈췄습니다.",
              rootCause:
                "실리콘 X-Ray 계측 결과 DRAM 멀티캐스트는 2.68 s, FPU 행렬곱은 10.63 s에 불과했고 43.85 s가 sync_bar 대기였습니다. 480개 RV32 스레드가 32-스트립마다 동기화할 때 한 스레드라도 quickselect(1024) 지연이 생길 확률이 1-(1-p)^480으로 100%에 수렴하는 Jensen 불평등 직렬화가 원인이었습니다. 4,096 청크는 120코어 배분 불균형(-28.9%)을 일으켰고 1,350 MHz 클럭은 순간 전압 강하로 보드 행을 유발했습니다.",
              breakthrough:
                "(1) SFPU strip_max 스킵 + 512 Binary Min-Heap으로 sync_bar 43.85 -> 2.57 s(17.1x), (2) 청크 7,680으로 120코어 x 4배치 100% 균등화 및 -Os I-cache 튜닝, (3) 1,300-1,325 MHz 안정 DVFS(47.9-49.8 °C) + 112-strip big_slab, (4) blk4 쿼리 코얼레싱(63.09 s), (5) 64 MiB 핀드 버퍼 8채널 PCIe DMA(171.5 -> 3.80 s, 45x)를 차례로 적용했습니다.",
              measuredImpact:
                "1M 콜드 프리필 63.09 s(최고 58.35 s, 17,960 tok/s, ttnn 대비 7.89x), Host RAM 복원 3.39 s(유효 341,107 tok/s), NVMe 재시작 복원 6.35 s, 1M Needle 3/3과 GSM8K 195/200(97.5%)을 통과했습니다."
            }
          },
          {
            date: "2026.12.12 - 12.14",
            stack: "Intel Lunar Lake NPU 4000 / BF16 F3 / Thinking Guard / KVM VM Bridge",
            impact: "6,708 텐서 NPU 외과적 LoRA 병합, Slot 0 서빙 격리",
            title: "울트라북 NPU 4000 외과적 LoRA 병합, Thinking Guard 및 KVM VM 슬롯 격리",
            summary:
              "워크스테이션 가속기를 넘어 Intel Lunar Lake NPU 4000(onw NF4)에 6,708개 텐서를 수학적 역치환으로 병합했고, 사고 무한루프 차단(Thinking Guard)과 KVM VM 슬롯 격리 브리지를 구축했습니다.",
            autopsy: {
              symptom:
                "NPU용 Hadamard 회전 NF4 체크포인트에 GGUF 기반 LoRA를 그대로 병합하면 DeltaNet V-헤드 축 불일치로 출력이 무너졌고, Windows 11 WDDM 50% 핀 메모리 상한에서 DEVICE_LOST가 발생했습니다. QB2에서는 추론 모델의 사고 루프와 격리 KVM VM 트래픽이 대화형 슬롯을 점유할 위험이 있었습니다.",
              rootCause:
                "GGUF [2,16,128]과 HF/onw [16,2,128] 간의 V-헤드 축 순열 차이, WDDM 메모리 상한, 그리고 추론 예산·슬롯 격리 정책의 부재가 원인이었습니다.",
              breakthrough:
                "Hadamard 회전과 V-헤드 역치환으로 6,708개 행렬을 정밀 병합(최대 로짓 오차 0.00072)하고 ONW_EXPERT_GB=11로 WDDM 한계를 우회했습니다. 서버에는 Thinking Guard(4096 예산 + 루프 감지)와 Slot 0 보장 / Slot 1 VM 상한 격리(qb2-vm-bridge)를 기본 적용했습니다.",
              measuredImpact:
                "노트북 NPU(다운로드 53건)에서 한국어 깨짐 0건과 128K + 비전을 구현하고, 무손실 BF16 F3 레퍼런스 라인과 안정적인 다중 슬롯 서빙을 함께 완성했습니다."
            }
          }
        ]
      },
      {
        id: "era-3",
        tabLabel: "748.5B 1M & 공개",
        period: "2026.12.15 - 2026.12.26",
        title: "자가 증폭 메모리, 에이전트 95/100 파일럿, 748.5B 1M Zero-PCIe TP=4 (v6.2)",
        summary:
          "2-노드 로컬 랩으로 의사결정 2,119건을 정제해 환류하고 95/100 실전 에이전트를 검증했으며, 15,744개 전문가를 128 GiB GDDR6에 상주시킨 748.5B MoE를 v6.2 M12 v4.2(풀 1M, 116.20 / 150.86 tok/s 디코드, >1,050 tok/s 무손실 프리필, 98.2% BH 활용률, 4-레인 SmartQueue)로 완성했습니다.",
        plate: {
          src: "./assets/era_silicon_longcontext.jpg",
          alt: "광학 코발트 경로가 가로지르는 정밀 다중 다이 다크 실리콘 타일 매트릭스 등각 촬영 사진",
          pocket: "right",
          theme: "dark"
        },
        stories: [
          {
            date: "2026.12.20",
            stack: "Unified Decision DB / 85.5% 로컬 랩 추출",
            impact: "1,297 세션 -> 2,119 의사결정, 3,638 임베딩 5.08 s",
            title: "로컬 랩 자가 증폭: 엔지니어링 의사결정 2,119건의 통합 DB화",
            summary:
              "외부 유료 API 대신 직접 만든 QB2-Node와 Spark-Node로 의사결정 85.5%를 추출하고, 코사인 병합과 시계열 감사로 2,119건의 정규화 Decision DB를 완성했습니다.",
            autopsy: {
              symptom:
                "Claude Code(169), Cowork(19), Codex(1,109)에 흩어진 1,297개 세션과 222개 노트에 기각된 아키텍처와 결정 맥락이 묻혀 같은 대안이 반복 제안되었습니다.",
              rootCause:
                "단순 원문 적재는 서브에이전트 2,328건의 중복과 구버전 결정을 걸러내지 못해 새 세션에서 과거 실수를 되풀이하는 아키텍처 드리프트를 불렀습니다.",
              breakthrough:
                "로컬 랩으로 85.5%를 추출한 뒤 RTX 4070 BGE-M3로 3,638개 벡터를 5.08 s 만에 임베딩하고, 코사인 >= 0.92 자동 병합(-23건)과 [0.78, 0.92) 344쌍 시계열 LLM 감사(-79건, SUPERSEDES 44건)를 수행해 SessionStart 훅 자동 주입과 연결했습니다.",
              measuredImpact:
                "비밀정보 스캔 0건으로 2,119건의 활성 의사결정을 확보하며, 로컬 실리콘이 스스로의 기억을 정제해 다음 작업 품질을 높이는 선순환 구조를 완성했습니다."
            }
          },
          {
            date: "2026.12.20 - 12.21",
            stack: "Muse-Glimmer-1.5-30B / DFlash-2 / Real-World Pilot",
            impact: "43.4 -> 205.2 tok/s (4.73x), 실전 에이전트 95/100",
            title: "무손실 4칩 DFlash-2 멀티모달 포팅과 실전 코딩 에이전트 95/100 검증",
            summary:
              "Muse-Glimmer-1.5-30B에 4칩 DFlash-2와 0-DRAM CPU Vision을 올려 205.2 tok/s를 기록했고, 원시 트레이스 전수 감사로 실전 코딩 에이전트 95/100(환각 0건)을 확인했습니다.",
            autopsy: {
              symptom:
                "DFlash-2 미적용 단일 속도는 43.4 tok/s에 그쳤고, 4과제 실전 에이전트 파일럿에서는 자동 정규식 채점기가 최초 60/100을 매겨 로컬 모델 품질 저하로 오해할 뻔했습니다.",
              rootCause:
                "원시 JSON 트레이스를 확인해 보니 OpenCode v2.5.0이 MCP 호출을 execute 코드 래퍼로 감싸 정규식이 탐지하지 못한 것이었습니다. think 변형의 240초 타임아웃과 65,536 폴백 컨텍스트 상한도 함께 드러났습니다.",
              breakthrough:
                "output_multiplier(0.1961)와 tanh(20.0) softcap의 정확한 호스트 역변환으로 100% 수학적 무손실 DFlash-2(205.2 tok/s, 32동시 792.3 tok/s)를 완성하고, fast/think 전환 시 끝단만 프리필해 vLLM APC 캐시를 100% 보존했습니다.",
              measuredImpact:
                "실전 에이전트 정밀 채점 95/100(482.97 s, 도구 호출 47회, 인용 decision_id 9/9 실존, 격리 코드 수정 후 unittest 100/100 통과)을 기록하며 상용 API급 실용성을 확인했습니다."
            }
          },
          {
            date: "2026.12.23 - 12.26",
            stack: "DeepSeek-V4.1-Flash 748.5B / bh-gsq-tp4 v6.2 (M12 v4.2 + SmartQueue)",
            impact: "1M 컨텍스트, 116.20/150.86 디코드, >1,050 t/s 프리필, 98.2% 활용률",
            title: "748.5B MoE 베어메탈 진화: 0.92 tok/s 스핀 실패에서 v6.2 1M Zero-PCIe TP=4 & SmartQueue까지",
            summary:
              "0.92 tok/s 스핀 실패와 14.85 tok/s PP=4 버블, v5.1 M8.2-v3(256K)을 넘어 v6.2 M12 v4.2에서 풀 1M 컨텍스트, 3.05x Zero-PCIe 온칩 어텐션 체인, >1,050 tok/s 무손실 프리필, 129 ms / 599 ms 1M 웜 복원, 4-레인 SmartQueue 선점을 완성했습니다.",
            autopsy: {
              symptom:
                "순수 CPU(3.49 tok/s)에서 첫 동적 BAR4 + 72스레드 스핀 시도는 0.92 tok/s로 추락했고, 100% GDDR6 PP=4는 14.85 tok/s / 1K TTFT 143.09 s에 묶였습니다. v5.1 M8.2-v3가 256K에서 116.66 / 153.43 tok/s를 돌파한 뒤에도 1M 확장에서는 41.4 ms/L PCIe 어텐션 왕복, ~373 s FIFO HOL 블로킹, 샘플링 fast_lcp()의 23번 토큰 충돌 버그가 드러났습니다.",
              rootCause:
                "PP=4는 480개 Tensix 코어의 75%를 놀렸고, 분리된 wq_b / 어텐션 / wo_chain은 Q/K/V를 PCIe로 왕복시켰으며, 호스트 갭과 GOMP_CPU_AFFINITY=0-7이 프리필을 늦췄습니다. 연속 배칭은 1M KV를 분할시켰고 샘플링 앵커는 65K 문서의 23번 토큰 차이를 놓쳤습니다.",
              breakthrough:
                "15,744 전문가를 128 GiB GDDR6에 100% 상주(Zipf HOT BFP2_b + 5코어 RISC-V COLD BH-TQ1_75, v5.1-v6.2 NVMe 재패킹 0회)시킨 채 M10c 73.3 TFLOP/s BFP8_K 인덱서(26.4x), 4-레인 SmartQueue(P0-P3 DRR, 비트 동일 YOCO kv_only=1 max_diff=0.00e+00, 정확 배수 청크 fast_lcp, 80 GiB / 64슬롯 FastSlotBuf), 그리고 M12 v4.2 Zero-PCIe 온칩 체인 wq_b -> SPARSE_ATTN(SFPU O_ACC + 4코어 BFP8_KV + 영구 L1 캐시) -> wo_chain(13.56 ms/L, 3.05x, cos=0.9999974)과 호스트 갭 제거를 통합했습니다.",
              measuredImpact:
                "디코드 회귀 0%로 평균 116.20 / 피크 150.86 tok/s(7/7 PASS, 0/480 canary, 92.4%-98.2% BH 활용률), 1K 2.43 s(PP=4 대비 58.9x), 64K 61.99 s(1,057 t/s), 256K 247.11 s(1,061 t/s), 1M 1,121.67 s(18m 42s 무손실) / 953.70 s(15m 54s M11 Fast, 정확 e=6 디코드), 실제 1M 웜 129 ms(dT=4) / 599 ms(0.98 GB RAM 복원, 잔여 RAM 94.3-98.0 GiB), SmartQueue S4a P0 10.48 s(fast_lcp 116 ms @ 99.93%), 0-VRAM 비전 1.80 s를 달성했습니다."
            }
          },
          {
            date: "2026.12.09 - 12.25",
            stack: "Benchmark E2E / Three.js / Canvas 2D / Node Test",
            impact: "4개 0->1 실전 앱 완주, slash-goal 16/16 & voxel 5/5 PASS",
            title: "단순 tok/s를 넘어 로컬 모델이 0->1로 완주한 4개 엔드투엔드 코딩 벤치마크",
            summary:
              "로컬 Qwen4와 DeepSeek-V4.1-Flash가 3D 레이싱, 던전 로그라이크, 2D 아케이드, 3D 복셀 샌드박스를 설계·구현·테스트까지 단독 완주하는 실전 소프트웨어 개발 역량을 검증했습니다.",
            autopsy: {
              symptom:
                "짧은 알고리즘 점수만으로는 극저비트 양자화(IQ1_M)나 베어메탈 펌웨어가 멀티파일 아키텍처, 물리 루프, 브라우저 런타임 안정성을 해치지 않는지 판단하기 어려웠습니다.",
              rootCause:
                "장기 상태 유지, 3D 좌표 수학, 청크 메시 컬링, 테스트 가능한 모듈 분리가 동시에 요구되는 실전 소프트웨어 구축 검증이 필요했습니다.",
              breakthrough:
                "racing-game(Three.js r187 1.7 km 절차적 트랙), roguelike(무의존성 던전 + node --test), slash-goal(결정론 물리 + Web Audio + 텔레메트리), voxel-sandbox(64x48x64 월드, 206 청크 / 38,742 삼각형 인접 면 컬링, DDA 레이캐스트) 4종을 로컬 모델로 처음부터 끝까지 구현했습니다.",
              measuredImpact:
                "slash-goal 단위 테스트 16/16 PASS, voxel-sandbox 5/5 PASS, 브라우저 런타임 오류 0건을 기록하며 748.5B 베어메탈 양자화 모델의 실전 코딩 신뢰성을 입증했습니다."
            }
          }
        ]
      }
    ]
  },

  explorerProfiles: {
    en: [
      {
        id: "deepseek-tp4",
        tabLabel: "748.5B 1M Bare Metal",
        headline: "All 15,744 experts of 748.5B MoE in 128 GiB GDDR6 at full 1M context (v6.2)",
        description:
          "Progressed from PP=4 bubbles (14.85 tok/s) and v5.1 M8.2-v3 (256K) to v6.2 M12 v4.2: Zero-PCIe On-Chip Sparse Attention Chain (13.56 ms/L, 3.05x), >1,050 tok/s lossless prefill, 4-lane SmartQueue preemption, and 0-VRAM vision.",
        specs: [
          {
            label: "Target node / silicon",
            value: "QB2-Node (4x Blackhole P300c, 480 Tensix / 2,400 RISC-V, 128 GiB GDDR6, 98.2% util)"
          },
          {
            label: "Primary bottlenecks",
            value: "PP=4 75% idle bubbles, 41.4 ms/L PCIe attention round-trips, ~373 s FIFO HOL block, token-23 fast_lcp collision"
          },
          {
            label: "Winning architecture",
            value:
              "HOT BFP2_b + COLD BH-TQ1_75 (0 NVMe repack), M12 v4.2 Zero-PCIe chain, M10c 73.3 TFLOP/s indexer, 4-lane SmartQueue (kv_only=1) + 80 GiB / 64-slot FastSlotBuf"
          },
          {
            label: "Rejected alternatives",
            value:
              "Global --experts 4 (KO->ZH drift), BH_DEC_OVERLAP=1 (SMT drop), continuous batching (splits 1M), Hybrid CLS-v2 Online-TTT (3-4x prefill overhead vs 0.98 GB/1M KV)"
          }
        ],
        metrics: [
          {
            label: "Decode & Zero-PCIe on-chip chain",
            value: "116.20 / 150.86 tok/s",
            barPct: 100,
            note: "0 decode regression from v5.1, 13.56 ms/L (3.05x vs 41.4 ms/L), 92.4%-98.2% BH util"
          },
          {
            label: "1M cold prefill & active / RAM warm",
            value: "18m 42s / 129 ms",
            barPct: 97,
            note: "1K 2.43 s (58.9x vs PP=4), 64K-256K 1,057-1,061 t/s, M11 Fast 15m 54s, 0.98 GB restore 599 ms"
          },
          {
            label: "SmartQueue preemption & 0-VRAM Vision",
            value: "10.48 s P0 / 0 MiB",
            barPct: 100,
            note: "fast_lcp 116 ms @ 99.93%, kills ~373 s FIFO HOL, 15,744 experts GDDR6, Vision 1.80 s"
          }
        ]
      },
      {
        id: "qwen4-1m",
        tabLabel: "1M Prefill & DMA Cache",
        headline: "Cutting a 480-thread barrier stall by 17.1x with silicon cycle profiling",
        description:
          "Dismantled a 43.85 s barrier wait that ran 4x longer than FPU matmuls using Binary Min-Heap, 7,680-token chunk alignment, 1,325 MHz DVFS, and 8-channel device-driven PCIe DMA.",
        specs: [
          {
            label: "Target node / runtime",
            value: "QB2-Node / bare-metal C++ tt-lab (tt-model v5.1, Q4PrefixCache)"
          },
          {
            label: "Primary bottlenecks",
            value:
              "480 RV32 thread quickselect Jensen barrier (43.85 s), BAR0 MMIO 67 MB/s (171.5 s)"
          },
          {
            label: "Winning architecture",
            value:
              "SFPU strip_max + 512 Min-Heap + 7,680 chunk + 1,325 MHz DVFS + 64 MiB pinned 8-channel PCIe DMA"
          },
          {
            label: "Rejected alternatives",
            value:
              "1,350 MHz uncapped (transient FPU droop hang), -O2 build (TRISC I-cache misses, +2.5 s slower than -Os)"
          }
        ],
        metrics: [
          {
            label: "1M cold prefill TTFT (peak / blk4)",
            value: "58.35 s / 63.09 s",
            barPct: 92,
            note: "7.89-8.53x over ttnn 497.60 s, 3.63-3.92x over baseline tt-lab 228.99 s"
          },
          {
            label: "Cross-document 1M restore (RAM / NVMe)",
            value: "3.39 s / 6.35 s",
            barPct: 98,
            note: "341,107 tok/s effective, 8-channel DMA save 171.5 -> 3.80 s (45x)"
          },
          {
            label: "sync_bar barrier wait time",
            value: "2.57 s (down from 43.85 s)",
            barPct: 94,
            note: "17.1x reduction, 1M Needle 3/3 + GSM8K 195/200 (97.5%) verified"
          }
        ]
      },
      {
        id: "spark-gateway",
        tabLabel: "2-Node LiteLLM Router",
        headline: "Separating the local router and fallback node from heavy 4x Blackhole silicon",
        description:
          "Spark-Node (GB10 128 GiB) owns the single OpenAI-compatible router, RAG, OCR, image locking, and automatic fallback while QB2-Node dedicates all 480 Tensix cores to flagship long-context inference.",
        specs: [
          {
            label: "Router / fallback node",
            value:
              "Spark-Node (DGX Spark GB10, 128 GiB unified memory, 273 GB/s, LiteLLM v1.112.2 OSS)"
          },
          {
            label: "Primary bottlenecks",
            value:
              "Single-node reboot downtime, image GPU swap thrashing (22-31 s), parallel slot contention on QB2"
          },
          {
            label: "Winning architecture",
            value:
              "LiteLLM OSS route aliases + automatic spark-fallback + max_parallel_requests + _gpu_lock serialization + qb2-vm-bridge"
          },
          {
            label: "Known trade-off",
            value:
              "Mid-stream disconnects after HTTP headers cannot be transparently retried by a proxy alone -> mitigated by health checks and Slot 0/1 isolation"
          }
        ],
        metrics: [
          {
            label: "Spark-Node NVFP4 + MTP-5 speedup",
            value: "30.407 tok/s",
            barPct: 76,
            note: "2.50x over SGLang MTP OFF 12.165 tok/s, FP8 E4M3 256K context"
          },
          {
            label: "Unified OpenAI-compatible routing",
            value: "2-Node Auto-Fallback",
            barPct: 100,
            note: "Seamless failover to Spark-Node during QB2 model swaps and kernel tests"
          },
          {
            label: "Local lab self-extraction share",
            value: "85.5% (1,811 ADRs)",
            barPct: 86,
            note: "Engineering decisions distilled locally on QB2 + Spark"
          }
        ]
      },
      {
        id: "hook-rag",
        tabLabel: "Hook RAG & Decision DB",
        headline: "Event-driven local engineering memory with zero LLM polling crons",
        description:
          "Five lifecycle hooks paired with RTX 4070 BGE-M3 and SQLite FTS5 hybrid search distill 1,297 sessions into 2,119 normalized decisions that block architectural drift.",
        specs: [
          {
            label: "Execution node / stack",
            value: "Dev-Workstation (RTX 4070 8 GB, BGE-M3 FP16 1024-dim + SQLite FTS5 RRF)"
          },
          {
            label: "Primary bottlenecks",
            value:
              "LLM cron token waste, Windows background console popups, 147 dormant skills bloating agent context"
          },
          {
            label: "Winning architecture",
            value:
              "5 global hooks -> 30 s coalescing worker -> CREATE_NO_WINDOW isolation -> SessionStart briefing injection, 24 curated skills"
          },
          {
            label: "Rejected alternatives",
            value:
              "4-hour LLM heartbeat crons, remote embedding dependencies, and slow CPU embedding fallbacks"
          }
        ],
        metrics: [
          {
            label: "Normalized engineering decisions",
            value: "2,119 ADRs (1,297 sessions)",
            barPct: 100,
            note: "Cosine >= 0.92 merge (-23) + 344-pair chronological audit (-79, 44 SUPERSEDES)"
          },
          {
            label: "3,638-vector embedding runtime",
            value: "5.08 s",
            barPct: 95,
            note: "Pinned local RTX 4070 BGE-M3 FP16, zero background LLM cron invocations"
          },
          {
            label: "Regression and popup suppression",
            value: "34/34 PASS / 0 popups",
            barPct: 100,
            note: "0 console popups over 150 s observation, 0 secret-scan hits"
          }
        ]
      },
      {
        id: "multimodal-edge",
        tabLabel: "Multimodal & Edge NPU",
        headline: "Extending the same precision to video DiT, 30B multimodal DFlash-2, and NPU 4000",
        description:
          "Carried the same bare-metal rigor beyond text LLMs into video generation (MiniMax-H3), 1M multimodal serving (Muse-Glimmer-1.5), and ultrabook Intel Lunar Lake NPU 4000.",
        specs: [
          {
            label: "Target hardware",
            value:
              "QB2-Node (4x Blackhole P300c) + NPU-Laptop (Intel Lunar Lake NPU 4000, OpenVINO)"
          },
          {
            label: "Primary bottlenecks",
            value:
              "DiT CCL memory leaks, tanh(20.0) softcap drafter drift, GGUF->onw V-head axis mismatch and WDDM 50% cap"
          },
          {
            label: "Winning architecture",
            value:
              "Arm I CCL recovery (+4.14 GB/chip), 100% lossless DFlash-2 inverse transform, 6,708-tensor Hadamard surgical LoRA merge"
          },
          {
            label: "Field verification",
            value:
              "Muse-Glimmer 95/100 real agent pilot (100/100 unit tests), NPU zero Korean corruption (53 downloads)"
          }
        ],
        metrics: [
          {
            label: "Muse-Glimmer-1.5 DFlash-2 decode",
            value: "205.2 tok/s (B=32 792.3)",
            barPct: 96,
            note: "4.73x over 43.4 tok/s baseline, 0-DRAM 50L ViT CPU offload"
          },
          {
            label: "MiniMax-H3 768p warm E2E / chained length",
            value: "48.89 s / 30.79 s (739f)",
            barPct: 88,
            note: "1.58x warm, 2.15x cold, 5.7x boot (578 -> 101.3 s), Zero-OOM"
          },
          {
            label: "Intel NPU 4000 surgical merge accuracy",
            value: "Max error 0.00072",
            barPct: 99,
            note: "6,708 matrices merged cleanly, 0 outliers, 128K + Vision"
          }
        ]
      }
    ],

    ko: [
      {
        id: "deepseek-tp4",
        tabLabel: "748.5B 1M 베어메탈",
        headline: "단일 128 GiB 데스크톱에서 748.5B MoE 15,744 전문가 100% 상주 + 풀 1M (v6.2)",
        description:
          "PP=4 버블(14.85 tok/s)과 v5.1 M8.2-v3(256K)을 넘어 v6.2 M12 v4.2 Zero-PCIe 온칩 어텐션 체인(13.56 ms/L, 3.05x), >1,050 tok/s 무손실 프리필, 4-레인 SmartQueue 선점, 0-VRAM 비전을 완성했습니다.",
        specs: [
          {
            label: "대상 노드 / 실리콘",
            value: "QB2-Node (4x Blackhole P300c, 480 Tensix / 2,400 RISC-V, 128 GiB GDDR6, 98.2% 활용률)"
          },
          {
            label: "핵심 병목",
            value: "PP=4 75% 유휴 버블, 41.4 ms/L PCIe 어텐션 왕복, ~373 s FIFO HOL, 23번 토큰 fast_lcp 충돌"
          },
          {
            label: "채택한 해법",
            value:
              "HOT BFP2_b + COLD BH-TQ1_75(재패킹 0회), M12 v4.2 Zero-PCIe 체인, M10c 73.3 TFLOP/s 인덱서, 4-레인 SmartQueue(kv_only=1) + 80 GiB / 64슬롯 FastSlotBuf"
          },
          {
            label: "기각한 대안",
            value:
              "전역 --experts 4(한->중 드리프트), BH_DEC_OVERLAP=1(SMT 저하), 연속 배칭(1M 분할), Hybrid CLS-v2 Online-TTT(0.98 GB/1M KV 대비 3-4배 프리필 손실)"
          }
        ],
        metrics: [
          {
            label: "디코드 & Zero-PCIe 온칩 체인",
            value: "116.20 / 150.86 tok/s",
            barPct: 100,
            note: "v5.1 대비 디코드 회귀 0%, 13.56 ms/L(3.05x vs 41.4 ms/L), 92.4%-98.2% BH 활용률"
          },
          {
            label: "1M 콜드 프리필 & 활성 / RAM 웜",
            value: "18m 42s / 129 ms",
            barPct: 97,
            note: "1K 2.43 s(PP=4 대비 58.9x), 64K-256K 1,057-1,061 t/s, M11 Fast 15m 54s, 0.98 GB 복원 599 ms"
          },
          {
            label: "SmartQueue 선점 & 0-VRAM 비전",
            value: "P0 10.48 s / 0 MiB",
            barPct: 100,
            note: "fast_lcp 116 ms @ 99.93%, ~373 s FIFO HOL 제거, 15,744 전문가 GDDR6, 비전 1.80 s"
          }
        ]
      },
      {
        id: "qwen4-1m",
        tabLabel: "1M 프리필 & DMA 캐시",
        headline: "실리콘 사이클 X-Ray로 480-스레드 배리어 대기를 17.1배 축소",
        description:
          "1M 토큰 프리필에서 실제 FPU 연산보다 4배 길었던 43.85초 배리어 대기를 Min-Heap, 7,680 청크 균등화, 1,325 MHz DVFS, 8채널 PCIe DMA로 해체했습니다.",
        specs: [
          {
            label: "대상 노드 / 런타임",
            value: "QB2-Node / 베어메탈 C++ tt-lab (tt-model v5.1, Q4PrefixCache)"
          },
          {
            label: "핵심 병목",
            value: "480 RV32 스레드 quickselect Jensen 불평등 배리어(43.85 s), BAR0 MMIO 67 MB/s(171.5 s)"
          },
          {
            label: "채택한 해법",
            value: "SFPU strip_max + 512 Min-Heap + chunk 7,680 + 1,325 MHz DVFS + 64 MiB 핀드 8채널 PCIe DMA"
          },
          {
            label: "기각한 대안",
            value: "1,350 MHz uncapped(FPU 순간 전압 강하 행), -O2 빌드(TRISC I-cache 미스로 -Os 대비 2.5 s 지연)"
          }
        ],
        metrics: [
          {
            label: "1M 콜드 프리필 TTFT (최고 / blk4)",
            value: "58.35 s / 63.09 s",
            barPct: 92,
            note: "ttnn 497.60 s 대비 7.89-8.53x, 초기 tt-lab 228.99 s 대비 3.63-3.92x"
          },
          {
            label: "교차 문서 1M 프리픽스 복원 (RAM / NVMe)",
            value: "3.39 s / 6.35 s",
            barPct: 98,
            note: "유효 341,107 tok/s, 8채널 DMA 저장 171.5 -> 3.80 s (45x)"
          },
          {
            label: "sync_bar 배리어 대기 시간",
            value: "2.57 s (기존 43.85 s)",
            barPct: 94,
            note: "17.1x 감소, 1M Needle 3/3 + GSM8K 195/200(97.5%) 검증"
          }
        ]
      },
      {
        id: "spark-gateway",
        tabLabel: "2-노드 LiteLLM 라우터",
        headline: "상시 로컬 라우터·폴백 노드와 중량 4x Blackhole 실리콘의 역할 분리",
        description:
          "Spark-Node(GB10 128 GiB)가 단일 OpenAI 호환 라우터, RAG, OCR, 이미지 잠금, 자동 폴백을 전담하고, QB2-Node가 480 Tensix 코어 전체를 초대형·초장문 추론에 집중하는 2-노드 개인 AI 랩 구조입니다.",
        specs: [
          {
            label: "라우터 / 폴백 노드",
            value: "Spark-Node (DGX Spark GB10, 128 GiB 통합 메모리, 273 GB/s, LiteLLM v1.112.2 OSS)"
          },
          {
            label: "핵심 병목",
            value: "단일 노드 재부팅 중단, 이미지 GPU 스왑 스래싱(22-31 s), QB2 동시 슬롯 경합"
          },
          {
            label: "채택한 해법",
            value: "LiteLLM OSS 라우트 별칭 + spark-fallback 자동 전환 + max_parallel_requests + _gpu_lock 직렬화 + qb2-vm-bridge"
          },
          {
            label: "트레이드오프",
            value: "스트림 헤더 전송 후 중도 단절은 프록시 단독 복구 불가 -> 헬스체크와 Slot 0/1 격리로 보완"
          }
        ],
        metrics: [
          {
            label: "Spark-Node NVFP4 + MTP-5 가속",
            value: "30.407 tok/s",
            barPct: 76,
            note: "SGLang MTP OFF 12.165 tok/s 대비 2.50x, FP8 E4M3 256K 컨텍스트"
          },
          {
            label: "단일 OpenAI 호환 라우팅",
            value: "2-노드 자동 폴백",
            barPct: 100,
            note: "QB2 모델 교체 및 커널 테스트 중에도 Spark-Node로 무중단 우회"
          },
          {
            label: "로컬 랩 자가 추출 비중",
            value: "85.5% (1,811건)",
            barPct: 86,
            note: "QB2 + Spark 자체 인프라로 엔지니어링 의사결정 추출 완료"
          }
        ]
      },
      {
        id: "hook-rag",
        tabLabel: "훅 RAG & Decision DB",
        headline: "LLM 예약 크론 없이 동작하는 이벤트 기반 로컬 엔지니어링 메모리",
        description:
          "5대 라이프사이클 훅과 RTX 4070 BGE-M3 + SQLite FTS5 하이브리드 색인으로 1,297개 세션을 2,119건의 정규화 의사결정으로 통합해 아키텍처 드리프트를 차단합니다.",
        specs: [
          {
            label: "실행 노드 / 스택",
            value: "Dev-Workstation (RTX 4070 8 GB, BGE-M3 FP16 1024-dim + SQLite FTS5 RRF)"
          },
          {
            label: "핵심 병목",
            value: "LLM 크론 토큰 낭비, Windows 백그라운드 콘솔 팝업, 147개 비활성 스킬의 컨텍스트 점유"
          },
          {
            label: "채택한 해법",
            value: "5대 전역 훅 -> 30초 병합 워커 -> CREATE_NO_WINDOW 격리 -> SessionStart 자동 요약 주입, 스킬 24종 정선"
          },
          {
            label: "기각한 대안",
            value: "4시간 주기 LLM heartbeat 크론, 원격 임베딩 서버 의존 및 CPU 임베딩 폴백"
          }
        ],
        metrics: [
          {
            label: "정규화 엔지니어링 의사결정",
            value: "2,119건 (1,297 세션)",
            barPct: 100,
            note: "코사인 >= 0.92 병합(-23) + 344쌍 시계열 감사(-79, SUPERSEDES 44)"
          },
          {
            label: "3,638개 벡터 임베딩 소요 시간",
            value: "5.08 s",
            barPct: 95,
            note: "RTX 4070 로컬 BGE-M3 FP16 고정, 백그라운드 LLM 크론 호출 0회"
          },
          {
            label: "품질 및 팝업 억제 검증",
            value: "34/34 PASS / 팝업 0건",
            barPct: 100,
            note: "150초 연속 관찰 콘솔 팝업 0건, 비밀정보 스캔 0건"
          }
        ]
      },
      {
        id: "multimodal-edge",
        tabLabel: "멀티모달 & 에지 NPU",
        headline: "비디오 DiT, 30B 멀티모달 DFlash-2, 울트라북 NPU 4000까지의 확장",
        description:
          "특정 모델이나 단일 벤더에 머물지 않고 비디오 생성(MiniMax-H3), 1M 멀티모달(Muse-Glimmer-1.5), Intel Lunar Lake NPU 4000(onw)까지 동일한 수학적 정밀도로 확장했습니다.",
        specs: [
          {
            label: "대상 하드웨어",
            value: "QB2-Node (4x Blackhole P300c) + NPU-Laptop (Intel Lunar Lake NPU 4000, OpenVINO)"
          },
          {
            label: "핵심 병목",
            value: "DiT CCL 메모리 누수, tanh(20.0) softcap 드래프터 오차, GGUF->onw V-헤드 축 불일치 및 WDDM 50% 상한"
          },
          {
            label: "채택한 해법",
            value: "Arm I CCL 회수(+4.14 GB/chip), 100% 무손실 DFlash-2 역변환, 6,708 텐서 Hadamard 외과적 LoRA 병합"
          },
          {
            label: "실전 검증",
            value: "Muse-Glimmer 실전 에이전트 95/100(unittest 100/100), NPU 한국어 깨짐 0건(다운로드 53건)"
          }
        ],
        metrics: [
          {
            label: "Muse-Glimmer-1.5 DFlash-2 디코드",
            value: "205.2 tok/s (32동시 792.3)",
            barPct: 96,
            note: "기준 43.4 tok/s 대비 4.73x, 0-DRAM 50L ViT CPU 오프로드"
          },
          {
            label: "MiniMax-H3 768p 웜 E2E / 체인드 길이",
            value: "48.89 s / 30.79 s (739f)",
            barPct: 88,
            note: "웜 1.58x, 콜드 2.15x, 부팅 5.7x(578->101.3 s), Zero-OOM"
          },
          {
            label: "Intel NPU 4000 외과적 병합 정확도",
            value: "최대 오차 0.00072",
            barPct: 99,
            note: "6,708개 행렬 정밀 병합, 아웃라이어 0, 128K + Vision"
          }
        ]
      }
    ]
  },

  huggingface: {
    handle: "yunsooJ",
    profileUrl: "https://huggingface.co/yunsooJ",
    en: {
      summary:
        "Nine Apache-2.0 repositories verified as public (private: false, gated: false) via unauthenticated Hugging Face Hub API checks (plus 87 raw silicon receipts across 6 model families on tt-notes). Releases publish optimization overlays, custom Tensix/RISC-V kernels, and container packages without redistributing upstream base weights.",
      repos: [
        {
          name: "hy4.1-flash-220b-gsq-rco-qb2",
          url: "https://huggingface.co/yunsooJ/hy4.1-flash-220b-gsq-rco-qb2",
          date: "2027-01-01",
          hardware: "4x Blackhole P300c / bh-hy4 Zero-PCIe TP=4 + 5L DFly2.1",
          era: "Era 3 Zero-BFP2 (2027)",
          role:
            "220B MoE direct BF16 GSQ-RCO (696 BFP8 + 52 BFP4, 0 BFP2, 114.42/115 GiB GDDR6 + 63.5B DDR5 Engram). Matched-32K AIME25 100.0% (30/30), GPQA-Diamond 96.0% (48/50), ARC-C 97.99%, KMMLU-HARD CoT 73.33%, 85.53 avg / 123.83 peak tok/s bit-exact DFly2.1 at 42.01°C peak."
        },
        {
          name: "DeepSeek-V4.1-Flash-1214-GSQ-RCO-QB2",
          url: "https://huggingface.co/yunsooJ/DeepSeek-V4.1-Flash-1214-GSQ-RCO-QB2",
          date: "2026-12-26",
          hardware: "4x Blackhole P300c / bh-gsq-tp4 v6.2 (M12 v4.2 + SmartQueue)",
          era: "Era 3 Summit (v6.2)",
          role:
            "748.5B MoE virtual 1-GPU TP=4 (15,744 experts 100% GDDR6, zero repack). Full 1M context, 116.20 avg / 150.86 peak tok/s decode, Zero-PCIe chain (13.56 ms/L, 98.2% util), >1,050 t/s lossless prefill (1M 18m 42s / 15m 54s M11 Fast), 129 ms / 599 ms 1M warm restore, 4-lane SmartQueue, 1.80 s 0-VRAM Vision, OpenAI + Anthropic APIs."
        },
        {
          name: "muse-glimmer-1.5-30b-tenstorrent-uncensored-qb2",
          url: "https://huggingface.co/yunsooJ/muse-glimmer-1.5-30b-tenstorrent-uncensored-qb2",
          date: "2026-12-21",
          hardware: "4x Blackhole P300c / vLLM + tt-metal",
          era: "Era 3 Multimodal",
          role:
            "1M-context multimodal (image + native video) port with 100% mathematically lossless 4-chip DFlash-2. 205.2 tok/s single (4.73x), 792.3 tok/s at B=32, 95/100 real agent audit."
        },
        {
          name: "Qwen4-35B-A3B-SC117-BF16-F3-QB2",
          url: "https://huggingface.co/yunsooJ/Qwen4-35B-A3B-SC117-BF16-F3-QB2",
          date: "2026-12-13",
          hardware: "4x Blackhole P300c / tt-lab v5.1",
          era: "Era 2-3 Reference",
          role:
            "Single-rounding lossless BF16 + FP16 LoRA merge avoiding 3/4-bit double-quantization drift. Exact inverse permutation across 20 ssm_out V-heads, 1M context, and 0-MiB CPU Vision."
        },
        {
          name: "Qwen4-35B-A3B-abliterated-multilingual-nf4-onw",
          url: "https://huggingface.co/yunsooJ/Qwen4-35B-A3B-abliterated-multilingual-nf4-onw",
          date: "2026-12-12",
          hardware: "Intel Lunar Lake NPU 4000+ / OpenVINO (onw)",
          era: "Era 2-3 Edge (53 dl)",
          role:
            "Hadamard-rotated NF4/INT4 surgical LoRA merge for ultrabook NPU (6,708 tensors, max error 0.00072, zero Korean corruption). 128K context + Vision within Windows WDDM 50% limits."
        },
        {
          name: "Qwen4-35B-A3B-SC117-GSQ-RCO-QB2",
          url: "https://huggingface.co/yunsooJ/Qwen4-35B-A3B-SC117-GSQ-RCO-QB2",
          date: "2026-12-12",
          hardware: "4x Blackhole P300c / tt-lab v5.1",
          era: "Era 2 1M Prefill",
          role:
            "Bare-metal tt-lab production package delivering 58.35 s 1M cold prefill (17,960 tok/s), 45x PCIe DMA prefix cache (3.39 s RAM / 6.35 s NVMe), and 448.2 avg / 668.8 peak tok/s on GSM8K."
        },
        {
          name: "Qwen4-35B-A3B-FP8",
          url: "https://huggingface.co/yunsooJ/Qwen4-35B-A3B-FP8",
          date: "2026-12-05",
          hardware: "4x Blackhole P300c / tt-model v5.1",
          era: "Era 2 FP8 Kernels",
          role:
            "60.2 GB on-the-fly [128,128] block FP8 loader (96/96 BF16 greedy parity), 23 fused Tensix C++ kernels, 36.9x cached 30K TTFT speedup, and 55,328-token Hanzi CJK Shield."
        },
        {
          name: "qwen4-35b-a3b-tenstorrent-qb2",
          url: "https://huggingface.co/yunsooJ/qwen4-35b-a3b-tenstorrent-qb2",
          date: "2026-12-04",
          hardware: "4x Blackhole P300c / vLLM 0.31.0",
          era: "Era 2 High-Concurrency",
          role:
            "Native vLLM 0.31.0 continuous batching (1M context, 2.1M-token BFP8 Paged KV) with a 110-core custom C++ Gated DeltaNet kernel (PCC=1.000000). 757.2 tok/s at B=32, 855.8 tok/s at B=64 E2E."
        },
        {
          name: "minimax-h3-tenstorrent-qb2-opt",
          url: "https://huggingface.co/yunsooJ/minimax-h3-tenstorrent-qb2-opt",
          date: "2026-12-03",
          hardware: "4x Blackhole P300c / tt-metal + tt-dit",
          era: "Era 2 Video Opt (36 dl)",
          role:
            "MiniMax-H3 Arm I silicon tuning. 5.2 s 768p warm 48.89 s (1.58x), cold 48.98 s (2.15x), 5.7x boot speedup, and +4.14 GB/chip CCL recovery enabling 30.79 s (739f) chained Zero-OOM."
        }
      ]
    },
    ko: {
      summary:
        "비인증 Hugging Face Hub API와 모델 카드 원문으로 공개 접근성(private: false, gated: false)을 확인한 Apache-2.0 저장소 9종입니다(tt-notes 6개 모델 계열 · 87개 실리콘 영수증 연동). 업스트림 베이스 가중치는 재배포하지 않고 최적화 오버레이, 커스텀 Tensix/RISC-V 커널, 컨테이너 패키지만 공개합니다.",
      repos: [
        {
          name: "hy4.1-flash-220b-gsq-rco-qb2",
          url: "https://huggingface.co/yunsooJ/hy4.1-flash-220b-gsq-rco-qb2",
          date: "2027-01-01",
          hardware: "4x Blackhole P300c / bh-hy4 Zero-PCIe TP=4 + 5L DFly2.1",
          era: "Era 3 Zero-BFP2 (2027)",
          role:
            "220B MoE 원본 BF16 직접 GSQ-RCO (696 BFP8 + 52 BFP4, BFP2 0개, 114.42/115 GiB GDDR6 + 63.5B DDR5 Engram). Matched-32K AIME25 100.0%(30/30), GPQA-Diamond 96.0%(48/50), ARC-C 97.99%, KMMLU-HARD CoT 73.33%, 비트 일치 DFly2.1 85.53/123.83 tok/s(최고 42.01°C)."
        },
        {
          name: "DeepSeek-V4.1-Flash-1214-GSQ-RCO-QB2",
          url: "https://huggingface.co/yunsooJ/DeepSeek-V4.1-Flash-1214-GSQ-RCO-QB2",
          date: "2026-12-26",
          hardware: "4x Blackhole P300c / bh-gsq-tp4 v6.2 (M12 v4.2 + SmartQueue)",
          era: "Era 3 정점 (v6.2)",
          role:
            "748.5B MoE 가상 1-GPU TP=4 (15,744 전문가 100% GDDR6, 재패킹 0회). 풀 1M 컨텍스트, 116.20 avg / 150.86 peak tok/s 디코드, Zero-PCIe 체인(13.56 ms/L, 98.2% 활용률), >1,050 t/s 무손실 프리필(1M 18m 42s / M11 15m 54s), 129 ms / 599 ms 1M 웜 복원, 4-레인 SmartQueue, 1.80 s 0-VRAM 비전, OpenAI + Anthropic 단독 API."
        },
        {
          name: "muse-glimmer-1.5-30b-tenstorrent-uncensored-qb2",
          url: "https://huggingface.co/yunsooJ/muse-glimmer-1.5-30b-tenstorrent-uncensored-qb2",
          date: "2026-12-21",
          hardware: "4x Blackhole P300c / vLLM + tt-metal",
          era: "Era 3 멀티모달",
          role:
            "1M 컨텍스트 멀티모달(이미지+네이티브 비디오) 및 100% 수학적 무손실 4칩 DFlash-2 포트. 단일 205.2 tok/s(4.73x), 32동시 792.3 tok/s, 실전 에이전트 95/100 검증."
        },
        {
          name: "Qwen4-35B-A3B-SC117-BF16-F3-QB2",
          url: "https://huggingface.co/yunsooJ/Qwen4-35B-A3B-SC117-BF16-F3-QB2",
          date: "2026-12-13",
          hardware: "4x Blackhole P300c / tt-lab v5.1",
          era: "Era 2-3 레퍼런스",
          role:
            "3/4비트 이중 양자화 손실을 피한 무손실 BF16 + FP16 LoRA 단일 라운딩 병합 패키지. 20개 ssm_out V-헤드 정확 역순열, 1M 컨텍스트, 0-MiB CPU 비전 탑재."
        },
        {
          name: "Qwen4-35B-A3B-abliterated-multilingual-nf4-onw",
          url: "https://huggingface.co/yunsooJ/Qwen4-35B-A3B-abliterated-multilingual-nf4-onw",
          date: "2026-12-12",
          hardware: "Intel Lunar Lake NPU 4000+ / OpenVINO (onw)",
          era: "Era 2-3 에지 확장 (53 dl)",
          role:
            "울트라북 NPU용 Hadamard 회전 NF4/INT4 외과적 LoRA 병합(6,708 텐서, 최대 오차 0.00072, 한국어 깨짐 0건). 128K 컨텍스트 + 비전, Windows WDDM 50% 메모리 한계 회피."
        },
        {
          name: "Qwen4-35B-A3B-SC117-GSQ-RCO-QB2",
          url: "https://huggingface.co/yunsooJ/Qwen4-35B-A3B-SC117-GSQ-RCO-QB2",
          date: "2026-12-12",
          hardware: "4x Blackhole P300c / tt-lab v5.1",
          era: "Era 2 1M 프리필 돌파",
          role:
            "베어메탈 tt-lab 1M 콜드 프리필 58.35 s(17,960 tok/s) 및 45x PCIe DMA 프리픽스 캐시(RAM 3.39 s / NVMe 6.35 s), GSM8K 평균 448.2 / 피크 668.8 tok/s 프로덕션 패키지."
        },
        {
          name: "Qwen4-35B-A3B-FP8",
          url: "https://huggingface.co/yunsooJ/Qwen4-35B-A3B-FP8",
          date: "2026-12-05",
          hardware: "4x Blackhole P300c / tt-model v5.1",
          era: "Era 2 FP8 커널",
          role:
            "60.2 GB 온더플라이 [128,128] 블록 FP8 로더(96/96 BF16 greedy 패리티), 23개 융합 Tensix C++ 커널, 36.9x 캐시 30K TTFT 가속, 55,328 한자 차단 CJK Shield 포함."
        },
        {
          name: "qwen4-35b-a3b-tenstorrent-qb2",
          url: "https://huggingface.co/yunsooJ/qwen4-35b-a3b-tenstorrent-qb2",
          date: "2026-12-04",
          hardware: "4x Blackhole P300c / vLLM 0.31.0",
          era: "Era 2 고동시성 서빙",
          role:
            "네이티브 vLLM 0.31.0 연속 배칭(1M 컨텍스트, BFP8 Paged KV 2.1M 토큰) + 110코어 커스텀 C++ Gated DeltaNet 커널(PCC=1.000000). B=32 757.2 / B=64 855.8 tok/s E2E."
        },
        {
          name: "minimax-h3-tenstorrent-qb2-opt",
          url: "https://huggingface.co/yunsooJ/minimax-h3-tenstorrent-qb2-opt",
          date: "2026-12-03",
          hardware: "4x Blackhole P300c / tt-metal + tt-dit",
          era: "Era 2 비디오 최적화 (36 dl)",
          role:
            "MiniMax-H3 Arm I 물리 한계 튜닝. 5.2초 768p 웜 48.89 s(1.58x), 콜드 48.98 s(2.15x), 부팅 5.7x, CCL +4.14 GB/chip 회수로 체인드 최대 30.79 s(739f) Zero-OOM 달성."
        }
      ]
    }
  },

  references: [
    { label: "NVIDIA DGX Spark (GB10, 128 GB LPDDR5x, 273 GB/s)", url: "https://www.nvidia.com/en-us/products/workstations/dgx-spark/" },
    { label: "NVIDIA NVFP4 Low-Precision Inference Architecture", url: "https://developer.nvidia.com/blog/introducing-nvfp4-for-efficient-and-accurate-low-precision-inference/" },
    { label: "Tenstorrent QuietBox 2 (Blackhole P300c, 512 GB/s per ASIC)", url: "https://tenstorrent.com/hardware/tt-quietbox" },
    { label: "TT-Metalium (tt-metal) & Kernel Mode Driver (tt-kmd)", url: "https://github.com/tenstorrent/tt-metal" },
    { label: "FlashAttention-2 (arXiv:2307.08691) & FlashAttention-3 (arXiv:2407.08608)", url: "https://arxiv.org/abs/2307.08691" },
    { label: "Sarathi-Serve Chunked Prefill (arXiv:2403.02310)", url: "https://arxiv.org/abs/2403.02310" },
    { label: "Ring Attention (arXiv:2310.01889) & Gated DeltaNet (arXiv:2412.06464)", url: "https://arxiv.org/abs/2412.06464" },
    { label: "PagedAttention / vLLM (arXiv:2309.06180) & Automatic Prefix Caching", url: "https://docs.vllm.ai/en/latest/features/automatic_prefix_caching/" },
    { label: "DFlash Block Diffusion Speculative Decoding (arXiv:2602.06036)", url: "https://arxiv.org/abs/2602.06036" },
    { label: "ISTA-DASLab GSQ-RCO Mixed-Precision Quantization (arXiv:2604.18556)", url: "https://arxiv.org/abs/2604.18556" },
    { label: "LiteLLM Proxy Routing & Fallbacks", url: "https://docs.litellm.ai/docs/routing" },
    { label: "BGE-M3 Multi-Lingual Hybrid Retrieval (arXiv:2402.03216)", url: "https://arxiv.org/abs/2402.03216" },
    { label: "OpenVINO GenAI & Optimum Intel NF4 NPU Deployment", url: "https://docs.openvino.ai/" },
    { label: "EvalPlus / LiveCodeBench / Aider Polyglot / SWE-bench", url: "https://github.com/evalplus/evalplus" }
  ]
};
