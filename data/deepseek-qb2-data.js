/* Verified, 100% de-identified bilingual (EN default / KO) data module for deepseek-qb2.html.
 * Primary source: docs/deepseek_qb2_deepdive.md (verified against HF artifacts,
 * DESIGN_TP4.md, DESIGN_M7.md, WAVE3_ROOFLINE.md, bench_tp4_m8_wave5.json, and arXiv papers).
 */

window.DEEPSEEK_QB2_DATA = {
  en: {
    meta: {
      title: "Running 748.5B DeepSeek on Tenstorrent QuietBox 2",
      description:
        "Bare-metal architecture teardown and interactive hardware simulator showing how all 15,744 experts of DeepSeek-V4.1-Flash reside in 128 GiB GDDR6 across four Blackhole P300c chips to hit 116.66 avg / 153.43 peak tok/s."
    },

    ui: {
      skipLink: "Skip to hardware simulator",
      siteWordmark: "AI Infra Chronicle",
      navAria: "Deep-dive section navigation",
      langSwitchAria: "Language",
      navSimulator: "Simulator",
      navMemory: "Memory Map",
      navAutopsy: "Autopsy",
      navKernels: "Kernels",
      navChronicle: "Full Chronicle",

      heroAria: "748.5B DeepSeek on QuietBox 2 overview",
      heroTitle: "Running 748.5B DeepSeek on four Blackhole chips",
      heroSummaryPrefix: "All 15,744 experts resident in 128 GiB GDDR6, driving 116.66 avg and 153.43 peak tok/s via virtual ",
      heroSummaryNowrap: "1-GPU",
      heroSummarySuffix: " TP=4 on one workstation.",
      heroCta: "Explore the hardware simulator",

      simHeading: "Interactive hardware-mapping simulator",
      simIntro: "Switch evolution stages, workload paths, and silicon blocks to inspect all 480 Tensix cores and memory buses.",

      memHeading: "Physical hardware and memory placement",
      memIntro:
        "A 748.5B MoE model requires roughly 1.5 TB in BF16. Here is the exact measured split across 128 GiB GDDR6 and 256 GB Host DDR5, mapped onto 480 Tensix cores and 2,400 RISC-V threads.",
      memChartAlt:
        "Measured memory budget chart showing 748.5B DeepSeek-V4.1-Flash compressed via GSQ-RCO IQ1_M, Zipf residency tiering, Host DDR5 Engram mmap, and 0-VRAM CPU Vision across 128 GiB GDDR6 and 256 GB Host DDR5",

      memTableHeading: "Per-chip GDDR6 (BH0..BH3) and Host DDR5 placement ledger",
      memTableIntro:
        "Final M8.2-v3 + Wave 5B allocation keeping all 15,744 routed and drafter experts resident in 128 GiB GDDR6 alongside 256 GB Host DDR5 (249.3 GiB usable).",
      memThDomain: "Memory tier / domain",
      memThContents: "Payload and quantization format",
      memThUsed: "Measured usage",
      memThHeadroom: "Headroom / cap",
      memThNote: "Design rationale and notes",

      hwTableHeading: "QuietBox 2 hardware subsystems and inference roles",
      hwTableIntro:
        "Verified specifications for host CPU, DDR5, switchless PCIe DMA, dual Blackhole P300c cards, 480 Tensix cores, L1 SRAM/NoC, and the 128 GiB GDDR6 memory castle.",
      hwThSub: "Subsystem",
      hwThTopo: "Physical topology",
      hwThBw: "Bandwidth / capacity",
      hwThRole: "Role in DeepSeek-V4.1-Flash inference",

      autopsyHeading: "Failure autopsy from 0.92 to 153.43 tok/s",
      autopsyIntro:
        "Every dead end and breakthrough from early spin-lock collapse (0.92 tok/s) and the CPU baseline (3.49 tok/s) through PP=4 pipeline bubbles (14.85 tok/s) to virtual 1-GPU TP=4 M8.2-v3 + Wave 5B (116.66 avg / 153.43 peak tok/s).",
      pptpChartAlt:
        "Comparison chart contrasting serial PP=4 pipeline bubbles (75% idle, 14.85 tok/s, 1K TTFT 143.09 s) against virtual 1-GPU symmetric TP=4 across 480 Tensix cores (85.10 to 116.66 avg / 153.43 peak tok/s, 1K TTFT 3.59 s)",

      msTableHeading: "Measured benchmark progression by stage",
      msTableIntro:
        "All numbers come from the same QuietBox 2 workstation (4x Blackhole P300c + Ryzen 7 9700X), including every rejected failure.",
      msThStage: "Stage / build",
      msThArch: "Execution architecture",
      msThDecode: "Decode (avg / peak)",
      msThTtft: "1K TTFT",
      msThRes: "GDDR6 experts",
      msThVerdict: "Primary bottleneck or breakthrough",

      autopsyLedgerHeading: "Four critical failure autopsies",
      autopsyLedgerIntro:
        "Expand any entry to inspect the symptom, hardware or kernel root cause, rejected experiments, and verified fix.",
      autopsySummaryLabel: "Inspect autopsy (Symptom -> Root cause -> Rejected -> Breakthrough)",
      autopsyStepSymptom: "Symptom",
      autopsyStepRootCause: "Hardware / kernel root cause",
      autopsyStepRejected: "Rejected attempts",
      autopsyStepBreakthrough: "Breakthrough and measured result",

      ctxTableHeading: "256K context scaling, slot parking, 0-VRAM vision, and integrity checks",
      ctxTableIntro:
        "Measured 1K to 256K sweep for the production M8.2-v3 / M8d-v2 + Wave 5B build (--experts 6), with 0/480 stack canaries and 28/28 E2E passes.",
      ctxThWorkload: "Test point / workload",
      ctxThTtft: "Cold TTFT / latency",
      ctxThPrefill: "Prefill / restore",
      ctxThDecode: "Decode speed",
      ctxThVerify: "Memory and quality verification",

      kernelsHeading: "Ultra-low-bit quantization, kernels, and industry context",
      kernelsIntro:
        "The math behind GSQ-RCO IQ1_M bit packing, 1.5 MiB L1 on-chip unpacking, native BFP2/BFP4, 256K MLA KV compression, Engram host-RAM lookup, DSpark-3 speculative decoding, and how QB2 compares against industry hardware.",
      kernelCitePrefix: "Sources: ",

      indTableHeading: "Local 748.5B MoE hardware comparison",
      indTableIntro:
        "How single-node memory capacity, bandwidth, power envelope, and required quantization strategies diverge across flagship platforms based on primary vendor specs.",
      indThPlatform: "Platform",
      indThMem: "Accelerator / memory configuration",
      indThBw: "Aggregate bandwidth",
      indThStrategy: "748.5B MoE placement strategy and trade-offs",
      indThSource: "Primary source",

      ctaHeading: "Apache-2.0 bare-metal kernels, overlays, and silicon receipts",
      ctaDesc:
        "The full bh-gsq-tp4 firmware, Strata Wave 5B serving stack, 256K Needle logs, 0/480 canary checks, and 28/28 E2E reproduction receipts are published in the public repository.",
      ctaBtn: "Open Hugging Face repository",

      footerRefsHeading: "Primary sources and technical literature",
      footerMethodHeading: "Measurement discipline and de-identification",
      footerMethodP1:
        "All measured figures trace directly to public silicon evaluation receipts and engineering logs. Analytical estimates and theoretical limits are explicitly labeled in prose and tables.",
      footerMethodP2Prefix:
        "This static HTML5 archive omits personal identifiers, private IPs, internal hostnames, local paths, and credentials. ",
      footerBackLink: "Return to the 10-month AI Infra Chronicle ->"
    },

    captions: {
      memoryBudget:
        "Measured memory budget: 748.5B DeepSeek-V4.1-Flash (~1,497 GB in BF16, calculated) compresses into GSQ-RCO IQ1_M (112.73 GiB), Engram IQ4_NL (103.00 GiB), DSpark-3 (7.92 GiB), and mmproj-Q8_0 (494 MiB), then splits cleanly across 4x Blackhole GDDR6 (127.40 / 127.50 GiB, 100% of 15,744 experts, 0 MiB Vision) and Host DDR5 (101.86 GiB free of 249.3 GiB usable).",
      ppVsTp:
        "Serial PP=4 (3 chips / 360 cores idle at B=1 = 75% bubble, 14.85 avg / 18.03 peak tok/s, 1K TTFT 143.09 s) versus virtual 1-GPU symmetric TP=4 (480 Tensix cores in lockstep + 4x PCIe Gen4 x4 DMA / AVX-512 AllReduce at 0.2%, scaling from M7.2 85.10 to M8.2-v3 + Wave 5B 116.66 avg / 153.43 peak tok/s, LiteLLM 119.54 / 157.40 tok/s, 1K TTFT 3.59 s)."
    },

    simulator: {
      stages: [
        {
          id: "cpu",
          label: "1. CPU Baseline (Zen 5 AVX-512)",
          shortLabel: "1. CPU Baseline",
          tokAvg: "3.49",
          tokPeak: "3.49",
          activeCores: "0 / 480 (0%)",
          gddrResidency: "0% (0 / 15,744)",
          pcieState: "Idle (unused)",
          bottleneck: "45.3 GB/s measured DDR5 read wall",
          summary:
            "All four Blackhole chips stay idle. Ryzen 7 9700X streams 748.5B weights from Host DDR5 at 3.49 tok/s (an earlier dynamic BAR4 promotion plus 72-thread spin attempt fell to 0.92 tok/s)."
        },
        {
          id: "hybrid",
          label: "2. Hybrid Split (Dense BH + Sparse CPU)",
          shortLabel: "2. Hybrid PCIe",
          tokAvg: "6.25",
          tokPeak: "6.25",
          activeCores: "480 (bursts)",
          gddrResidency: "0% routed (Dense only)",
          pcieState: "Saturated / 18 ms BAR4 stall risk",
          bottleneck: "CPU sparse expert lane and BAR4 stalls",
          summary:
            "Moving 40L Dense and LM Head (129280x5120) to four Blackhole chips in BFP8_b accelerated LM Head by 5.8x. Passive OpenMP splitting reached 6.25 tok/s, capped by the CPU sparse expert lane."
        },
        {
          id: "pp4",
          label: "3. 100% GDDR6 Residency (PP=4 Pipeline)",
          shortLabel: "3. PP=4 GDDR6",
          tokAvg: "14.85",
          tokPeak: "18.03",
          activeCores: "120 / 480 (25%)",
          gddrResidency: "100% (15,744 / 15,744)",
          pcieState: "Serial stage handoff",
          bottleneck: "75% PP=4 bubble and 143.09 s 1K TTFT",
          summary:
            "HOT BFP2_b (2,978) and 4-core RISC-V COLD BH-TQ1_75 (12,766) placed all 15,744 experts in GDDR6. At B=1, three chips (360 cores) sit idle at every instant."
        },
        {
          id: "tp4_m72",
          label: "4. Virtual 1-GPU Symmetric TP=4 (M7.2 Wave 4C)",
          shortLabel: "4. TP=4 M7.2",
          tokAvg: "85.10",
          tokPeak: "112.47",
          activeCores: "480 / 480 (100%)",
          gddrResidency: "100% (15,744 / 15,744)",
          pcieState: "4x Gen4 x4 parallel DMA (~24 GB/s)",
          bottleneck: "Prefill Dense bounce, 63K cache scan, 8K cap",
          summary:
            "Unifying all four chips behind a virtual 1-GPU symmetric TP=4 engine with 5-core NCRISC unpack, 2D NoC0 multicast, and 36-tile distributed SFPU SwiGLU jumped 5.73x over PP=4 and cut 1K TTFT by 29.5x to 4.85 s."
        },
        {
          id: "tp4_m82",
          label: "5. M8.2-v3 + Wave 5B (256K + Vision)",
          shortLabel: "5. M8.2 + Wave 5B",
          tokAvg: "116.66",
          tokPeak: "153.43",
          activeCores: "480 / 480 (100%)",
          gddrResidency: "100% (2,828 HOT + 12,916 COLD)",
          pcieState: "Zero-Copy DMA + AVX-512 AR (0.2%)",
          bottleneck: "Compute-bandwidth balanced (0/480 canary)",
          summary:
            "896 KiB streaming Dense (-33.8%), L3-hot wo_a+wo_b, IntervalSet (+32% decode), 256K 7/7 Needle, 0.24 s slot restore, and 0-VRAM CPU Vision reach 116.66 avg / 153.43 peak tok/s (LiteLLM 119.54 / 157.40)."
        }
      ],

      workloads: [
        {
          id: "decode",
          label: "Autoregressive decode + DSpark-3 verify",
          shortLabel: "Decode + DSpark-3",
          metric: "116.66 avg / 153.43 peak tok/s (DSPARK T6 = 464.6 us)",
          pathNote:
            "GDDR6 (2,828 HOT BFP2_b + 12,916 COLD TQ1_75) -> NoC0 mcast -> 1.5 MiB L1 (5-RISC-V unpack) -> FPU MVMUL / 36-tile SFPU SwiGLU -> 4x PCIe Gen4 x4 pinned DMA -> Zen 5 AVX-512 4-way AllReduce (2.12 us) -> CSA2/mHC"
        },
        {
          id: "engram",
          label: "Engram conditional memory Host-RAM lookup",
          shortLabel: "Engram DDR5",
          metric: "103.00 GiB DDR5 mmap / 0 MiB GDDR6",
          pathNote:
            "Zen 5 CPU (token n-gram hash) -> 256 GB Host DDR5 (196.6B Engram-IQ4_NL table, 1 sparse row per token) -> merges into layers 1 and 14 engram_kv (25600x6144, TP=4 4-chip BFP4_b)"
        },
        {
          id: "slot",
          label: "256K context Slot-Cache restore",
          shortLabel: "256K Slot Restore",
          metric: "4K restore 0.24-0.27 s / 256K slot 0.25 GB (7/7 Needle)",
          pathNote:
            "Host DDR5 Slot-Parking pool (max 4 slots / 16 GiB cap, NVMe spillover) -> IntervalSet O(log M) selective invalidation -> active CSA2+FP4 KV restored in place -> 101.86 GiB free RAM preserved"
        },
        {
          id: "vision",
          label: "0-VRAM Zen 5 pinned CPU Vision",
          shortLabel: "0-VRAM CPU Vision",
          metric: "ViT 1,021 ms / image TTFT 1.85 s / 0 MiB GDDR6",
          pathNote:
            "672x378 input image -> Host DDR5 (mmproj-Q8_0 494 MiB) -> Zen 5 physical cores 0..7 pinned execution -> vision token embeddings injected into 4-chip TP=4 text prefill (zero GDDR6 expert evictions)"
        }
      ],

      components: {
        cpu: {
          title: "Zen 5 Host CPU (Ryzen 7 9700X)",
          shortLabel: "Host CPU",
          role: "Orchestration · CSA2 attention · mHC · AVX-512 AllReduce · 0-VRAM Vision",
          specs:
            "8 cores / 16 threads Zen 5 (up to 5.58 GHz), 32 MiB shared L3, full 512-bit AVX-512 (BF16/VNNI/VBMI2). Physical cores 0..7 pinned to OpenMP; CPU 11 PipeWorker, CPU 12 AsyncReducer, CPUs 13..15 Chip 1..3 workers.",
          memoryMath:
            "4 MiB L3-hot fused wo_a -> BF16 -> wo_b (eliminates 64 MiB DRAM bounce per slab); sparse_attn_finish hits 91.6% peak vdpbf16ps.",
          stageRoles: {
            cpu: "Runs all 748.5B Dense and Sparse layers solo on AVX-512. Capped at 3.49 tok/s by the 45.3 GB/s DDR5 read ceiling.",
            hybrid: "Handles sparse routed experts via Passive OpenMP while merging 4-chip Dense outputs (6.25 tok/s ceiling).",
            pp4: "Executes per-token attention, routing, and 100% CPU chunk prefill (T>16), driving 1K cold TTFT to 143.09 s.",
            tp4_m72: "Locks 16-CPU isolated pinning. Runs CSA2 attention, mHC, and 4-way AVX-512 AllReduce (11.3 ms across 40L).",
            tp4_m82: "Adds L3-hot wo_a+wo_b fusion, IntervalSet O(log M) invalidation (+32%), and pinned core 0..7 0-VRAM Vision (1.85 s)."
          },
          bottleneck:
            "Enabling BH_DEC_OVERLAP=1 causes SMT sibling contention that drops decode from 119.4 to 66.1 tok/s (-45%), so it stays pinned to 0."
        },
        ddr5: {
          title: "256 GB Host DDR5-5600 RAM",
          shortLabel: "Host DDR5",
          role: "103.00 GiB Engram mmap · 256K Slot-Cache pool · 0-VRAM Vision weights",
          specs:
            "256 GB nominal / 249.3 GiB OS usable, 89.6 GB/s dual-channel theoretical, 45.3 GB/s measured 8-thread STREAM read on QB2.",
          memoryMath:
            "Engram-IQ4_NL 103.00 GiB + runtime/active 256K KV/pinned DMA/mmproj (494 MiB) ~44.4 GiB + slot pool (16 GiB cap; 256K = 0.25 GB) -> 101.86 GiB free after 256K + 3 slots (0.01 GiB swap).",
          stageRoles: {
            cpu: "Streams all model weights and KV from DDR5. The 45.3 GB/s read ceiling directly pins decode to 3.49 tok/s.",
            hybrid: "Holds all 15,360 routed experts and Engram tables while the CPU lane reads 6 experts per token.",
            pp4: "Hosts 103.00 GiB Engram and active KV so all 127.50 GiB of GDDR6 goes exclusively to MoE experts.",
            tp4_m72: "Provides Engram mmap plus 40 MiB/chip pinned PCIe DMA staging buffers up to the 8K context tier.",
            tp4_m82: "Holds 256K active KV, 4-slot / 16 GiB Slot-Parking (0.24-0.27 s restore), and 494 MiB Vision with 101.86 GiB free."
          },
          bottleneck:
            "45.3 GB/s bottlenecks dense decode, yet easily handles 1-row-per-token Engram lookups and 0.25 GB compressed slot restores."
        },
        pcie: {
          title: "4x Switchless PCIe Gen4 x4 Root-Port DMA",
          shortLabel: "PCIe DMA",
          role: "Host <-> 4-chip activation streaming and 4-way partial-sum gather",
          specs:
            "Blackhole silicon supports PCIe Gen5; QB2 active topology uses 4x switchless CPU root ports at PCIe Gen4 x4 (16 GT/s x4), ~6.0 GB/s/chip (~24 GB/s aggregate), BAR4 = 32 GiB.",
          memoryMath:
            "Decode T=6 output (120 KiB) -> ~20 us DMA + 2.12 us AVX-512 reduce (11.3 ms across 40L = 0.2%); prefill 40 MiB pinned DMA takes 8.5 ms (in) + 6.7 ms (out).",
          stageRoles: {
            cpu: "Accelerators inactive; PCIe DMA lanes stay idle.",
            hybrid: "Dynamic BAR4 promotion triggered 18 ms upload stalls on every cold miss (0.92 tok/s collapse); mitigated by Passive Dense split.",
            pp4: "Passes layer-boundary activation vectors serially from BH0 -> BH1 -> BH2 -> BH3.",
            tp4_m72: "Activates all 4 root ports in parallel (~24 GB/s) using device-initiated noc_write_wide_bulk writes.",
            tp4_m82: "M8d-v2 896 KiB streaming callbacks and zero-copy pinned buffers keep total PCIe overhead at 0.2%."
          },
          bottleneck:
            "CPU BAR4 MMIO reads collapse to 50-150 MB/s under uncached serialization; strictly banned in favor of device-initiated DMA writes."
        },
        tensix: {
          title: "4x Blackhole P300c · 480 Tensix & 2,400 RISC-V",
          shortLabel: "480 Tensix",
          role: "Symmetric TP=4 MVMUL · 5-core live TQ1_75 unpack · distributed SFPU SwiGLU",
          specs:
            "2x dual-ASIC P300c cards (Board 0: BH0+BH1, Board 1: BH2+BH3), 1,350 MHz AICLK, 120 Tensix/chip (480 total) x 5 Baby RISC-V (BRISC/NCRISC/TRISC0..2 = 2,400 total), ~331.6 TFLOPS FPU.",
          memoryMath:
            "gate_up 120-tile 5T3S K-split (0% idle), down DN_STEAL (3.00 -> 2.67 strips/tile), 36-tile distributed SFPU SwiGLU (~31 ns/32f), DSPARK_T6_25E = 464.6 us.",
          stageRoles: {
            cpu: "All 480 Tensix cores stay completely idle (0 / 480 active).",
            hybrid: "Bursts only on Dense and LM Head layers, then stalls waiting on CPU sparse experts.",
            pp4: "Sequential pipeline lights only 1 chip (120 cores) per step while 3 chips (360 cores, 75%) sit idle.",
            tp4_m72: "All 480 tiles execute in lockstep. 5-core NCRISC unpack and 36-tile SFPU SwiGLU drive 85.10 / 112.47 tok/s.",
            tp4_m82: "M8d-v2 streaming Dense and unified DSpark-3 pool sustain 116.66 / 153.43 tok/s with 0/480 stack canaries."
          },
          bottleneck:
            "Symmetric TP=4 eliminates the 75% PP=4 idle bubble; 5-core RISC-V stack safety passes 0/480 canary verification."
        },
        l1noc: {
          title: "720 MiB On-Chip L1 SRAM & Dual 2D Torus NoC",
          shortLabel: "L1 / NoC",
          role: "Software-managed scratchpad · 2D NoC0 multicast · 896 KiB streaming ping-pong",
          specs:
            "1.5 MiB L1 SRAM per tile (180 MiB/chip, 720 MiB aggregate), no hardware cache or prefetcher, Dual 2D Torus NoC (NoC0 + NoC1).",
          memoryMath:
            "M7a 448 KiB BH_MOE_GU single superwave (49 token-experts, 3 waves -> 1); M8d-v2 896 KiB 3-batch ping-pong (128 KiB IN + 768 KiB GATHER) -> bh_prefill -33.8%.",
          stageRoles: {
            cpu: "On-chip L1 SRAM and Dual 2D Torus NoC unused.",
            hybrid: "Used lightly for Dense BFP8_b tile staging.",
            pp4: "Buffers 4-core RISC-V unpack on one chip while 540 MiB of L1 across three idle chips sits unused.",
            tp4_m72: "Engages NoC0 hardware 2D multicast (2 rects, dual_noc=1), 448 KiB superwave, and Direct-in-Dst.",
            tp4_m82: "Full 896 KiB 3-batch ping-pong streaming (M8d-v2) cuts prefill Dense time by 33.8%."
          },
          bottleneck:
            "Without a hardware prefetcher, M5.1 suffered 4-8x SrcA re-unpack at B=32/64; resolved by Direct-in-Dst and TTI_REPLAY."
        },
        eth: {
          title: "400G Ethernet Ring Fabric (0-1-2-3-0)",
          shortLabel: "400G ETH",
          role: "Physical 4-chip ring backbone (787 GB/s measured · OCP standby in host-attention mode)",
          specs:
            "8x 400G links / 16 active ports (Board 0 PCB 0-1, Board 1 PCB 2-3, external Samtec/QSFP 0-3 and 1-2). ERISC measured: 0.62 us (1 KB), 0.95 us (16 KB), 49 GB/s/link, 787 GB/s aggregate.",
          memoryMath:
            "With host-CPU CSA2/mHC, PCIe + AVX-512 AllReduce takes only 11.3 ms across 40L (0.2%), making ERISC activation unnecessary under OCP guardrails.",
          stageRoles: {
            cpu: "Physical ring links on standby.",
            hybrid: "Physical ring links on standby.",
            pp4: "Inter-stage handoffs route through the host; 400G ETH ring remains on standby.",
            tp4_m72: "PCIe + AVX-512 AllReduce verified at 0.2%; 400G ETH ring stays on OCP standby.",
            tp4_m82: "787 GB/s ring preserved for future Phase 3 on-chip attention while staying safely on OCP standby."
          },
          bottleneck:
            "Overlapping full-grid 480-core MoE compute with heavy 400G ETH traffic risks OCP trip; host AllReduce (0.2%) is safer and faster here."
        },
        gddr6: {
          title: "128 GiB GDDR6 Memory Castle (2,048 GB/s)",
          shortLabel: "GDDR6 Castle",
          role: "100% residency for all 15,744 routed experts (99.92% usable / 99.6% nominal)",
          specs:
            "4x 32 GiB (8 ch x 4,080 MiB = 31.875 GiB/chip, 127.50 GiB usable), 16 GT/s, 512 GB/s/chip (2,048 GB/s aggregate; 9.87 TB/s effective BF16 via BFP2_b).",
          memoryMath:
            "Per chip: Dense BFP4_b 1.10 GiB (141.2 MiB/ch) + Prefill scratch 0.06 GiB (8 MiB/ch) + HOT BFP2_b (2,828) 7.28 GiB + COLD TQ1_75 (12,916) 23.40 GiB = 31.85 / 31.875 GiB (127.40 GiB total, 0 MiB Vision).",
          stageRoles: {
            cpu: "All 127.50 GiB of usable GDDR6 unused (0%).",
            hybrid: "Holds only 40L Dense and LM Head in BFP8_b (~12%); all 15,360 routed experts remain in DDR5.",
            pp4: "First 100% expert residency (HOT 2,978 + COLD 12,766), but serial PP=4 taps only 512 GB/s on one chip at a time.",
            tp4_m72: "Symmetric TP=4 shard (31.85 GiB/chip) mobilizes all 2,048 GB/s in parallel plus 8 MiB/ch prefill scratch.",
            tp4_m82: "Final 127.40 / 127.50 GiB packing (2,828 HOT + 12,916 COLD + 4.41 GiB Dense + 0.25 GiB scratch), 0 MiB Vision."
          },
          bottleneck:
            "64B NoC alignment pads TQ1_75 k=576 strips from 2,016 B to 2,048 B; with 0.27 MiB/ch headroom left, Vision and Engram must stay in DDR5."
        }
      }
    },

    anatomy: [
      {
        title: "Zen 5 Host CPU (AMD Ryzen 7 9700X)",
        specLine: "8C / 16T (5.58 GHz) · 32 MiB shared L3 · full 512-bit AVX-512 · isolated core pinning",
        description:
          "Far more than a host controller, the Ryzen 7 9700X executes CSA2 sparse attention (sparse_attn_finish hits 91.6% peak vdpbf16ps), single-pass mHC residual mixing, RMSNorm/RoPE, routing, sampling, 4-way AVX-512 AllReduce, and 0-VRAM Vision encoding (mmproj-Q8_0). Pinning OpenMP 1:1 to physical cores 0..7 and isolating PipeWorker (CPU 11), AsyncReducer (CPU 12), and Chip 1..3 workers (CPUs 13..15) eliminates SMT spin contention.",
        placementMath:
          "Key wins: 4 MiB L3-hot fused wo_a -> BF16 -> wo_b (removes 64 MiB/slab DRAM bounce) | IntervalSet O(log M) cache invalidation (+32% decode)"
      },
      {
        title: "256 GB Host DDR5-5600 RAM (249.3 GiB usable)",
        specLine: "89.6 GB/s theoretical dual-channel · 45.3 GB/s measured STREAM read · 101.86 GiB free after 256K",
        description:
          "The 196.6B Engram-IQ4_NL table (103.00 GiB) is a 1-row-per-token sparse lookup table rather than a GEMM workload. Memory-mapping it in Host DDR5 frees 103 GiB of GDDR6 for routed MoE experts. After hosting active 256K KV, a 4-slot / 16 GiB Slot-Parking pool (with NVMe spillover), 494 MiB vision weights, and pinned PCIe DMA staging buffers, 101.86 GiB remains free with 0.01 GiB swap.",
        placementMath:
          "DDR5 split: 103.00 GiB Engram + ~44.4 GiB runtime/active KV/DMA/Vision + slot pool (256K = 0.25 GB) = ~147.44 GiB used / 101.86 GiB free"
      },
      {
        title: "4x Switchless PCIe Gen4 x4 Root-Port DMA",
        specLine: "Gen5-capable silicon / QB2 switchless 4x PCIe Gen4 x4 (16 GT/s) · ~6.0 GB/s/chip (~24 GB/s total)",
        description:
          "While Blackhole silicon supports PCIe Gen5, the QuietBox 2 motherboard wires each of the four ASICs directly to its own CPU root port at Gen4 x4 without a PCIe switch. CPU BAR4 MMIO reads collapse to 50-150 MB/s and are strictly forbidden. Host-to-chip uploads use write-combining write_dram (4.5-5.5 GB/s/chip), and chip-to-host returns use device-initiated noc_write_wide_bulk DMA into pinned host pages (TENSTORRENT_IOCTL_PIN_PAGES).",
        placementMath:
          "Decode T=6 output (120 KiB): ~20 us DMA + 2.12 us AVX-512 reduce (40L AllReduce 11.3 ms = 0.2%) | Prefill 40 MiB buffer: 8.5 ms in + 6.7 ms out"
      },
      {
        title: "2x Blackhole P300c Dual-ASIC & 400G Ethernet Ring",
        specLine: "Board 0 (BH0+BH1) + Board 1 (BH2+BH3) · 1,350 MHz AICLK · 787 GB/s physical 400G ring (OCP standby)",
        description:
          "Strata's host runtime (ds4_model.cu) sees all four ASICs as a single logical accelerator (virtual 1-GPU, BH_VRAM_GIB=140), while four pinned threads synchronize symmetric TP=4 via lock-free spin barriers. A physical 400G Ethernet ring (0-1-2-3-0, 8 links / 16 ports, 0.62 us, 787 GB/s) links the chips, but because host-CPU attention limits PCIe + AVX-512 AllReduce to 0.2% and overlapping full-grid MoE with ETH risks OCP trips, the ring stays on standby for Phase 3.",
        placementMath:
          "Power and cost: 550-600 W TBP/card, 1,300-1,500 W liquid-cooled system peak (1,600 W PSU) | Official QuietBox 2 MSRP $9,999 USD"
      },
      {
        title: "480 Tensix Cores · 2,400 RISC-V · 720 MiB L1 SRAM & NoC",
        specLine: "120 Tensix/chip x 5 RISC-V (BRISC/NCRISC/TRISC0..2) · 1.5 MiB L1/tile · Dual 2D Torus NoC",
        description:
          "Blackhole is spatial compute silicon with zero hardware caches or prefetchers. Across all 480 tiles, five Baby RISC-V cores per tile unpack 1.75 bpw COLD weights on the fly via a 2,932 B 1-cycle TCM-LUT (0/480 stack canaries), while the FPU (TT_OP_MVMUL, ~331.6 TFLOPS) runs Direct-in-Dst with TTI_REPLAY. Thirty-six tiles run distributed SFPU clamped SwiGLU (~31 ns/32 floats), fed by NoC0 2D multicast and 896 KiB 3-batch ping-pong streaming (M8d-v2).",
        placementMath:
          "L1 budget: M7a 448 KiB BH_MOE_GU single superwave (49 token-experts) | M8d-v2 896 KiB ping-pong (128 KiB IN + 768 KiB GATHER, bh_prefill -33.8%)"
      },
      {
        title: "128 GiB GDDR6 Memory Castle (127.50 GiB usable)",
        specLine: "32 channels x 4,080 MiB · 512 GB/s/chip (2,048 GB/s total) · 9.87 TB/s effective BF16 via BFP2_b",
        description:
          "All 15,744 routed experts (15,360 main backbone plus 384 DSpark-3 drafter) sit symmetrically across all four chips with zero CPU expert fallback. Zipf decode hotness puts the top 2,828 experts in hardware-native BFP2_b (55.4 us) and the remaining 12,916 in 64B-aligned 1.75 bpw BH-TQ1_75 (2,016 B padded to 2,048 B), packing 99.92% of usable GDDR6 (127.40 / 127.50 GiB) with zero evictions.",
        placementMath:
          "Per-chip ledger: 1.10 GiB Dense BFP4_b + 0.06 GiB Prefill scratch + 7.28 GiB HOT + 23.40 GiB COLD = 31.85 / 31.875 GiB (0 MiB Vision)"
      }
    ],

    memoryPartitions: [
      {
        domain: "GDDR6 · Dense weights (BH0..BH3)",
        contents: "40L Dense + Engram KV + LM Head (BFP4_b + Markov BFP8)",
        used: "4.41 GiB (1.10 / chip)",
        headroom: "4.50 GiB cap (141.2 / 144 MiB/ch)",
        note: "[Measured] Symmetric TP=4 shard, 2.8 MiB/ch alignment margin"
      },
      {
        domain: "GDDR6 · Prefill MoE scratch",
        contents: "On-chip BH_CMD_PREFILL_MOE x_bf16 / y_fp32 accumulation buffers",
        used: "0.25 GiB (0.06 / chip)",
        headroom: "8.00 MiB / ch ([4072..4080 MiB))",
        note: "[Measured] Resident scratch eliminating the 86% Wave 3 PCIe+NoC I/O wall"
      },
      {
        domain: "GDDR6 · HOT experts (2,828)",
        contents: "Top-frequency Zipf routed experts · hardware-native BFP2_b (80 B/tile)",
        used: "29.13 GiB (7.28 / chip)",
        headroom: "345,600 B / expert / ch",
        note: "[Measured+Calc] Effective BF16 2,469-2,500 GB/s/chip (9.87 TB/s across 4 chips)"
      },
      {
        domain: "GDDR6 · COLD experts (12,916)",
        contents: "Remaining routed + drafter experts · 5-RISC-V BH-TQ1_75 (56 B/tile)",
        used: "93.61 GiB (23.40 / chip)",
        headroom: "243,200 B / expert / ch (64B padded)",
        note: "[Measured+Calc] n_ff/4=576 strip padded 2,016 B -> 2,048 B for 64B NoC alignment"
      },
      {
        domain: "GDDR6 Total (15,744 / 15,744 = 100%)",
        contents: "15,360 main + 384 DSpark-3 resident + 0 MiB Vision",
        used: "127.40 GiB (31.85 / chip)",
        headroom: "127.50 GiB usable (99.92% / 99.6% nom.)",
        note: "[Measured] 0% CPU expert lane, 123.0 GiB unified NVMe packed cache (~25 s warm reload)",
        rowClass: "ds-highlight-row"
      },
      {
        domain: "Host DDR5 · Engram conditional memory",
        contents: "196.6B Engram-IQ4_NL (4.50 bpw, sparse n-gram tables for layers 1 and 14)",
        used: "103.00 GiB (110.60 GB)",
        headroom: "0 MiB GDDR6 used",
        note: "[Spec/Measured] 1-row-per-token mmap lookup with zero GEMM bandwidth cost"
      },
      {
        domain: "Host DDR5 · Runtime · 256K KV · Vision",
        contents: "Strata runtime + active 256K KV + pinned DMA (4x41 MiB) + mmproj-Q8_0 (494 MiB)",
        used: "~44.4 GiB",
        headroom: "Slot-Parking cap 16.0 GiB (4 slots)",
        note: "[Measured+Calc] One 256K slot = 0.25 GB (CED+CSA2+FP4 ~890 B/tok)"
      },
      {
        domain: "Host DDR5 Free Headroom (after 256K + 3 slots)",
        contents: "Unused memory out of 256 GB nominal (249.3 GiB OS usable)",
        used: "101.86 GiB free",
        headroom: "0.01 GiB swap (8.4 MiB)",
        note: "[Measured] Zero OOM or swap thrashing with 256K + Vision ON + 3 live slots",
        rowClass: "ds-highlight-row"
      }
    ],

    notes: {
      memoryPartition:
        "Note: Usable Blackhole GDDR6 is 4,080 MiB/ch (excluding 16 MiB reserved firmware) x 8 channels x 4 chips = 127.50 GiB. Adding DSpark-3 (~14B) and DeepSeek-ViT (~0.49B) to the 748.5B core model (551.9B backbone + 196.6B Engram) brings the full package to ~763.2B, requiring ~365 GiB NVMe space (~226 GiB raw GGUF + 123 GiB TP=4 packed cache).",
      milestones:
        "Note: All decode figures were measured at full-quality --experts 6 to prevent multilingual drift. The final Wave 5B build through the LiteLLM gateway measures 119.54 avg / 157.40 peak tok/s (34.25x over CPU).",
      industry:
        "Note: Memory capacities, bandwidths, TDPs, and QuietBox 2 MSRP ($9,999 USD) reflect primary vendor specifications; street prices for datacenter SXM GPUs and select OEM systems are indicative ranges [Estimated]. Real decode speed depends on DRAM refresh, collectives, quantization, and speculative acceptance rate."
    },

    hardwareSpecs: [
      {
        subsystem: "Host CPU",
        topology: "AMD Ryzen 7 9700X (Zen 5, 8C/16T, 5.58 GHz, 32 MiB L3, AVX-512)",
        bandwidth: "45.3 GB/s DDR5 measured read",
        role: "CSA2 attention (91.6% vdpbf16ps), mHC, router, L3-hot wo_a+wo_b, AVX-512 AllReduce (0.2%), 0-VRAM Vision (cores 0..7)"
      },
      {
        subsystem: "Host DDR5 RAM",
        topology: "256 GB DDR5-5600 UDIMM (249.3 GiB OS usable, single NUMA)",
        bandwidth: "89.6 GB/s peak / 45.3 GB/s measured",
        role: "Engram-IQ4_NL (103.00 GiB) mmap, active 256K KV, Slot-Parking (4 slots / 16 GiB cap), mmproj-Q8_0 (494 MiB)"
      },
      {
        subsystem: "PCIe DMA Bus",
        topology: "Switchless 4x independent CPU root ports PCIe Gen4 x4 (Gen5 silicon, BAR4 32 GiB)",
        bandwidth: "~6.0 GB/s/chip (~24 GB/s aggregate)",
        role: "WC write_dram uploads (4.5-5.5 GB/s/chip) + device-initiated noc_write_wide_bulk pinned DMA outputs (BAR4 CPU reads banned)"
      },
      {
        subsystem: "2x Blackhole P300c",
        topology: "Board 0 (BH0+BH1) + Board 1 (BH2+BH3), integrated liquid cooling, 1,350 MHz AICLK",
        bandwidth: "1,300-1,500 W peak (1,600 W PSU)",
        role: "Virtual 1-GPU (BH_VRAM_GIB=140) symmetric TP=4 abstraction driven by lock-free spin barriers"
      },
      {
        subsystem: "Tensix & RISC-V Array",
        topology: "480 Tensix tiles (120/chip) x 5 Baby RISC-V (2,400 total) + FPU/SFPU",
        bandwidth: "~331.6 TFLOPS FPU (4 chips)",
        role: "5-core 1-cycle TCM-LUT live TQ1_75 unpack, Direct-in-Dst MVMUL, 36-tile distributed SFPU clamped SwiGLU"
      },
      {
        subsystem: "L1 SRAM & Dual NoC",
        topology: "1.5 MiB L1 SRAM/tile (180 MiB/chip, 720 MiB total) + Dual 2D Torus NoC",
        bandwidth: "Software-managed scratchpad (no cache)",
        role: "NoC0 2D multicast, M7a 448 KiB superwave, M8d-v2 896 KiB 3-batch streaming Dense (-33.8%)"
      },
      {
        subsystem: "400G Ethernet Ring",
        topology: "Ring 0-1-2-3-0 (8 links / 16 active ports: PCB 0-1, 2-3 + external QSFP 0-3, 1-2)",
        bandwidth: "787 GB/s aggregate (0.62 us / 1 KB)",
        role: "Physical ring installed; kept on OCP standby in host-attention DeepSeek mode (PCIe + AVX-512 AR is 0.2%)"
      },
      {
        subsystem: "GDDR6 Memory Castle",
        topology: "4x 32 GiB (32 channels x 4,080 MiB = 127.50 GiB usable), 16 GT/s",
        bandwidth: "2,048 GB/s peak / 9.87 TB/s BFP2_b eff.",
        role: "100% residency for 15,744 experts (2,828 HOT BFP2_b + 12,916 COLD TQ1_75) + Dense BFP4_b + Prefill scratch"
      }
    ],

    milestones: [
      {
        stage: "Failure 0 (Dynamic BAR4 + 72t Spin)",
        architecture: "BH_DS4_ACCEL=1 dynamic promotion + libgomp 72-thread Active Spin",
        decode: "0.92 - 3.36 tok/s",
        ttft1k: "n/a",
        residency: "Dynamic (miss stalls)",
        verdict: "18 ms BAR4 cold-miss stalls + 72-thread spin thrashing on 8 cores -> slower than CPU",
        rowClass: "ds-fail-row"
      },
      {
        stage: "Stage 1 (CPU Baseline)",
        architecture: "Pure AMD Ryzen 7 9700X AVX-512 (8C/16T, 8K)",
        decode: "3.49 / 3.49 tok/s",
        ttft1k: "n/a",
        residency: "0% (0 / 15,744)",
        verdict: "45.3 GB/s measured DDR5 read bandwidth ceiling (1.00x baseline)"
      },
      {
        stage: "Stage 2A (Hybrid Split)",
        architecture: "ACCEL=2: 40L Dense + LM Head on 4 chips BFP8_b, Sparse on Passive CPU",
        decode: "6.25 / 6.25 tok/s",
        ttft1k: "n/a",
        residency: "0% routed (Dense only)",
        verdict: "LM Head 5.8x faster (+79% overall), capped by the CPU sparse expert lane"
      },
      {
        stage: "Stage 2B (Preload + DSpark)",
        architecture: "BFP4_b Dense + 10,771 experts preloaded in BFP2_b + DSpark-3",
        decode: "12.93 / 14.67 tok/s",
        ttft1k: "1.22-1.94 s (short)",
        residency: "68.4% (10,771)",
        verdict: "Asymmetric 27.3/24.4/24.3/24.4 GiB budget cleared the 10.74 s win_cpu stall (3.70x)"
      },
      {
        stage: "Stage 3 (100% GDDR6 PP=4)",
        architecture: "Two-tier HOT BFP2_b (2,978) + COLD TQ1_75 (12,766), PP=4",
        decode: "14.85 / 18.03 tok/s",
        ttft1k: "143.09 s",
        residency: "100% (15,744)",
        verdict: "First 100% GDDR6 residency, trapped by 75% PP=4 pipeline bubbles and CPU prefill"
      },
      {
        stage: "Wave 1-3 TP=4 (M1 -> M6)",
        architecture: "Virtual 1-GPU symmetric TP=4 + Zipf + 120-tile K-split + Direct-in-Dst",
        decode: "39.65 -> 70.41 / 90.19",
        ttft1k: "14.46 -> 7.11 s",
        residency: "100% (15,744)",
        verdict: "Eliminated bubbles; profiling isolated 86% PCIe+NoC I/O wall in EXPERT_BATCH"
      },
      {
        stage: "Stage 4 (TP=4 M7.2 Wave 4C)",
        architecture: "480-tile 5-core NCRISC, 2D NoC0 mcast, 36-tile SFPU SwiGLU, L2 overlap",
        decode: "85.10 / 112.47 tok/s",
        ttft1k: "4.85 s",
        residency: "100% (15,744)",
        verdict: "5.73x faster decode and 29.5x faster 1K TTFT vs PP=4 (0/480 canary, 8K)"
      },
      {
        stage: "Stage 5 (M8.2-v3 + Wave 5B)",
        architecture: "M8d-v2 896 KiB streaming Dense, L3-hot wo_a+wo_b, IntervalSet, 256K + Vision",
        decode: "116.66 / 153.43 tok/s",
        ttft1k: "3.59 s",
        residency: "100% (127.40 GiB)",
        verdict: "Production champion: 33.43x vs CPU, 7.86x vs PP=4 (LiteLLM 119.54 / 157.40), 256K 7/7 + 28/28 E2E",
        rowClass: "ds-highlight-row"
      }
    ],

    autopsies: [
      {
        phase: "Autopsy 1 · Early Acceleration Collapse",
        stack: "BH-IQ3 SW Dequant / BAR4 Dynamic / 72t Spin",
        delta: "0.92 -> 12.93 tok/s",
        title: "BRISC software dequant failure, dynamic BAR4 stalls, and 72-thread spin thrashing",
        summary:
          "The first accelerator run dropped to 0.92 tok/s, 3.8x slower than pure CPU (3.49 tok/s), exposing why software dequantization and dynamic cache promotion fail on sparse MoE.",
        symptom:
          "Enabling BH_DS4_ACCEL=1 dynamic expert promotion alongside 72-thread Active Spin dragged decode down to 0.92-3.36 tok/s. Early BRISC software LUT BH-IQ3 (3.75 bpw) topped out at 84.6 GB/s effective per chip.",
        rootCause:
          "Routing across 15,360 sparse experts caused cold misses on nearly every token, triggering cascading 18 ms BAR4 upload stalls while 72 libgomp threads fought over 8 physical cores. Meanwhile, BRISC software dequant (19.8 GB/s raw / 84.6 GB/s effective BF16) trailed hardware-native BFP4_b (1,325 GB/s, 15.6x) and BFP2_b (2,469 GB/s, 29.0x) by an order of magnitude.",
        rejected:
          "BRISC software BH-IQ3 (3.75 bpw), dynamic BAR4 expert promotion (ACCEL=1), and flat 27 GiB/chip allocation (spilled 560+ experts on chips 1-3, causing 10.74 s serial win_cpu stalls).",
        breakthrough:
          "Switched to 100% static preloading with Zipf two-tier placement (HOT hardware BFP2_b at 55.4 us + 5-core RISC-V COLD BH-TQ1_75 at 1.75 bpw) and isolated Passive OpenMP pinning, locking all 15,744 experts into GDDR6 (0% CPU expert lane)."
      },
      {
        phase: "Autopsy 2 · PP=4 Bubble & Alignment Wall",
        stack: "PP=4 (14.85 tok/s) -> Virtual 1-GPU TP=4 (85.10 tok/s)",
        delta: "5.73x decode / 29.5x 1K TTFT",
        title: "Stuck at 14.85 tok/s even at 100% GDDR6 residency: PP=4 bubbles and the 256-block wall",
        summary:
          "Placing all 15,744 experts into 128 GiB GDDR6 still stalled at 14.85 tok/s and 143.09 s 1K TTFT until virtual 1-GPU symmetric TP=4 unlocked a 5.73x leap.",
        symptom:
          "Even after zeroing the CPU expert lane in Stage 3A, decode stayed at 14.85 avg / 18.03 peak tok/s, 1K cold TTFT lingered at 143.09 s, and Strata's native --tp 4 flag refused to launch.",
        rootCause:
          "At batch size B=1, PP=4 (P=4) suffers a (P-1)/P = 75% pipeline bubble, leaving 3 chips (360 Tensix cores) idle every cycle while chunk prefill (T>16) fell back 100% to CPU. Native --tp 4 failed because splitting expert intermediate width n_ff=2304 four ways yields 576, which is not divisible by GGUF IQ1_M's 256-element superblock (576 % 256 = 64 != 0).",
        rejected:
          "Strata native --tp 4, single-core BRISC COLD unpack (603 us), native scalar IQ1_S unpack (689 us), and PP=4 layer rebalancing.",
        breakthrough:
          "Built virtual 1-GPU symmetric TP=4: the host sees one logical GPU (BH_VRAM_GIB=140) while the backend repacks weights into K-align-64 16x16 tiles (576 = 9 x 64, remainder 0; 64B strip padded 2,016 B -> 2,048 B). M7.2 drove all 480 cores in lockstep to 85.10 avg / 112.47 peak tok/s and 4.85 s 1K TTFT (29.5x faster)."
      },
      {
        phase: "Autopsy 3 · Prefill I/O Wall & 63K Cache Scan",
        stack: "Wave 3 Roofline -> M8d-v2 + IntervalSet O(log M)",
        delta: "-33.8% prefill / +32% decode",
        title: "Breaking the 86% EXPERT_BATCH PCIe+NoC wall and 63,000-node linear cache scans",
        summary:
          "After TP=4 reached the 70 tok/s band, 896 KiB streaming callbacks and an IntervalSet cache structure cleared the remaining prefill I/O and host invalidation walls to hit 116.66 / 153.43 tok/s.",
        symptom:
          "In Wave 3, EXPERT_BATCH_BF16 B=32 stalled at 251-269 us, and adding 256K context plus slot switching slowed decode on every cudaMemcpy or slot_load.",
        rootCause:
          "WAVE3_ROOFLINE profiling proved Tensix compute took only 35-53 us (14%), while 216 us (86%) went to six 640 KiB PCIe + Tile 0 NoC transfers per token. On the host, weight cache invalidation linearly scanned 63,000 nodes, and wo_a -> wo_b bounced 32 MiB FP32 + 16 MiB FP16 + 16 MiB BF16 through DRAM per slab.",
        rejected:
          "M5.1 B=32/64 repeated SrcA re-unpack (4-8x penalty), full host-side FP32 buffering, and wo_b K-split (BH_DENSE_KSPLIT=1 quadrupled PCIe AllReduce, regressing 5.5 ms -> 10.1 ms).",
        breakthrough:
          "Combined on-chip GDDR6 scratch accumulation (BH_CMD_PREFILL_MOE T=4096: 83.93 ms/L), M8d-v2 full 896 KiB 3-batch streaming Dense (-33.8% bh_prefill), 4 MiB L3-hot fused wo_a -> BF16 -> wo_b, and IntervalSet O(log M) invalidation (+32% decode)."
      },
      {
        phase: "Autopsy 4 · Four Counterintuitive Rejections",
        stack: "--experts 4 / SMT Overlap / 400G Eth / GPU Vision",
        delta: "100% quality · 0/480 canary · 0 MiB Vision",
        title: "Four optimizations that looked fast on paper and failed under measurement",
        summary:
          "Four tempting shortcuts rejected after live silicon measurements proved multilingual collapse, SMT regression, OCP trip risk, and expert eviction.",
        symptom:
          "(1) --experts 4 caused Korean prompts to drift into Chinese (hangul=0), (2) BH_DEC_OVERLAP=1 cut decode 45% from 119.4 to 66.1 tok/s, (3) 400G Eth AllReduce risked OCP trips under full-grid MoE load, and (4) GPU-resident Vision displaced GDDR6 experts.",
        rootCause:
          "(1) Dropping top-k routing from 6 to 4 broke multilingual expert paths. (2) On 8 physical Zen 5 cores, active-spin overlap threads fought OMP_WAIT_POLICY=ACTIVE (cores 0..7) for SMT execution units. (3) Under host-CPU attention, PCIe + AVX-512 AllReduce takes only 11.3 ms across 40L (0.2%). (4) At 99.92% GDDR6 fill, loading 494 MiB of vision weights forces expert eviction.",
        rejected:
          "--experts 4 pruning, BH_DEC_OVERLAP=1 active-spin overlap, ERISC 400G Eth AllReduce in host-attention mode, and GDDR6-resident Vision.",
        breakthrough:
          "Kept full-quality --experts 6, locked BH_DEC_OVERLAP=0, kept PCIe Gen4 x4 DMA + AVX-512 AllReduce (2.12 us @ B=6) with 400G Eth on standby, and pinned 0-VRAM CPU Vision to cores 0..7 (1.85 s TTFT, 0% text regression), passing 28/28 E2E and 0/480 canaries."
      }
    ],

    contextScaling: [
      {
        workload: "7-prompt warm decode (Engine / LiteLLM)",
        ttft: "0.20 - 0.35 s",
        prefill: "lm_head 358.7 us",
        decode: "116.66 / 153.43 (LiteLLM 119.54 / 157.40)",
        verification: "7/7 PASS (EN/KO/Math/Py/C++/Reasoning), 0/480 stack canary, 28/28 E2E PASS",
        rowClass: "ds-highlight-row"
      },
      {
        workload: "Multi-turn 4K slot parking (3,974 -> 4,056t)",
        ttft: "Cold 11.69 s -> restore 0.24 s",
        prefill: "Multi-turn hit 0.27 s / cross restore 0.24 s",
        decode: "LiteLLM 0.16 - 0.62 s restore",
        verification: "4/4 PASS, Host RAM pool capped at 16 GiB (4 slots + NVMe spillover)"
      },
      {
        workload: "0-VRAM pinned CPU Vision (672x378)",
        ttft: "1.85 s (LiteLLM 1.06 s)",
        prefill: "ViT encode 1,021 ms",
        decode: "Post-image text 121.15 - 136.14 tok/s",
        verification: "PASS (OCR + shapes/colors), 0 MiB GDDR6 (pinned cores 0..7), 0% text regression"
      },
      {
        workload: "1K Cold Needle (1,024t)",
        ttft: "3.59 s",
        prefill: "285.2 tok/s",
        decode: "n/a",
        verification: "PASS (4729 Hz), 39.9x faster than PP=4 1K TTFT (143.09 s)"
      },
      {
        workload: "4K / 8K Cold Needle (4,096 / 8,128t)",
        ttft: "11.43 s / 18.39 s",
        prefill: "358.4 / 442.0 tok/s",
        decode: "n/a",
        verification: "PASS, Dense footprint steady at 141.2 MiB/ch"
      },
      {
        workload: "32K Cold Needle (32,768t)",
        ttft: "61.77 s",
        prefill: "530.5 tok/s",
        decode: "85.65 tok/s",
        verification: "PASS, M8d-v2 streaming cuts 1K-32K cumulative bh_prefill to 71.7 s (-33.8%)"
      },
      {
        workload: "64K Cold Needle (65,536t)",
        ttft: "125.46 s",
        prefill: "522.4 tok/s",
        decode: "82.14 tok/s",
        verification: "PASS (7492 Hz), host slot size 0.07 GB"
      },
      {
        workload: "128K Cold Needle (131,072t)",
        ttft: "273.27 s",
        prefill: "479.6 tok/s",
        decode: "76.63 tok/s",
        verification: "PASS (8517 Hz), host slot size 0.13 GB"
      },
      {
        workload: "256K Cold Needle (262,104t)",
        ttft: "636.65 s",
        prefill: "411.7 tok/s",
        decode: "62.99 tok/s",
        verification: "7/7 Needle PASS (9643 Hz), 0.25 GB slot, 101.86 GiB free RAM (0.01 GiB swap)",
        rowClass: "ds-highlight-row"
      }
    ],

    kernels: [
      {
        title: "GSQ-RCO (IQ1_M) non-uniform bit packing & L1 on-chip unpack",
        formula:
          "120 expert tensors (90 IQ1_S + 6 IQ1_M + 19 IQ2_XXS + 1 IQ2_XS + 4 IQ2_S): 1.75 bpw avg, 100.2% baseline recovery (AIME25 99.17 / GPQA 91.58 / LCB v6 91.24)",
        explanation:
          "Uniform ultra-low-bit quantization destroys sensitive routers and high-salience experts. ISTA-DASLab's GSQ-RCO compresses the 551.9B backbone into 112.73 GiB while retaining 100.2% benchmark quality. On QB2, weights repack into 64B-aligned BH-TQ1_75 (56 B/tile, 2,048 B strips), stream into 1.5 MiB L1 SRAM, and unpack live via five RISC-V cores per tile using a 2,932 B 1-cycle TCM-LUT hidden behind FPU MVMUL.",
        citations: [
          { label: "GSQ (arXiv:2604.18556)", url: "https://arxiv.org/abs/2604.18556" },
          { label: "RCO (arXiv:2605.00649)", url: "https://arxiv.org/abs/2605.00649" },
          {
            label: "ISTA-DASLab model card",
            url: "https://huggingface.co/ISTA-DASLab/DeepSeek-V4.1-Flash-1214-GSQ-RCO-GGUF"
          }
        ]
      },
      {
        title: "Native Tensix BFP2_b / BFP4_b vs software dequant bandwidth",
        formula:
          "Measured effective BF16 per chip: SW BH-IQ3 84.6 GB/s vs HW BFP4_b 1,325 GB/s (15.6x) vs HW BFP2_b 2,469 GB/s (29.0x, 9.87 TB/s across 4 chips)",
        explanation:
          "Single-stream decode is strictly memory-bandwidth bound. Blackhole unpacker hardware feeds shared-exponent block floating point (BFP4_b, BFP2_b) straight into the FPU with zero cycle penalty. Placing Dense in BFP4_b (4.41 GiB) and the 2,828 hottest Zipf experts in BFP2_b (29.13 GiB, 55.4 us) amplifies 2,048 GB/s of physical GDDR6 bandwidth into 9.87 TB/s effective BF16 throughput.",
        citations: [
          { label: "TT-Metalium (tt-metal)", url: "https://github.com/tenstorrent/tt-metal" },
          {
            label: "QB2 silicon receipts",
            url: "https://huggingface.co/yunsooJ/DeepSeek-V4.1-Flash-1214-GSQ-RCO-QB2"
          }
        ]
      },
      {
        title: "MLA -> CED + CSA2 + FP4 KV compression (256K = 0.25 GB)",
        formula:
          "Standard 40L MHA BF16 (1.25 MiB/tok, 256K = 320 GiB) -> 40L MLA (~11.25 GiB) -> CED+CSA2+FP4 (~890 B/tok, 256K = 0.25 GB, >1,300x compression)",
        explanation:
          "DeepSeek-V2/V3 MLA cut KV memory 93-96% by storing a 512-dim latent vector plus 64-dim decoupled RoPE key (576 elements total). DeepSeek-V4.1-Flash adds 20L Causal Encoder to 20L Decoder KV reuse, CSA2 sparse indexing, and FP4 KV quantization, shrinking global KV to ~890 B/tok. A full 256K slot fits in 0.25 GB and restores from Host DDR5 Slot-Parking in 0.24-0.27 s.",
        citations: [
          { label: "DeepSeek-V4.1-Flash (arXiv:2609.19969)", url: "https://arxiv.org/abs/2609.19969" },
          { label: "DeepSeek-V2 MLA (arXiv:2405.04434)", url: "https://arxiv.org/abs/2405.04434" }
        ]
      },
      {
        title: "Engram host-RAM conditional memory vs MoE routing split",
        formula:
          "748.5B = 551.9B MoE backbone (15,360 experts -> 127.40 GiB GDDR6) + 196.6B Engram (2 tables -> 103.00 GiB Host DDR5 mmap, 0 MiB GDDR6)",
        explanation:
          "Routed MoE experts require six high-bandwidth GDDR6 GEMMs per token, whereas Engram conditional memory hashes token n-grams to read a single table row at layers 1 and 14. Isolating those 196.6B lookup parameters (103.00 GiB in IQ4_NL) in Host DDR5 mmap lets a 748.5B model fit losslessly inside 128 GiB of accelerator GDDR6.",
        citations: [
          { label: "DeepSeek-V4.1-Flash (arXiv:2609.19969)", url: "https://arxiv.org/abs/2609.19969" },
          { label: "Strata inference runtime", url: "https://github.com/Niko1221/Strata" }
        ]
      },
      {
        title: "DSpark-3 confidence-scheduled semi-autoregressive drafting",
        formula:
          "Throughput = (Effective BW / Active Bytes) x Accepted Tokens | 3-layer 384-expert unified pool (BH_DSPARK_BH=1) + Markov Q8_0 head -> DSPARK_T6_25E = 464.6 us",
        explanation:
          "Pure parallel drafters lose acceptance rapidly on later tokens as inter-token dependencies diverge. DSpark-3 pairs a lightweight Markov head (129280x256) with a confidence predictor (conf_proj) to schedule verification length dynamically. Merging its 384 drafter experts (7.92 GiB) into the same 4-chip GDDR6 pool cuts a 6-token verify pass to 464.6 us, amortizing each weight read across multiple accepted tokens.",
        citations: [
          { label: "DSpark (arXiv:2607.05147)", url: "https://arxiv.org/abs/2607.05147" },
          {
            label: "QB2 evaluation receipts",
            url: "https://huggingface.co/yunsooJ/DeepSeek-V4.1-Flash-1214-GSQ-RCO-QB2"
          }
        ]
      },
      {
        title: "Wave 5B: IntervalSet O(log M), Slot-Parking & 0-VRAM Vision",
        formula:
          "63K linear scan -> IntervalSet O(log M) (+32% decode) | 4-slot / 16 GiB RAM pool (0.24 s restore) | Core 0..7 Vision (1.85 s TTFT, 0 MiB GDDR6)",
        explanation:
          "With GDDR6 filled to 127.40 / 127.50 GiB (99.92%), even a 1 MiB allocation triggers expert evictions and throughput collapse. Wave 5B replaces 63K-node linear cache invalidation with IntervalSet O(log M) (+32% decode) and pins mmproj-Q8_0 (494 MiB) to Zen 5 physical cores 0..7, delivering 1.85 s image TTFT with 0% text-only regression.",
        citations: [
          {
            label: "yunsooJ/DeepSeek-V4.1-Flash-1214-GSQ-RCO-QB2",
            url: "https://huggingface.co/yunsooJ/DeepSeek-V4.1-Flash-1214-GSQ-RCO-QB2"
          },
          { label: "Strata", url: "https://github.com/Niko1221/Strata" }
        ]
      }
    ],

    industryComparison: [
      {
        platform: "Tenstorrent QuietBox 2 (2x Blackhole P300c)",
        memory: "128 GiB GDDR6 (4x 32 GiB) + 256 GB DDR5 (liquid tower, $9,999 MSRP)",
        bandwidth: "2,048 GB/s (9.87 TB/s BFP2_b eff.)",
        strategy:
          "Single workstation: 100% GDDR6 residency (15,744 experts) + 103 GiB DDR5 Engram + 256K + verified 116.66 avg / 153.43 peak tok/s.",
        sourceLabel: "Tenstorrent",
        sourceUrl: "https://tenstorrent.com/hardware/tt-quietbox",
        rowClass: "ds-highlight-row"
      },
      {
        platform: "NVIDIA H100 SXM5 (1x / 8x node)",
        memory: "80 GB HBM3 / GPU (8x HGX 640 GB, ~10 kW rack, $250k+ est.)",
        bandwidth: "3,350 GB/s / GPU",
        strategy:
          "Single H100 (80 GB) cannot hold the 123 GiB IQ1_M backbone alone (needs 2x minimum). An 8x H100 node fits unquantized FP8/FP4 at 20-30x the cost and power.",
        sourceLabel: "NVIDIA H100",
        sourceUrl: "https://www.nvidia.com/en-us/data-center/h100/"
      },
      {
        platform: "NVIDIA H200 SXM (1x)",
        memory: "141 GB HBM3e (700 W datacenter SXM, ~$30k-$40k+ est.)",
        bandwidth: "4,800 GB/s",
        strategy:
          "Fits the 123 GiB IQ1_M backbone on one GPU (validated by ISTA-DASLab on 1-2x H200), but requires datacenter SXM server infrastructure.",
        sourceLabel: "NVIDIA H200",
        sourceUrl: "https://www.nvidia.com/en-us/data-center/h200/"
      },
      {
        platform: "NVIDIA B200 SXM (1x)",
        memory: "180-192 GB HBM3e (1,000 W datacenter liquid-cooled rack)",
        bandwidth: "8,000 GB/s",
        strategy:
          "Class-leading bandwidth and native FP4, restricted to datacenter racks. QB2 breaks 100+ tok/s in a deskside chassis at under one-tenth the budget.",
        sourceLabel: "NVIDIA Blackwell",
        sourceUrl: "https://www.nvidia.com/en-us/data-center/technologies/blackwell-architecture/"
      },
      {
        platform: "NVIDIA GeForce RTX 5090 (1x)",
        memory: "32 GB GDDR7 (512-bit, 575 W TBP, ~$1,999+ card only)",
        bandwidth: "1,792 GB/s",
        strategy:
          "Strong single-GPU bandwidth, but the 32 GB capacity wall forces ~74% of the 123 GiB backbone onto host RAM over PCIe.",
        sourceLabel: "NVIDIA RTX 5090",
        sourceUrl: "https://www.nvidia.com/en-us/geforce/graphics-cards/50-series/rtx-5090/"
      },
      {
        platform: "NVIDIA DGX Spark (GB10)",
        memory: "128 GB coherent unified LPDDR5x (256-bit compact desktop)",
        bandwidth: "273 GB/s",
        strategy:
          "Unified 128 GB cannot hold both the 123 GiB backbone and 103 GiB Engram in RAM (forces SSD paging), at 1/7.5th of QB2's GDDR6 bandwidth.",
        sourceLabel: "NVIDIA DGX Spark",
        sourceUrl: "https://www.nvidia.com/en-us/products/workstations/dgx-spark/"
      },
      {
        platform: "Apple Mac Studio (M3 Ultra, 512 GB)",
        memory: "Up to 512 GB unified LPDDR5 (quiet desktop, ~$9,499+ est.)",
        bandwidth: "819 GB/s",
        strategy:
          "Fits both backbone and Engram comfortably in 512 GB unified RAM, but runs at 40% of QB2's 2,048 GB/s GDDR6 bandwidth without hardware BFP2_b.",
        sourceLabel: "Apple Mac Studio",
        sourceUrl: "https://www.apple.com/mac-studio/"
      }
    ],

    references: [
      {
        label: "yunsooJ/DeepSeek-V4.1-Flash-1214-GSQ-RCO-QB2 (Apache-2.0 package, DESIGN_TP4.md, bench_tp4_m8_wave5.json)",
        url: "https://huggingface.co/yunsooJ/DeepSeek-V4.1-Flash-1214-GSQ-RCO-QB2"
      },
      {
        label: "ISTA-DASLab/DeepSeek-V4.1-Flash-1214-GSQ-RCO-GGUF (Upstream 1.75 bpw model card and benchmarks)",
        url: "https://huggingface.co/ISTA-DASLab/DeepSeek-V4.1-Flash-1214-GSQ-RCO-GGUF"
      },
      {
        label: "DeepSeek-V4.1-Flash Architecture Paper: CED, CSA2, FP4 KV (arXiv:2609.19969)",
        url: "https://arxiv.org/abs/2609.19969"
      },
      {
        label: "DSpark Confidence-Scheduled Semi-Autoregressive Speculative Decoding (arXiv:2607.05147)",
        url: "https://arxiv.org/abs/2607.05147"
      },
      {
        label: "GSQ: Gumbel-Softmax Quantization (arXiv:2604.18556)",
        url: "https://arxiv.org/abs/2604.18556"
      },
      {
        label: "RCO: Riemannian Constrained Optimization (arXiv:2605.00649)",
        url: "https://arxiv.org/abs/2605.00649"
      },
      {
        label: "DeepSeek-V2 Multi-Head Latent Attention Paper (arXiv:2405.04434)",
        url: "https://arxiv.org/abs/2405.04434"
      },
      {
        label: "Strata Host Inference Runtime (Niko1221/Strata)",
        url: "https://github.com/Niko1221/Strata"
      },
      {
        label: "Tenstorrent QuietBox 2 Hardware Overview",
        url: "https://tenstorrent.com/hardware/tt-quietbox"
      },
      {
        label: "TT-Metalium Open-Source Stack (tenstorrent/tt-metal)",
        url: "https://github.com/tenstorrent/tt-metal"
      },
      {
        label: "AMD Ryzen 7 9700X Official Specifications",
        url: "https://www.amd.com/en/products/processors/desktops/ryzen/9000-series/amd-ryzen-7-9700x.html"
      },
      {
        label: "NVIDIA H100 / H200 / Blackwell / RTX 5090 / DGX Spark & Apple Mac Studio Official Specifications",
        url: "https://www.nvidia.com/en-us/data-center/h200/"
      }
    ]
  },

  ko: {
    meta: {
      title: "748.5B DeepSeek on Tenstorrent QuietBox 2 심층 분석",
      description:
        "748.5B DeepSeek-V4.1-Flash MoE 모델의 전문가 15,744개를 4칩 Blackhole P300c 128 GiB GDDR6에 100% 상주시키고 가상 1-GPU TP=4로 116.66 avg / 153.43 peak tok/s를 달성한 베어메탈 아키텍처 분석과 하드웨어 시뮬레이터입니다."
    },

    ui: {
      skipLink: "하드웨어 시뮬레이터로 건너뛰기",
      siteWordmark: "AI 인프라 연대기",
      navAria: "심층 분석 섹션 이동",
      langSwitchAria: "언어 선택",
      navSimulator: "시뮬레이터",
      navMemory: "메모리 배치",
      navAutopsy: "장애 부검",
      navKernels: "커널·양자화",
      navChronicle: "전체 연대기",

      heroAria: "748.5B DeepSeek on QuietBox 2 개요",
      heroTitle: "748.5B DeepSeek을 4칩 Blackhole에 올린 기록",
      heroSummaryPrefix: "전문가 15,744개를 128 GiB GDDR6에 100% 상주시키고 가상 ",
      heroSummaryNowrap: "1-GPU",
      heroSummarySuffix: " TP=4로 평균 116.66 / 피크 153.43 tok/s를 달성한 베어메탈 실측 기록입니다.",
      heroCta: "하드웨어 시뮬레이터 보기",

      simHeading: "하드웨어 매핑 인터랙티브 시뮬레이터",
      simIntro: "진화 단계, 워크로드 경로, 하드웨어 블록을 바꿔 480개 Tensix 코어와 메모리 버스 동작을 살펴봅니다.",

      memHeading: "물리 하드웨어와 메모리 배치 구조",
      memIntro:
        "BF16 기준 약 1.5 TB에 달하는 748.5B MoE 모델을 단일 워크스테이션의 128 GiB GDDR6와 256 GB Host DDR5에 어떻게 나누어 담고, 480개 Tensix 코어와 2,400개 RISC-V 스레드에 배치했는지 실측 예산으로 정리했습니다.",
      memChartAlt:
        "748.5B DeepSeek-V4.1-Flash 모델이 GSQ-RCO IQ1_M, Zipf 계층 배치, Engram Host DDR5, 0-VRAM CPU 비전을 거쳐 4칩 128 GiB GDDR6와 256 GB Host DDR5에 분할 상주하는 메모리 예산 차트",

      memTableHeading: "칩별 GDDR6 (BH0..BH3) 및 Host DDR5 메모리 배치표",
      memTableIntro:
        "라우팅·드래프터 전문가 15,744개 전체를 4개 Blackhole ASIC의 128 GiB GDDR6에 상주시킨 최종 M8.2-v3 + Wave 5B 구성과 256 GB DDR5(OS 가용 249.3 GiB) 분할 내역입니다.",
      memThDomain: "메모리 계층 / 영역",
      memThContents: "배치 대상 및 양자화 포맷",
      memThUsed: "실측 점유",
      memThHeadroom: "여유 / 상한",
      memThNote: "설계 근거 및 비고",

      hwTableHeading: "QuietBox 2 하드웨어 서브시스템 사양 및 추론 역할",
      hwTableIntro:
        "호스트 CPU·DDR5, 무스위치 PCIe DMA, 2x Blackhole P300c 듀얼 ASIC, 480 Tensix 코어, L1 SRAM/NoC, 128 GiB GDDR6의 하드웨어 제원과 DeepSeek 추론 내 역할을 정리했습니다.",
      hwThSub: "하드웨어 서브시스템",
      hwThTopo: "물리 구성",
      hwThBw: "대역폭 / 용량",
      hwThRole: "DeepSeek-V4.1-Flash 추론 역할",

      autopsyHeading: "0.92에서 153.43 tok/s까지의 장애 부검",
      autopsyIntro:
        "초기 스핀 경합 퇴행(0.92 tok/s)과 CPU 기준선(3.49 tok/s)에서 시작해 PP=4 파이프라인 버블(14.85 tok/s)을 넘어 가상 1-GPU 대칭 TP=4 M8.2-v3 + Wave 5B(116.66 avg / 153.43 peak tok/s)에 도달한 전 과정입니다.",
      pptpChartAlt:
        "PP=4 직렬 파이프라인 75% 유휴 버블(14.85 tok/s, 1K TTFT 143.09 s)과 가상 1-GPU 대칭 TP=4 480코어 동시 실행(85.10 -> 116.66 avg / 153.43 peak tok/s, 1K TTFT 3.59 s) 비교 차트",

      msTableHeading: "단계별 실측 벤치마크 추이",
      msTableIntro:
        "모든 수치는 같은 QuietBox 2(4x Blackhole P300c + Ryzen 7 9700X) 실리콘에서 측정했으며, 기각된 실패 실험까지 빠짐없이 담았습니다.",
      msThStage: "단계 / 빌드",
      msThArch: "실행 아키텍처",
      msThDecode: "디코드 (평균 / 피크)",
      msThTtft: "1K TTFT",
      msThRes: "GDDR6 전문가",
      msThVerdict: "핵심 병목 또는 돌파 내용",

      autopsyLedgerHeading: "핵심 장애 4단계 기술 부검",
      autopsyLedgerIntro:
        "각 항목을 펼치면 증상, 하드웨어·커널 근본 원인, 기각한 시도, 최종 해법과 실측 결과를 확인할 수 있습니다.",
      autopsySummaryLabel: "기술 부검 펼치기 (증상 -> 원인 -> 기각 시도 -> 해법 및 실측)",
      autopsyStepSymptom: "증상",
      autopsyStepRootCause: "하드웨어·커널 원인",
      autopsyStepRejected: "기각한 시도",
      autopsyStepBreakthrough: "해법 및 실측 결과",

      ctxTableHeading: "256K 장문 스케일링, 슬롯 파킹, 0-VRAM 비전 및 무결성 검증",
      ctxTableIntro:
        "최종 프로덕션 빌드(M8.2-v3 / M8d-v2 + Wave 5B, --experts 6)의 1K~256K 구간별 실측 지표와 0/480 카나리아, 28/28 E2E 통과 현황입니다.",
      ctxThWorkload: "검증 구간 / 워크로드",
      ctxThTtft: "콜드 TTFT / 지연",
      ctxThPrefill: "프리필 / 복원",
      ctxThDecode: "디코드 속도",
      ctxThVerify: "메모리 및 품질 검증",

      kernelsHeading: "초저비트 양자화, 커널 설계와 업계 비교",
      kernelsIntro:
        "GSQ-RCO(IQ1_M) 비트 패킹과 1.5 MiB L1 온칩 언팩, 하드웨어 네이티브 BFP2/BFP4, 256K MLA KV 압축, Engram 호스트 RAM 조회, DSpark-3 투기적 디코딩의 원리와 업계 하드웨어 대비 위치를 분석했습니다.",
      kernelCitePrefix: "출처: ",

      indTableHeading: "748.5B MoE 로컬 추론 관점의 업계 하드웨어 비교",
      indTableIntro:
        "748B급 희소 MoE 모델을 단일 서버나 워크스테이션에 올릴 때 메모리 용량, 대역폭, 전력·폼팩터, 양자화 전략이 어떻게 갈리는지 제조사 공식 사양 기준으로 비교했습니다.",
      indThPlatform: "플랫폼",
      indThMem: "가속기 / 메모리 구성",
      indThBw: "합산 대역폭",
      indThStrategy: "748.5B MoE 배치 전략 및 트레이드오프",
      indThSource: "1차 출처",

      ctaHeading: "Apache-2.0 베어메탈 커널·오버레이 및 실리콘 평가 기록",
      ctaDesc:
        "bh-gsq-tp4 펌웨어, Strata Wave 5B 서빙 스택, 256K Needle·0/480 카나리아·28/28 E2E 재현 로그 전체가 공개 저장소에 올라가 있습니다.",
      ctaBtn: "Hugging Face 공개 저장소 열기",

      footerRefsHeading: "1차 출처 및 핵심 기술 문헌",
      footerMethodHeading: "실측·추정 구분 및 비식별화 원칙",
      footerMethodP1:
        "모든 실측 수치는 공개 저장소의 실리콘 평가 기록과 프로젝트 로그에 근거하며, 이론 계산치와 시장 추정치는 본문과 표에 명확히 구분해 적었습니다.",
      footerMethodP2Prefix:
        "이 문서는 개인 식별 정보, 사설 IP, 내부 호스트명, 로컬 경로, 인증 키를 제외한 정적 HTML5 아카이브입니다. ",
      footerBackLink: "전체 10개월 AI 인프라 연대기로 돌아가기 ->"
    },

    captions: {
      memoryBudget:
        "748.5B DeepSeek-V4.1-Flash (BF16 환산 ~1,497 GB, 산출)를 GSQ-RCO IQ1_M (112.73 GiB) + Engram IQ4_NL (103.00 GiB) + DSpark-3 (7.92 GiB) + mmproj-Q8_0 (494 MiB)로 압축한 뒤, 4x Blackhole GDDR6 (127.40 / 127.50 GiB, 전문가 15,744개 100% 상주, 비전 VRAM 0 MiB)와 Host DDR5 (249.3 GiB 중 101.86 GiB 여유)에 분리 배치한 실측 메모리 예산.",
      ppVsTp:
        "PP=4 직렬 파이프라인(B=1에서 3칩 360코어 유휴 = 75% 버블, 14.85 avg / 18.03 peak tok/s, 1K TTFT 143.09 s)과 가상 1-GPU 대칭 TP=4(480 Tensix 동기 실행 + 4x PCIe Gen4 x4 DMA / AVX-512 AllReduce 0.2%, M7.2 85.10 -> M8.2-v3 + Wave 5B 116.66 avg / 153.43 peak tok/s, LiteLLM 119.54 / 157.40 tok/s, 1K TTFT 3.59 s) 실측 비교."
    },

    simulator: {
      stages: [
        {
          id: "cpu",
          label: "1. CPU 기준선 (Zen 5 AVX-512)",
          shortLabel: "1. CPU 기준선",
          tokAvg: "3.49",
          tokPeak: "3.49",
          activeCores: "0 / 480 (0%)",
          gddrResidency: "0% (0 / 15,744)",
          pcieState: "유휴 (미사용)",
          bottleneck: "DDR5 실측 45.3 GB/s 대역폭 한계",
          summary:
            "4칩 Blackhole을 쓰지 않는 상태입니다. Ryzen 7 9700X가 Host DDR5에서 748.5B 가중치를 직접 읽어 3.49 tok/s에 머뭅니다 (초기 동적 BAR4 승격 + 72스레드 스핀 실패 시 0.92 tok/s까지 하락)."
        },
        {
          id: "hybrid",
          label: "2. 하이브리드 분할 (Dense BH + Sparse CPU)",
          shortLabel: "2. Hybrid PCIe",
          tokAvg: "6.25",
          tokPeak: "6.25",
          activeCores: "480 (간헐 가동)",
          gddrResidency: "0% 라우팅 (Dense만)",
          pcieState: "포화 / BAR4 18 ms 스톨 위험",
          bottleneck: "CPU 희소 전문가 레인 및 BAR4 스톨",
          summary:
            "40L Dense와 LM Head(129280x5120)만 4칩 BFP8_b로 올려 LM Head를 5.8배 가속했습니다. Passive OpenMP 분할로 6.25 tok/s를 얻었으나 CPU 희소 전문가 레인이 상한을 만듭니다."
        },
        {
          id: "pp4",
          label: "3. 100% GDDR6 상주 (PP=4 파이프라인)",
          shortLabel: "3. PP=4 GDDR6",
          tokAvg: "14.85",
          tokPeak: "18.03",
          activeCores: "120 / 480 (25%)",
          gddrResidency: "100% (15,744 / 15,744)",
          pcieState: "직렬 스테이지 전달",
          bottleneck: "PP=4 75% 파이프라인 버블 · 1K TTFT 143.09 s",
          summary:
            "HOT BFP2_b(2,978개)와 4코어 RISC-V COLD BH-TQ1_75(12,766개)로 전문가 15,744개를 모두 GDDR6에 올렸습니다. 하지만 B=1에서는 매 순간 3칩(360코어)이 놀고 있습니다."
        },
        {
          id: "tp4_m72",
          label: "4. 가상 1-GPU 대칭 TP=4 (M7.2 Wave 4C)",
          shortLabel: "4. TP=4 M7.2",
          tokAvg: "85.10",
          tokPeak: "112.47",
          activeCores: "480 / 480 (100%)",
          gddrResidency: "100% (15,744 / 15,744)",
          pcieState: "4x Gen4 x4 병렬 DMA (~24 GB/s)",
          bottleneck: "프리필 Dense 왕복, 63K 캐시 스캔, 8K 한계",
          summary:
            "4칩을 단일 가상 GPU 대칭 TP=4로 묶고 5코어 NCRISC, 2D NoC0 멀티캐스트, 36타일 분산 SFPU SwiGLU를 적용해 PP=4 대비 디코드 5.73배, 1K TTFT 29.5배 단축(4.85 s)을 달성했습니다."
        },
        {
          id: "tp4_m82",
          label: "5. M8.2-v3 + Wave 5B (256K + Vision)",
          shortLabel: "5. M8.2 + Wave 5B",
          tokAvg: "116.66",
          tokPeak: "153.43",
          activeCores: "480 / 480 (100%)",
          gddrResidency: "100% (2,828 HOT + 12,916 COLD)",
          pcieState: "Zero-Copy DMA + AVX-512 AR (0.2%)",
          bottleneck: "연산·대역폭 균형 달성 (0/480 카나리아)",
          summary:
            "896 KiB 스트리밍 Dense(-33.8%), L3-hot wo_a+wo_b, IntervalSet(+32% 디코드), 256K 7/7 Needle, 0.24 s 슬롯 복원, 0-VRAM CPU 비전을 통합해 116.66 avg / 153.43 peak tok/s(LiteLLM 119.54 / 157.40)를 기록했습니다."
        }
      ],

      workloads: [
        {
          id: "decode",
          label: "자기회귀 디코드 + DSpark-3 검증",
          shortLabel: "디코드 + DSpark-3",
          metric: "116.66 avg / 153.43 peak tok/s (DSPARK T6 = 464.6 us)",
          pathNote:
            "GDDR6 (2,828 HOT BFP2_b + 12,916 COLD TQ1_75) -> NoC0 mcast -> 1.5 MiB L1 (5-RISC-V 언팩) -> FPU MVMUL / 36타일 SFPU SwiGLU -> 4x PCIe Gen4 x4 핀드 DMA -> Zen 5 AVX-512 4-way AllReduce (2.12 us) -> CSA2/mHC"
        },
        {
          id: "engram",
          label: "Engram 조건부 메모리 Host-RAM 조회",
          shortLabel: "Engram DDR5",
          metric: "103.00 GiB DDR5 mmap / GDDR6 0 MiB",
          pathNote:
            "Zen 5 CPU (토큰 n-gram 해시) -> 256 GB Host DDR5 (196.6B Engram-IQ4_NL 테이블, 토큰당 1행 희소 조회) -> 레이어 1·14 engram_kv (25600x6144, TP=4 4칩 BFP4_b) 합류"
        },
        {
          id: "slot",
          label: "256K 컨텍스트 Slot-Cache 복원",
          shortLabel: "256K 슬롯 복원",
          metric: "4K 복원 0.24-0.27 s / 256K 슬롯 0.25 GB (7/7 Needle)",
          pathNote:
            "Host DDR5 Slot-Parking 풀 (최대 4슬롯 / 16 GiB 상한, NVMe 스필오버) -> IntervalSet O(log M) 선택 무효화 -> 활성 CSA2+FP4 KV 버퍼 즉시 복원 -> 잔여 101.86 GiB RAM 유지"
        },
        {
          id: "vision",
          label: "0-VRAM Zen 5 고정 CPU 비전",
          shortLabel: "0-VRAM CPU 비전",
          metric: "ViT 1,021 ms / 이미지 TTFT 1.85 s / GDDR6 0 MiB",
          pathNote:
            "672x378 입력 이미지 -> Host DDR5 (mmproj-Q8_0 494 MiB) -> Zen 5 물리코어 0..7 고정 실행 -> 비전 토큰 임베딩만 4칩 TP=4 텍스트 프리필로 주입 (GDDR6 전문가 퇴거 0건)"
        }
      ],

      components: {
        cpu: {
          title: "Zen 5 Host CPU (Ryzen 7 9700X)",
          shortLabel: "Host CPU",
          role: "오케스트레이션 · CSA2 어텐션 · mHC · AVX-512 AllReduce · 0-VRAM 비전",
          specs:
            "8코어 / 16스레드 Zen 5 (최대 5.58 GHz), 32 MiB 공유 L3, 풀 512-bit AVX-512 (BF16/VNNI/VBMI2). 물리코어 0..7 OpenMP 피닝, CPU 11 PipeWorker, CPU 12 AsyncReducer, CPU 13..15 Chip 1..3 워커 분리.",
          memoryMath:
            "4 MiB L3-hot 융합 wo_a -> BF16 -> wo_b (슬랩당 64 MiB DRAM 왕복 제거); sparse_attn_finish vdpbf16ps 피크 91.6% 달성.",
          stageRoles: {
            cpu: "748.5B Dense와 Sparse 연산 전체를 AVX-512로 단독 처리합니다. 45.3 GB/s DDR5 읽기 한계 때문에 3.49 tok/s에 머뭅니다.",
            hybrid: "희소 라우팅 전문가를 Passive OpenMP로 처리하고 4칩 Dense 결과와 합칩니다(6.25 tok/s 상한).",
            pp4: "토큰당 어텐션·라우팅과 CPU 청크 프리필(T>16) 전체를 맡아 1K 콜드 TTFT가 143.09 s까지 늘어납니다.",
            tp4_m72: "16-CPU 분리 피닝을 적용해 CSA2 어텐션, mHC, 4-way AVX-512 AllReduce(40층 11.3 ms)를 안정적으로 처리합니다.",
            tp4_m82: "L3-hot wo_a+wo_b 융합, IntervalSet O(log M) 캐시 무효화(+32%), 코어 0..7 고정 0-VRAM 비전(1.85 s)을 함께 수행합니다."
          },
          bottleneck:
            "BH_DEC_OVERLAP=1 활성 스핀 오버랩을 켜면 SMT 형제 코어 경합으로 119.4 -> 66.1 tok/s(-45%)로 떨어져 0으로 고정했습니다."
        },
        ddr5: {
          title: "256 GB Host DDR5-5600 RAM",
          shortLabel: "Host DDR5",
          role: "Engram 103.00 GiB 매핑 · 256K Slot-Cache 풀 · 0-VRAM 비전 가중치",
          specs:
            "256 GB 명목 / 249.3 GiB OS 가용, 듀얼채널 이론 89.6 GB/s, QB2 8스레드 STREAM 실측 읽기 45.3 GB/s.",
          memoryMath:
            "Engram-IQ4_NL 103.00 GiB + 런타임/활성 256K KV/핀드 DMA/mmproj(494 MiB) ~44.4 GiB + 슬롯 풀(상한 16 GiB; 256K=0.25 GB) -> 256K+3슬롯 후 101.86 GiB 여유(스왑 0.01 GiB).",
          stageRoles: {
            cpu: "모델 가중치와 KV 전체를 DDR5에서 읽어 옵니다. 45.3 GB/s 읽기 한계가 3.49 tok/s를 직접 제한합니다.",
            hybrid: "희소 전문가 15,360개와 Engram 테이블을 보관하며 CPU 레인이 매 토큰 6개 전문가를 읽어 옵니다.",
            pp4: "Engram 103.00 GiB와 활성 KV를 맡아 GDDR6 127.50 GiB 전체를 MoE 전문가에 비워 줍니다.",
            tp4_m72: "Engram mmap과 칩당 40 MiB 핀드 PCIe DMA 스테이징 버퍼를 제공하며 8K 구간까지 운영합니다.",
            tp4_m82: "256K 활성 KV, 4슬롯/16 GiB Slot-Parking(0.24-0.27 s 복원), 494 MiB 비전을 올리고도 101.86 GiB 여유를 남깁니다."
          },
          bottleneck:
            "45.3 GB/s는 밀집 디코드에는 좁지만, 토큰당 1행 희소 조회(Engram)와 0.25 GB 압축 슬롯 복원에는 충분합니다."
        },
        pcie: {
          title: "4x 무스위치 PCIe Gen4 x4 루트 포트 DMA",
          shortLabel: "PCIe DMA",
          role: "호스트 <-> 4칩 활성화 스트리밍 및 4-way 부분합 수집",
          specs:
            "Blackhole 실리콘 PCIe Gen5 지원 / QB2 실측 활성 링크: 무스위치 4x 독립 CPU 루트 포트 PCIe Gen4 x4 (16 GT/s x4), 칩당 ~6.0 GB/s (합산 ~24 GB/s), BAR4=32 GiB.",
          memoryMath:
            "디코드 T=6 출력 120 KiB -> ~20 us DMA + 2.12 us AVX-512 합산 (40층 AllReduce 11.3 ms = 0.2%); 프리필 40 MiB 핀드 DMA 버퍼 8.5 ms(in) + 6.7 ms(out).",
          stageRoles: {
            cpu: "가속기 미사용으로 PCIe 데이터 트래픽이 없습니다.",
            hybrid: "동적 BAR4 승격 시 콜드 미스마다 18 ms 업로드 스톨이 발생해 0.92 tok/s까지 추락했습니다. Passive Dense 분할로 완화했습니다.",
            pp4: "레이어 경계 활성화 벡터를 BH0 -> BH1 -> BH2 -> BH3 순으로 직렬 전달합니다.",
            tp4_m72: "4개 독립 루트 포트 병렬 핀드 DMA(~24 GB/s)를 열고 칩 출력은 디바이스 주도 noc_write_wide_bulk로 보냅니다.",
            tp4_m82: "M8d-v2 896 KiB 스트리밍 콜백과 Zero-Copy 핀드 버퍼로 PCIe 오버헤드를 전체 추론의 0.2%로 묶었습니다."
          },
          bottleneck:
            "CPU BAR4 MMIO 읽기는 비캐시 직렬화로 50-150 MB/s까지 떨어지므로 전면 금지하고 디바이스 주도 DMA 쓰기만 허용합니다."
        },
        tensix: {
          title: "4x Blackhole P300c · 480 Tensix & 2,400 RISC-V",
          shortLabel: "480 Tensix",
          role: "대칭 TP=4 행렬곱(MVMUL) · 5코어 실시간 TQ1_75 언팩 · 분산 SFPU SwiGLU",
          specs:
            "2x P300c 듀얼 ASIC 카드 (Board 0: BH0+BH1, Board 1: BH2+BH3), 1,350 MHz AICLK, 칩당 120 Tensix (총 480) x 5 RISC-V (BRISC/NCRISC/TRISC0..2 = 총 2,400), FPU ~331.6 TFLOPS.",
          memoryMath:
            "gate_up 120타일 5T3S K-split (유휴 0%), down DN_STEAL (3.00 -> 2.67 스트립/타일), 36타일 분산 SFPU SwiGLU (~31 ns/32f), DSPARK_T6_25E = 464.6 us.",
          stageRoles: {
            cpu: "480개 Tensix 코어 전체가 유휴 상태입니다 (0 / 480 활성).",
            hybrid: "Dense와 LM Head 구간에서만 짧게 가동한 뒤 CPU 희소 전문가가 끝나기를 기다립니다.",
            pp4: "레이어 파이프라인 직렬 실행 탓에 매 순간 1칩 120코어만 일하고 3칩 360코어(75%)가 놉니다.",
            tp4_m72: "480코어 전체가 동시 가동됩니다. 5코어 NCRISC 언팩과 36타일 분산 SFPU SwiGLU로 85.10 / 112.47 tok/s를 열었습니다.",
            tp4_m82: "M8d-v2 스트리밍 Dense와 DSpark-3 통합 풀로 480코어를 고르게 돌려 116.66 / 153.43 tok/s(0/480 카나리아)를 유지합니다."
          },
          bottleneck:
            "PP=4의 75% 유휴 버블을 대칭 TP=4로 없앴으며, 5코어 RISC-V 스택 안전성은 0/480 카나리아로 검증했습니다."
        },
        l1noc: {
          title: "720 MiB 온칩 L1 SRAM & Dual 2D Torus NoC",
          shortLabel: "L1 / NoC",
          role: "소프트웨어 관리 스크래치패드 · 2D NoC0 멀티캐스트 · 896 KiB 스트리밍 핑퐁",
          specs:
            "타일당 1.5 MiB L1 SRAM (칩당 180 MiB, 4칩 720 MiB), 하드웨어 캐시·프리페처 없음, Dual 2D Torus NoC (NoC0 + NoC1).",
          memoryMath:
            "M7a 448 KiB BH_MOE_GU 단일 슈퍼웨이브 (49 토큰-전문가, 3웨이브 -> 1웨이브); M8d-v2 896 KiB 3-배치 핑퐁 (128 KiB IN + 768 KiB GATHER) -> bh_prefill -33.8%.",
          stageRoles: {
            cpu: "온칩 L1 SRAM과 2D Torus NoC를 쓰지 않습니다.",
            hybrid: "Dense BFP8_b 타일 적재에만 제한적으로 활용합니다.",
            pp4: "단일 칩 내 4코어 RISC-V 언팩 버퍼로 동작하지만 유휴 3칩의 540 MiB L1이 놀고 있습니다.",
            tp4_m72: "NoC0 하드웨어 2D 멀티캐스트(2 rects, dual_noc=1), 448 KiB 슈퍼웨이브, Direct-in-Dst를 가동합니다.",
            tp4_m82: "풀 896 KiB 3-배치 핑퐁 스트리밍(M8d-v2)으로 프리필 Dense 시간을 33.8% 줄였습니다."
          },
          bottleneck:
            "하드웨어 프리페처가 없어 M5.1에서 B=32/64 SrcA 재언팩이 4-8배 발생했으나 Direct-in-Dst와 TTI_REPLAY로 해결했습니다."
        },
        eth: {
          title: "400G 이더넷 링 패브릭 (0-1-2-3-0)",
          shortLabel: "400G ETH",
          role: "물리 4칩 링 백본 (787 GB/s 보유 · 호스트 어텐션 구조에서는 OCP 대기)",
          specs:
            "8x 400G 링크 / 16 활성 포트 (Board 0 PCB 0-1, Board 1 PCB 2-3, 외부 Samtec/QSFP 0-3 및 1-2). ERISC 실측: 0.62 us (1 KB), 0.95 us (16 KB), 49 GB/s/link, 787 GB/s 합산.",
          memoryMath:
            "호스트 CPU CSA2/mHC 구조에서는 PCIe + AVX-512 AllReduce가 40층 전체 11.3 ms (0.2%)뿐이라 OCP 보호를 우선해 대기 상태로 둡니다.",
          stageRoles: {
            cpu: "물리 링 대기 상태입니다.",
            hybrid: "물리 링 대기 상태입니다.",
            pp4: "칩 간 스테이지 전환이 호스트를 거치므로 400G ETH 링은 대기합니다.",
            tp4_m72: "PCIe + AVX-512 AllReduce가 0.2%로 검증되어 ERISC 400G 링은 OCP 안전 경계상 대기를 유지합니다.",
            tp4_m82: "787 GB/s 백본을 그대로 보존해 향후 Phase 3 온칩 어텐션 전환 시 재사용하되, 현재는 OCP 가드로 대기합니다."
          },
          bottleneck:
            "480코어 전-그리드 MoE 연산과 400G ETH 대용량 전송을 겹치면 과전류(OCP) 트립 위험이 있어 현재는 호스트 AllReduce(0.2%)가 최적입니다."
        },
        gddr6: {
          title: "128 GiB GDDR6 Memory Castle (2,048 GB/s)",
          shortLabel: "GDDR6 Castle",
          role: "라우팅 전문가 15,744개 100% 상주 (가용 99.92% / 명목 99.6%)",
          specs:
            "4x 32 GiB (칩당 8채널 x 4,080 MiB = 31.875 GiB, 4칩 127.50 GiB 가용), 16 GT/s, 512 GB/s/칩 (4칩 2,048 GB/s; BFP2_b 유효 BF16 9.87 TB/s 실측).",
          memoryMath:
            "칩당 Dense BFP4_b 1.10 GiB (141.2 MiB/ch) + Prefill 스크래치 0.06 GiB (8 MiB/ch) + HOT BFP2_b(2,828) 7.28 GiB + COLD TQ1_75(12,916) 23.40 GiB = 31.85 / 31.875 GiB (4칩 127.40 GiB, 비전 0 MiB).",
          stageRoles: {
            cpu: "가용 GDDR6 127.50 GiB 전체를 쓰지 않습니다 (0%).",
            hybrid: "40L Dense와 LM Head(BFP8_b)만 적재하며 15,360 라우팅 전문가는 DDR5에 남깁니다.",
            pp4: "HOT BFP2_b(2,978) + COLD TQ1_75(12,766)로 100% 상주를 처음 달성했으나 PP=4 구조상 한 번에 1칩 512 GB/s만 씁니다.",
            tp4_m72: "4칩 대칭 TP=4 배치로 2,048 GB/s 합산 대역폭을 동시 가동하고 채널당 8 MiB Prefill 스크래치를 확보했습니다.",
            tp4_m82: "HOT 2,828(29.13 GiB) + COLD 12,916(93.61 GiB) + Dense(4.41 GiB) + 스크래치(0.25 GiB) = 127.40 GiB로 마무리하고 비전 VRAM은 0 MiB로 격리했습니다."
          },
          bottleneck:
            "64B NoC 정렬을 위해 TQ1_75 k=576 스트립을 2,016 B에서 2,048 B로 패딩했습니다. 채널당 여유가 0.27 MiB뿐이므로 비전과 Engram은 DDR5로 격리해야 합니다."
        }
      }
    },

    anatomy: [
      {
        title: "Zen 5 Host CPU (AMD Ryzen 7 9700X)",
        specLine: "8코어 / 16스레드 (5.58 GHz) · 32 MiB 공유 L3 · 풀 512-bit AVX-512 · 물리코어 분리 피닝",
        description:
          "단순 호스트 제어기가 아니라 CSA2 희소 어텐션(sparse_attn_finish vdpbf16ps 피크 91.6%), Single-Pass mHC 잔차 혼합, RMSNorm/RoPE, 라우터, 샘플러, 4-way AVX-512 AllReduce, 그리고 0-VRAM 비전 인코딩(mmproj-Q8_0)을 직접 맡습니다. OpenMP를 물리코어 0..7에 1:1 고정하고 PipeWorker(CPU 11), AsyncReducer(CPU 12), Chip 1..3 워커(CPU 13..15)를 격리해 SMT 스핀 경합을 없앴습니다.",
        placementMath:
          "핵심 최적화: 4 MiB L3-hot 융합 wo_a -> BF16 -> wo_b (슬랩당 64 MiB DRAM 왕복 제거) | IntervalSet O(log M) 캐시 무효화(+32% 디코드)"
      },
      {
        title: "256 GB Host DDR5-5600 RAM (가용 249.3 GiB)",
        specLine: "듀얼채널 이론 89.6 GB/s · QB2 8스레드 STREAM 실측 45.3 GB/s · 256K 후 101.86 GiB 여유",
        description:
          "196.6B Engram-IQ4_NL(103.00 GiB)은 행렬곱이 아니라 토큰당 1행만 읽는 희소 룩업 테이블입니다. 이를 Host DDR5에 mmap으로 올려 GDDR6 103 GiB를 온전히 MoE 전문가에 양보했습니다. 여기에 256K 활성 KV, 최대 4슬롯/16 GiB 상한의 Slot-Parking 풀(NVMe 스필오버), 494 MiB 비전 가중치, 핀드 PCIe DMA 스테이징 버퍼를 배치하고도 101.86 GiB 여유(스왑 0.01 GiB)를 유지합니다.",
        placementMath:
          "분할 합계: Engram 103.00 GiB + 런타임·활성 KV·DMA·비전 ~44.4 GiB + 슬롯 풀(256K=0.25 GB) = ~147.44 GiB 사용 / 101.86 GiB 여유"
      },
      {
        title: "4x 무스위치 PCIe Gen4 x4 루트 포트 DMA",
        specLine: "실리콘 Gen5 지원 / QB2 실측 무스위치 4x PCIe Gen4 x4 (16 GT/s) · ~6.0 GB/s/칩 (~24 GB/s 합산)",
        description:
          "Blackhole 실리콘은 PCIe Gen5를 지원하지만 실제 QuietBox 2 보드는 스위치 없이 4개 ASIC이 각각 독립 CPU 루트 포트(Gen4 x4)에 직결됩니다. CPU의 BAR4 MMIO 읽기는 50-150 MB/s로 붕괴하므로 전면 금지하고, 호스트->칩은 WC write_dram(4.5-5.5 GB/s/칩), 칩->호스트는 디바이스 주도 noc_write_wide_bulk DMA로 핀드 호스트 버퍼(TENSTORRENT_IOCTL_PIN_PAGES)에 직접 씁니다.",
        placementMath:
          "디코드 T=6 출력 120 KiB: ~20 us DMA + 2.12 us AVX-512 합산 (40층 AllReduce 총 11.3 ms = 0.2%) | 프리필 40 MiB 버퍼 8.5 ms(in) + 6.7 ms(out)"
      },
      {
        title: "2x Blackhole P300c 듀얼 ASIC & 400G 이더넷 링",
        specLine: "Board 0 (BH0+BH1) + Board 1 (BH2+BH3) · AICLK 1,350 MHz · 물리 400G 링 787 GB/s (OCP 대기)",
        description:
          "Strata 호스트 런타임(ds4_model.cu)에는 4개 칩을 단일 논리 장치(가상 1-GPU, BH_VRAM_GIB=140)로 추상화하고, 내부 4개 고정 스레드가 락프리 스핀 배리어로 대칭 TP=4를 동시 구동합니다. 물리 400G 이더넷 링(0-1-2-3-0, 8링크/16포트, 0.62 us, 787 GB/s)이 연결돼 있으나, 호스트 어텐션 구조상 PCIe + AVX-512 AllReduce가 0.2%뿐이고 전-그리드 MoE 중첩 시 OCP 가드레일이 필요해 ETH 링은 Phase 3 대비 대기로 유지합니다.",
        placementMath:
          "시스템 전력: 카드당 550-600 W TBP, 수랭 일체형 피크 1,300-1,500 W (1,600 W PSU) | 공식 QuietBox 2 MSRP $9,999 USD"
      },
      {
        title: "480 Tensix 코어 · 2,400 RISC-V · 720 MiB L1 SRAM & NoC",
        specLine: "칩당 120 Tensix x 5 RISC-V (BRISC/NCRISC/TRISC0..2) · 1.5 MiB L1/타일 · Dual 2D Torus NoC",
        description:
          "하드웨어 캐시와 프리페처가 없는 공간 컴퓨팅 실리콘입니다. 480개 타일마다 5개 Baby RISC-V 코어가 2,932 B 1-사이클 TCM-LUT로 1.75 bpw COLD 가중치를 실시간 병렬 언팩하고(0/480 스택 카나리아), FPU(TT_OP_MVMUL, ~331.6 TFLOPS)가 TTI_REPLAY와 Direct-in-Dst로 행렬곱을 처리합니다. 36타일 분산 SFPU가 클램프 SwiGLU(~31 ns/32 floats)를 직접 실행하며, NoC0 2D 멀티캐스트와 896 KiB 3-배치 스트리밍 핑퐁(M8d-v2)으로 프리필을 가속합니다.",
        placementMath:
          "L1 예산: M7a 448 KiB BH_MOE_GU 단일 슈퍼웨이브(49 토큰-전문가) | M8d-v2 896 KiB 핑퐁(128 KiB IN + 768 KiB GATHER, bh_prefill -33.8%)"
      },
      {
        title: "128 GiB GDDR6 Memory Castle (가용 127.50 GiB)",
        specLine: "32채널 x 4,080 MiB · 512 GB/s/칩 (2,048 GB/s 합산) · BFP2_b 유효 BF16 9.87 TB/s 실측",
        description:
          "메인 백본 15,360개와 DSpark-3 드래프터 384개를 합친 라우팅 전문가 15,744개 전체를 4칩 대칭 TP=4로 100% 상주시켰습니다(CPU 전문가 레인 0%). Zipf 디코드 호출 빈도에 따라 최빈도 2,828개는 하드웨어 네이티브 BFP2_b(55.4 us)에, 나머지 12,916개는 64바이트 스트립 정렬된 1.75 bpw BH-TQ1_75(2,016 B -> 2,048 B 패딩)에 담아 가용 메모리의 99.92%(127.40 / 127.50 GiB)를 빈틈없이 활용했습니다.",
        placementMath:
          "칩당 배치: Dense BFP4_b 1.10 GiB + Prefill 스크래치 0.06 GiB + HOT 7.28 GiB + COLD 23.40 GiB = 31.85 / 31.875 GiB (비전 VRAM 0 MiB)"
      }
    ],

    memoryPartitions: [
      {
        domain: "GDDR6 · Dense 가중치 (BH0..BH3)",
        contents: "40L Dense + Engram KV + LM Head (BFP4_b + Markov BFP8)",
        used: "4.41 GiB (1.10 / 칩)",
        headroom: "4.50 GiB 상한 (141.2 / 144 MiB/ch)",
        note: "[실측] 4칩 대칭 TP=4 분할, 채널당 2.8 MiB 정렬 여백"
      },
      {
        domain: "GDDR6 · Prefill MoE 스크래치",
        contents: "BH_CMD_PREFILL_MOE 온칩 x_bf16 / y_fp32 누적 버퍼",
        used: "0.25 GiB (0.06 / 칩)",
        headroom: "8.00 MiB / 채널 ([4072..4080 MiB))",
        note: "[실측] Wave 3 PCIe+NoC 86% I/O 병목 제거용 상주 스크래치"
      },
      {
        domain: "GDDR6 · HOT 전문가 (2,828개)",
        contents: "디코드 Zipf 최빈도 라우팅 전문가 · 하드웨어 네이티브 BFP2_b (80 B/타일)",
        used: "29.13 GiB (7.28 / 칩)",
        headroom: "345,600 B / 전문가 / 채널",
        note: "[실측+산출] 유효 BF16 2,469-2,500 GB/s/칩 (4칩 합산 9.87 TB/s)"
      },
      {
        domain: "GDDR6 · COLD 전문가 (12,916개)",
        contents: "잔여 라우팅+드래프터 전문가 · 5코어 RISC-V BH-TQ1_75 (56 B/타일)",
        used: "93.61 GiB (23.40 / 칩)",
        headroom: "243,200 B / 전문가 / 채널 (64B 패딩)",
        note: "[실측+산출] n_ff/4=576 스트립 2,016 B -> 2,048 B 64B 정렬"
      },
      {
        domain: "GDDR6 합계 (15,744 / 15,744 = 100%)",
        contents: "메인 15,360 + DSpark-3 384 전량 상주 + 비전 VRAM 0 MiB",
        used: "127.40 GiB (31.85 / 칩)",
        headroom: "127.50 GiB 가용 (99.92% / 명목 99.6%)",
        note: "[실측] CPU 전문가 레인 0%, 통합 NVMe 패킹 캐시 123.0 GiB (웜 리로드 ~25 s)",
        rowClass: "ds-highlight-row"
      },
      {
        domain: "Host DDR5 · Engram 조건부 메모리",
        contents: "196.6B Engram-IQ4_NL (4.50 bpw, 레이어 1·14 희소 n-gram 테이블)",
        used: "103.00 GiB (110.60 GB)",
        headroom: "GDDR6 0 MiB 소비",
        note: "[공식 스펙/실측] 행렬곱 없이 토큰당 1행 mmap 희소 조회"
      },
      {
        domain: "Host DDR5 · 런타임 · 256K KV · 비전",
        contents: "Strata 런타임 + 활성 256K KV + 핀드 DMA(4x41 MiB) + mmproj-Q8_0 (494 MiB)",
        used: "~44.4 GiB",
        headroom: "Slot-Parking 상한 16.0 GiB (4슬롯)",
        note: "[실측+산출] 256K 슬롯 1개 = 0.25 GB (CED+CSA2+FP4 ~890 B/tok)"
      },
      {
        domain: "Host DDR5 잔여 여유 (256K + 3슬롯 후)",
        contents: "256 GB 명목 (249.3 GiB OS 가용) 중 미사용 여유 메모리",
        used: "101.86 GiB 여유",
        headroom: "스왑 0.01 GiB (8.4 MiB)",
        note: "[실측] 256K + Vision ON + 3슬롯 동시 유지 시 OOM·스왑 스래싱 없음",
        rowClass: "ds-highlight-row"
      }
    ],

    notes: {
      memoryPartition:
        "주: Blackhole GDDR6 가용 영역은 채널당 4,080 MiB(펌웨어 예약 16 MiB 제외) x 8채널 x 4칩 = 127.50 GiB입니다. 748.5B 핵심 모델(551.9B 백본 + 196.6B Engram)에 DSpark-3(~14B)와 DeepSeek-ViT(~0.49B)를 더한 전체 패키지는 약 763.2B 규모이며, NVMe 권장 공간은 약 365 GiB(원본 GGUF ~226 GiB + TP=4 패킹 캐시 123 GiB)입니다.",
      milestones:
        "주: 모든 디코드 수치는 한국어 품질 드리프트를 막는 풀 품질 --experts 6 기준 실측입니다. Wave 5B 최종 빌드의 LiteLLM 게이트웨이 경유 실측은 119.54 avg / 157.40 peak tok/s(CPU 대비 34.25배)입니다.",
      industry:
        "주: 메모리 용량·대역폭·TDP 및 QuietBox 2 MSRP($9,999 USD)는 제조사 공식 사양이며, 데이터센터 SXM GPU와 일부 OEM 장비 시중 단가는 시장 변동에 따른 참고 범위 [추정]입니다. 실효 디코드 속도는 DRAM 리프레시·집단통신·양자화 및 투기적 디코딩 수락률에 따라 달라집니다."
    },

    hardwareSpecs: [
      {
        subsystem: "Host CPU",
        topology: "AMD Ryzen 7 9700X (Zen 5, 8C/16T, 5.58 GHz, 32 MiB L3, AVX-512)",
        bandwidth: "45.3 GB/s DDR5 실측 읽기",
        role: "CSA2 어텐션(vdpbf16ps 91.6%), mHC, 라우터, L3-hot wo_a+wo_b, AVX-512 AllReduce(0.2%), 0-VRAM 비전(코어 0..7)"
      },
      {
        subsystem: "Host DDR5 RAM",
        topology: "256 GB DDR5-5600 UDIMM (OS 가용 249.3 GiB, 단일 NUMA)",
        bandwidth: "89.6 GB/s 이론 / 45.3 GB/s 실측",
        role: "Engram-IQ4_NL(103.00 GiB) mmap, 256K 활성 KV, Slot-Parking(최대 4슬롯/16 GiB), mmproj-Q8_0(494 MiB)"
      },
      {
        subsystem: "PCIe DMA 버스",
        topology: "무스위치 4x 독립 CPU 루트 포트 PCIe Gen4 x4 (실리콘 Gen5 지원, BAR4 32 GiB)",
        bandwidth: "~6.0 GB/s/칩 (~24 GB/s 합산)",
        role: "WC write_dram 업로드(4.5-5.5 GB/s/칩) + 디바이스 주도 noc_write_wide_bulk 핀드 DMA 출력(BAR4 CPU 읽기 금지)"
      },
      {
        subsystem: "2x Blackhole P300c",
        topology: "Board 0 (BH0+BH1) + Board 1 (BH2+BH3), 수랭 일체형, AICLK 1,350 MHz",
        bandwidth: "1,300-1,500 W 피크 (1,600 W PSU)",
        role: "가상 1-GPU(BH_VRAM_GIB=140) 대칭 TP=4 추상화, 락프리 스핀 배리어 4칩 동시 구동"
      },
      {
        subsystem: "Tensix & RISC-V 어레이",
        topology: "480 Tensix 타일 (120/칩) x 5 Baby RISC-V (총 2,400 RISC-V) + FPU/SFPU",
        bandwidth: "~331.6 TFLOPS FPU (4칩)",
        role: "5코어 1-사이클 TCM-LUT 실시간 TQ1_75 언팩, Direct-in-Dst MVMUL, 36타일 분산 SFPU 클램프 SwiGLU"
      },
      {
        subsystem: "L1 SRAM & Dual NoC",
        topology: "타일당 1.5 MiB L1 SRAM (칩당 180 MiB, 4칩 720 MiB) + Dual 2D Torus NoC",
        bandwidth: "SW 관리 스크래치패드 (캐시 없음)",
        role: "NoC0 2D 멀티캐스트, M7a 448 KiB 슈퍼웨이브, M8d-v2 896 KiB 3-배치 스트리밍 Dense(-33.8%)"
      },
      {
        subsystem: "400G 이더넷 링",
        topology: "링 0-1-2-3-0 (8링크 / 16 활성 포트: PCB 0-1, 2-3 + 외부 QSFP 0-3, 1-2)",
        bandwidth: "787 GB/s 합산 (0.62 us / 1 KB)",
        role: "물리 백본 탑재; 호스트 어텐션 구조에서는 OCP 가드로 대기(PCIe + AVX-512 AR 0.2% 채택)"
      },
      {
        subsystem: "GDDR6 Memory Castle",
        topology: "4x 32 GiB (32채널 x 4,080 MiB = 127.50 GiB 가용), 16 GT/s",
        bandwidth: "2,048 GB/s 피크 / 9.87 TB/s BFP2_b 유효",
        role: "전문가 15,744개 100% 상주(HOT 2,828 BFP2_b + COLD 12,916 TQ1_75) + Dense BFP4_b + Prefill 스크래치"
      }
    ],

    milestones: [
      {
        stage: "실패 0 (동적 BAR4 + 72t 스핀)",
        architecture: "BH_DS4_ACCEL=1 동적 승격 + libgomp 72스레드 Active Spin",
        decode: "0.92 - 3.36 tok/s",
        ttft1k: "n/a",
        residency: "동적 (미스 스톨)",
        verdict: "콜드 미스당 18 ms BAR4 업로드 + 8코어 72스레드 스핀 스래싱 -> CPU보다 느림",
        rowClass: "ds-fail-row"
      },
      {
        stage: "Stage 1 (CPU 기준선)",
        architecture: "순수 AMD Ryzen 7 9700X AVX-512 (8C/16T, 8K)",
        decode: "3.49 / 3.49 tok/s",
        ttft1k: "n/a",
        residency: "0% (0 / 15,744)",
        verdict: "DDR5 실측 읽기 45.3 GB/s 대역폭 한계 (기준선 1.00x)"
      },
      {
        stage: "Stage 2A (Hybrid Split)",
        architecture: "ACCEL=2: 40L Dense + LM Head 4칩 BFP8_b, Sparse CPU Passive",
        decode: "6.25 / 6.25 tok/s",
        ttft1k: "n/a",
        residency: "0% 라우팅 (Dense만)",
        verdict: "LM Head 5.8배 가속(+79%), 그러나 CPU 희소 전문가 레인이 6.25 tok/s 상한"
      },
      {
        stage: "Stage 2B (Preload + DSpark)",
        architecture: "BFP4_b Dense + 전문가 10,771개 BFP2_b 사전적재 + DSpark-3",
        decode: "12.93 / 14.67 tok/s",
        ttft1k: "1.22-1.94 s (단문)",
        residency: "68.4% (10,771)",
        verdict: "칩별 비대칭 27.3/24.4/24.3/24.4 GiB 배치로 10.74 s win_cpu 스톨 제거(3.70배)"
      },
      {
        stage: "Stage 3 (100% GDDR6 PP=4)",
        architecture: "2계층 HOT BFP2_b(2,978) + COLD TQ1_75(12,766), PP=4",
        decode: "14.85 / 18.03 tok/s",
        ttft1k: "143.09 s",
        residency: "100% (15,744)",
        verdict: "100% GDDR6 상주 최초 달성, 그러나 PP=4 75% 파이프라인 버블 + CPU 프리필 병목"
      },
      {
        stage: "Wave 1-3 TP=4 (M1 -> M6)",
        architecture: "가상 1-GPU 대칭 TP=4 + Zipf + 120타일 K-split + Direct-in-Dst",
        decode: "39.65 -> 70.41 / 90.19",
        ttft1k: "14.46 -> 7.11 s",
        residency: "100% (15,744)",
        verdict: "버블 0% 전환으로 급상승; EXPERT_BATCH 86%가 PCIe+NoC I/O 병목임을 규명"
      },
      {
        stage: "Stage 4 (TP=4 M7.2 Wave 4C)",
        architecture: "480타일 5코어 NCRISC, 2D NoC0 mcast, 36타일 SFPU SwiGLU, L2 오버랩",
        decode: "85.10 / 112.47 tok/s",
        ttft1k: "4.85 s",
        residency: "100% (15,744)",
        verdict: "PP=4 대비 디코드 5.73배, 1K TTFT 29.5배 단축 (0/480 카나리아, 8K)"
      },
      {
        stage: "Stage 5 (M8.2-v3 + Wave 5B)",
        architecture: "M8d-v2 896 KiB 스트리밍 Dense, L3-hot wo_a+wo_b, IntervalSet, 256K + Vision",
        decode: "116.66 / 153.43 tok/s",
        ttft1k: "3.59 s",
        residency: "100% (127.40 GiB)",
        verdict: "최종 배포판: CPU 대비 33.43배, PP=4 대비 7.86배 (LiteLLM 119.54 / 157.40), 256K 7/7 + 28/28 E2E",
        rowClass: "ds-highlight-row"
      }
    ],

    autopsies: [
      {
        phase: "부검 1 · 초기 가속 퇴행",
        stack: "BH-IQ3 SW Dequant / BAR4 Dynamic / 72t Spin",
        delta: "0.92 -> 12.93 tok/s",
        title: "BRISC 소프트웨어 디퀀트 참패와 동적 BAR4 승격 + 72스레드 스핀 붕괴",
        summary:
          "첫 가속기 연동 시도에서 순수 CPU(3.49 tok/s)보다 3.8배 느린 0.92 tok/s까지 추락하며 소프트웨어 디퀀트와 동적 캐시 승격의 물리적 한계를 확인했습니다.",
        symptom:
          "BH_DS4_ACCEL=1로 동적 전문가 승격과 72스레드 Active Spin을 켜자 디코드가 0.92-3.36 tok/s로 급락했습니다. 초기 BRISC 소프트웨어 LUT 기반 BH-IQ3(3.75 bpw)도 칩당 실효 대역폭이 84.6 GB/s에 그쳤습니다.",
        rootCause:
          "15,360개 희소 전문가가 매 토큰 콜드 미스를 내며 18 ms짜리 BAR4 업로드 스톨을 연쇄적으로 일으켰고, 8개 물리 코어에서 libgomp 72스레드가 스핀 락 경합을 벌였습니다. 또한 BRISC 소프트웨어 디퀀트(19.8 GB/s raw / 84.6 GB/s 유효 BF16)는 하드웨어 네이티브 BFP4_b(1,325 GB/s, 15.6배)와 BFP2_b(2,469 GB/s, 29.0배)와 성능 격차가 컸습니다.",
        rejected:
          "BRISC 소프트웨어 BH-IQ3(3.75 bpw), 동적 BAR4 전문가 승격(ACCEL=1), 균일 칩당 27 GiB 할당(칩 1-3에서 전문가 560+개 넘침으로 10.74 s 직렬 win_cpu 스톨 유발).",
        breakthrough:
          "100% 정적 사전적재 + Zipf 빈도 2계층(HOT 하드웨어 BFP2_b 55.4 us + 5코어 RISC-V COLD BH-TQ1_75 1.75 bpw)과 Passive OpenMP 분리 피닝으로 전환해 전문가 15,744개 전량을 GDDR6에 상주시켰습니다(CPU 레인 0%)."
      },
      {
        phase: "부검 2 · PP=4 버블과 정렬 한계",
        stack: "PP=4 (14.85 tok/s) -> Virtual 1-GPU TP=4 (85.10 tok/s)",
        delta: "디코드 5.73배 / 1K TTFT 29.5배 단축",
        title: "100% GDDR6 상주 후에도 14.85 tok/s에 갇힌 PP=4 버블과 GGUF 256-블록 제약",
        summary:
          "전문가 15,744개 전체를 128 GiB GDDR6에 올리고도 디코드가 14.85 tok/s, 1K TTFT가 143.09 s에 멈춘 원인을 규명하고 가상 1-GPU 대칭 TP=4로 5.73배 도약했습니다.",
        symptom:
          "Stage 3A에서 CPU 전문가 레인을 0%로 만들었음에도 디코드는 14.85 avg / 18.03 peak tok/s, 1K 콜드 TTFT는 143.09 s에 묶였고, Strata의 네이티브 --tp 4 옵션은 실행 자체가 거부되었습니다.",
        rootCause:
          "B=1 단일 스트림에서 PP=4(P=4)는 파이프라인 버블 비율 (P-1)/P = 75%로 매 순간 3칩(360 Tensix 코어)이 놀고, 청크 프리필(T>16)이 100% CPU로 떨어졌습니다. 또한 네이티브 --tp 4는 전문가 중간 차원 n_ff=2304를 4분할한 576이 GGUF IQ1_M 슈퍼블록 크기 256으로 나누어떨어지지 않아(576 % 256 = 64 != 0) 텐서 분할을 거부했습니다.",
        rejected:
          "Strata 네이티브 --tp 4 직접 구동, 단일 코어 BRISC COLD 언팩(603 us), 네이티브 스칼라 IQ1_S 언팩(689 us), PP=4 레이어 재배치.",
        breakthrough:
          "호스트가 단일 가상 GPU(BH_VRAM_GIB=140)로 인식하되 백엔드에서 16x16 타일(K-정렬 64 -> 576 = 9 x 64 나머지 0, 64B 스트립 패딩 2,016 B -> 2,048 B)로 재패킹하는 가상 1-GPU 대칭 TP=4를 구현했습니다. M7.2에서 480코어 동시 가동으로 85.10 avg / 112.47 peak tok/s, 1K TTFT 4.85 s(29.5배 단축)를 달성했습니다."
      },
      {
        phase: "부검 3 · 프리필 I/O 병목과 63K 스캔",
        stack: "Wave 3 Roofline -> M8d-v2 + IntervalSet O(log M)",
        delta: "프리필 -33.8% / 디코드 +32%",
        title: "EXPERT_BATCH 86% PCIe+NoC I/O 병목과 63,000노드 캐시 선형 스캔 해체",
        summary:
          "TP=4 전환 뒤 70 tok/s 대에서 잡힌 프리필 I/O 병목과 호스트 캐시 무효화 오버헤드를 896 KiB 스트리밍 콜백과 IntervalSet 자료구조로 해결해 116.66 / 153.43 tok/s를 열었습니다.",
        symptom:
          "Wave 3에서 EXPERT_BATCH_BF16 B=32가 251-269 us에 정체했고, 256K 컨텍스트와 슬롯 전환을 얹을 때 cudaMemcpy·slot_load마다 디코드 속도가 떨어졌습니다.",
        rootCause:
          "WAVE3_ROOFLINE 프로파일링 결과 실제 Tensix 연산은 35-53 us(14%)뿐이고 216 us(86%)가 토큰당 6회 반복되는 640 KiB PCIe + Tile 0 NoC I/O였습니다. 호스트에서는 가중치 맵이 63,000개 노드를 선형 스캔하며 캐시를 무효화했고, wo_a -> wo_b 구간에서 슬랩당 32 MiB FP32 + 16 MiB FP16 + 16 MiB BF16 메모리 왕복이 발생했습니다.",
        rejected:
          "M5.1 B=32/64 SrcA 반복 재언팩(4-8배 손실), 호스트 측 FP32 전체 버퍼링 후 재전송, wo_b K-split(BH_DENSE_KSPLIT=1: PCIe AllReduce 4배 증가로 5.5 ms -> 10.1 ms 역행).",
        breakthrough:
          "채널당 8 MiB GDDR6 스크래치 위에서 온칩 누적하는 BH_CMD_PREFILL_MOE(T=4096: 83.93 ms/L), 풀 896 KiB 3-배치 스트리밍 Dense 콜백 M8d-v2(bh_prefill -33.8%), 4 MiB L3-hot 융합 wo_a -> BF16 -> wo_b, 그리고 63K 선형 스캔을 없앤 IntervalSet O(log M)(+32% 디코드)을 결합했습니다."
      },
      {
        phase: "부검 4 · 예상과 달라 기각한 4가지 실험",
        stack: "--experts 4 / SMT Overlap / 400G Eth / GPU Vision",
        delta: "품질 100% · 0/480 카나리아 · 비전 VRAM 0 MiB",
        title: "이론상 빨라 보였지만 실측으로 기각한 4가지 최적화 함정",
        summary:
          "속도나 스펙만 보고 적용했다가 언어 붕괴, SMT 역행, OCP 위험, 전문가 퇴거를 실측으로 확인하고 폐기한 4건의 아키텍처 의사결정 기록입니다.",
        symptom:
          "(1) --experts 4에서 한국어 응답이 중국어로 드리프트(hangul=0), (2) BH_DEC_OVERLAP=1 활성화 시 디코드가 119.4 -> 66.1 tok/s로 45% 하락, (3) 400G Eth AllReduce의 전-그리드 MoE 중첩 OCP 위험, (4) GPU 상주 비전의 GDDR6 침식.",
        rootCause:
          "(1) 라우팅 전문가를 6개에서 4개로 줄이자 다국어 경로가 무너졌습니다. (2) Ryzen 7 9700X 8 물리코어에서 OMP_WAIT_POLICY=ACTIVE(0..7)와 활성 스핀 오버랩 스레드가 SMT 실행 유닛을 두고 충돌했습니다. (3) 호스트 CPU 어텐션 구조에서 PCIe + AVX-512 AllReduce는 40층 전체 11.3 ms(0.2%)뿐입니다. (4) GDDR6가 99.92% 찬 상태에서 494 MiB 비전을 올리면 전문가 퇴거가 불가피합니다.",
        rejected:
          "--experts 4 축소, BH_DEC_OVERLAP=1 활성 스핀 오버랩, DeepSeek 호스트 어텐션 경로에서의 ERISC 400G Eth AllReduce, GDDR6 상주 비전 인코더.",
        breakthrough:
          "--experts 6 풀 품질을 지키고 BH_DEC_OVERLAP=0으로 고정했습니다. PCIe Gen4 x4 DMA + AVX-512 AllReduce(2.12 us @ B=6)를 채택해 400G Eth는 대기로 두고, Zen 5 물리코어 0..7 고정 0-VRAM CPU 비전(1.85 s TTFT, 텍스트 성능 저하 0%)으로 28/28 E2E와 0/480 카나리아를 통과했습니다."
      }
    ],

    contextScaling: [
      {
        workload: "7-프롬프트 웜 디코드 (엔진 / LiteLLM)",
        ttft: "0.20 - 0.35 s",
        prefill: "lm_head 358.7 us",
        decode: "116.66 / 153.43 (LiteLLM 119.54 / 157.40)",
        verification: "7/7 PASS (EN/KO/수학/Py/C++/추론), 0/480 스택 카나리아, 28/28 E2E PASS",
        rowClass: "ds-highlight-row"
      },
      {
        workload: "멀티턴 4K 슬롯 파킹 (3,974 -> 4,056t)",
        ttft: "콜드 11.69 s -> 복원 0.24 s",
        prefill: "멀티턴 히트 0.27 s / 교차 복원 0.24 s",
        decode: "LiteLLM 0.16 - 0.62 s 복원",
        verification: "4/4 PASS, Host RAM 풀 상한 16 GiB (4슬롯 + NVMe 스필오버)"
      },
      {
        workload: "0-VRAM 고정 CPU 비전 (672x378)",
        ttft: "1.85 s (LiteLLM 1.06 s)",
        prefill: "ViT 인코드 1,021 ms",
        decode: "직후 텍스트 121.15 - 136.14 tok/s",
        verification: "PASS (OCR + 도형/색상), GDDR6 0 MiB (코어 0..7 고정), 텍스트 성능 저하 0%"
      },
      {
        workload: "1K Cold Needle (1,024t)",
        ttft: "3.59 s",
        prefill: "285.2 tok/s",
        decode: "n/a",
        verification: "PASS (4729 Hz), PP=4 1K TTFT(143.09 s) 대비 39.9배 단축"
      },
      {
        workload: "4K / 8K Cold Needle (4,096 / 8,128t)",
        ttft: "11.43 s / 18.39 s",
        prefill: "358.4 / 442.0 tok/s",
        decode: "n/a",
        verification: "PASS, Dense 점유 141.2 MiB/ch 유지"
      },
      {
        workload: "32K Cold Needle (32,768t)",
        ttft: "61.77 s",
        prefill: "530.5 tok/s",
        decode: "85.65 tok/s",
        verification: "PASS, M8d-v2 스트리밍 적용 후 1K-32K 합산 bh_prefill 71.7 s (-33.8%)"
      },
      {
        workload: "64K Cold Needle (65,536t)",
        ttft: "125.46 s",
        prefill: "522.4 tok/s",
        decode: "82.14 tok/s",
        verification: "PASS (7492 Hz), 호스트 슬롯 점유 0.07 GB"
      },
      {
        workload: "128K Cold Needle (131,072t)",
        ttft: "273.27 s",
        prefill: "479.6 tok/s",
        decode: "76.63 tok/s",
        verification: "PASS (8517 Hz), 호스트 슬롯 점유 0.13 GB"
      },
      {
        workload: "256K Cold Needle (262,104t)",
        ttft: "636.65 s",
        prefill: "411.7 tok/s",
        decode: "62.99 tok/s",
        verification: "7/7 Needle PASS (9643 Hz), 슬롯 0.25 GB, 잔여 RAM 101.86 GiB (스왑 0.01 GiB)",
        rowClass: "ds-highlight-row"
      }
    ],

    kernels: [
      {
        title: "GSQ-RCO (IQ1_M) 비균일 비트 패킹 & L1 SRAM 온칩 언팩",
        formula:
          "120 전문가 텐서 (90 IQ1_S + 6 IQ1_M + 19 IQ2_XXS + 1 IQ2_XS + 4 IQ2_S): 평균 1.75 bpw, 원본 대비 100.2% 회복 (AIME25 99.17 / GPQA 91.58 / LCB v6 91.24)",
        explanation:
          "균일 초저비트 양자화는 민감한 라우터와 핵심 전문가를 망가뜨립니다. ISTA-DASLab의 GSQ-RCO는 중요도 기반 최적화로 551.9B 백본을 112.73 GiB로 압축하면서도 품질을 100.2% 지켰습니다. QB2에서는 이를 64B 정렬 BH-TQ1_75(56 B/타일, 2,048 B 스트립)로 재패킹해 1.5 MiB L1 SRAM에 올린 뒤, 타일당 5개 RISC-V 코어가 2,932 B 1-사이클 TCM-LUT로 FPU 행렬곱 뒤에 숨겨 실시간 언팩합니다.",
        citations: [
          { label: "GSQ (arXiv:2604.18556)", url: "https://arxiv.org/abs/2604.18556" },
          { label: "RCO (arXiv:2605.00649)", url: "https://arxiv.org/abs/2605.00649" },
          {
            label: "ISTA-DASLab 모델 카드",
            url: "https://huggingface.co/ISTA-DASLab/DeepSeek-V4.1-Flash-1214-GSQ-RCO-GGUF"
          }
        ]
      },
      {
        title: "네이티브 Tensix BFP2_b / BFP4_b vs SW 디퀀트 대역폭 수학",
        formula:
          "실측 칩당 유효 BF16: SW BH-IQ3 84.6 GB/s vs HW BFP4_b 1,325 GB/s (15.6x) vs HW BFP2_b 2,469 GB/s (29.0x, 4칩 9.87 TB/s)",
        explanation:
          "단일 스트림 디코드는 매 토큰 활성 가중치 전체를 읽는 메모리 대역폭 지배 연산입니다. Blackhole FPU는 공유 지수 블록 부동소수점(BFP4_b, BFP2_b)을 언패커 하드웨어에서 사이클 손실 없이 바로 공급받습니다. Dense는 BFP4_b(4.41 GiB)에, Zipf 상위 최빈도 전문가 2,828개는 BFP2_b(29.13 GiB, 55.4 us)에 배치해 4칩 2,048 GB/s 물리 대역폭을 유효 9.87 TB/s BF16 처리량으로 끌어올렸습니다.",
        citations: [
          { label: "TT-Metalium (tt-metal)", url: "https://github.com/tenstorrent/tt-metal" },
          {
            label: "QB2 평가 기록",
            url: "https://huggingface.co/yunsooJ/DeepSeek-V4.1-Flash-1214-GSQ-RCO-QB2"
          }
        ]
      },
      {
        title: "MLA -> CED + CSA2 + FP4 KV 초압축 수학 (256K = 0.25 GB)",
        formula:
          "표준 40L MHA BF16 (1.25 MiB/tok, 256K = 320 GiB) -> 40L MLA (~11.25 GiB) -> CED+CSA2+FP4 (~890 B/tok, 256K = 0.25 GB, >1,300x 압축)",
        explanation:
          "DeepSeek-V2/V3의 MLA는 저랭크 잠재 벡터(512)와 분리 RoPE 키(64) 합계 576원소만 저장해 KV를 93-96% 줄였습니다. DeepSeek-V4.1-Flash는 20L Causal Encoder -> 20L Decoder 간 KV 재사용과 CSA2 희소 인덱싱, FP4 KV 양자화를 결합해 토큰당 글로벌 KV를 약 890 B까지 낮췄습니다. 덕분에 256K 전체 컨텍스트 슬롯이 0.25 GB에 불과해 Host DDR5 Slot-Parking에서 0.24-0.27 s 만에 복원됩니다.",
        citations: [
          { label: "DeepSeek-V4.1-Flash (arXiv:2609.19969)", url: "https://arxiv.org/abs/2609.19969" },
          { label: "DeepSeek-V2 MLA (arXiv:2405.04434)", url: "https://arxiv.org/abs/2405.04434" }
        ]
      },
      {
        title: "Engram 호스트-RAM 조건부 메모리 vs MoE 라우팅 역할 분리",
        formula:
          "748.5B = 551.9B MoE 백본 (15,360 전문가 -> 127.40 GiB GDDR6) + 196.6B Engram (2 테이블 -> 103.00 GiB Host DDR5 mmap, GDDR6 0 MiB)",
        explanation:
          "MoE 라우팅 전문가는 매 토큰 6개 행렬곱을 고속 GDDR6에서 읽어야 하지만, Engram 조건부 메모리는 레이어 1과 14에서 토큰 n-gram 해시로 단 1행만 꺼내 쓰는 희소 룩업 테이블입니다. 행렬곱 대역폭이 필요 없는 196.6B 파라미터(IQ4_NL 103.00 GiB)를 Host DDR5 mmap에 격리해 128 GiB GDDR6 안에 748.5B 초거대 모델을 수용했습니다.",
        citations: [
          { label: "DeepSeek-V4.1-Flash (arXiv:2609.19969)", url: "https://arxiv.org/abs/2609.19969" },
          { label: "Strata 추론 프레임워크", url: "https://github.com/Niko1221/Strata" }
        ]
      },
      {
        title: "DSpark-3 신뢰도 스케줄 반자기회귀 투기적 디코딩",
        formula:
          "Throughput = (Effective BW / Active Bytes) x Accepted Tokens | 3층 384 전문가 통합 풀(BH_DSPARK_BH=1) + Markov Q8_0 헤드 -> DSPARK_T6_25E = 464.6 us",
        explanation:
          "순수 병렬 드래프터는 뒤쪽 토큰으로 갈수록 의존성이 끊어져 수락률이 급락합니다. DSpark-3는 경량 Markov 순차 헤드(129280x256)와 신뢰도 예측기(conf_proj)로 검증 길이를 동적으로 조절합니다. QB2에서는 3개 드래프트 층의 전문가 384개(7.92 GiB)를 메인 15,360개와 같은 4칩 GDDR6 풀에 통합해 6토큰 검증 패스를 464.6 us까지 단축했습니다.",
        citations: [
          { label: "DSpark (arXiv:2607.05147)", url: "https://arxiv.org/abs/2607.05147" },
          {
            label: "QB2 평가 기록",
            url: "https://huggingface.co/yunsooJ/DeepSeek-V4.1-Flash-1214-GSQ-RCO-QB2"
          }
        ]
      },
      {
        title: "Wave 5B: IntervalSet O(log M), Slot-Parking & 0-VRAM 비전",
        formula:
          "63K 노드 선형 스캔 -> IntervalSet O(log M) (+32% 디코드) | 4슬롯 / 16 GiB RAM 풀 (0.24 s 복원) | CPU 코어 0..7 비전 (1.85 s TTFT, GDDR6 0 MiB)",
        explanation:
          "GDDR6가 127.40 / 127.50 GiB(99.92%)까지 찬 상태에서는 단 1 MiB만 넘쳐도 전문가 퇴거로 속도가 무너집니다. Wave 5B는 슬롯 복원 시 캐시 무효화를 IntervalSet O(log M)으로 교체해 디코드를 32% 끌어올렸고, mmproj-Q8_0(494 MiB)을 Zen 5 물리코어 0..7에 고정해 이미지 TTFT 1.85 s와 텍스트 성능 저하 0%를 함께 달성했습니다.",
        citations: [
          {
            label: "yunsooJ/DeepSeek-V4.1-Flash-1214-GSQ-RCO-QB2",
            url: "https://huggingface.co/yunsooJ/DeepSeek-V4.1-Flash-1214-GSQ-RCO-QB2"
          },
          { label: "Strata", url: "https://github.com/Niko1221/Strata" }
        ]
      }
    ],

    industryComparison: [
      {
        platform: "Tenstorrent QuietBox 2 (2x Blackhole P300c)",
        memory: "128 GiB GDDR6 (4x 32 GiB) + 256 GB DDR5 (수랭 타워, $9,999 공식 MSRP)",
        bandwidth: "2,048 GB/s (BFP2_b 유효 9.87 TB/s)",
        strategy:
          "단일 워크스테이션 100% GDDR6 상주(전문가 15,744개) + DDR5 Engram(103 GiB) + 256K + 116.66 avg / 153.43 peak tok/s 실측 완료.",
        sourceLabel: "Tenstorrent 공식",
        sourceUrl: "https://tenstorrent.com/hardware/tt-quietbox",
        rowClass: "ds-highlight-row"
      },
      {
        platform: "NVIDIA H100 SXM5 (단일 / 8x 노드)",
        memory: "80 GB HBM3 / GPU (8x HGX 640 GB, ~10 kW 랙, 수십만 달러 추정)",
        bandwidth: "3,350 GB/s / GPU",
        strategy:
          "단일 H100(80 GB)은 IQ1_M 123 GiB 백본 단독 상주 불가(최소 2장 필요). 8x H100이면 원본 FP8/FP4 무압축이 가능하나 전력·비용이 20-30배 이상.",
        sourceLabel: "NVIDIA H100",
        sourceUrl: "https://www.nvidia.com/en-us/data-center/h100/"
      },
      {
        platform: "NVIDIA H200 SXM (단일)",
        memory: "141 GB HBM3e (700 W SXM 데이터센터 전용, ~$30k-$40k+ 추정)",
        bandwidth: "4,800 GB/s",
        strategy:
          "단일 H200에 IQ1_M 123 GiB 상주 가능(업스트림 ISTA-DASLab 1-2x H200 검증). 단, 일반 데스크톱·워크스테이션 설치는 불가.",
        sourceLabel: "NVIDIA H200",
        sourceUrl: "https://www.nvidia.com/en-us/data-center/h200/"
      },
      {
        platform: "NVIDIA B200 SXM (단일)",
        memory: "180-192 GB HBM3e (1,000 W 데이터센터 액랭 인프라 전용)",
        bandwidth: "8,000 GB/s",
        strategy:
          "압도적 대역폭과 FP4 네이티브 성능이나 데이터센터 랙 전용. QB2는 1/10 이하 예산과 일반 워크스테이션 폼팩터로 100+ tok/s 진입.",
        sourceLabel: "NVIDIA Blackwell",
        sourceUrl: "https://www.nvidia.com/en-us/data-center/technologies/blackwell-architecture/"
      },
      {
        platform: "NVIDIA GeForce RTX 5090 (단일)",
        memory: "32 GB GDDR7 (512-bit, 575 W TBP, ~$1,999+ 카드 단독)",
        bandwidth: "1,792 GB/s",
        strategy:
          "단일 GPU 대역폭은 최상급이나 32 GB 용량 벽으로 123 GiB 백본의 약 74%를 호스트 RAM/PCIe로 넘겨야 해 PCIe 병목이 발생.",
        sourceLabel: "NVIDIA RTX 5090",
        sourceUrl: "https://www.nvidia.com/en-us/geforce/graphics-cards/50-series/rtx-5090/"
      },
      {
        platform: "NVIDIA DGX Spark (GB10)",
        memory: "128 GB 일관성 통합 LPDDR5x (256-bit, 초소형 데스크톱)",
        bandwidth: "273 GB/s",
        strategy:
          "통합 128 GB 한계로 123 GiB 백본과 103 GiB Engram 동시 RAM 상주 불가(SSD 페이징 필수). 대역폭은 QB2의 1/7.5.",
        sourceLabel: "NVIDIA DGX Spark",
        sourceUrl: "https://www.nvidia.com/en-us/products/workstations/dgx-spark/"
      },
      {
        platform: "Apple Mac Studio (M3 Ultra, 512 GB)",
        memory: "최대 512 GB 통합 LPDDR5 (저소음 데스크톱, ~$9,499+ 추정)",
        bandwidth: "819 GB/s",
        strategy:
          "512 GB 통합 메모리에 백본과 Engram 모두 상주 가능. 단, 대역폭이 QB2(2,048 GB/s)의 40%이며 하드웨어 BFP2_b 가속 부재.",
        sourceLabel: "Apple Mac Studio",
        sourceUrl: "https://www.apple.com/mac-studio/"
      }
    ],

    references: [
      {
        label: "yunsooJ/DeepSeek-V4.1-Flash-1214-GSQ-RCO-QB2 (Apache-2.0 패키지, DESIGN_TP4.md, bench_tp4_m8_wave5.json)",
        url: "https://huggingface.co/yunsooJ/DeepSeek-V4.1-Flash-1214-GSQ-RCO-QB2"
      },
      {
        label: "ISTA-DASLab/DeepSeek-V4.1-Flash-1214-GSQ-RCO-GGUF (업스트림 1.75 bpw 모델 카드 및 벤치마크)",
        url: "https://huggingface.co/ISTA-DASLab/DeepSeek-V4.1-Flash-1214-GSQ-RCO-GGUF"
      },
      {
        label: "DeepSeek-V4.1-Flash 아키텍처 논문: CED, CSA2, FP4 KV (arXiv:2609.19969)",
        url: "https://arxiv.org/abs/2609.19969"
      },
      {
        label: "DSpark 신뢰도 스케줄 반자기회귀 투기적 디코딩 (arXiv:2607.05147)",
        url: "https://arxiv.org/abs/2607.05147"
      },
      {
        label: "GSQ: Gumbel-Softmax Quantization (arXiv:2604.18556)",
        url: "https://arxiv.org/abs/2604.18556"
      },
      {
        label: "RCO: Riemannian Constrained Optimization (arXiv:2605.00649)",
        url: "https://arxiv.org/abs/2605.00649"
      },
      {
        label: "DeepSeek-V2 Multi-Head Latent Attention 원논문 (arXiv:2405.04434)",
        url: "https://arxiv.org/abs/2405.04434"
      },
      {
        label: "Strata 호스트 추론 프레임워크 (Niko1221/Strata)",
        url: "https://github.com/Niko1221/Strata"
      },
      {
        label: "Tenstorrent QuietBox 2 하드웨어 개요",
        url: "https://tenstorrent.com/hardware/tt-quietbox"
      },
      {
        label: "TT-Metalium 공식 저장소 (tenstorrent/tt-metal)",
        url: "https://github.com/tenstorrent/tt-metal"
      },
      {
        label: "AMD Ryzen 7 9700X 공식 제원",
        url: "https://www.amd.com/en/products/processors/desktops/ryzen/9000-series/amd-ryzen-7-9700x.html"
      },
      {
        label: "NVIDIA H100 / H200 / Blackwell / RTX 5090 / DGX Spark 및 Apple Mac Studio 공식 사양",
        url: "https://www.nvidia.com/en-us/data-center/h200/"
      }
    ]
  }
};
