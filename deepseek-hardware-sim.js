/* DeepSeek-V4.1-Flash on Tenstorrent QuietBox 2 Interactive Hardware-Mapping Simulator
 * Standalone vanilla ES5/ES6 canvas engine (zero external libraries).
 * Exposes window.initDeepSeekHardwareSim(containerEl, data).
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

  // Verified default dataset matching docs/deepseek_qb2_deepdive.md (Section 5)
  var DEFAULT_DATA = {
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
        bottleneck: "DDR5 실측 45.3 GB/s 대역폭 벽",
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
        pcieState: "포화 / BAR4 18ms 스톨 위험",
        bottleneck: "CPU 희소 전문가 레인 및 BAR4 스톨",
        summary: "40L Dense와 LM Head만 4칩 BFP8_b 가속(5.8x). 동적 BAR4 승격+72스레드 스핀 시 0.92 tok/s 추락, Passive 분할로 6.25 tok/s."
      },
      {
        id: "pp4",
        label: "3. 100% GDDR6 상주 (PP=4 파이프라인)",
        shortLabel: "3. PP=4 GDDR6",
        tokAvg: "14.85",
        tokPeak: "18.03",
        activeCores: "120 / 480 (25%)",
        gddrResidency: "100% (15,744 / 15,744)",
        pcieState: "직렬 스테이지 핸드오프",
        bottleneck: "PP=4 75% 파이프라인 버블 · TTFT 143.09 s",
        summary: "HOT BFP2_b(2,978) + COLD BH-TQ1_75(12,766)로 100% GDDR6 상주 달성. 단 B=1에서 3칩(360코어)이 매 순간 유휴."
      },
      {
        id: "tp4_m72",
        label: "4. Virtual 1-GPU 대칭 TP=4 (M7.2 Wave 4C)",
        shortLabel: "4. TP=4 M7.2",
        tokAvg: "85.10",
        tokPeak: "112.47",
        activeCores: "480 / 480 (100%)",
        gddrResidency: "100% (15,744 / 15,744)",
        pcieState: "4x Gen4 x4 병렬 DMA (~24 GB/s)",
        bottleneck: "프리필 Dense·캐시 스캔 · 8K 한계",
        summary: "4칩을 단일 가상 GPU TP=4로 통합. 5코어 NCRISC + 2D NoC0 mcast + 36타일 SFPU로 디코드 5.73x, 1K TTFT 4.85 s 돌파."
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
        bottleneck: "실리콘 균형점 도달 (0/480 카나리아)",
        summary: "896 KiB 스트리밍 Dense(-33.8%), L3-hot wo_a+wo_b, IntervalSet(+32%), 256K 7/7 PASS, 0.24 s 슬롯 복원, 0-VRAM 비전(LiteLLM 119.54 / 157.40)."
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
        label: "Engram 조건부 메모리 Host-RAM 룩업",
        shortLabel: "Engram DDR5",
        metric: "103.00 GiB DDR5 mmap · 0 MiB GDDR6",
        pathNote: "Zen 5 n-gram 해시 -> Host DDR5 (196.6B IQ4_NL, 토큰당 1행 희소 조회) -> 레이어 1·14 engram_kv 4칩 합류"
      },
      {
        id: "slot",
        label: "256K 컨텍스트 Slot-Cache 복원",
        shortLabel: "256K 슬롯 복원",
        metric: "4K 복원 0.24~0.27 s · 256K 슬롯 0.25 GB",
        pathNote: "Host DDR5 Slot-Parking(상한 16 GiB) -> IntervalSet O(log M) 무효화 -> CSA2+FP4 활성 KV 복원 (잔여 RAM 101.86 GiB)"
      },
      {
        id: "vision",
        label: "0-VRAM Zen 5 고정 CPU 비전",
        shortLabel: "0-VRAM CPU 비전",
        metric: "ViT 1,021 ms · 이미지 TTFT 1.85 s · 0 MiB GDDR6",
        pathNote: "672x378 이미지 -> DDR5 mmproj-Q8_0 (494 MiB) -> Zen 5 물리코어 0..7 고정 실행 -> 비전 임베딩만 4칩 TP=4 주입"
      }
    ],
    components: {
      cpu: {
        title: "Zen 5 Host CPU (Ryzen 7 9700X)",
        shortLabel: "Host CPU",
        role: "오케스트레이션 · CSA2 어텐션 · mHC · AVX-512 AllReduce · 0-VRAM 비전",
        specs: "8코어/16스레드 (최대 5.58 GHz), 32 MiB 공유 L3, 풀 AVX-512 (BF16/VNNI), CPUs 0..7 OpenMP / 11 PipeWorker / 12 AsyncReducer / 13..15 Chip1..3 분리 피닝",
        memoryMath: "4 MiB L3-hot 융합 wo_a -> BF16 -> wo_b (슬랩당 64 MiB DRAM 바운스 제거); sparse_attn_finish vdpbf16ps 피크 91.6%",
        stageRoles: {
          cpu: "전체 748.5B Dense+MoE+어텐션을 단독 수행. 8코어 AVX-512가 45.3 GB/s DDR5 대역폭에 갇혀 3.49 tok/s.",
          hybrid: "라우팅 MoE 희소 전문가 연산을 CPU가 떠안음. Active Spin 72스레드 경합 시 0.92 tok/s 추락, Passive 전환 시 6.25 tok/s.",
          pp4: "어텐션 및 청크 프리필(T>16) 전체를 CPU가 수행해 1K 콜드 TTFT가 143.09 s까지 지연.",
          tp4_m72: "CSA2 어텐션·mHC·라우터·4-way AVX-512 AllReduce만 전담. 분리 코어 피닝으로 85.10 tok/s 달성.",
          tp4_m82: "L3-hot wo_a+wo_b 융합 + IntervalSet + CPU 0..7 고정 0-VRAM 비전(1,021 ms)까지 병행하며 116.66 tok/s 완주."
        },
        bottleneck: "BH_DEC_OVERLAP=1 시 SMT 형제 코어 경합으로 119.4 -> 66.1 tok/s (-45%) 폭락하므로 디코드 오버랩 0 고정."
      },
      ddr5: {
        title: "256 GB Host DDR5-5600 RAM",
        shortLabel: "Host DDR5",
        role: "Engram 103 GiB 매핑 · 256K Slot-Cache 풀 · 0-VRAM 비전 가중치",
        specs: "256 GB 명목 / 249.3 GiB OS 가용, 듀얼채널 이론 89.6 GB/s, QB2 8스레드 STREAM 실측 읽기 45.3 GB/s",
        memoryMath: "Engram-IQ4_NL 103.00 GiB + 런타임/KV/핀드 DMA/mmproj(494 MiB) ~44 GiB + 슬롯 풀(상한 16 GiB, 256K=0.25 GB) -> 잔여 101.86 GiB (스왑 0.01 GiB)",
        stageRoles: {
          cpu: "748.5B 전체 가중치가 DDR5에 상주하며 매 토큰 45.3 GB/s 읽기 천장에 직접 부딪힘.",
          hybrid: "희소 MoE 전문가와 Engram을 호스트에서 직접 스트리밍하며 PCIe로 Dense 활성화를 왕복.",
          pp4: "Engram 103 GiB와 프리필 임시 버퍼를 담당. 라우팅 전문가 15,744개는 GDDR6로 완전 이관.",
          tp4_m72: "Engram 103 GiB mmap + 칩당 40 MiB 핀드 DMA 버퍼 제공. GDDR6 압박 0 MiB.",
          tp4_m82: "Engram 103 GiB + 494 MiB 비전 + 최대 4슬롯 256K Slot-Parking(0.25 GB/슬롯) 동시 유지 후 101.86 GiB 여유."
        },
        bottleneck: "45.3 GB/s 대역폭은 순수 CPU 디코드(3.49 tok/s)의 벽이지만, 토큰당 1행 희소 조회(Engram)와 0.25 GB 슬롯 복원에는 여유."
      },
      pcie: {
        title: "4x 독립 PCIe Gen4 x4 루트 포트 DMA",
        shortLabel: "PCIe DMA",
        role: "호스트 <-> 4칩 활성화 스트리밍 및 4-way 부분합 수집 (DDR IN / DDR OUT)",
        specs: "실리콘 Gen5 지원 / QB2 실측: 무스위치 4x 독립 CPU 루트 포트 PCIe Gen4 x4 (16 GT/s x4), 칩당 ~6.0 GB/s (합산 ~24 GB/s), BAR4=32 GiB",
        memoryMath: "디코드 T=6 출력 120 KiB -> 20 us DMA + 2.12 us AVX-512 합산(40층 전체 AllReduce 11.3 ms = 0.2%); 프리필 40 MiB 핀드 DMA 8.5 ms(in) + 6.7 ms(out)",
        stageRoles: {
          cpu: "가속기 미사용으로 PCIe DMA 레인 완전 유휴.",
          hybrid: "동적 BAR4 전문가 승격 시 콜드 미스마다 18 ms 스톨 발생. CPU BAR4 MMIO 읽기는 50~150 MB/s로 붕괴.",
          pp4: "BH0 -> BH1 -> BH2 -> BH3 직렬 스테이지 활성화 핸드오프가 1칩씩 순차 통과.",
          tp4_m72: "4개 루트 포트 동시 병렬 DMA(~24 GB/s)로 디바이스 주도 noc_write_wide_bulk 쓰기 가동.",
          tp4_m82: "40 MiB 핀드 링 버퍼 + Zero-Copy 스트리밍으로 통신 오버헤드를 전체 추론의 0.2% 수준으로 압축."
        },
        bottleneck: "CPU BAR4 MMIO 읽기는 50~150 MB/s로 붕괴하므로 전면 금지하고 디바이스 주도 noc_write_wide_bulk DMA만 허용."
      },
      tensix: {
        title: "4x Blackhole P300c (480 Tensix · 2,400 RISC-V)",
        shortLabel: "480 Tensix",
        role: "대칭 TP=4 행렬곱(MVMUL) · 5-코어 실시간 TQ1_75 언팩 · 36타일 SFPU SwiGLU",
        specs: "2x P300c (Board 0: BH0+BH1, Board 1: BH2+BH3), 1,350 MHz AICLK, 칩당 120 Tensix (총 480) x 5 RISC-V (BRISC/NCRISC/TRISC0..2 = 총 2,400), FPU ~331.6 TFLOPS",
        memoryMath: "gate_up 120타일 5T3S K-split(유휴 0%), down DN_STEAL(3.00 -> 2.67 스트립/타일), 36타일 분산 SFPU SwiGLU(~31 ns/32f), DSPARK_T6_25E = 464.6 us",
        stageRoles: {
          cpu: "480개 Tensix 코어 전원 유휴 (0 / 480 활성).",
          hybrid: "Dense 층과 LM Head 구간에서만 간헐 가동, CPU 희소 전문가 대기 시간에 대부분 유휴.",
          pp4: "BH0 -> BH1 -> BH2 -> BH3 순차 점등. 매 순간 120코어만 활성, 360코어(75%)가 파이프라인 버블.",
          tp4_m72: "480개 Tensix 전 코어 100% 동기 점등. 5-RISC-V 병렬 언팩 + 36타일 분산 SFPU로 85.10 tok/s 돌파.",
          tp4_m82: "480코어 락스텝 연산 + DSpark-3 6토큰 검증(464.6 us) + 스트리밍 Dense 프리필. 0/480 스택 카나리아."
        },
        bottleneck: "PP=4에서는 360/480 코어(75%)가 유휴 상태. Virtual 1-GPU TP=4(K-정렬 64 타일링)로 480/480 전원 동기화."
      },
      l1noc: {
        title: "720 MiB 온칩 L1 SRAM & Dual 2D Torus NoC",
        shortLabel: "L1 / NoC",
        role: "소프트웨어 관리 스크래치패드 · 2D NoC0 멀티캐스트 · 896 KiB 스트리밍 핑퐁",
        specs: "타일당 1.5 MiB L1 SRAM (칩당 180 MiB, 4칩 합산 720 MiB), 하드웨어 캐시 없음, Dual 2D Torus NoC (NoC0 + NoC1)",
        memoryMath: "M7a 448 KiB BH_MOE_GU 단일 슈퍼웨이브(49 토큰-전문가, 3웨이브 -> 1웨이브); M8d-v2 896 KiB 3-배치 핑퐁(128 KiB IN + 768 KiB GATHER) -> bh_prefill -33.8%",
        stageRoles: {
          cpu: "온칩 L1 SRAM 및 2D NoC 미사용.",
          hybrid: "Dense BFP8_b 타일 적재에만 제한적 사용.",
          pp4: "단일 칩 내 4코어 RISC-V 언팩 버퍼로 동작하나 3칩 L1(540 MiB)은 매 시점 유휴.",
          tp4_m72: "NoC0 2D 하드웨어 멀티캐스트(2 rects, dual_noc=1) + 448 KiB 슈퍼웨이브로 720 MiB L1 풀가동.",
          tp4_m82: "M8d-v2 896 KiB 3-배치 핑퐁 + Direct-in-Dst + TTI_REPLAY로 SrcA 재언팩 제거 및 프리필 33.8% 단축."
        },
        bottleneck: "하드웨어 프리페처가 없어 M5.1에서 B=32/64 SrcA 4x~8x 재언팩 발생 -> Direct-in-Dst와 896 KiB 핑퐁으로 해결."
      },
      eth: {
        title: "400G 이더넷 링 패브릭 (0-1-2-3-0)",
        shortLabel: "400G ETH",
        role: "물리 4칩 링 백본 (787 GB/s 실측 · 본 DeepSeek 호스트 어텐션 구조에서는 OCP 대기)",
        specs: "8x 400G 링크 / 16 활성 포트 (Board 0 PCB 0-1, Board 1 PCB 2-3, 외부 QSFP 0-3 & 1-2); ERISC 0.62 us(1 KB), 49 GB/s/link, 787 GB/s 합산",
        memoryMath: "DeepSeek TP=4는 호스트 CPU가 CSA2/mHC를 수행해 PCIe+AVX-512 AllReduce가 11.3 ms(0.2%)에 불과 -> ERISC 활성화 실익보다 OCP 가드 우선",
        stageRoles: {
          cpu: "물리 링크 대기 상태.",
          hybrid: "물리 링크 대기 상태.",
          pp4: "활성화는 호스트 경유 직렬 전달, 400G ETH 링은 대기.",
          tp4_m72: "물리 400G 링 연결 확인(787 GB/s). DeepSeek 호스트 어텐션 구조 특성상 PCIe+AVX-512 AR 채택, ETH는 OCP 대기.",
          tp4_m82: "OCP 보호 가드레일로 대기 유지(tt-lab Qwen4 등 온칩 어텐션/Phase 3 전환 시 즉시 787 GB/s 재투입 가능)."
        },
        bottleneck: "전-그리드 480코어 MoE 연산과 400G ETH 전송 동시 중첩 시 과전류(OCP) 트립 위험; PCIe+AVX-512 AR(0.2%)로 안전 대체."
      },
      gddr6: {
        title: "128 GiB GDDR6 Memory Castle (2,048 GB/s)",
        shortLabel: "GDDR6 Castle",
        role: "15,744 / 15,744 전체 라우팅 전문가 100% 상주 (99.92% 가용 점유)",
        specs: "4x 32 GiB (칩당 8채널 x 4,080 MiB = 31.875 GiB, 4칩 127.50 GiB 가용), 16 GT/s, 512 GB/s/칩 (합산 2,048 GB/s; BFP2_b 유효 BF16 9.87 TB/s 실측)",
        memoryMath: "칩당 Dense BFP4_b 1.10 GiB + 스크래치 0.06 GiB + HOT BFP2_b(2,828) 7.28 GiB + COLD TQ1_75(12,916) 23.40 GiB = 31.85 / 31.875 GiB (4칩 127.40 GiB, 비전 0 MiB)",
        stageRoles: {
          cpu: "127.50 GiB GDDR6 전혀 미사용 (0%).",
          hybrid: "Dense BFP8_b와 LM Head만 적재 (~12%). 라우팅 전문가 15,744개 미적재.",
          pp4: "15,744 전문가 100% 상주 달성. 단 PP=4 직렬 실행으로 매 시점 1칩 512 GB/s만 활용.",
          tp4_m72: "4칩 완전 대칭 TP=4 배치(31.85 GiB/칩). 매 토큰 4칩 2,048 GB/s 동시 스트리밍(유효 BF16 9.87 TB/s).",
          tp4_m82: "127.40 / 127.50 GiB (99.92%) 극한 패킹 + 8 MiB/ch 온칩 프리필 스크래치 + 0 MiB 비전 격리 완성."
        },
        bottleneck: "64B NoC 정렬 필수(TQ1_75 스트립 2,016 B -> 2,048 B 패딩). 채널당 0.27 MiB 여유뿐이므로 비전·Engram은 반드시 DDR5 격리."
      }
    }
  };

  var BLOCK_ORDER = ["cpu", "ddr5", "pcie", "tensix", "l1noc", "eth", "gddr6"];

  // Logical hit regions for direct pointer click / hover on canvas
  var HIT_RECTS = {
    cpu: { x: 16, y: 14, w: 332, h: 102 },
    ddr5: { x: 368, y: 14, w: 516, h: 102 },
    pcie: { x: 16, y: 128, w: 868, h: 64 },
    eth: { x: 356, y: 204, w: 188, h: 24 },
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

  function mergeData(input) {
    if (!input || typeof input !== "object") return DEFAULT_DATA;
    var stages = DEFAULT_DATA.stages.map(function (def) {
      var found = Array.isArray(input.stages)
        ? input.stages.find(function (s) { return s && s.id === def.id; })
        : null;
      return found ? Object.assign({}, def, found) : def;
    });
    var workloads = DEFAULT_DATA.workloads.map(function (def) {
      var found = Array.isArray(input.workloads)
        ? input.workloads.find(function (w) { return w && w.id === def.id; })
        : null;
      return found ? Object.assign({}, def, found) : def;
    });
    var components = {};
    BLOCK_ORDER.forEach(function (id) {
      var def = DEFAULT_DATA.components[id];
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

  window.initDeepSeekHardwareSim = function initDeepSeekHardwareSim(containerEl, externalData) {
    if (!containerEl) return null;

    var data = mergeData(externalData);
    var params = new URLSearchParams(window.location.search);
    var reducedMedia = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : { matches: false };
    var isReducedMotion = params.get("reducedMotion") === "1" || Boolean(reducedMedia.matches);

    var state = {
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

    var rafId = null;
    var lastTs = 0;

    // Clear and construct DOM skeleton
    containerEl.innerHTML = "";
    var root = el("div", "hw-sim");

    // 1. Control Bar
    var controls = el("div", "hw-sim-controls");
    var stageTabs = el("div", "hw-sim-stage-tabs");
    stageTabs.setAttribute("role", "tablist");
    stageTabs.setAttribute("aria-label", "하드웨어 매핑 진화 단계");

    var stageBtnMap = {};
    data.stages.forEach(function (st) {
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
    });

    var subbar = el("div", "hw-sim-subbar");

    var flowTabs = el("div", "hw-sim-flow-tabs");
    flowTabs.setAttribute("role", "tablist");
    flowTabs.setAttribute("aria-label", "워크로드 데이터 플로우");

    var flowBtnMap = {};
    data.workloads.forEach(function (wl) {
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
    var playBtn = el("button", "hw-sim-btn", state.isPlaying ? "일시정지" : "재생");
    playBtn.type = "button";
    playBtn.dataset.action = "toggle-play";
    playBtn.setAttribute("aria-pressed", state.isPlaying ? "true" : "false");
    playBtn.addEventListener("click", togglePlay);

    var stepBtn = el("button", "hw-sim-btn", "+1 Step");
    stepBtn.type = "button";
    stepBtn.dataset.action = "step";
    stepBtn.addEventListener("click", stepCycle);

    var speedGroup = el("div", "hw-sim-speed-group");
    speedGroup.setAttribute("role", "group");
    speedGroup.setAttribute("aria-label", "재생 속도");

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
    [
      { key: "throughput", label: "디코드 (평균 / 피크)" },
      { key: "cores", label: "활성 Tensix 코어" },
      { key: "gddr", label: "GDDR6 전문가 상주" },
      { key: "pcie", label: "PCIe DMA 상태" },
      { key: "bottleneck", label: "병목 진단" }
    ].forEach(function (m) {
      var item = el("div", "hw-sim-metric");
      var dt = el("dt", null, m.label);
      var dd = el("dd", "tabular", "-");
      item.appendChild(dt);
      item.appendChild(dd);
      telemetry.appendChild(item);
      metricRefs[m.key] = dd;
    });

    // 3. Main Split Stage (Canvas + Block Selector + Technical Inspector)
    var stageEl = el("div", "hw-sim-stage");
    var canvasWrap = el("div", "hw-sim-canvas-wrap");

    var canvas = el("canvas", "hw-sim-canvas");
    canvas.setAttribute("role", "img");
    canvas.setAttribute("aria-label", "Tenstorrent QuietBox 2 4x Blackhole P300c 하드웨어 매핑 인터랙티브 시뮬레이션");

    var blockNav = el("div", "hw-sim-block-nav");
    blockNav.setAttribute("role", "tablist");
    blockNav.setAttribute("aria-label", "하드웨어 블록 선택");

    var blockBtnMap = {};
    BLOCK_ORDER.forEach(function (blockId) {
      var comp = data.components[blockId];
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
    [
      { key: "stageRole", label: "현재 단계 동작" },
      { key: "workload", label: "선택 워크로드 경로" },
      { key: "specs", label: "검증 하드웨어 제원" },
      { key: "memoryMath", label: "메모리 · 통신 수식" },
      { key: "bottleneck", label: "병목 및 설계 근거" }
    ].forEach(function (row) {
      var wrap = el("div", "hw-sim-spec-row");
      var dt = el("dt", null, row.label);
      var dd = el("dd", "tabular", "");
      wrap.appendChild(dt);
      wrap.appendChild(dd);
      specList.appendChild(wrap);
      inspRefs[row.key] = dd;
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
      // Check eth first since it overlaps the top center of the board frame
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

    // State mutators
    function getActiveStage() {
      return data.stages.find(function (s) { return s.id === state.stageId; }) || data.stages[4];
    }

    function getActiveWorkload() {
      return data.workloads.find(function (w) { return w.id === state.flowId; }) || data.workloads[0];
    }

    function syncUI() {
      var st = getActiveStage();
      var wl = getActiveWorkload();
      var comp = data.components[state.selectedBlock] || data.components.tensix;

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

      playBtn.textContent = state.isPlaying ? "일시정지" : "재생";
      playBtn.setAttribute("aria-pressed", state.isPlaying ? "true" : "false");

      // Telemetry strip
      metricRefs.throughput.textContent = st.tokAvg + " / " + st.tokPeak + " tok/s";
      metricRefs.throughput.classList.toggle("is-accent", state.stageId === "tp4_m82" || state.stageId === "tp4_m72");
      metricRefs.throughput.classList.toggle("is-warn", state.stageId === "cpu" || state.stageId === "hybrid");
      metricRefs.cores.textContent = st.activeCores;
      metricRefs.gddr.textContent = st.gddrResidency;
      metricRefs.pcie.textContent = st.pcieState;
      metricRefs.bottleneck.textContent = st.bottleneck;
      metricRefs.bottleneck.classList.toggle("is-warn", state.stageId === "cpu" || state.stageId === "hybrid" || state.stageId === "pp4");

      // Inspector
      inspTitle.textContent = comp.title;
      inspRole.textContent = comp.role;
      inspRefs.stageRole.textContent = (comp.stageRoles && comp.stageRoles[state.stageId]) || st.summary;
      inspRefs.workload.textContent = wl.label + " (" + wl.metric + "): " + wl.pathNote;
      inspRefs.specs.textContent = comp.specs;
      inspRefs.memoryMath.textContent = comp.memoryMath;
      inspRefs.bottleneck.textContent = comp.bottleneck;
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
      // Focus relevant hardware block when switching special workloads so user sees immediate detail
      if (id === "engram") state.selectedBlock = "ddr5";
      else if (id === "slot") state.selectedBlock = "ddr5";
      else if (id === "vision") state.selectedBlock = "cpu";
      syncUI();
      renderFrame();
    }

    function selectBlock(id) {
      if (!data.components[id]) return;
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

    function drawHostPlane(t) {
      var stId = state.stageId;
      var flId = state.flowId;

      // 1A. Host CPU Block (x=16, y=14, w=332, h=102)
      var cpuHot = stId === "cpu" || stId === "hybrid";
      drawPanelFrame(16, 14, 332, 102, "cpu", cpuHot ? PALETTE.vermilionBright : PALETTE.cobalt);

      ctx.fillStyle = PALETTE.ink;
      ctx.font = "700 12.5px " + FONT_DISPLAY;
      ctx.fillText("Host CPU · Ryzen 7 9700X (Zen 5)", 28, 34);

      ctx.fillStyle = PALETTE.inkMuted;
      ctx.font = "500 10.5px " + FONT_SANS;
      var cpuSub = stId === "cpu"
        ? "8C/16T AVX-512 전체 추론 (45.3 GB/s 벽)"
        : (stId === "hybrid"
          ? "희소 MoE CPU 레인 + BAR4 스톨 위험"
          : (stId === "pp4"
            ? "청크 프리필(T>16) CPU 병목 · 1K TTFT 143.09 s"
            : (flId === "vision"
              ? "물리코어 0..7 고정 비전 인코딩 (1,021 ms)"
              : "CSA2 어텐션 · mHC · AVX-512 AR (2.12 us)")));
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
      ctx.fillText("분리피닝", 313, 99);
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
      ctx.fillText("Host DDR5-5600 RAM (249.3 GiB 가용 · 실측 45.3 GB/s)", 380, 34);

      ctx.fillStyle = PALETTE.inkMuted;
      ctx.font = "500 10.5px " + FONT_SANS;
      ctx.fillText("Engram 103.0 GiB · 런타임/KV ~43.4 GiB · 비전 494 MiB · 256K 슬롯 0.25 GB · 여유 101.86 GiB", 380, 50);

      // Partitioned Live DDR5 Memory Bar (x=380..872, w=492, h=28)
      var barX = 380;
      var barY = 60;
      var barW = 492;
      var barH = 26;
      var wEngram = Math.round(barW * (103.0 / 249.3)); // ~203 px
      var wRun = Math.round(barW * (43.4 / 249.3));     // ~86 px
      var wVis = 10; // emphasized sliver for 494 MiB visibility
      var wSlot = 26; // visual slot pool band (16 GiB cap)
      var wFree = barW - wEngram - wRun - wVis - wSlot;

      // Engram segment
      ctx.fillStyle = flId === "engram" ? PALETTE.cobaltDeep : PALETTE.engramBar;
      ctx.fillRect(barX, barY, wEngram, barH);
      if (flId === "engram") {
        // Scanning n-gram lookup beam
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
      ctx.font = "600 10.5px " + FONT_SANS;
      ctx.textAlign = "center";
      ctx.fillText("여유 101.86 GiB (swap 0.01G)", barX + wEngram + wRun + wVis + wSlot + wFree / 2, barY + 16);
      ctx.textAlign = "left";

      // Compact sub-labels below bar (non-overlapping)
      ctx.fillStyle = PALETTE.inkDim;
      ctx.font = "500 9.5px " + FONT_SANS;
      ctx.fillText("196.6B 1행 희소 조회", barX + 2, 102);
      ctx.textAlign = "center";
      ctx.fillText("ViT 494M · 256K 슬롯 0.25G", barX + wEngram + wRun + 22, 102);
      ctx.textAlign = "right";
      ctx.fillText("249.3 GiB", barX + barW, 102);
      ctx.textAlign = "left";
    }

    function drawPcieFabric(t) {
      var stId = state.stageId;
      var flId = state.flowId;
      var congested = stId === "hybrid";

      drawPanelFrame(16, 128, 868, 64, "pcie", congested ? PALETTE.vermilionBright : PALETTE.cobalt);

      ctx.fillStyle = PALETTE.ink;
      ctx.font = "700 11.5px " + FONT_DISPLAY;
      ctx.fillText("MEMORY FLOW · 4x 독립 PCIe Gen4 x4 루트 포트 DMA (~6.0 GB/s/칩 · 합산 ~24 GB/s)", 28, 145);

      ctx.textAlign = "right";
      ctx.fillStyle = congested ? PALETTE.vermilionBright : PALETTE.cobalt;
      ctx.font = "600 10.5px " + FONT_SANS;
      var pcieTag = stId === "cpu"
        ? "유휴 (CPU 단독 실행)"
        : (stId === "hybrid"
          ? "BAR4 18ms 콜드 미스 스톨 경고 (MMIO 50~150 MB/s 금지)"
          : (stId === "pp4"
            ? "직렬 파이프라인 핸드오프 (1칩/시점)"
            : (flId === "slot"
              ? "Host DDR5 0.24 s 슬롯 복원 (PCIe 최소 부하)"
              : (flId === "vision"
                ? "비전 토큰 임베딩만 4칩 주입 (0 MiB GDDR6)"
                : "Zero-Copy 핀드 DMA + Zen 5 AVX-512 4-way AllReduce (11.3 ms = 0.2%)"))));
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

      // Base track lines
      ctx.strokeStyle = PALETTE.lineDark;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(laneX1, yIn);
      ctx.lineTo(laneX2, yIn);
      ctx.moveTo(laneX1, yOut);
      ctx.lineTo(laneX2, yOut);
      ctx.stroke();

      // Static directional arrow heads (always visible, vital for reduced motion)
      var laneColor = stId === "cpu"
        ? PALETTE.inkDim
        : (congested ? PALETTE.vermilionBright : PALETTE.cobalt);
      drawArrowHead(ctx, laneX2 - 4, yIn, 0, 5, laneColor);
      drawArrowHead(ctx, laneX1 + 4, yOut, Math.PI, 5, laneColor);

      // Animated telemetry packets matching stage physics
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

      // 4 Vertical Root-Port Drop Connectors from PCIe Bus into BH0..BH3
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

    function drawCorePlane(t) {
      var stId = state.stageId;
      var flId = state.flowId;
      var activePPChip = Math.floor(t * 1.1) % 4;
      var isTP4 = stId === "tp4_m72" || stId === "tp4_m82";

      // Outer Board 0 & Board 1 Frames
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

      // Physical 400G Ethernet Ring Bridge between Board 0 & Board 1 (x=356..544, y=204..228)
      var ethSel = state.selectedBlock === "eth";
      var ethHov = state.hoveredBlock === "eth";
      roundRectPath(ctx, 356, 204, 188, 22, 3);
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
      ctx.fillText("400G ETH Ring · 787 GB/s (OCP 대기)", 450, 218);
      ctx.textAlign = "left";

      // Draw each of the 4 Blackhole ASICs (BH0..BH3)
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

        // Chip Header Bar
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

        // 12 x 10 = 120 Tensix Core Starfield Matrix!
        var gridX = cx + 8;
        var gridY = chipY + 23;
        var cols = 12;
        var rows = 10;
        var cellW = 12;
        var cellH = 10;
        var gapX = 3;
        var gapY = 3;

        // DSpark-3 burst cadence wave in M8.2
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
                // Dim pipeline bubble
                lum = 0.09;
              }
            } else if (stId === "tp4_m72") {
              // Synchronized 480-core NoC0 multicast sweep + 36-tile SFPU
              var mcastWave = 0.5 + 0.5 * Math.sin(t * 7.2 - (c * 0.32 + r * 0.28));
              var isSfpuZone = r >= 7 && c < 12;
              cellColor = (isSfpuZone && mcastWave > 0.72) ? PALETTE.tealAccent : PALETTE.cobalt;
              lum = 0.42 + 0.58 * mcastWave;
            } else if (stId === "tp4_m82") {
              // Ultra-dense lockstep 480-core FPU/SFPU + DSpark-3 burst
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

        // On-Chip L1 SRAM & Dual 2D Torus NoC Bar (directly below Starfield, y=396..436)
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
        ctx.font = "600 9px " + FONT_SANS;
        var l1Note = stId === "tp4_m82"
          ? "896K 3-배치 핑퐁"
          : (stId === "tp4_m72"
            ? "448K 슈퍼웨이브"
            : (chipActive ? "5-RISC-V 언팩" : "대기"));
        ctx.fillText(l1Note, cx + chipW - 7, l1Y + 14);
        ctx.textAlign = "left";

        // L1 Fill Gauge
        ctx.fillStyle = PALETTE.tileIdle;
        ctx.fillRect(cx + 7, l1Y + 21, chipW - 14, 10);
        if (chipActive) {
          var l1FillRatio = stId === "tp4_m82" ? 0.92 : (stId === "tp4_m72" ? 0.78 : (stId === "pp4" ? 0.58 : 0.25));
          var fillW = Math.round((chipW - 14) * l1FillRatio);
          ctx.fillStyle = stId === "hybrid" ? PALETTE.vermilion : PALETTE.cobaltDeep;
          ctx.fillRect(cx + 7, l1Y + 21, fillW, 10);
          // Moving NoC prefetch cursor
          var cursorX = cx + 7 + ((t * 95 + chipIdx * 23) % Math.max(12, fillW - 10));
          ctx.fillStyle = PALETTE.cobalt;
          ctx.fillRect(cursorX, l1Y + 21, 10, 10);
        }
      }

      // Sequential handoff arrow indicator in PP=4 mode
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

    function drawGddrCastle(t) {
      var stId = state.stageId;
      var activePPChip = Math.floor(t * 1.1) % 4;
      var isTP4 = stId === "tp4_m72" || stId === "tp4_m82";

      drawPanelFrame(16, 458, 868, 152, "gddr6");

      ctx.fillStyle = PALETTE.ink;
      ctx.font = "700 12px " + FONT_DISPLAY;
      ctx.fillText("MEMORY CASTLE · 128 GiB GDDR6 (2,048 GB/s · BFP2_b 유효 9.87 TB/s)", 28, 476);

      ctx.textAlign = "right";
      ctx.fillStyle = (stId === "cpu" || stId === "hybrid") ? PALETTE.vermilionBright : PALETTE.cobalt;
      ctx.font = "600 10.5px " + FONT_SANS;
      var castleTag = stId === "cpu"
        ? "0.00 / 127.50 GiB (미사용)"
        : (stId === "hybrid"
          ? "~15 GiB Dense만 적재 · 라우팅 전문가 0%"
          : (stId === "pp4"
            ? "127.40 GiB 상주 · 1칩(512 GB/s) 순차 읽기"
            : "127.40 / 127.50 GiB (99.92%) · 비전 0 MiB"));
      ctx.fillText(castleTag, 872, 476);
      ctx.textAlign = "left";

      // Legend Row (y=493)
      var legItems = [
        { label: "COLD BH-TQ1_75 (23.40G/칩 · 12,916 exp)", color: PALETTE.coldBar, x: 28 },
        { label: "HOT BFP2_b (7.28G/칩 · 2,828 exp)", color: PALETTE.hotBar, x: 288 },
        { label: "Dense BFP4_b + 스크래치 (1.16G/칩)", color: PALETTE.denseBar, x: 512 },
        { label: "Vision 0 MiB", color: PALETTE.tealAccent, x: 742 }
      ];
      legItems.forEach(function (it) {
        ctx.fillStyle = it.color;
        ctx.fillRect(it.x, 485, 9, 9);
        ctx.fillStyle = PALETTE.inkMuted;
        ctx.font = "500 9.5px " + FONT_SANS;
        ctx.fillText(it.label, it.x + 13, 493);
      });

      // 4 Per-Chip GDDR6 Castle Columns aligned directly underneath BH0..BH3!
      var chipXs = [28, 238, 470, 680];
      var chipW = 194;

      for (var i = 0; i < 4; i++) {
        var cx = chipXs[i];
        var readingNow = isTP4 || (stId === "pp4" && i === activePPChip) || (stId === "hybrid");

        // Animated vertical GDDR6 -> Tensix read lane connecting Memory Castle up to L1/Tensix!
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

        // Per-chip castle container
        roundRectPath(ctx, cx, 504, chipW, 94, 3);
        ctx.fillStyle = PALETTE.surfaceDeep;
        ctx.fill();
        ctx.strokeStyle = readingNow ? "rgba(99, 155, 255, 0.45)" : PALETTE.lineDark;
        ctx.lineWidth = 1;
        ctx.stroke();

        // Chip label & occupancy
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

        // Segmented Memory Castle Bar (x=cx+8, w=178, h=22)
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
          var wCold = Math.round(bw * (23.40 / 31.875)); // 131 px
          var wHot = Math.round(bw * (7.28 / 31.875));   // 41 px
          var wDense = bw - wCold - wHot;                // 6 px

          ctx.fillStyle = PALETTE.coldBar;
          ctx.fillRect(bx, by, wCold, bh);

          ctx.fillStyle = PALETTE.hotBar;
          ctx.fillRect(bx + wCold, by, wHot, bh);

          ctx.fillStyle = PALETTE.denseBar;
          ctx.fillRect(bx + wCold + wHot, by, wDense, bh);

          // Animated memory channel read sweep when actively streaming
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

        // Bandwidth & residency footer inside chip castle
        ctx.fillStyle = PALETTE.inkDim;
        ctx.font = "500 9.5px " + FONT_SANS;
        var chNote = stId === "cpu"
          ? "8채널 대기 (0 GB/s)"
          : (stId === "hybrid"
            ? "Dense BFP8_b · 0 전문가"
            : (readingNow ? "8ch x 4,080 MiB · 512 GB/s 활성" : "8ch 상주 · 버블 대기 (0 GB/s)"));
        ctx.fillText(chNote, cx + 8, 580);

        ctx.fillStyle = PALETTE.inkMuted;
        ctx.font = "600 9px " + FONT_SANS;
        ctx.fillText("Vision: 0 MiB · CPU Exp: 0", cx + 8, 592);
      }
    }

    function renderFrame() {
      if (state.destroyed || !ctx) return;
      var scaleX = canvas.width / LOGICAL_W;
      var scaleY = canvas.height / LOGICAL_H;

      ctx.save();
      ctx.scale(scaleX, scaleY);

      // Matte Obsidian Canvas Stage Ground
      ctx.fillStyle = PALETTE.obsidian;
      ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

      var t = state.simTime;
      drawHostPlane(t);
      drawPcieFabric(t);
      drawCorePlane(t);
      drawGddrCastle(t);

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

    // Listen for live prefers-reduced-motion changes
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

    // Initial sync, sizing, and loop start
    syncUI();
    resizeCanvas();
    if (state.isPlaying) {
      scheduleLoop();
    }

    return {
      setStage: setStage,
      setFlow: setFlow,
      selectBlock: selectBlock,
      step: stepCycle,
      togglePlay: togglePlay,
      setSpeed: setSpeed,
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
