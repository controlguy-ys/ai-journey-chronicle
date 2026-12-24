/* DeepSeek-V4.1-Flash on Tenstorrent QuietBox 2 Interactive Hardware-Mapping Simulator
 * Standalone vanilla ES5/ES6 bilingual (EN default / KO) canvas engine (zero external libraries).
 * Exposes window.initDeepSeekHardwareSim(containerEl, data, { lang }).
 */
(function () {
  "use strict";

  var LOGICAL_W = 900;
  var LOGICAL_H = 624;

  // Architectural Hardware-Lab Editorial Palette (matte obsidian and signal cobalt)
  var PALETTE = {
    obsidian: "#0C1117",
    obsidianSoft: "#151D27",
    surfaceDeep: "#111822",
    lineDark: "#263242",
    lineBright: "#384B63",
    ink: "#F2F5F9",
    inkMuted: "#B6C3D4",
    inkDim: "#7D8FA6",
    cobalt: "#639BFF",
    cobaltDeep: "#1A56DB",
    cobaltFill: "rgba(99, 155, 255, 0.16)",
    cobaltGlow: "rgba(99, 155, 255, 0.34)",
    vermilion: "#B8421E",
    vermilionBright: "#E05D34",
    vermilionFill: "rgba(184, 66, 30, 0.20)",
    tileIdle: "#1C2634",
    slateMid: "#3A4B61",
    slateBar: "#4B5D73",
    coldBar: "#1E40AF",
    hotBar: "#639BFF",
    denseBar: "#64748B",
    engramBar: "#334155",
    tealAccent: "#38BDF8"
  };

  var FONT_SANS = '"Pretendard Variable", Pretendard, "Noto Sans KR", "Malgun Gothic", -apple-system, sans-serif';
  var FONT_DISPLAY = '"Space Grotesk", "Pretendard Variable", Pretendard, sans-serif';

  // Bilingual UI & Canvas chrome strings (strictly zero Hangul in EN mode)
  var UI_BY_LANG = {
    en: {
      stageTabsAria: "Hardware mapping evolution stages",
      flowTabsAria: "Workload data flows",
      speedGroupAria: "Playback speed",
      canvasAria: "Interactive hardware-mapping simulation of Tenstorrent QuietBox 2 with four Blackhole P300c chips",
      blockNavAria: "Hardware block selector",
      play: "Play",
      pause: "Pause",
      step: "+1 Step",
      telemetry: {
        throughput: "Decode (avg / peak)",
        cores: "Active Tensix cores",
        gddr: "GDDR6 expert residency",
        pcie: "PCIe DMA state",
        bottleneck: "Bottleneck diagnosis"
      },
      inspector: {
        stageRole: "Active stage behavior",
        workload: "Selected workload path",
        specs: "Verified hardware specs",
        memoryMath: "Memory and interconnect math",
        bottleneck: "Bottleneck and rationale"
      },
      canvas: {
        cpuTitle: "Host CPU · Ryzen 7 9700X (Zen 5)",
        cpuSubCpu: "8C/16T AVX-512 solo inference (45.3 GB/s wall)",
        cpuSubHybrid: "Sparse MoE CPU lane + BAR4 stall risk",
        cpuSubPp4: "Chunk prefill (T>16) on CPU · 1K TTFT 143.09 s",
        cpuSubVision: "Pinned cores 0..7 vision encode (1,021 ms)",
        cpuSubTp4: "CSA2 attention · mHC · AVX-512 AR (2.12 us)",
        cpuAuxPin: "Pinned",

        ddrTitle: "Host DDR5-5600 RAM (249.3 GiB usable · 45.3 GB/s)",
        ddrSub: "Engram 103.0G · Runtime/KV ~43.4G · ViT 494M · 256K slot 0.25G · Free 101.86 GiB",
        ddrFreeBar: "101.86 GiB free (0.01G swap)",
        ddrSubLeft: "196.6B 1-row sparse lookup",
        ddrSubMid: "ViT 494M · 256K slot 0.25G",

        pcieTitle: "MEMORY FLOW · 4x PCIe Gen4 x4 Root-Port DMA (~6.0 GB/s/chip · ~24 GB/s)",
        pcieCpu: "Idle (CPU-only execution)",
        pcieHybrid: "BAR4 18 ms cold-miss stall (MMIO 50-150 MB/s banned)",
        pciePp4: "Serial pipeline handoff (1 chip active)",
        pcieSlot: "Host DDR5 0.24 s slot restore (low PCIe load)",
        pcieVision: "Vision embeddings only -> 4 chips (0 MiB GDDR6)",
        pcieTp4: "Zero-Copy pinned DMA + Zen 5 AVX-512 AR (11.3 ms = 0.2%)",

        ethBadge: "400G ETH · 787 GB/s (OCP standby)",
        l1M82: "896K ping-pong",
        l1M72: "448K superwave",
        l1Active: "5-RISC-V unpack",
        l1Idle: "Standby",

        gddrTitle: "MEMORY CASTLE · 128 GiB GDDR6 (2,048 GB/s · 9.87 TB/s BFP2_b eff.)",
        gddrCpu: "0.00 / 127.50 GiB (Unused)",
        gddrHybrid: "~15 GiB Dense only · 0% routed experts",
        gddrPp4: "127.40 GiB resident · 1 chip (512 GB/s) serial",
        gddrTp4: "127.40 / 127.50 GiB (99.92%) · Vision 0 MiB",
        legCold: "COLD BH-TQ1_75 (23.40G/chip · 12,916 exp)",
        legHot: "HOT BFP2_b (7.28G/chip · 2,828 exp)",
        legDense: "Dense BFP4_b + scratch (1.16G/chip)",
        legVision: "Vision 0 MiB",
        chCpu: "8 channels idle (0 GB/s)",
        chHybrid: "Dense BFP8_b · 0 experts",
        chActive: "8ch x 4,080 MiB · 512 GB/s active",
        chBubble: "8ch resident · bubble (0 GB/s)",
        chFootCpu: "GDDR6: 0 MiB · CPU Exp: 15,744",
        chFootHybrid: "Vision: 0 MiB · CPU Exp: 15,360",
        chFootResident: "Vision: 0 MiB · CPU Exp: 0"
      }
    },
    ko: {
      stageTabsAria: "하드웨어 매핑 진화 단계",
      flowTabsAria: "워크로드 데이터 플로우",
      speedGroupAria: "재생 속도",
      canvasAria: "Tenstorrent QuietBox 2 4x Blackhole P300c 하드웨어 매핑 인터랙티브 시뮬레이션",
      blockNavAria: "하드웨어 블록 선택",
      play: "재생",
      pause: "일시정지",
      step: "+1 스텝",
      telemetry: {
        throughput: "디코드 (평균 / 피크)",
        cores: "활성 Tensix 코어",
        gddr: "GDDR6 전문가 상주",
        pcie: "PCIe DMA 상태",
        bottleneck: "병목 진단"
      },
      inspector: {
        stageRole: "현재 단계 동작",
        workload: "선택 워크로드 경로",
        specs: "검증 하드웨어 제원",
        memoryMath: "메모리 · 통신 수식",
        bottleneck: "병목 및 설계 근거"
      },
      canvas: {
        cpuTitle: "Host CPU · Ryzen 7 9700X (Zen 5)",
        cpuSubCpu: "8C/16T AVX-512 단독 추론 (45.3 GB/s 한계)",
        cpuSubHybrid: "희소 MoE CPU 레인 + BAR4 스톨 위험",
        cpuSubPp4: "청크 프리필(T>16) CPU 병목 · 1K TTFT 143.09 s",
        cpuSubVision: "물리코어 0..7 고정 비전 인코딩 (1,021 ms)",
        cpuSubTp4: "CSA2 어텐션 · mHC · AVX-512 AR (2.12 us)",
        cpuAuxPin: "분리피닝",

        ddrTitle: "Host DDR5-5600 RAM (249.3 GiB 가용 · 실측 45.3 GB/s)",
        ddrSub: "Engram 103.0G · 런타임/KV ~43.4G · 비전 494M · 256K 슬롯 0.25G · 여유 101.86 GiB",
        ddrFreeBar: "여유 101.86 GiB (swap 0.01G)",
        ddrSubLeft: "196.6B 1행 희소 조회",
        ddrSubMid: "ViT 494M · 256K 슬롯 0.25G",

        pcieTitle: "MEMORY FLOW · 4x 독립 PCIe Gen4 x4 루트 포트 DMA (~6.0 GB/s/칩 · ~24 GB/s)",
        pcieCpu: "유휴 (CPU 단독 실행)",
        pcieHybrid: "BAR4 18 ms 콜드 미스 경고 (MMIO 50-150 MB/s 금지)",
        pciePp4: "직렬 파이프라인 전달 (1칩 활성)",
        pcieSlot: "Host DDR5 0.24 s 슬롯 복원 (PCIe 최소 부하)",
        pcieVision: "비전 임베딩만 4칩 주입 (GDDR6 0 MiB)",
        pcieTp4: "Zero-Copy 핀드 DMA + AVX-512 4-way AR (11.3 ms = 0.2%)",

        ethBadge: "400G ETH · 787 GB/s (OCP 대기)",
        l1M82: "896K 3-배치 핑퐁",
        l1M72: "448K 슈퍼웨이브",
        l1Active: "5-RISC-V 언팩",
        l1Idle: "대기",

        gddrTitle: "MEMORY CASTLE · 128 GiB GDDR6 (2,048 GB/s · BFP2_b 유효 9.87 TB/s)",
        gddrCpu: "0.00 / 127.50 GiB (미사용)",
        gddrHybrid: "~15 GiB Dense만 적재 · 라우팅 전문가 0%",
        gddrPp4: "127.40 GiB 상주 · 1칩(512 GB/s) 순차 읽기",
        gddrTp4: "127.40 / 127.50 GiB (99.92%) · 비전 0 MiB",
        legCold: "COLD BH-TQ1_75 (23.40G/칩 · 12,916 exp)",
        legHot: "HOT BFP2_b (7.28G/칩 · 2,828 exp)",
        legDense: "Dense BFP4_b + 스크래치 (1.16G/칩)",
        legVision: "비전 VRAM 0 MiB",
        chCpu: "8채널 대기 (0 GB/s)",
        chHybrid: "Dense BFP8_b · 전문가 0개",
        chActive: "8ch x 4,080 MiB · 512 GB/s 활성",
        chBubble: "8ch 상주 · 버블 대기 (0 GB/s)",
        chFootCpu: "GDDR6: 0 MiB · CPU Exp: 15,744",
        chFootHybrid: "비전: 0 MiB · CPU Exp: 15,360",
        chFootResident: "비전: 0 MiB · CPU Exp: 0"
      }
    }
  };

  // Built-in bilingual fallback dataset (mirrors data/deepseek-qb2-data.js)
  var DEFAULT_DATA_BY_LANG = {
    en: {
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
          summary: "All four Blackhole chips stay idle. Ryzen 7 9700X reads 748.5B weights from DDR5 at 3.49 tok/s."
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
          summary: "40L Dense and LM Head run on 4 chips in BFP8_b (5.8x faster LM Head), reaching 6.25 tok/s."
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
          summary: "HOT BFP2_b (2,978) + COLD BH-TQ1_75 (12,766) hit 100% GDDR6 residency, leaving 3 chips idle at B=1."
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
          summary: "Virtual 1-GPU symmetric TP=4 with 5-core NCRISC + 2D NoC0 mcast + 36-tile SFPU reaches 85.10 tok/s."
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
          summary: "896 KiB streaming Dense (-33.8%), L3-hot wo_a+wo_b, IntervalSet (+32%), 256K 7/7 Needle, 0.24 s restore, 0-VRAM Vision."
        }
      ],
      workloads: [
        {
          id: "decode",
          label: "Autoregressive decode + DSpark-3 verify",
          shortLabel: "Decode + DSpark-3",
          metric: "116.66 avg / 153.43 peak tok/s (T=6 464.6 us)",
          pathNote: "GDDR6 -> NoC0 mcast -> 1.5 MiB L1 (5-RISC-V unpack) -> FPU/SFPU -> 4x PCIe Gen4 x4 DMA -> Zen 5 AVX-512 AR (2.12 us)"
        },
        {
          id: "engram",
          label: "Engram conditional memory Host-RAM lookup",
          shortLabel: "Engram DDR5",
          metric: "103.00 GiB DDR5 mmap / 0 MiB GDDR6",
          pathNote: "Zen 5 n-gram hash -> Host DDR5 (196.6B IQ4_NL, 1 sparse row/tok) -> layers 1 & 14 engram_kv 4-chip merge"
        },
        {
          id: "slot",
          label: "256K context Slot-Cache restore",
          shortLabel: "256K Slot Restore",
          metric: "4K restore 0.24-0.27 s / 256K slot 0.25 GB",
          pathNote: "Host DDR5 Slot-Parking (16 GiB cap) -> IntervalSet O(log M) invalidation -> active CSA2+FP4 KV restore (101.86 GiB free)"
        },
        {
          id: "vision",
          label: "0-VRAM Zen 5 pinned CPU Vision",
          shortLabel: "0-VRAM CPU Vision",
          metric: "ViT 1,021 ms / image TTFT 1.85 s / 0 MiB GDDR6",
          pathNote: "672x378 image -> DDR5 mmproj-Q8_0 (494 MiB) -> Zen 5 cores 0..7 -> vision embeddings injected into 4-chip TP=4"
        }
      ],
      components: {
        cpu: {
          title: "Zen 5 Host CPU (Ryzen 7 9700X)",
          shortLabel: "Host CPU",
          role: "Orchestration · CSA2 attention · mHC · AVX-512 AllReduce · 0-VRAM Vision",
          specs: "8C/16T (up to 5.58 GHz), 32 MiB L3, full AVX-512 (BF16/VNNI), CPUs 0..7 OpenMP / 11 PipeWorker / 12 AsyncReducer / 13..15 Chip 1..3.",
          memoryMath: "4 MiB L3-hot fused wo_a -> BF16 -> wo_b (removes 64 MiB DRAM bounce); sparse_attn_finish 91.6% peak vdpbf16ps.",
          stageRoles: {
            cpu: "Runs all 748.5B layers solo on AVX-512, capped at 3.49 tok/s by 45.3 GB/s DDR5.",
            hybrid: "Runs sparse MoE experts on Passive OpenMP (6.25 tok/s ceiling).",
            pp4: "Handles attention and 100% CPU chunk prefill (T>16), driving 1K TTFT to 143.09 s.",
            tp4_m72: "Isolated 16-CPU pinning for CSA2 attention, mHC, and 4-way AVX-512 AllReduce.",
            tp4_m82: "Adds L3-hot wo_a+wo_b, IntervalSet (+32%), and core 0..7 0-VRAM Vision (1.85 s)."
          },
          bottleneck: "BH_DEC_OVERLAP=1 causes SMT sibling contention (-45%, 119.4 -> 66.1 tok/s), locked to 0."
        },
        ddr5: {
          title: "256 GB Host DDR5-5600 RAM",
          shortLabel: "Host DDR5",
          role: "103.00 GiB Engram mmap · 256K Slot-Cache pool · 0-VRAM Vision weights",
          specs: "256 GB nominal / 249.3 GiB usable, 89.6 GB/s theoretical, 45.3 GB/s measured STREAM read.",
          memoryMath: "Engram 103.00 GiB + runtime/KV/DMA/mmproj (494 MiB) ~44.4 GiB + slot pool (16 GiB cap) -> 101.86 GiB free (0.01 GiB swap).",
          stageRoles: {
            cpu: "Streams all 748.5B weights from DDR5 against the 45.3 GB/s ceiling.",
            hybrid: "Stores 15,360 routed experts and Engram for CPU sparse lane reads.",
            pp4: "Holds 103.00 GiB Engram and active KV so GDDR6 holds 100% of experts.",
            tp4_m72: "Provides Engram mmap + 40 MiB/chip pinned DMA buffers.",
            tp4_m82: "Holds 256K KV + 4-slot / 16 GiB Slot-Parking + 494 MiB Vision with 101.86 GiB free."
          },
          bottleneck: "Too narrow for dense decode, but ample for 1-row Engram lookups and 0.25 GB slot restores."
        },
        pcie: {
          title: "4x Switchless PCIe Gen4 x4 Root-Port DMA",
          shortLabel: "PCIe DMA",
          role: "Host <-> 4-chip activation streaming and 4-way partial-sum gather",
          specs: "Switchless 4x independent CPU root ports PCIe Gen4 x4 (~6.0 GB/s/chip, ~24 GB/s total), BAR4 = 32 GiB.",
          memoryMath: "Decode T=6 120 KiB -> ~20 us DMA + 2.12 us AVX-512 AR (11.3 ms/40L = 0.2%); prefill 40 MiB DMA 8.5 ms in + 6.7 ms out.",
          stageRoles: {
            cpu: "PCIe DMA lanes idle.",
            hybrid: "Dynamic BAR4 misses stalled 18 ms each; CPU BAR4 MMIO reads collapse to 50-150 MB/s.",
            pp4: "Serial stage handoff BH0 -> BH1 -> BH2 -> BH3.",
            tp4_m72: "4 parallel root ports (~24 GB/s) using device-initiated noc_write_wide_bulk writes.",
            tp4_m82: "Zero-Copy pinned DMA keeps total interconnect overhead at 0.2%."
          },
          bottleneck: "CPU BAR4 MMIO reads (50-150 MB/s) are banned; only device-initiated DMA writes are permitted."
        },
        tensix: {
          title: "4x Blackhole P300c · 480 Tensix & 2,400 RISC-V",
          shortLabel: "480 Tensix",
          role: "Symmetric TP=4 MVMUL · 5-core live TQ1_75 unpack · 36-tile SFPU SwiGLU",
          specs: "2x P300c (BH0..BH3), 1,350 MHz AICLK, 480 Tensix x 5 RISC-V = 2,400 cores, ~331.6 TFLOPS FPU.",
          memoryMath: "120-tile 5T3S K-split, DN_STEAL, 36-tile SFPU SwiGLU (~31 ns/32f), DSPARK_T6_25E = 464.6 us.",
          stageRoles: {
            cpu: "All 480 Tensix cores idle (0 / 480).",
            hybrid: "Intermittent bursts on Dense/LM Head only.",
            pp4: "120 active / 360 idle cores (75% pipeline bubble).",
            tp4_m72: "All 480 cores active in lockstep (85.10 / 112.47 tok/s).",
            tp4_m82: "480-core lockstep + DSpark-3 + streaming Dense (116.66 / 153.43 tok/s, 0/480 canary)."
          },
          bottleneck: "Symmetric TP=4 removes the 75% PP=4 idle bubble with 0/480 stack canaries."
        },
        l1noc: {
          title: "720 MiB On-Chip L1 SRAM & Dual 2D Torus NoC",
          shortLabel: "L1 / NoC",
          role: "Software-managed scratchpad · 2D NoC0 multicast · 896 KiB streaming ping-pong",
          specs: "1.5 MiB L1/tile (180 MiB/chip, 720 MiB total), no hardware cache, Dual 2D Torus NoC.",
          memoryMath: "M7a 448 KiB single superwave; M8d-v2 896 KiB 3-batch ping-pong (-33.8% bh_prefill).",
          stageRoles: {
            cpu: "On-chip L1 SRAM and NoC unused.",
            hybrid: "Limited Dense BFP8_b staging.",
            pp4: "Only 1 chip active; 540 MiB L1 across 3 chips sits idle.",
            tp4_m72: "NoC0 2D multicast + 448 KiB superwave + Direct-in-Dst.",
            tp4_m82: "M8d-v2 896 KiB 3-batch ping-pong cuts prefill Dense time by 33.8%."
          },
          bottleneck: "No hardware prefetcher; Direct-in-Dst + TTI_REPLAY eliminate M5.1 SrcA re-unpack."
        },
        eth: {
          title: "400G Ethernet Ring Fabric (0-1-2-3-0)",
          shortLabel: "400G ETH",
          role: "Physical 4-chip ring (787 GB/s · OCP standby in host-attention mode)",
          specs: "8x 400G links / 16 active ports; ERISC 0.62 us (1 KB), 49 GB/s/link, 787 GB/s total.",
          memoryMath: "PCIe + AVX-512 AllReduce is only 11.3 ms/40L (0.2%), so 400G ETH stays on OCP standby.",
          stageRoles: {
            cpu: "Physical ring on standby.",
            hybrid: "Physical ring on standby.",
            pp4: "Handoffs route via host; 400G ETH on standby.",
            tp4_m72: "Host AllReduce verified at 0.2%; 400G ETH kept on OCP standby.",
            tp4_m82: "787 GB/s ring preserved for Phase 3 on-chip attention while staying on OCP standby."
          },
          bottleneck: "Full-grid MoE + heavy 400G ETH risks OCP trip; host AllReduce (0.2%) is safer here."
        },
        gddr6: {
          title: "128 GiB GDDR6 Memory Castle (2,048 GB/s)",
          shortLabel: "GDDR6 Castle",
          role: "100% residency for 15,744 routed experts (99.92% usable)",
          specs: "4x 32 GiB (127.50 GiB usable), 512 GB/s/chip (2,048 GB/s total; 9.87 TB/s BFP2_b eff.).",
          memoryMath: "Per chip: 1.10 GiB Dense + 0.06 GiB scratch + 7.28 GiB HOT + 23.40 GiB COLD = 31.85 / 31.875 GiB (0 MiB Vision).",
          stageRoles: {
            cpu: "127.50 GiB GDDR6 unused (0%).",
            hybrid: "Dense BFP8_b only (~12%); 0% routed experts.",
            pp4: "100% expert residency, but serial PP=4 reads only 512 GB/s from 1 chip.",
            tp4_m72: "Symmetric TP=4 activates all 2,048 GB/s in parallel.",
            tp4_m82: "127.40 / 127.50 GiB (99.92%) with 8 MiB/ch scratch and 0 MiB Vision."
          },
          bottleneck: "64B NoC alignment leaves 0.27 MiB/ch headroom, requiring Vision and Engram in DDR5."
        }
      }
    },
    ko: {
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
          summary: "4칩 Blackhole 미사용. Ryzen 7 9700X가 DDR5에서 748.5B 가중치를 직접 읽어 3.49 tok/s에 정체."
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
          summary: "40L Dense와 LM Head만 4칩 BFP8_b 가속(5.8배). Passive 분할로 6.25 tok/s."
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
          bottleneck: "PP=4 75% 파이프라인 버블 · TTFT 143.09 s",
          summary: "HOT BFP2_b(2,978) + COLD BH-TQ1_75(12,766)로 100% GDDR6 상주 달성. B=1에서 3칩 유휴."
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
          bottleneck: "프리필 Dense 왕복, 63K 스캔, 8K 한계",
          summary: "4칩을 단일 가상 GPU TP=4로 통합. 5코어 NCRISC + 2D NoC0 mcast + 36타일 SFPU로 85.10 tok/s."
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
          summary: "896 KiB 스트리밍 Dense(-33.8%), L3-hot wo_a+wo_b, IntervalSet(+32%), 256K 7/7, 0.24 s 복원, 0-VRAM 비전."
        }
      ],
      workloads: [
        {
          id: "decode",
          label: "자기회귀 디코드 + DSpark-3 검증",
          shortLabel: "디코드 + DSpark-3",
          metric: "116.66 avg / 153.43 peak tok/s (T=6 464.6 us)",
          pathNote: "GDDR6 -> NoC0 mcast -> 1.5 MiB L1(5-RISC-V 언팩) -> FPU/SFPU -> 4x PCIe Gen4 x4 DMA -> Zen 5 AVX-512 AR (2.12 us)"
        },
        {
          id: "engram",
          label: "Engram 조건부 메모리 Host-RAM 조회",
          shortLabel: "Engram DDR5",
          metric: "103.00 GiB DDR5 mmap / GDDR6 0 MiB",
          pathNote: "Zen 5 n-gram 해시 -> Host DDR5 (196.6B IQ4_NL, 토큰당 1행 희소 조회) -> 레이어 1·14 engram_kv 4칩 합류"
        },
        {
          id: "slot",
          label: "256K 컨텍스트 Slot-Cache 복원",
          shortLabel: "256K 슬롯 복원",
          metric: "4K 복원 0.24-0.27 s / 256K 슬롯 0.25 GB",
          pathNote: "Host DDR5 Slot-Parking(상한 16 GiB) -> IntervalSet O(log M) 무효화 -> CSA2+FP4 활성 KV 복원 (잔여 RAM 101.86 GiB)"
        },
        {
          id: "vision",
          label: "0-VRAM Zen 5 고정 CPU 비전",
          shortLabel: "0-VRAM CPU 비전",
          metric: "ViT 1,021 ms / 이미지 TTFT 1.85 s / GDDR6 0 MiB",
          pathNote: "672x378 이미지 -> DDR5 mmproj-Q8_0 (494 MiB) -> Zen 5 물리코어 0..7 고정 실행 -> 비전 임베딩만 4칩 TP=4 주입"
        }
      ],
      components: {
        cpu: {
          title: "Zen 5 Host CPU (Ryzen 7 9700X)",
          shortLabel: "Host CPU",
          role: "오케스트레이션 · CSA2 어텐션 · mHC · AVX-512 AllReduce · 0-VRAM 비전",
          specs: "8코어/16스레드 (최대 5.58 GHz), 32 MiB 공유 L3, 풀 AVX-512, CPUs 0..7 OpenMP / 11 PipeWorker / 12 AsyncReducer / 13..15 Chip 1..3.",
          memoryMath: "4 MiB L3-hot 융합 wo_a -> BF16 -> wo_b (슬랩당 64 MiB DRAM 왕복 제거); sparse_attn_finish 91.6%.",
          stageRoles: {
            cpu: "전체 748.5B 연산을 AVX-512로 단독 처리하며 45.3 GB/s DDR5 한계에 묶여 3.49 tok/s.",
            hybrid: "희소 MoE 전문가를 Passive OpenMP로 처리(6.25 tok/s 상한).",
            pp4: "어텐션과 CPU 청크 프리필(T>16)을 맡아 1K TTFT가 143.09 s까지 지연.",
            tp4_m72: "분리 코어 피닝으로 CSA2 어텐션, mHC, 4-way AVX-512 AllReduce 수행.",
            tp4_m82: "L3-hot wo_a+wo_b + IntervalSet + 코어 0..7 고정 0-VRAM 비전(1.85 s) 병행."
          },
          bottleneck: "BH_DEC_OVERLAP=1 시 SMT 경합으로 -45%(119.4 -> 66.1 tok/s) 하락해 0으로 고정."
        },
        ddr5: {
          title: "256 GB Host DDR5-5600 RAM",
          shortLabel: "Host DDR5",
          role: "Engram 103.00 GiB 매핑 · 256K Slot-Cache 풀 · 0-VRAM 비전 가중치",
          specs: "256 GB 명목 / 249.3 GiB 가용, 이론 89.6 GB/s, 실측 45.3 GB/s.",
          memoryMath: "Engram 103.00 GiB + 런타임/KV/DMA/비전 ~44.4 GiB + 슬롯 풀(상한 16 GiB) -> 101.86 GiB 여유.",
          stageRoles: {
            cpu: "748.5B 전체 가중치를 DDR5에서 스트리밍하며 45.3 GB/s 한계에 직면.",
            hybrid: "희소 전문가 15,360개와 Engram 보관.",
            pp4: "Engram 103 GiB와 활성 KV를 맡아 GDDR6를 전문가에 양보.",
            tp4_m72: "Engram mmap + 칩당 40 MiB 핀드 DMA 버퍼 제공.",
            tp4_m82: "256K KV + 4슬롯/16 GiB 슬롯 풀 + 494 MiB 비전 유지 후 101.86 GiB 여유."
          },
          bottleneck: "45.3 GB/s는 밀집 디코드에는 좁으나 Engram 1행 조회와 0.25 GB 슬롯 복원에는 충분."
        },
        pcie: {
          title: "4x 무스위치 PCIe Gen4 x4 루트 포트 DMA",
          shortLabel: "PCIe DMA",
          role: "호스트 <-> 4칩 활성화 스트리밍 및 4-way 부분합 수집",
          specs: "무스위치 4x 독립 CPU 루트 포트 PCIe Gen4 x4 (~6.0 GB/s/칩, 합산 ~24 GB/s), BAR4=32 GiB.",
          memoryMath: "디코드 T=6 120 KiB -> ~20 us DMA + 2.12 us AVX-512 AR (11.3 ms/40L = 0.2%).",
          stageRoles: {
            cpu: "PCIe DMA 레인 유휴.",
            hybrid: "동적 BAR4 미스당 18 ms 스톨; CPU BAR4 MMIO 읽기는 50-150 MB/s로 붕괴.",
            pp4: "BH0 -> BH1 -> BH2 -> BH3 직렬 전달.",
            tp4_m72: "4포트 병렬 DMA(~24 GB/s) + 디바이스 주도 noc_write_wide_bulk 쓰기.",
            tp4_m82: "Zero-Copy 핀드 버퍼로 통신 오버헤드를 0.2%로 억제."
          },
          bottleneck: "CPU BAR4 MMIO 읽기(50-150 MB/s) 전면 금지, 디바이스 주도 DMA 쓰기만 허용."
        },
        tensix: {
          title: "4x Blackhole P300c · 480 Tensix & 2,400 RISC-V",
          shortLabel: "480 Tensix",
          role: "대칭 TP=4 행렬곱(MVMUL) · 5코어 실시간 TQ1_75 언팩 · 분산 SFPU SwiGLU",
          specs: "2x P300c (BH0..BH3), 1,350 MHz AICLK, 480 Tensix x 5 RISC-V = 2,400 코어, ~331.6 TFLOPS.",
          memoryMath: "120타일 5T3S K-split, DN_STEAL, 36타일 SFPU SwiGLU (~31 ns/32f), DSPARK_T6_25E = 464.6 us.",
          stageRoles: {
            cpu: "480 Tensix 코어 전체 유휴 (0 / 480).",
            hybrid: "Dense/LM Head 구간만 간헐 가동.",
            pp4: "매 순간 120코어 활성, 360코어(75%) 유휴.",
            tp4_m72: "480코어 동시 가동 (85.10 / 112.47 tok/s).",
            tp4_m82: "480코어 락스텝 + DSpark-3 + 스트리밍 Dense (116.66 / 153.43 tok/s, 0/480 카나리아)."
          },
          bottleneck: "대칭 TP=4로 PP=4 75% 유휴 버블 제거, 0/480 카나리아 통과."
        },
        l1noc: {
          title: "720 MiB 온칩 L1 SRAM & Dual 2D Torus NoC",
          shortLabel: "L1 / NoC",
          role: "소프트웨어 관리 스크래치패드 · 2D NoC0 멀티캐스트 · 896 KiB 스트리밍 핑퐁",
          specs: "타일당 1.5 MiB L1 (칩당 180 MiB, 4칩 720 MiB), 하드웨어 캐시 없음, Dual 2D Torus NoC.",
          memoryMath: "M7a 448 KiB 슈퍼웨이브; M8d-v2 896 KiB 3-배치 핑퐁 (-33.8% bh_prefill).",
          stageRoles: {
            cpu: "온칩 L1 SRAM 및 2D NoC 미사용.",
            hybrid: "Dense BFP8_b 타일 적재에 제한적 사용.",
            pp4: "1칩만 활성, 3칩 540 MiB L1 유휴.",
            tp4_m72: "NoC0 2D 멀티캐스트 + 448 KiB 슈퍼웨이브 + Direct-in-Dst.",
            tp4_m82: "M8d-v2 896 KiB 3-배치 핑퐁으로 프리필 Dense 33.8% 단축."
          },
          bottleneck: "하드웨어 프리페처 부재; Direct-in-Dst + TTI_REPLAY로 M5.1 SrcA 재언팩 해결."
        },
        eth: {
          title: "400G 이더넷 링 패브릭 (0-1-2-3-0)",
          shortLabel: "400G ETH",
          role: "물리 4칩 링 (787 GB/s · 호스트 어텐션 구조에서는 OCP 대기)",
          specs: "8x 400G 링크 / 16 활성 포트; ERISC 0.62 us (1 KB), 49 GB/s/link, 787 GB/s 합산.",
          memoryMath: "PCIe + AVX-512 AllReduce가 11.3 ms/40L(0.2%)뿐이라 OCP 가드로 대기.",
          stageRoles: {
            cpu: "물리 링 대기.",
            hybrid: "물리 링 대기.",
            pp4: "호스트 경유 직렬 전달, 400G ETH 대기.",
            tp4_m72: "호스트 AllReduce 0.2% 검증, 400G ETH OCP 대기.",
            tp4_m82: "Phase 3 온칩 어텐션 대비 787 GB/s 백본 보존, 현재 OCP 대기."
          },
          bottleneck: "전-그리드 MoE + 400G ETH 중첩 시 OCP 트립 위험; 호스트 AllReduce(0.2%)가 최적."
        },
        gddr6: {
          title: "128 GiB GDDR6 Memory Castle (2,048 GB/s)",
          shortLabel: "GDDR6 Castle",
          role: "전문가 15,744개 100% 상주 (99.92% 가용 점유)",
          specs: "4x 32 GiB (127.50 GiB 가용), 512 GB/s/칩 (합산 2,048 GB/s; BFP2_b 유효 9.87 TB/s).",
          memoryMath: "칩당 Dense 1.10 GiB + 스크래치 0.06 GiB + HOT 7.28 GiB + COLD 23.40 GiB = 31.85 / 31.875 GiB (비전 0 MiB).",
          stageRoles: {
            cpu: "127.50 GiB GDDR6 미사용 (0%).",
            hybrid: "Dense BFP8_b만 적재(~12%); 라우팅 전문가 0%.",
            pp4: "전문가 100% 상주, 단 직렬 실행으로 1칩 512 GB/s만 활용.",
            tp4_m72: "대칭 TP=4 배치로 4칩 2,048 GB/s 동시 스트리밍.",
            tp4_m82: "127.40 / 127.50 GiB (99.92%) + 8 MiB/ch 스크래치 + 비전 VRAM 0 MiB."
          },
          bottleneck: "64B 정렬 후 여유 0.27 MiB/ch뿐이므로 비전과 Engram은 DDR5에 격리."
        }
      }
    }
  };

  var BLOCK_ORDER = ["cpu", "ddr5", "pcie", "tensix", "l1noc", "eth", "gddr6"];

  // Logical hit regions for direct pointer click / hover on canvas
  var HIT_RECTS = {
    cpu: { x: 16, y: 14, w: 332, h: 102 },
    ddr5: { x: 368, y: 14, w: 516, h: 102 },
    pcie: { x: 16, y: 128, w: 868, h: 64 },
    eth: { x: 348, y: 204, w: 204, h: 24 },
    tensix: { x: 16, y: 202, w: 868, h: 194 },
    l1noc: { x: 16, y: 396, w: 868, h: 48 },
    gddr6: { x: 16, y: 458, w: 868, h: 152 }
  };

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = text;
    return node;
  }

  function normalizeLang(lang) {
    return String(lang || "").toLowerCase() === "ko" ? "ko" : "en";
  }

  function mergeSingleLang(defData, input) {
    if (!input || typeof input !== "object") return defData;
    var stages = defData.stages.map(function (def) {
      var found = Array.isArray(input.stages)
        ? input.stages.find(function (s) { return s && s.id === def.id; })
        : null;
      return found ? Object.assign({}, def, found) : def;
    });
    var workloads = defData.workloads.map(function (def) {
      var found = Array.isArray(input.workloads)
        ? input.workloads.find(function (w) { return w && w.id === def.id; })
        : null;
      return found ? Object.assign({}, def, found) : def;
    });
    var components = {};
    BLOCK_ORDER.forEach(function (id) {
      var def = defData.components[id];
      var found = input.components && input.components[id] ? input.components[id] : null;
      if (found) {
        components[id] = Object.assign({}, def, found, {
          stageRoles: Object.assign({}, def.stageRoles, found.stageRoles || {})
        });
      } else {
        components[id] = def;
      }
    });
    return { stages: stages, workloads: workloads, components: components };
  }

  function mergeBilingualData(externalData, initialLang) {
    if (!externalData || typeof externalData !== "object") {
      return {
        en: DEFAULT_DATA_BY_LANG.en,
        ko: DEFAULT_DATA_BY_LANG.ko
      };
    }
    if (externalData.en || externalData.ko) {
      var enSrc = externalData.en && externalData.en.simulator ? externalData.en.simulator : externalData.en;
      var koSrc = externalData.ko && externalData.ko.simulator ? externalData.ko.simulator : externalData.ko;
      return {
        en: mergeSingleLang(DEFAULT_DATA_BY_LANG.en, enSrc),
        ko: mergeSingleLang(DEFAULT_DATA_BY_LANG.ko, koSrc)
      };
    }
    // Single-language legacy input
    var lang = normalizeLang(initialLang);
    return {
      en: lang === "en" ? mergeSingleLang(DEFAULT_DATA_BY_LANG.en, externalData) : DEFAULT_DATA_BY_LANG.en,
      ko: lang === "ko" ? mergeSingleLang(DEFAULT_DATA_BY_LANG.ko, externalData) : DEFAULT_DATA_BY_LANG.ko
    };
  }

  function roundRectPath(ctx, x, y, w, h, r) {
    var radius = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.arcTo(x + w, y, x + w, y + h, radius);
    ctx.arcTo(x + w, y + h, x, y + h, radius);
    ctx.arcTo(x, y + h, x, y, radius);
    ctx.arcTo(x, y, x + w, y, radius);
    ctx.closePath();
  }

  function drawArrowHead(ctx, x, y, angle, size, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(size, 0);
    ctx.lineTo(-size * 0.7, -size * 0.58);
    ctx.lineTo(-size * 0.7, size * 0.58);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function hash01(seed) {
    var s = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
    return s - Math.floor(s);
  }

  window.initDeepSeekHardwareSim = function initDeepSeekHardwareSim(containerEl, externalData, options) {
    if (!containerEl) return null;

    var opts = options && typeof options === "object" ? options : {};
    var initialLang = normalizeLang(opts.lang || "en");
    var dataByLang = mergeBilingualData(externalData, initialLang);

    var params = new URLSearchParams(window.location.search);
    var reducedMedia = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : { matches: false };
    var isReducedMotion = params.get("reducedMotion") === "1" || Boolean(reducedMedia.matches);

    var state = {
      lang: initialLang,
      stageId: "tp4_m82",
      flowId: "decode",
      selectedBlock: "tensix",
      hoveredBlock: null,
      isPlaying: !isReducedMotion,
      speed: 1,
      simTime: 2.4, // Non-zero deterministic initial phase for crisp static/reduced-motion frame
      stepCount: 0,
      destroyed: false
    };

    function getData() {
      return dataByLang[state.lang] || dataByLang.en;
    }

    function getUI() {
      return UI_BY_LANG[state.lang] || UI_BY_LANG.en;
    }

    var rafId = null;
    var lastTs = 0;

    // Clear and construct DOM skeleton
    containerEl.innerHTML = "";
    var root = el("div", "hw-sim");

    // 1. Control Bar
    var controls = el("div", "hw-sim-controls");
    var stageTabs = el("div", "hw-sim-stage-tabs");
    stageTabs.setAttribute("role", "tablist");

    var stageBtnMap = {};
    var stageLabelMap = {};
    var stageValMap = {};
    getData().stages.forEach(function (st) {
      var btn = el("button", "hw-sim-tab");
      btn.type = "button";
      btn.setAttribute("role", "tab");
      btn.dataset.stageId = st.id;
      var labelSpan = el("span", "hw-sim-tab-label", st.shortLabel);
      var valSpan = el("span", "hw-sim-tab-val tabular", st.tokAvg + " tok/s");
      btn.appendChild(labelSpan);
      btn.appendChild(valSpan);
      btn.addEventListener("click", function () {
        setStage(st.id);
      });
      stageTabs.appendChild(btn);
      stageBtnMap[st.id] = btn;
      stageLabelMap[st.id] = labelSpan;
      stageValMap[st.id] = valSpan;
    });

    var subbar = el("div", "hw-sim-subbar");

    var flowTabs = el("div", "hw-sim-flow-tabs");
    flowTabs.setAttribute("role", "tablist");

    var flowBtnMap = {};
    getData().workloads.forEach(function (wl) {
      var btn = el("button", "hw-sim-flow", wl.shortLabel);
      btn.type = "button";
      btn.setAttribute("role", "tab");
      btn.dataset.flowId = wl.id;
      btn.addEventListener("click", function () {
        setFlow(wl.id);
      });
      flowTabs.appendChild(btn);
      flowBtnMap[wl.id] = btn;
    });

    var playback = el("div", "hw-sim-playback");
    var playBtn = el("button", "hw-sim-btn", "");
    playBtn.type = "button";
    playBtn.dataset.action = "toggle-play";
    playBtn.setAttribute("aria-pressed", state.isPlaying ? "true" : "false");
    playBtn.addEventListener("click", togglePlay);

    var stepBtn = el("button", "hw-sim-btn", "");
    stepBtn.type = "button";
    stepBtn.dataset.action = "step";
    stepBtn.addEventListener("click", stepCycle);

    var speedGroup = el("div", "hw-sim-speed-group");
    speedGroup.setAttribute("role", "group");

    var speedBtnMap = {};
    [0.5, 1, 2].forEach(function (sp) {
      var btn = el("button", "hw-sim-speed tabular", sp + "x");
      btn.type = "button";
      btn.dataset.speed = String(sp);
      btn.addEventListener("click", function () {
        setSpeed(sp);
      });
      speedGroup.appendChild(btn);
      speedBtnMap[sp] = btn;
    });

    playback.appendChild(playBtn);
    playback.appendChild(stepBtn);
    playback.appendChild(speedGroup);

    subbar.appendChild(flowTabs);
    subbar.appendChild(playback);

    controls.appendChild(stageTabs);
    controls.appendChild(subbar);

    // 2. Telemetry Strip (tabular-nums, zero fake LIVE dots)
    var telemetry = el("dl", "hw-sim-telemetry");
    var metricRefs = {};
    var metricLabelRefs = {};
    ["throughput", "cores", "gddr", "pcie", "bottleneck"].forEach(function (key) {
      var item = el("div", "hw-sim-metric");
      var dt = el("dt", null, "");
      var dd = el("dd", "tabular", "-");
      item.appendChild(dt);
      item.appendChild(dd);
      telemetry.appendChild(item);
      metricLabelRefs[key] = dt;
      metricRefs[key] = dd;
    });

    // 3. Main Split Stage (Canvas + Block Selector + Technical Inspector)
    var stageEl = el("div", "hw-sim-stage");
    var canvasWrap = el("div", "hw-sim-canvas-wrap");

    var canvas = el("canvas", "hw-sim-canvas");
    canvas.setAttribute("role", "img");

    var blockNav = el("div", "hw-sim-block-nav");
    blockNav.setAttribute("role", "tablist");

    var blockBtnMap = {};
    BLOCK_ORDER.forEach(function (blockId) {
      var comp = getData().components[blockId];
      var btn = el("button", "hw-sim-block-btn", comp.shortLabel);
      btn.type = "button";
      btn.setAttribute("role", "tab");
      btn.dataset.blockId = blockId;
      btn.addEventListener("click", function () {
        selectBlock(blockId);
      });
      blockNav.appendChild(btn);
      blockBtnMap[blockId] = btn;
    });

    canvasWrap.appendChild(canvas);
    canvasWrap.appendChild(blockNav);

    var inspector = el("aside", "hw-sim-inspector");
    inspector.setAttribute("aria-live", "polite");

    var inspHead = el("div", "hw-sim-inspector-head");
    var inspTitle = el("h3", "hw-sim-inspector-title", "");
    var inspRole = el("p", "hw-sim-inspector-role", "");
    inspHead.appendChild(inspTitle);
    inspHead.appendChild(inspRole);

    var specList = el("dl", "hw-sim-spec-list");
    var inspRefs = {};
    var inspLabelRefs = {};
    ["stageRole", "workload", "specs", "memoryMath", "bottleneck"].forEach(function (key) {
      var wrap = el("div", "hw-sim-spec-row");
      var dt = el("dt", null, "");
      var dd = el("dd", "tabular", "");
      wrap.appendChild(dt);
      wrap.appendChild(dd);
      specList.appendChild(wrap);
      inspLabelRefs[key] = dt;
      inspRefs[key] = dd;
    });

    inspector.appendChild(inspHead);
    inspector.appendChild(specList);

    stageEl.appendChild(canvasWrap);
    stageEl.appendChild(inspector);

    root.appendChild(controls);
    root.appendChild(telemetry);
    root.appendChild(stageEl);
    containerEl.appendChild(root);

    // Keyboard arrow navigation helper for tablists
    function wireArrowKeys(tablistEl, onActivate) {
      tablistEl.addEventListener("keydown", function (e) {
        var btns = Array.prototype.slice.call(tablistEl.querySelectorAll('[role="tab"]'));
        var idx = btns.indexOf(document.activeElement);
        if (idx < 0) return;
        var nextIdx = -1;
        if (e.key === "ArrowRight") nextIdx = (idx + 1) % btns.length;
        else if (e.key === "ArrowLeft") nextIdx = (idx - 1 + btns.length) % btns.length;
        else if (e.key === "Home") nextIdx = 0;
        else if (e.key === "End") nextIdx = btns.length - 1;
        if (nextIdx >= 0) {
          e.preventDefault();
          btns[nextIdx].focus();
          onActivate(btns[nextIdx]);
        }
      });
    }

    wireArrowKeys(stageTabs, function (btn) { setStage(btn.dataset.stageId); });
    wireArrowKeys(flowTabs, function (btn) { setFlow(btn.dataset.flowId); });
    wireArrowKeys(blockNav, function (btn) { selectBlock(btn.dataset.blockId); });

    // Canvas HiDPI sizing
    var ctx = canvas.getContext("2d");
    var canvasCssW = LOGICAL_W;
    var canvasCssH = LOGICAL_H;

    function resizeCanvas() {
      var rect = canvasWrap.getBoundingClientRect();
      var availW = Math.max(300, Math.floor(rect.width || LOGICAL_W));
      var ratio = LOGICAL_H / LOGICAL_W;
      canvasCssW = availW;
      canvasCssH = Math.round(availW * ratio);
      var dpr = Math.min(window.devicePixelRatio || 1, 2.5);
      canvas.width = Math.round(canvasCssW * dpr);
      canvas.height = Math.round(canvasCssH * dpr);
      canvas.style.width = canvasCssW + "px";
      canvas.style.height = canvasCssH + "px";
      renderFrame();
    }

    var resizeObserver = null;
    if (typeof ResizeObserver !== "undefined") {
      resizeObserver = new ResizeObserver(function () {
        resizeCanvas();
      });
      resizeObserver.observe(canvasWrap);
    } else {
      window.addEventListener("resize", resizeCanvas);
    }

    // Canvas pointer hit-testing
    function getLogicalPointer(evt) {
      var rect = canvas.getBoundingClientRect();
      var lx = ((evt.clientX - rect.left) / rect.width) * LOGICAL_W;
      var ly = ((evt.clientY - rect.top) / rect.height) * LOGICAL_H;
      return { x: lx, y: ly };
    }

    function hitTest(lx, ly) {
      var order = ["eth", "cpu", "ddr5", "pcie", "l1noc", "tensix", "gddr6"];
      for (var i = 0; i < order.length; i++) {
        var id = order[i];
        var r = HIT_RECTS[id];
        if (lx >= r.x && lx <= r.x + r.w && ly >= r.y && ly <= r.y + r.h) {
          return id;
        }
      }
      return null;
    }

    canvas.addEventListener("mousemove", function (e) {
      var pt = getLogicalPointer(e);
      var hit = hitTest(pt.x, pt.y);
      if (hit !== state.hoveredBlock) {
        state.hoveredBlock = hit;
        canvas.style.cursor = hit ? "pointer" : "default";
        if (!state.isPlaying) renderFrame();
      }
    });

    canvas.addEventListener("mouseleave", function () {
      if (state.hoveredBlock !== null) {
        state.hoveredBlock = null;
        canvas.style.cursor = "default";
        if (!state.isPlaying) renderFrame();
      }
    });

    canvas.addEventListener("click", function (e) {
      var pt = getLogicalPointer(e);
      var hit = hitTest(pt.x, pt.y);
      if (hit) selectBlock(hit);
    });

    // State accessors
    function getActiveStage() {
      var d = getData();
      return d.stages.find(function (s) { return s.id === state.stageId; }) || d.stages[4];
    }

    function getActiveWorkload() {
      var d = getData();
      return d.workloads.find(function (w) { return w.id === state.flowId; }) || d.workloads[0];
    }

    function syncLanguageLabels() {
      var d = getData();
      var ui = getUI();

      stageTabs.setAttribute("aria-label", ui.stageTabsAria);
      flowTabs.setAttribute("aria-label", ui.flowTabsAria);
      speedGroup.setAttribute("aria-label", ui.speedGroupAria);
      canvas.setAttribute("aria-label", ui.canvasAria);
      blockNav.setAttribute("aria-label", ui.blockNavAria);

      d.stages.forEach(function (st) {
        if (stageLabelMap[st.id]) stageLabelMap[st.id].textContent = st.shortLabel;
        if (stageValMap[st.id]) stageValMap[st.id].textContent = st.tokAvg + " tok/s";
      });

      d.workloads.forEach(function (wl) {
        if (flowBtnMap[wl.id]) flowBtnMap[wl.id].textContent = wl.shortLabel;
      });

      BLOCK_ORDER.forEach(function (blockId) {
        var comp = d.components[blockId];
        if (blockBtnMap[blockId] && comp) {
          blockBtnMap[blockId].textContent = comp.shortLabel;
        }
      });

      stepBtn.textContent = ui.step;

      Object.keys(metricLabelRefs).forEach(function (key) {
        metricLabelRefs[key].textContent = ui.telemetry[key];
      });

      Object.keys(inspLabelRefs).forEach(function (key) {
        inspLabelRefs[key].textContent = ui.inspector[key];
      });
    }

    function syncUI() {
      var d = getData();
      var ui = getUI();
      var st = getActiveStage();
      var wl = getActiveWorkload();
      var comp = d.components[state.selectedBlock] || d.components.tensix;

      syncLanguageLabels();

      Object.keys(stageBtnMap).forEach(function (id) {
        var active = id === state.stageId;
        var b = stageBtnMap[id];
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-selected", active ? "true" : "false");
        b.setAttribute("tabindex", active ? "0" : "-1");
      });

      Object.keys(flowBtnMap).forEach(function (id) {
        var active = id === state.flowId;
        var b = flowBtnMap[id];
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-selected", active ? "true" : "false");
        b.setAttribute("tabindex", active ? "0" : "-1");
      });

      Object.keys(speedBtnMap).forEach(function (sp) {
        var active = Number(sp) === state.speed;
        speedBtnMap[sp].classList.toggle("is-active", active);
        speedBtnMap[sp].setAttribute("aria-pressed", active ? "true" : "false");
      });

      Object.keys(blockBtnMap).forEach(function (id) {
        var active = id === state.selectedBlock;
        var b = blockBtnMap[id];
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-selected", active ? "true" : "false");
        b.setAttribute("tabindex", active ? "0" : "-1");
      });

      playBtn.textContent = state.isPlaying ? ui.pause : ui.play;
      playBtn.setAttribute("aria-pressed", state.isPlaying ? "true" : "false");

      // Telemetry strip
      metricRefs.throughput.textContent = st.tokAvg + " / " + st.tokPeak + " tok/s";
      metricRefs.throughput.parentNode.classList.toggle("hw-sim-metric--accent", state.stageId === "tp4_m82" || state.stageId === "tp4_m72");
      metricRefs.throughput.parentNode.classList.toggle("hw-sim-metric--warn", state.stageId === "cpu" || state.stageId === "hybrid");
      metricRefs.cores.textContent = st.activeCores;
      metricRefs.gddr.textContent = st.gddrResidency;
      metricRefs.pcie.textContent = st.pcieState;
      metricRefs.bottleneck.textContent = st.bottleneck;
      metricRefs.bottleneck.parentNode.classList.toggle("hw-sim-metric--warn", state.stageId === "cpu" || state.stageId === "hybrid" || state.stageId === "pp4");

      // Inspector
      inspTitle.textContent = comp.title;
      inspRole.textContent = comp.role;
      inspRefs.stageRole.textContent = (comp.stageRoles && comp.stageRoles[state.stageId]) || st.summary;
      inspRefs.workload.textContent = wl.label + " (" + wl.metric + "): " + wl.pathNote;
      inspRefs.specs.textContent = comp.specs;
      inspRefs.memoryMath.textContent = comp.memoryMath;
      inspRefs.bottleneck.textContent = comp.bottleneck;
    }

    function setLang(lang) {
      var next = normalizeLang(lang);
      state.lang = next;
      syncUI();
      renderFrame();
    }

    function setStage(id) {
      if (!stageBtnMap[id]) return;
      state.stageId = id;
      syncUI();
      renderFrame();
    }

    function setFlow(id) {
      if (!flowBtnMap[id]) return;
      state.flowId = id;
      if (id === "engram") state.selectedBlock = "ddr5";
      else if (id === "slot") state.selectedBlock = "ddr5";
      else if (id === "vision") state.selectedBlock = "cpu";
      syncUI();
      renderFrame();
    }

    function selectBlock(id) {
      if (!getData().components[id]) return;
      state.selectedBlock = id;
      syncUI();
      renderFrame();
    }

    function togglePlay() {
      state.isPlaying = !state.isPlaying;
      syncUI();
      if (state.isPlaying) {
        lastTs = 0;
        scheduleLoop();
      } else if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      renderFrame();
    }

    function stepCycle() {
      state.isPlaying = false;
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      state.stepCount += 1;
      state.simTime += 0.55;
      syncUI();
      renderFrame();
    }

    function setSpeed(sp) {
      state.speed = sp;
      syncUI();
    }

    // =========================================================================
    // Canvas Drawing Engine (Logical 900 x 624 -> HiDPI Scaled)
    // =========================================================================
    function drawPanelFrame(x, y, w, h, blockId, accentOverride) {
      var selected = state.selectedBlock === blockId;
      var hovered = state.hoveredBlock === blockId;
      roundRectPath(ctx, x, y, w, h, 4);
      ctx.fillStyle = PALETTE.obsidianSoft;
      ctx.fill();

      ctx.lineWidth = selected ? 1.8 : (hovered ? 1.4 : 1);
      ctx.strokeStyle = selected
        ? (accentOverride || PALETTE.cobalt)
        : (hovered ? PALETTE.lineBright : PALETTE.lineDark);
      ctx.stroke();

      if (selected) {
        ctx.save();
        roundRectPath(ctx, x + 1, y + 1, w - 2, h - 2, 3);
        ctx.strokeStyle = "rgba(99, 155, 255, 0.28)";
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.restore();
      }
    }

    function drawHostPlane(t, cText) {
      var stId = state.stageId;
      var flId = state.flowId;

      // 1A. Host CPU Block (x=16, y=14, w=332, h=102)
      var cpuHot = stId === "cpu" || stId === "hybrid";
      drawPanelFrame(16, 14, 332, 102, "cpu", cpuHot ? PALETTE.vermilionBright : PALETTE.cobalt);

      ctx.fillStyle = PALETTE.ink;
      ctx.font = "700 12.5px " + FONT_DISPLAY;
      ctx.fillText(cText.cpuTitle, 28, 34);

      ctx.fillStyle = PALETTE.inkMuted;
      ctx.font = "500 10.5px " + FONT_SANS;
      var cpuSub = stId === "cpu"
        ? cText.cpuSubCpu
        : (stId === "hybrid"
          ? cText.cpuSubHybrid
          : (stId === "pp4"
            ? cText.cpuSubPp4
            : (flId === "vision" ? cText.cpuSubVision : cText.cpuSubTp4)));
      ctx.fillText(cpuSub, 28, 50);

      // 8 Physical Core Load Meters (C0..C7) + Aux (C11..15)
      for (var c = 0; c < 8; c++) {
        var cx = 28 + c * 32;
        var cy = 62;
        var cw = 26;
        var ch = 26;
        var load = 0.22;
        if (stId === "cpu") load = 0.92 + 0.08 * Math.sin(t * 5 + c);
        else if (stId === "hybrid") load = 0.78 + 0.2 * Math.sin(t * 6 + c * 1.3);
        else if (stId === "pp4") load = 0.42 + 0.15 * Math.sin(t * 2.5 + c);
        else if (flId === "vision") load = 0.88 + 0.1 * Math.sin(t * 7 + c * 0.9);
        else load = 0.46 + 0.22 * Math.sin(t * 4.5 + c * 0.7);

        roundRectPath(ctx, cx, cy, cw, ch, 2);
        ctx.fillStyle = PALETTE.surfaceDeep;
        ctx.fill();
        ctx.strokeStyle = PALETTE.lineDark;
        ctx.lineWidth = 1;
        ctx.stroke();

        var fillH = Math.max(3, Math.round((ch - 4) * Math.min(1, load)));
        ctx.fillStyle = (stId === "cpu" || stId === "hybrid")
          ? PALETTE.vermilionBright
          : (flId === "vision" ? PALETTE.tealAccent : PALETTE.cobalt);
        ctx.fillRect(cx + 2, cy + ch - 2 - fillH, cw - 4, fillH);

        ctx.fillStyle = PALETTE.inkDim;
        ctx.font = "600 9px " + FONT_DISPLAY;
        ctx.textAlign = "center";
        ctx.fillText("C" + c, cx + cw / 2, cy + ch + 11);
      }
      ctx.textAlign = "left";

      // Dedicated auxiliary thread pins (C11..C15)
      roundRectPath(ctx, 288, 62, 50, 26, 2);
      ctx.fillStyle = PALETTE.surfaceDeep;
      ctx.fill();
      ctx.strokeStyle = (stId === "tp4_m72" || stId === "tp4_m82") ? PALETTE.cobalt : PALETTE.lineDark;
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.fillStyle = (stId === "tp4_m72" || stId === "tp4_m82") ? PALETTE.cobalt : PALETTE.inkDim;
      ctx.font = "600 9px " + FONT_DISPLAY;
      ctx.textAlign = "center";
      ctx.fillText("C11..15", 313, 74);
      ctx.fillText("AR/Pipe", 313, 84);
      ctx.fillStyle = PALETTE.inkDim;
      ctx.fillText(cText.cpuAuxPin, 313, 99);
      ctx.textAlign = "left";

      // CPU <-> DDR5 Bridge
      var bridgeY = 66;
      ctx.strokeStyle = (flId === "engram" || flId === "slot" || flId === "vision" || stId === "cpu")
        ? PALETTE.cobalt
        : PALETTE.lineBright;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(348, bridgeY);
      ctx.lineTo(368, bridgeY);
      ctx.stroke();
      if (state.isPlaying || isReducedMotion) {
        var bx = 350 + ((t * 28) % 16);
        ctx.fillStyle = (stId === "cpu") ? PALETTE.vermilionBright : PALETTE.cobalt;
        ctx.fillRect(bx, bridgeY - 2, 4, 4);
      }

      // 1B. Host DDR5 Block (x=368, y=14, w=516, h=102)
      drawPanelFrame(368, 14, 516, 102, "ddr5");

      ctx.fillStyle = PALETTE.ink;
      ctx.font = "700 12.5px " + FONT_DISPLAY;
      ctx.fillText(cText.ddrTitle, 380, 34);

      ctx.fillStyle = PALETTE.inkMuted;
      ctx.font = "500 10.2px " + FONT_SANS;
      ctx.fillText(cText.ddrSub, 380, 50);

      // Partitioned Live DDR5 Memory Bar (x=380..872, w=492, h=26)
      var barX = 380;
      var barY = 60;
      var barW = 492;
      var barH = 26;
      var wEngram = Math.round(barW * (103.0 / 249.3)); // ~203 px
      var wRun = Math.round(barW * (43.4 / 249.3));     // ~86 px
      var wVis = 10; // emphasized sliver for 494 MiB visibility
      var wSlot = 26; // visual slot pool band (16 GiB cap)
      var wFree = barW - wEngram - wRun - wVis - wSlot; // ~167 px

      // Engram segment
      ctx.fillStyle = flId === "engram" ? PALETTE.cobaltDeep : PALETTE.engramBar;
      ctx.fillRect(barX, barY, wEngram, barH);
      if (flId === "engram") {
        var scanX = barX + ((t * 140) % (wEngram - 14));
        ctx.fillStyle = PALETTE.cobalt;
        ctx.fillRect(scanX, barY + 2, 12, barH - 4);
      }
      ctx.fillStyle = PALETTE.ink;
      ctx.font = "600 10px " + FONT_SANS;
      ctx.fillText("Engram-IQ4_NL 103.0G", barX + 8, barY + 16);

      // Runtime + Active KV
      ctx.fillStyle = PALETTE.slateBar;
      ctx.fillRect(barX + wEngram + 1, barY, wRun - 1, barH);
      ctx.fillStyle = PALETTE.ink;
      ctx.fillText("KV/DMA", barX + wEngram + 12, barY + 16);

      // mmproj-Q8_0 (0-VRAM Vision)
      ctx.fillStyle = flId === "vision" ? PALETTE.tealAccent : "#27374D";
      ctx.fillRect(barX + wEngram + wRun + 1, barY, wVis - 1, barH);

      // 256K Slot-Parking Pool
      ctx.fillStyle = flId === "slot" ? PALETTE.cobalt : "#24437A";
      ctx.fillRect(barX + wEngram + wRun + wVis + 1, barY, wSlot - 1, barH);
      if (flId === "slot") {
        var pulseA = 0.45 + 0.55 * Math.abs(Math.sin(t * 5));
        ctx.strokeStyle = "rgba(99, 155, 255, " + pulseA.toFixed(2) + ")";
        ctx.lineWidth = 2;
        ctx.strokeRect(barX + wEngram + wRun + wVis + 1, barY, wSlot - 1, barH);
      }

      // Free 101.86 GiB Headroom
      ctx.fillStyle = PALETTE.surfaceDeep;
      ctx.fillRect(barX + wEngram + wRun + wVis + wSlot + 1, barY, wFree - 1, barH);
      ctx.strokeStyle = PALETTE.lineBright;
      ctx.lineWidth = 1;
      ctx.setLineDash([3, 2]);
      ctx.strokeRect(barX + wEngram + wRun + wVis + wSlot + 1.5, barY + 0.5, wFree - 2, barH - 1);
      ctx.setLineDash([]);
      ctx.fillStyle = PALETTE.cobalt;
      ctx.font = "600 10px " + FONT_SANS;
      ctx.textAlign = "center";
      ctx.fillText(cText.ddrFreeBar, barX + wEngram + wRun + wVis + wSlot + wFree / 2, barY + 16);
      ctx.textAlign = "left";

      // Compact sub-labels below bar (non-overlapping)
      ctx.fillStyle = PALETTE.inkDim;
      ctx.font = "500 9.5px " + FONT_SANS;
      ctx.fillText(cText.ddrSubLeft, barX + 2, 102);
      ctx.textAlign = "center";
      ctx.fillText(cText.ddrSubMid, barX + wEngram + wRun + 22, 102);
      ctx.textAlign = "right";
      ctx.fillText("249.3 GiB", barX + barW, 102);
      ctx.textAlign = "left";
    }

    function drawPcieFabric(t, cText) {
      var stId = state.stageId;
      var flId = state.flowId;
      var congested = stId === "hybrid";

      drawPanelFrame(16, 128, 868, 64, "pcie", congested ? PALETTE.vermilionBright : PALETTE.cobalt);

      ctx.fillStyle = PALETTE.ink;
      ctx.font = "700 11.2px " + FONT_DISPLAY;
      ctx.fillText(cText.pcieTitle, 28, 145);

      ctx.textAlign = "right";
      ctx.fillStyle = congested ? PALETTE.vermilionBright : PALETTE.cobalt;
      ctx.font = "600 10.2px " + FONT_SANS;
      var pcieTag = stId === "cpu"
        ? cText.pcieCpu
        : (stId === "hybrid"
          ? cText.pcieHybrid
          : (stId === "pp4"
            ? cText.pciePp4
            : (flId === "slot"
              ? cText.pcieSlot
              : (flId === "vision" ? cText.pcieVision : cText.pcieTp4))));
      ctx.fillText(pcieTag, 872, 145);
      ctx.textAlign = "left";

      // DDR IN Lane (y=162) & DDR OUT Lane (y=179)
      var laneX1 = 92;
      var laneX2 = 868;
      var yIn = 162;
      var yOut = 179;

      ctx.fillStyle = PALETTE.inkMuted;
      ctx.font = "700 9.5px " + FONT_DISPLAY;
      ctx.fillText("DDR IN", 28, yIn + 3);
      ctx.fillText("DDR OUT", 28, yOut + 3);

      ctx.strokeStyle = PALETTE.lineDark;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(laneX1, yIn);
      ctx.lineTo(laneX2, yIn);
      ctx.moveTo(laneX1, yOut);
      ctx.lineTo(laneX2, yOut);
      ctx.stroke();

      var laneColor = stId === "cpu"
        ? PALETTE.inkDim
        : (congested ? PALETTE.vermilionBright : PALETTE.cobalt);
      drawArrowHead(ctx, laneX2 - 4, yIn, 0, 5, laneColor);
      drawArrowHead(ctx, laneX1 + 4, yOut, Math.PI, 5, laneColor);

      if (stId !== "cpu") {
        var packetCount = congested ? 18 : (stId === "pp4" ? 4 : (stId === "tp4_m82" ? 10 : 8));
        var speedMul = congested ? 55 : (stId === "pp4" ? 95 : 175);
        var span = laneX2 - laneX1 - 24;

        for (var p = 0; p < packetCount; p++) {
          var phaseIn = ((t * speedMul + p * (span / packetCount)) % span);
          var pxIn = laneX1 + 10 + phaseIn;
          var pw = congested ? (14 + (p % 3) * 8) : (stId === "tp4_m82" ? 20 : 14);
          ctx.fillStyle = congested
            ? (p % 3 === 0 ? PALETTE.vermilionBright : PALETTE.vermilion)
            : (flId === "vision" ? PALETTE.tealAccent : PALETTE.cobalt);
          ctx.fillRect(pxIn, yIn - 3, pw, 6);

          var phaseOut = ((t * speedMul * 0.92 + p * (span / packetCount) + 40) % span);
          var pxOut = laneX2 - 14 - phaseOut;
          ctx.fillStyle = congested
            ? PALETTE.vermilion
            : (stId === "tp4_m82" || stId === "tp4_m72" ? "#93C5FD" : PALETTE.slateMid);
          ctx.fillRect(pxOut - pw, yOut - 2.5, pw * 0.85, 5);
        }
      }

      // 4 Vertical Root-Port Drop Connectors into BH0..BH3
      var chipCenters = [123, 333, 567, 777];
      var activePPChip = Math.floor(t * 1.1) % 4;
      chipCenters.forEach(function (cx, idx) {
        var isActive = stId === "tp4_m72" || stId === "tp4_m82" ||
          (stId === "pp4" && idx === activePPChip) ||
          (stId === "hybrid");
        ctx.strokeStyle = !isActive ? PALETTE.lineDark : (congested ? PALETTE.vermilionBright : PALETTE.cobalt);
        ctx.lineWidth = isActive ? 2 : 1;
        ctx.beginPath();
        ctx.moveTo(cx, 192);
        ctx.lineTo(cx, 202);
        ctx.stroke();
      });
    }

    function drawCorePlane(t, cText) {
      var stId = state.stageId;
      var flId = state.flowId;
      var activePPChip = Math.floor(t * 1.1) % 4;
      var isTP4 = stId === "tp4_m72" || stId === "tp4_m82";

      var boardConfigs = [
        { label: "Board 0 · P300c #0 (BH0 + BH1)", x: 16, w: 426, align: "left" },
        { label: "Board 1 · P300c #1 (BH2 + BH3)", x: 458, w: 426, align: "right" }
      ];

      boardConfigs.forEach(function (bd) {
        roundRectPath(ctx, bd.x, 202, bd.w, 242, 4);
        ctx.fillStyle = PALETTE.obsidianSoft;
        ctx.fill();
        ctx.strokeStyle = state.selectedBlock === "tensix" ? PALETTE.cobalt : PALETTE.lineDark;
        ctx.lineWidth = state.selectedBlock === "tensix" ? 1.6 : 1;
        ctx.stroke();

        ctx.fillStyle = PALETTE.inkMuted;
        ctx.font = "700 10.5px " + FONT_DISPLAY;
        if (bd.align === "right") {
          ctx.textAlign = "right";
          ctx.fillText(bd.label, bd.x + bd.w - 12, 219);
          ctx.textAlign = "left";
        } else {
          ctx.fillText(bd.label, bd.x + 12, 219);
        }
      });

      // Physical 400G Ethernet Ring Bridge (x=348..552, w=204, y=204..226)
      var ethSel = state.selectedBlock === "eth";
      var ethHov = state.hoveredBlock === "eth";
      roundRectPath(ctx, 348, 204, 204, 22, 3);
      ctx.fillStyle = ethSel ? "rgba(99, 155, 255, 0.18)" : PALETTE.surfaceDeep;
      ctx.fill();
      ctx.strokeStyle = ethSel ? PALETTE.cobalt : (ethHov ? PALETTE.lineBright : PALETTE.lineDark);
      ctx.lineWidth = ethSel ? 1.6 : 1;
      ctx.setLineDash([4, 2]);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = ethSel ? PALETTE.cobalt : PALETTE.inkDim;
      ctx.font = "600 9.5px " + FONT_DISPLAY;
      ctx.textAlign = "center";
      ctx.fillText(cText.ethBadge, 450, 218);
      ctx.textAlign = "left";

      var chipXs = [28, 238, 470, 680];
      var chipW = 194;
      var chipY = 230;

      // Inter-chip PCB link hairlines (BH0<->BH1, BH2<->BH3)
      [222, 664].forEach(function (lx) {
        ctx.strokeStyle = ethSel ? PALETTE.cobalt : PALETTE.lineDark;
        ctx.lineWidth = 1.5;
        ctx.setLineDash([3, 3]);
        ctx.beginPath();
        ctx.moveTo(lx, 310);
        ctx.lineTo(lx + 16, 310);
        ctx.stroke();
        ctx.setLineDash([]);
      });

      for (var chipIdx = 0; chipIdx < 4; chipIdx++) {
        var cx = chipXs[chipIdx];
        var chipActive = isTP4 || (stId === "pp4" && chipIdx === activePPChip) || (stId === "hybrid");

        roundRectPath(ctx, cx, chipY, chipW, 158, 3);
        ctx.fillStyle = PALETTE.surfaceDeep;
        ctx.fill();
        ctx.strokeStyle = chipActive
          ? (stId === "hybrid" ? PALETTE.vermilion : (isTP4 ? "rgba(99, 155, 255, 0.55)" : PALETTE.cobalt))
          : PALETTE.lineDark;
        ctx.lineWidth = chipActive ? 1.25 : 1;
        ctx.stroke();

        ctx.fillStyle = chipActive ? PALETTE.ink : PALETTE.inkDim;
        ctx.font = "700 11px " + FONT_DISPLAY;
        ctx.fillText("BH" + chipIdx, cx + 8, chipY + 15);

        ctx.textAlign = "right";
        ctx.fillStyle = chipActive
          ? (stId === "hybrid" ? PALETTE.vermilionBright : PALETTE.cobalt)
          : PALETTE.inkDim;
        ctx.font = "600 9.5px " + FONT_DISPLAY;
        var chipMetric = stId === "cpu"
          ? "IDLE · 0/120"
          : (stId === "hybrid"
            ? "DENSE · STALL"
            : (stId === "pp4"
              ? (chipIdx === activePPChip ? "ACTIVE L" + (chipIdx * 10) + ".." + (chipIdx * 10 + 9) : "BUBBLE (IDLE)")
              : (stId === "tp4_m82" ? "TP" + chipIdx + " · 120/120 · 1.35GHz" : "TP" + chipIdx + " · 120/120")));
        ctx.fillText(chipMetric, cx + chipW - 8, chipY + 15);
        ctx.textAlign = "left";

        // 12 x 10 = 120 Tensix Core Starfield Matrix
        var gridX = cx + 8;
        var gridY = chipY + 23;
        var cols = 12;
        var rows = 10;
        var cellW = 12;
        var cellH = 10;
        var gapX = 3;
        var gapY = 3;

        var dsparkPulse = (stId === "tp4_m82" && flId === "decode")
          ? Math.max(0, Math.sin(t * 7.5))
          : 0;

        for (var r = 0; r < rows; r++) {
          for (var c = 0; c < cols; c++) {
            var tx = gridX + c * (cellW + gapX);
            var ty = gridY + r * (cellH + gapY);
            var lum = 0.06;
            var cellColor = PALETTE.tileIdle;

            if (stId === "cpu") {
              lum = 0.08;
            } else if (stId === "hybrid") {
              var burstWindow = Math.sin(t * 2.2) > 0.35;
              var rnd = hash01(chipIdx * 131 + r * 17 + c * 3 + Math.floor(t * 6));
              if (burstWindow && rnd > 0.55) {
                cellColor = rnd > 0.82 ? PALETTE.vermilionBright : PALETTE.cobalt;
                lum = 0.72;
              } else {
                lum = 0.12;
              }
            } else if (stId === "pp4") {
              if (chipIdx === activePPChip) {
                var wave = 0.55 + 0.45 * Math.sin(t * 8 - (c * 0.4 + r * 0.35));
                cellColor = PALETTE.cobalt;
                lum = 0.45 + 0.55 * wave;
              } else {
                lum = 0.09;
              }
            } else if (stId === "tp4_m72") {
              var mcastWave = 0.5 + 0.5 * Math.sin(t * 7.2 - (c * 0.32 + r * 0.28));
              var isSfpuZone = r >= 7 && c < 12;
              cellColor = (isSfpuZone && mcastWave > 0.72) ? PALETTE.tealAccent : PALETTE.cobalt;
              lum = 0.42 + 0.58 * mcastWave;
            } else if (stId === "tp4_m82") {
              var lockWave = 0.5 + 0.5 * Math.sin(t * 9.5 - (c * 0.28 + r * 0.24));
              var isHotRow = (r < 3 && flId === "engram") || (r >= 7 && dsparkPulse > 0.65);
              cellColor = isHotRow ? PALETTE.tealAccent : PALETTE.cobalt;
              lum = Math.min(1, 0.55 + 0.35 * lockWave + 0.15 * dsparkPulse);
            }

            if (lum <= 0.14) {
              ctx.fillStyle = PALETTE.tileIdle;
            } else {
              ctx.save();
              ctx.globalAlpha = Math.max(0.18, Math.min(1, lum));
              ctx.fillStyle = cellColor;
              ctx.fillRect(tx, ty, cellW, cellH);
              ctx.restore();
              continue;
            }
            ctx.fillRect(tx, ty, cellW, cellH);
          }
        }

        // On-Chip L1 SRAM & Dual 2D Torus NoC Bar (y=396..434)
        var l1Y = 396;
        var l1Sel = state.selectedBlock === "l1noc";
        roundRectPath(ctx, cx, l1Y, chipW, 38, 3);
        ctx.fillStyle = PALETTE.surfaceDeep;
        ctx.fill();
        ctx.strokeStyle = l1Sel ? PALETTE.cobalt : PALETTE.lineDark;
        ctx.lineWidth = l1Sel ? 1.5 : 1;
        ctx.stroke();

        ctx.fillStyle = l1Sel ? PALETTE.cobalt : PALETTE.inkMuted;
        ctx.font = "600 9.5px " + FONT_DISPLAY;
        ctx.fillText("L1 180 MiB · NoC0/1", cx + 7, l1Y + 14);

        ctx.textAlign = "right";
        ctx.fillStyle = chipActive ? PALETTE.ink : PALETTE.inkDim;
        ctx.font = "600 8.8px " + FONT_SANS;
        var l1Note = stId === "tp4_m82"
          ? cText.l1M82
          : (stId === "tp4_m72"
            ? cText.l1M72
            : (chipActive ? cText.l1Active : cText.l1Idle));
        ctx.fillText(l1Note, cx + chipW - 7, l1Y + 14);
        ctx.textAlign = "left";

        ctx.fillStyle = PALETTE.tileIdle;
        ctx.fillRect(cx + 7, l1Y + 21, chipW - 14, 10);
        if (chipActive) {
          var l1FillRatio = stId === "tp4_m82" ? 0.92 : (stId === "tp4_m72" ? 0.78 : (stId === "pp4" ? 0.58 : 0.25));
          var fillW = Math.round((chipW - 14) * l1FillRatio);
          ctx.fillStyle = stId === "hybrid" ? PALETTE.vermilion : PALETTE.cobaltDeep;
          ctx.fillRect(cx + 7, l1Y + 21, fillW, 10);
          var cursorX = cx + 7 + ((t * 95 + chipIdx * 23) % Math.max(12, fillW - 10));
          ctx.fillStyle = PALETTE.cobalt;
          ctx.fillRect(cursorX, l1Y + 21, 10, 10);
        }
      }

      if (stId === "pp4") {
        var fromX = chipXs[activePPChip] + chipW - 2;
        if (activePPChip < 3) {
          var toX = chipXs[activePPChip + 1] + 2;
          ctx.strokeStyle = PALETTE.vermilionBright;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(fromX, 308);
          ctx.lineTo(toX, 308);
          ctx.stroke();
          drawArrowHead(ctx, toX, 308, 0, 5, PALETTE.vermilionBright);
        }
      }
    }

    function drawGddrCastle(t, cText) {
      var stId = state.stageId;
      var activePPChip = Math.floor(t * 1.1) % 4;
      var isTP4 = stId === "tp4_m72" || stId === "tp4_m82";

      drawPanelFrame(16, 458, 868, 152, "gddr6");

      ctx.fillStyle = PALETTE.ink;
      ctx.font = "700 11.8px " + FONT_DISPLAY;
      ctx.fillText(cText.gddrTitle, 28, 476);

      ctx.textAlign = "right";
      ctx.fillStyle = (stId === "cpu" || stId === "hybrid") ? PALETTE.vermilionBright : PALETTE.cobalt;
      ctx.font = "600 10.2px " + FONT_SANS;
      var castleTag = stId === "cpu"
        ? cText.gddrCpu
        : (stId === "hybrid"
          ? cText.gddrHybrid
          : (stId === "pp4" ? cText.gddrPp4 : cText.gddrTp4));
      ctx.fillText(castleTag, 872, 476);
      ctx.textAlign = "left";

      // Legend Row (y=493) with guaranteed horizontal spacing in EN & KO
      var legItems = [
        { label: cText.legCold, color: PALETTE.coldBar, x: 28 },
        { label: cText.legHot, color: PALETTE.hotBar, x: 275 },
        { label: cText.legDense, color: PALETTE.denseBar, x: 495 },
        { label: cText.legVision, color: PALETTE.tealAccent, x: 718 }
      ];
      legItems.forEach(function (it) {
        ctx.fillStyle = it.color;
        ctx.fillRect(it.x, 485, 9, 9);
        ctx.fillStyle = PALETTE.inkMuted;
        ctx.font = "500 9.5px " + FONT_SANS;
        ctx.fillText(it.label, it.x + 13, 493);
      });

      var chipXs = [28, 238, 470, 680];
      var chipW = 194;

      for (var i = 0; i < 4; i++) {
        var cx = chipXs[i];
        var readingNow = isTP4 || (stId === "pp4" && i === activePPChip) || (stId === "hybrid");

        var laneX = cx + chipW / 2;
        ctx.strokeStyle = readingNow
          ? (stId === "hybrid" ? PALETTE.vermilion : PALETTE.cobalt)
          : PALETTE.lineDark;
        ctx.lineWidth = readingNow ? 2.2 : 1;
        ctx.beginPath();
        ctx.moveTo(laneX, 458);
        ctx.lineTo(laneX, 444);
        ctx.stroke();
        drawArrowHead(ctx, laneX, 445, -Math.PI / 2, 4.5, readingNow ? PALETTE.cobalt : PALETTE.lineDark);

        roundRectPath(ctx, cx, 504, chipW, 94, 3);
        ctx.fillStyle = PALETTE.surfaceDeep;
        ctx.fill();
        ctx.strokeStyle = readingNow ? "rgba(99, 155, 255, 0.45)" : PALETTE.lineDark;
        ctx.lineWidth = 1;
        ctx.stroke();

        ctx.fillStyle = PALETTE.ink;
        ctx.font = "700 10.5px " + FONT_DISPLAY;
        ctx.fillText("BH" + i + " GDDR6", cx + 8, 520);

        ctx.textAlign = "right";
        ctx.fillStyle = readingNow ? PALETTE.cobalt : PALETTE.inkDim;
        ctx.font = "600 10px " + FONT_DISPLAY;
        var occText = stId === "cpu"
          ? "0.00 / 31.88 GiB"
          : (stId === "hybrid" ? "3.80 / 31.88 GiB" : "31.85 / 31.88 GiB");
        ctx.fillText(occText, cx + chipW - 8, 520);
        ctx.textAlign = "left";

        var bx = cx + 8;
        var by = 528;
        var bw = chipW - 16;
        var bh = 22;

        ctx.fillStyle = PALETTE.tileIdle;
        ctx.fillRect(bx, by, bw, bh);

        if (stId === "hybrid") {
          var wHyb = Math.round(bw * 0.14);
          ctx.fillStyle = PALETTE.denseBar;
          ctx.fillRect(bx, by, wHyb, bh);
        } else if (stId === "pp4" || isTP4) {
          var wCold = Math.round(bw * (23.40 / 31.875));
          var wHot = Math.round(bw * (7.28 / 31.875));
          var wDense = bw - wCold - wHot;

          ctx.fillStyle = PALETTE.coldBar;
          ctx.fillRect(bx, by, wCold, bh);

          ctx.fillStyle = PALETTE.hotBar;
          ctx.fillRect(bx + wCold, by, wHot, bh);

          ctx.fillStyle = PALETTE.denseBar;
          ctx.fillRect(bx + wCold + wHot, by, wDense, bh);

          if (readingNow) {
            var sweepX = bx + ((t * 110 + i * 37) % (bw - 18));
            ctx.fillStyle = "rgba(242, 245, 249, 0.35)";
            ctx.fillRect(sweepX, by, 14, bh);
          }
        }

        // 8 GDDR6 Channel Mini-Ticks (8ch x 4,080 MiB)
        for (var ch = 0; ch < 8; ch++) {
          var chX = bx + ch * 22.4;
          var chActive = readingNow && (stId !== "hybrid" || ch < 2);
          var chPulse = chActive ? (0.45 + 0.55 * Math.sin(t * 10 + ch * 0.9 + i)) : 0.1;
          ctx.fillStyle = chActive
            ? ("rgba(99, 155, 255, " + chPulse.toFixed(2) + ")")
            : PALETTE.tileIdle;
          ctx.fillRect(chX, 557, 19, 8);
        }

        ctx.fillStyle = PALETTE.inkDim;
        ctx.font = "500 9.2px " + FONT_SANS;
        var chNote = stId === "cpu"
          ? cText.chCpu
          : (stId === "hybrid"
            ? cText.chHybrid
            : (readingNow ? cText.chActive : cText.chBubble));
        ctx.fillText(chNote, cx + 8, 580);

        ctx.fillStyle = PALETTE.inkMuted;
        ctx.font = "600 8.8px " + FONT_SANS;
        var chFoot = stId === "cpu"
          ? cText.chFootCpu
          : (stId === "hybrid" ? cText.chFootHybrid : cText.chFootResident);
        ctx.fillText(chFoot, cx + 8, 592);
      }
    }

    function renderFrame() {
      if (state.destroyed || !ctx) return;
      var scaleX = canvas.width / LOGICAL_W;
      var scaleY = canvas.height / LOGICAL_H;
      var cText = getUI().canvas;

      ctx.save();
      ctx.scale(scaleX, scaleY);

      ctx.fillStyle = PALETTE.obsidian;
      ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

      var t = state.simTime;
      drawHostPlane(t, cText);
      drawPcieFabric(t, cText);
      drawCorePlane(t, cText);
      drawGddrCastle(t, cText);

      ctx.restore();
    }

    function loop(ts) {
      if (state.destroyed || !state.isPlaying) {
        rafId = null;
        return;
      }
      if (!lastTs) lastTs = ts;
      var dt = Math.min(0.05, (ts - lastTs) / 1000);
      lastTs = ts;
      state.simTime += dt * state.speed;
      renderFrame();
      rafId = requestAnimationFrame(loop);
    }

    function scheduleLoop() {
      if (!rafId && state.isPlaying && !state.destroyed) {
        rafId = requestAnimationFrame(loop);
      }
    }

    if (reducedMedia && typeof reducedMedia.addEventListener === "function") {
      reducedMedia.addEventListener("change", function (e) {
        isReducedMotion = params.get("reducedMotion") === "1" || e.matches;
        if (isReducedMotion && state.isPlaying) {
          state.isPlaying = false;
          if (rafId) {
            cancelAnimationFrame(rafId);
            rafId = null;
          }
          syncUI();
          renderFrame();
        }
      });
    }

    syncUI();
    resizeCanvas();
    if (state.isPlaying) {
      scheduleLoop();
    }

    return {
      setLang: setLang,
      getLang: function () { return state.lang; },
      setStage: setStage,
      setFlow: setFlow,
      selectBlock: selectBlock,
      step: stepCycle,
      togglePlay: togglePlay,
      setSpeed: setSpeed,
      getState: function () {
        return {
          lang: state.lang,
          stageId: state.stageId,
          flowId: state.flowId,
          selectedBlock: state.selectedBlock,
          isPlaying: state.isPlaying,
          speed: state.speed
        };
      },
      destroy: function () {
        state.destroyed = true;
        if (rafId) cancelAnimationFrame(rafId);
        if (resizeObserver) resizeObserver.disconnect();
        else window.removeEventListener("resize", resizeCanvas);
        containerEl.innerHTML = "";
      }
    };
  };
})();
