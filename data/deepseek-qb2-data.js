/* Verified, 100% de-identified data module for deepseek-qb2.html.
 * Primary source: docs/deepseek_qb2_deepdive.md (verified against HF artifacts,
 * DESIGN_TP4.md, DESIGN_M7.md, WAVE3_ROOFLINE.md, bench_tp4_m8_wave5.json, and arXiv papers).
 */

window.DEEPSEEK_QB2_DATA = {
  captions: {
    memoryBudget:
      "748.5B DeepSeek-V4.1-Flash (BF16 환산 ~1,497 GB, 산출)가 GSQ-RCO IQ1_M (112.73 GiB) + Engram IQ4_NL (103.00 GiB) + DSpark-3 (7.92 GiB) + mmproj-Q8_0 (494 MiB)로 압축된 뒤, 4x Blackhole GDDR6 (127.40 / 127.50 GiB, 15,744 전문가 100% 상주, Vision 0 MiB)와 Host DDR5 (249.3 GiB 중 101.86 GiB 여유)에 물리 분리 배치된 실측 메모리 예산.",
    ppVsTp:
      "PP=4 직렬 파이프라인(B=1에서 3칩 360코어 유휴 = 75% 버블, 14.85 avg / 18.03 peak tok/s, 1K TTFT 143.09 s)과 Virtual 1-GPU 대칭 TP=4(480 Tensix 동기 실행 + 4x PCIe Gen4 x4 DMA / AVX-512 AllReduce 0.2%, M7.2 85.10 -> M8.2-v3 + Wave 5B 116.66 avg / 153.43 peak tok/s, LiteLLM 119.54 / 157.40 tok/s, 1K TTFT 3.59 s) 실측 비교."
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
        bottleneck: "DDR5 실측 45.3 GB/s 대역폭 벽",
        summary:
          "4칩 Blackhole 미사용. Ryzen 7 9700X가 748.5B 가중치를 Host DDR5에서 직접 읽어 3.49 tok/s에 정체합니다 (초기 동적 BAR4 승격 + 72스레드 스핀 실패 시 0.92 tok/s까지 추락)."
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
        bottleneck: "CPU 희소 전문가 레인 & BAR4 업로드 스톨",
        summary:
          "40L Dense와 LM Head(129280x5120)만 4칩 BFP8_b로 올려 LM Head를 5.8x 가속했습니다. Passive OpenMP 분할로 6.25 tok/s를 확보했으나 희소 전문가 CPU 레인이 천장을 형성합니다."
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
        bottleneck: "PP=4 75% 파이프라인 버블 & 1K TTFT 143.09 s",
        summary:
          "HOT BFP2_b(2,978)와 4코어 RISC-V COLD BH-TQ1_75(12,766)로 15,744 전문가 100% GDDR6 상주를 달성했습니다. 그러나 B=1에서 3칩(360코어)이 매 순간 유휴 상태에 갇힙니다."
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
        bottleneck: "프리필 Dense 바운스, 63K 캐시 스캔, 8K 한계",
        summary:
          "4칩을 단일 가상 GPU 대칭 TP=4로 통합하고 5코어 NCRISC, 2D NoC0 멀티캐스트, 36타일 분산 SFPU SwiGLU를 투입해 PP=4 대비 디코드 5.73x, 1K TTFT 29.5x(4.85 s)를 돌파했습니다."
      },
      {
        id: "tp4_m82",
        label: "5. M8.2-v3 + Wave 5B (256K + Vision)",
        shortLabel: "5. M8.2 + Wave 5B",
        tokAvg: "116.66",
        tokPeak: "153.43",
        activeCores: "480 / 480 (100%)",
        gddrResidency: "100% (2,828 HOT + 12,916 COLD)",
        pcieState: "Zero-Copy 스트리밍 + AVX-512 AR (0.2%)",
        bottleneck: "실리콘 균형점 도달 (0/480 카나리아)",
        summary:
          "896 KiB 스트리밍 Dense(-33.8%), L3-hot wo_a+wo_b, IntervalSet(+32% 디코드), 256K 7/7 Needle, 0.24 s 슬롯 복원, 0-VRAM CPU 비전을 통합해 116.66 avg / 153.43 peak tok/s(LiteLLM 119.54 / 157.40)를 달성했습니다."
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
        label: "Engram 조건부 메모리 Host-RAM 룩업",
        shortLabel: "Engram DDR5",
        metric: "103.00 GiB DDR5 mmap / 0 MiB GDDR6",
        pathNote:
          "Zen 5 CPU (토큰 n-gram 해시) -> 256 GB Host DDR5 (196.6B Engram-IQ4_NL 테이블, 토큰당 1행 희소 조회) -> 레이어 1 및 14 engram_kv (25600x6144, TP=4 4칩 BFP4_b) 합류"
      },
      {
        id: "slot",
        label: "256K 컨텍스트 Slot-Cache 복원",
        shortLabel: "256K 슬롯 복원",
        metric: "4K 복원 0.24-0.27 s / 256K 슬롯 0.25 GB (7/7 Needle)",
        pathNote:
          "Host DDR5 Slot-Parking 풀 (최대 4슬롯 / 16 GiB, NVMe 스필오버) -> IntervalSet O(log M) 선택 무효화 -> 활성 CSA2+FP4 KV 버퍼 즉시 복원 -> 잔여 101.86 GiB RAM 유지"
      },
      {
        id: "vision",
        label: "0-VRAM Zen 5 고정 CPU 비전",
        shortLabel: "0-VRAM CPU 비전",
        metric: "ViT 1,021 ms / 이미지 TTFT 1.85 s / 0 MiB GDDR6",
        pathNote:
          "672x378 입력 이미지 -> Host DDR5 (mmproj-Q8_0 494 MiB) -> Zen 5 물리코어 0..7 고정 실행 -> 비전 토큰 임베딩만 4칩 TP=4 텍스트 프리필 경로로 주입 (GDDR6 전문가 축출 0건)"
      }
    ],

    components: {
      cpu: {
        title: "Zen 5 Host CPU (Ryzen 7 9700X)",
        role: "오케스트레이션 · CSA2 어텐션 · mHC · AVX-512 AllReduce · 0-VRAM 비전",
        specs:
          "8코어 / 16스레드 Zen 5 (최대 5.58 GHz), 32 MiB 공유 L3, 풀 512-bit AVX-512 (BF16/VNNI/VBMI2). 물리코어 0..7 OpenMP 피닝, CPU 11 PipeWorker, CPU 12 AsyncReducer, CPU 13..15 Chip 1..3 워커 분리.",
        memoryMath:
          "4 MiB L3-hot 융합 wo_a -> BF16 -> wo_b (슬랩당 64 MiB DRAM 바운스 제거); sparse_attn_finish vdpbf16ps 피크 91.6% 도달.",
        stageRoles: {
          cpu: "전체 748.5B Dense + Sparse 연산을 AVX-512로 단독 수행. 45.3 GB/s DDR5 한계에 막혀 3.49 tok/s.",
          hybrid: "희소 라우팅 전문가 연산을 Passive OpenMP로 전담하며 4칩 Dense 결과와 합류(6.25 tok/s 천장).",
          pp4: "토큰당 어텐션·라우팅과 100% CPU 청크 프리필(T>16)을 담당해 1K 콜드 TTFT 143.09 s 병목 유발.",
          tp4_m72: "16-CPU 분리 피닝 확립. CSA2 어텐션, mHC, 4-way AVX-512 AllReduce(11.3 ms/40L) 실행.",
          tp4_m82: "L3-hot wo_a+wo_b 융합, IntervalSet O(log M) 캐시 무효화(+32%), 코어 0..7 고정 0-VRAM 비전(1.85 s) 수행."
        },
        bottleneck:
          "BH_DEC_OVERLAP=1 활성 스핀 오버랩 시 SMT 형제 코어 경합으로 119.4 -> 66.1 tok/s(-45%) 역행하여 0으로 고정."
      },
      ddr5: {
        title: "256 GB Host DDR5-5600 RAM",
        role: "Engram 103.00 GiB 매핑 · 256K Slot-Cache 풀 · 0-VRAM 비전 가중치",
        specs:
          "256 GB 명목 / 249.3 GiB OS 가용, 듀얼채널 이론 89.6 GB/s, QB2 8스레드 STREAM 실측 읽기 천장 45.3 GB/s.",
        memoryMath:
          "Engram-IQ4_NL 103.00 GiB + 런타임/활성 256K KV/핀드 DMA/mmproj(494 MiB) ~44.4 GiB + 슬롯 풀(상한 16 GiB; 256K=0.25 GB) -> 256K+3슬롯 후 101.86 GiB 여유(스왑 0.01 GiB).",
        stageRoles: {
          cpu: "전체 모델 가중치와 KV를 DDR5에서 스트리밍. 45.3 GB/s 읽기 천장이 3.49 tok/s를 직접 제한.",
          hybrid: "희소 전문가 15,360개와 Engram 테이블을 보관하며 CPU 레인이 매 토큰 DDR5에서 6개 전문가를 읽음.",
          pp4: "Engram 103.00 GiB와 활성 KV를 보관해 GDDR6 127.50 GiB 전체를 MoE 전문가에 양보.",
          tp4_m72: "Engram mmap + 칩당 40 MiB 핀드 PCIe DMA 스테이징 버퍼 제공. 최대 컨텍스트 8K 구간 운영.",
          tp4_m82: "256K 활성 KV + 4슬롯/16 GiB Slot-Parking(0.24-0.27 s 복원) + 494 MiB 비전 보관 후 101.86 GiB 여유 유지."
        },
        bottleneck:
          "45.3 GB/s는 밀집 디코드에는 좁지만, 토큰당 1행 희소 조회(Engram)와 0.25 GB 압축 슬롯 복원에는 여유 대역폭."
      },
      pcie: {
        title: "4x 독립 PCIe Gen4 x4 루트 포트 DMA",
        role: "호스트 <-> 4칩 활성화 스트리밍 & 4-way 부분합 수집",
        specs:
          "Blackhole 실리콘 PCIe Gen5 지원 / QB2 실측 활성 링크: 무스위치 4x 독립 CPU 루트 포트 PCIe Gen4 x4 (16 GT/s x4), 칩당 ~6.0 GB/s (4칩 합산 ~24 GB/s), BAR4=32 GiB.",
        memoryMath:
          "디코드 T=6 출력 120 KiB -> ~20 us DMA + 2.12 us AVX-512 합산 (40층 AllReduce 11.3 ms = 0.2%); 프리필 40 MiB 핀드 DMA 버퍼 8.5 ms(in) + 6.7 ms(out).",
        stageRoles: {
          cpu: "가속기 미사용으로 PCIe 데이터 트래픽 유휴.",
          hybrid: "동적 BAR4 승격 시 콜드 미스마다 18 ms 업로드 스톨 발생(0.92 tok/s 추락). Passive Dense 분할로 완화.",
          pp4: "레이어 경계 활성화 벡터를 BH0 -> BH1 -> BH2 -> BH3 순으로 직렬 핸드오프.",
          tp4_m72: "4개 독립 루트 포트 동시 핀드 DMA 활성화(~24 GB/s). 칩 출력은 디바이스 주도 noc_write_wide_bulk 사용.",
          tp4_m82: "M8d-v2 896 KiB 스트리밍 콜백과 Zero-Copy 핀드 버퍼로 PCIe 오버헤드를 0.2% 수준으로 억제."
        },
        bottleneck:
          "CPU BAR4 MMIO 읽기는 비캐시 직렬화로 50-150 MB/s로 붕괴하므로 전면 금지하고 디바이스 주도 DMA 쓰기만 허용."
      },
      tensix: {
        title: "4x Blackhole P300c · 480 Tensix & 2,400 RISC-V",
        role: "대칭 TP=4 행렬곱(MVMUL) · 5코어 실시간 TQ1_75 언팩 · 분산 SFPU SwiGLU",
        specs:
          "2x P300c 듀얼 ASIC 카드 (Board 0: BH0+BH1, Board 1: BH2+BH3), 1,350 MHz AICLK, 칩당 120 Tensix (총 480) x 5 RISC-V (BRISC/NCRISC/TRISC0..2 = 총 2,400), FPU ~331.6 TFLOPS.",
        memoryMath:
          "gate_up 120타일 5T3S K-split (유휴 0%), down DN_STEAL (3.00 -> 2.67 스트립/타일), 36타일 분산 SFPU SwiGLU (~31 ns/32f), DSPARK_T6_25E = 464.6 us.",
        stageRoles: {
          cpu: "480개 Tensix 코어 전체 유휴(0/480 활성).",
          hybrid: "Dense와 LM Head 구간에서만 간헐 버스트 가동 후 희소 전문가 CPU 완료 대기.",
          pp4: "레이어 파이프라인 직렬 실행으로 매 순간 1칩 120코어만 활성, 나머지 3칩 360코어(75%) 유휴.",
          tp4_m72: "480/480 전 타일 동기 가동 전환. 5코어 NCRISC + 36타일 분산 SFPU SwiGLU로 85.10 / 112.47 tok/s 돌파.",
          tp4_m82: "M8d-v2 스트리밍 Dense + DSpark-3 통합 풀로 480코어 균형 가동(116.66 / 153.43 tok/s, 0/480 스택 카나리아)."
        },
        bottleneck:
          "PP=4의 75% 유휴 버블을 TP=4로 완전 제거; 5코어 RISC-V 스택 오버플로 검증은 0/480 카나리아 통과."
      },
      l1noc: {
        title: "720 MiB 온칩 L1 SRAM & Dual 2D Torus NoC",
        role: "소프트웨어 관리 스크래치패드 · 2D NoC0 멀티캐스트 · 896 KiB 스트리밍 핑퐁",
        specs:
          "타일당 1.5 MiB L1 SRAM (칩당 180 MiB, 4칩 720 MiB), 하드웨어 캐시·프리페처 없음, Dual 2D Torus NoC (NoC0 + NoC1).",
        memoryMath:
          "M7a 448 KiB BH_MOE_GU 단일 슈퍼웨이브 (49 토큰-전문가, 3웨이브 -> 1웨이브); M8d-v2 896 KiB 3-배치 핑퐁 (128 KiB IN + 768 KiB GATHER) -> bh_prefill -33.8%.",
        stageRoles: {
          cpu: "온칩 L1 SRAM 및 2D Torus NoC 미사용.",
          hybrid: "Dense BFP8_b 타일 적재에만 제한적으로 활용.",
          pp4: "단일 칩 내 2-계층 전문가 타일 로드에 사용되나 3개 유휴 칩의 540 MiB L1이 놀고 있음.",
          tp4_m72: "NoC0 하드웨어 2D 멀티캐스트(2 rects, dual_noc=1) + 448 KiB 슈퍼웨이브 + Direct-in-Dst 활성화.",
          tp4_m82: "풀 896 KiB 3-배치 핑퐁 스트리밍(M8d-v2)으로 프리필 Dense 처리 시간을 33.8% 단축."
        },
        bottleneck:
          "하드웨어 프리페처 부재로 M5.1에서 B=32/64 SrcA 재언팩이 4-8x 발생했으나 Direct-in-Dst + TTI_REPLAY로 해결."
      },
      eth: {
        title: "400G 이더넷 링 패브릭 (0-1-2-3-0)",
        role: "물리 4칩 링 백본 (787 GB/s 보유 · 본 DeepSeek 호스트 어텐션 구조에서는 대기)",
        specs:
          "8x 400G 링크 / 16 활성 포트 (Board 0 PCB 0-1, Board 1 PCB 2-3, 외부 Samtec/QSFP 0-3 및 1-2). ERISC 실측: 0.62 us (1 KB), 0.95 us (16 KB), 49 GB/s/link, 787 GB/s 합산.",
        memoryMath:
          "호스트 CPU CSA2/mHC 구조상 PCIe+AVX-512 AllReduce가 전체 40층 11.3 ms (0.2%)뿐 -> ERISC 활성화 시 OCP 트립 리스크 대비 실익 미미.",
        stageRoles: {
          cpu: "물리 링 미사용(대기).",
          hybrid: "물리 링 미사용(대기).",
          pp4: "칩 간 스테이지 전환이 호스트 경로를 거쳐 400G ETH 링은 대기 상태 유지.",
          tp4_m72: "PCIe+AVX-512 AllReduce가 0.2%로 검증되어 ERISC 400G 링은 OCP 안전 경계상 대기 유지.",
          tp4_m82: "물리 787 GB/s 백본 보존(향후 Phase 3 온칩 어텐션 전환 시 즉시 재사용 가능, 현재 OCP 가드 대기)."
        },
        bottleneck:
          "전-그리드 MoE 연산과 400G ETH 대용량 전송 중첩 시 과전류(OCP) 보호 트립 주의; 현재 호스트 AllReduce(0.2%)가 최적."
      },
      gddr6: {
        title: "128 GiB GDDR6 Memory Castle (2,048 GB/s)",
        role: "15,744 / 15,744 전체 라우팅 전문가 100% 상주 (가용 99.92% / 명목 99.6%)",
        specs:
          "4x 32 GiB (칩당 8채널 x 4,080 MiB = 31.875 GiB, 4칩 127.50 GiB 가용), 16 GT/s, 512 GB/s/chip (4칩 2,048 GB/s; BFP2_b 유효 BF16 9.87 TB/s 실측).",
        memoryMath:
          "칩당 Dense BFP4_b 1.10 GiB (141.2 MiB/ch) + Prefill 스크래치 0.06 GiB (8 MiB/ch) + HOT BFP2_b(2,828) 7.28 GiB + COLD TQ1_75(12,916) 23.40 GiB = 31.85 / 31.875 GiB (4칩 127.40 GiB, Vision 0 MiB).",
        stageRoles: {
          cpu: "GDDR6 127.50 GiB 전체 미사용.",
          hybrid: "40L Dense와 LM Head(BFP8_b)만 상주. 15,360 라우팅 전문가는 DDR5에 잔류.",
          pp4: "HOT BFP2_b(2,978) + COLD TQ1_75(12,766)로 100% 상주 최초 달성(단 PP=4로 512 GB/s만 단칩 사용).",
          tp4_m72: "4칩 완전 대칭 TP=4 배치로 2,048 GB/s 합산 대역폭 동시 동원 + 채널당 8 MiB Prefill 스크래치 추가.",
          tp4_m82: "HOT 2,828(29.13 GiB) + COLD 12,916(93.61 GiB) + Dense(4.41 GiB) + 스크래치(0.25 GiB) = 127.40 GiB 완결, Vision 0 MiB."
        },
        bottleneck:
          "64B NoC 정렬 필수(TQ1_75 k=576 스트립 2,016 B -> 2,048 B 패딩); 0.27 MiB/ch 여유만 남긴 극한 밀도이므로 비전·Engram은 DDR5로 격리."
      }
    }
  },

  anatomy: [
    {
      title: "Zen 5 Host CPU (AMD Ryzen 7 9700X)",
      specLine: "8코어 / 16스레드 (5.58 GHz) · 32 MiB 공유 L3 · 풀 512-bit AVX-512 · 물리코어 분리 피닝",
      description:
        "단순 호스트 제어기가 아니라 CSA2 희소 어텐션(sparse_attn_finish vdpbf16ps 피크 91.6%), Single-Pass mHC 잔차 혼합, RMSNorm/RoPE, 라우터, 토큰 샘플러, 4-way AVX-512 AllReduce, 그리고 0-VRAM 비전 인코딩(mmproj-Q8_0)을 전담합니다. OpenMP를 물리코어 0..7에 1:1 피닝하고 PipeWorker(CPU 11), AsyncReducer(CPU 12), Chip 1..3 워커(CPU 13..15)를 격리해 SMT 스핀 경합을 원천 차단했습니다.",
      placementMath:
        "핵심 최적화: 4 MiB L3-hot 융합 wo_a -> BF16 -> wo_b (슬랩당 64 MiB DRAM 바운스 제거) | IntervalSet O(log M) 캐시 무효화(+32% 디코드)"
    },
    {
      title: "256 GB Host DDR5-5600 RAM (가용 249.3 GiB)",
      specLine: "듀얼채널 이론 89.6 GB/s · QB2 8스레드 STREAM 실측 45.3 GB/s · 256K 후 101.86 GiB 여유",
      description:
        "행렬곱이 아닌 토큰당 1행 희소 룩업 테이블인 196.6B Engram-IQ4_NL(103.00 GiB)을 mmap으로 상주시켜 GDDR6 103 GiB를 온전히 MoE 전문가에 양보합니다. 여기에 256K 활성 KV, 최대 4슬롯/16 GiB 상한의 멀티턴 Slot-Parking 풀(NVMe 스필오버), 494 MiB 비전 가중치, 핀드 PCIe DMA 스테이징 버퍼를 배치하고도 101.86 GiB 여유(스왑 0.01 GiB)를 유지합니다.",
      placementMath:
        "분할 합계: Engram 103.00 GiB + 런타임·활성 KV·DMA·비전 ~44.4 GiB + 슬롯 풀(256K=0.25 GB) = ~147.44 GiB 사용 / 101.86 GiB 잔여"
    },
    {
      title: "4x 독립 PCIe Gen4 x4 루트 포트 DMA",
      specLine: "실리콘 Gen5 지원 / QB2 실측 무스위치 4x PCIe Gen4 x4 (16 GT/s) · ~6.0 GB/s/chip (~24 GB/s 합산)",
      description:
        "Blackhole 실리콘은 PCIe Gen5를 지원하지만 실제 QuietBox 2 보드는 PCIe 스위치 없이 4개 ASIC이 각각 독립된 CPU 루트 포트(Gen4 x4)에 직결됩니다. CPU의 BAR4 MMIO 읽기는 50-150 MB/s로 붕괴하므로 전면 금지하고, 호스트->칩은 WC write_dram(4.5-5.5 GB/s/chip), 칩->호스트는 반드시 디바이스 주도 noc_write_wide_bulk DMA로 핀드 호스트 버퍼(TENSTORRENT_IOCTL_PIN_PAGES)에 기록합니다.",
      placementMath:
        "디코드 T=6 출력 120 KiB: ~20 us DMA + 2.12 us AVX-512 합산 (40층 AllReduce 총 11.3 ms = 0.2%) | 프리필 40 MiB 버퍼 8.5 ms(in) + 6.7 ms(out)"
    },
    {
      title: "2x Blackhole P300c 듀얼 ASIC & 400G 이더넷 링",
      specLine: "Board 0 (BH0+BH1) + Board 1 (BH2+BH3) · AICLK 1,350 MHz · 물리 400G 링 787 GB/s (OCP 대기)",
      description:
        "Strata 호스트 런타임(ds4_model.cu)에는 4개 칩을 1개 논리 장치(Virtual 1-GPU, BH_VRAM_GIB=140)로 추상화하고, 내부 4개 고정 스레드가 락프리 스핀 배리어로 대칭 TP=4를 동시 구동합니다. 물리 400G 이더넷 링(0-1-2-3-0, 8링크/16포트, 0.62 us, 787 GB/s)이 탑재되어 있으나, 호스트 어텐션 구조상 PCIe+AVX-512 AllReduce가 0.2%뿐이고 전-그리드 MoE 중첩 시 OCP 가드레일이 있어 ETH 링은 Phase 3 예약 대기로 유지합니다.",
      placementMath:
        "시스템 전력: 카드당 550-600 W TBP, 수랭 일체형 피크 1,300-1,500 W (1,600 W PSU) | 공식 QuietBox 2 MSRP $9,999 USD"
    },
    {
      title: "480 Tensix 코어 · 2,400 RISC-V · 720 MiB L1 SRAM & NoC",
      specLine: "칩당 120 Tensix x 5 RISC-V (BRISC/NCRISC/TRISC0..2) · 1.5 MiB L1/타일 · Dual 2D Torus NoC",
      description:
        "하드웨어 캐시와 프리페처가 없는 공간 컴퓨팅 실리콘입니다. 480개 타일 전체의 5개 Baby RISC-V 코어가 2,932 B 1-사이클 TCM-LUT로 1.75 bpw COLD 가중치를 실시간 병렬 언팩하고(0/480 스택 카나리아), FPU(TT_OP_MVMUL, ~331.6 TFLOPS)가 TTI_REPLAY + Direct-in-Dst로 행렬곱을 수행합니다. 36타일 분산 SFPU가 클램프 SwiGLU(~31 ns/32 floats)를 직접 처리하며, NoC0 2D 멀티캐스트와 896 KiB 3-배치 스트리밍 핑퐁(M8d-v2)으로 프리필을 가속합니다.",
      placementMath:
        "L1 예산: M7a 448 KiB BH_MOE_GU 단일 슈퍼웨이브(49 토큰-전문가) | M8d-v2 896 KiB 핑퐁(128 KiB IN + 768 KiB GATHER, bh_prefill -33.8%)"
    },
    {
      title: "128 GiB GDDR6 Memory Castle (가용 127.50 GiB)",
      specLine: "32채널 x 4,080 MiB · 512 GB/s/칩 (2,048 GB/s 합산) · BFP2_b 유효 BF16 9.87 TB/s 실측",
      description:
        "메인 백본 15,360개와 DSpark-3 드래프터 384개를 합친 총 15,744개 라우팅 전문가 전원을 4칩에 완전 대칭 TP=4로 100% 상주시켰습니다(CPU 전문가 레인 0%). Zipf 디코드 열도 기반으로 최빈도 2,828개는 하드웨어 네이티브 BFP2_b(55.4 us)에, 나머지 12,916개는 64바이트 스트립 정렬된 1.75 bpw BH-TQ1_75(2,016 B -> 2,048 B 패딩)에 배치해 가용 메모리의 99.92%(127.40 / 127.50 GiB)를 오차 없이 채웠습니다.",
      placementMath:
        "칩당 정밀 배치: Dense BFP4_b 1.10 GiB + Prefill 스크래치 0.06 GiB + HOT 7.28 GiB + COLD 23.40 GiB = 31.85 / 31.875 GiB (Vision 0 MiB)"
    }
  ],

  memoryPartitions: [
    {
      domain: "GDDR6 · Dense 가중치 (BH0..BH3)",
      contents: "40L Dense + Engram KV + LM Head (BFP4_b + Markov BFP8)",
      used: "4.41 GiB (1.10 / 칩)",
      headroom: "4.50 GiB 한도 (141.2 / 144 MiB/ch)",
      note: "[실측] 4칩 완전 대칭 TP=4 분할, 채널당 2.8 MiB 정렬 여백"
    },
    {
      domain: "GDDR6 · Prefill MoE 스크래치",
      contents: "BH_CMD_PREFILL_MOE 온칩 x_bf16 / y_fp32 누적 버퍼",
      used: "0.25 GiB (0.06 / 칩)",
      headroom: "8.00 MiB / 채널 ([4072..4080 MiB))",
      note: "[실측] Wave 3 PCIe+NoC 86% I/O 벽 제거용 상주 스크래치"
    },
    {
      domain: "GDDR6 · HOT 전문가 (2,828개)",
      contents: "디코드 Zipf 최빈도 라우팅 전문가 · 하드웨어 네이티브 BFP2_b (80 B/타일)",
      used: "29.13 GiB (7.28 / 칩)",
      headroom: "345,600 B / 전문가 / 채널",
      note: "[실측+산출] 유효 BF16 2,469-2,500 GB/s/칩 (4칩 9.87 TB/s)"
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
      contents: "메인 15,360 + DSpark-3 384 전원 상주 + 비전 0 MiB",
      used: "127.40 GiB (31.85 / 칩)",
      headroom: "127.50 GiB 가용 (99.92% / 명목 99.6%)",
      note: "[실측] CPU 전문가 레인 0%, 통합 NVMe 패킹 캐시 123.0 GiB (웜 리로드 ~25 s)",
      rowClass: "ds-highlight-row"
    },
    {
      domain: "Host DDR5 · Engram 조건부 메모리",
      contents: "196.6B Engram-IQ4_NL (4.50 bpw, 레이어 1·14 희소 n-gram 테이블)",
      used: "103.00 GiB (110.60 GB)",
      headroom: "0 MiB GDDR6 소비",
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
      note: "[실측] 256K + Vision ON + 3슬롯 동시 유지 시 OOM·스왑 스래싱 제로",
      rowClass: "ds-highlight-row"
    }
  ],

  notes: {
    memoryPartition:
      "주: Blackhole GDDR6 가용 영역은 채널당 4,080 MiB(펌웨어 예약 16 MiB 제외) x 8채널 x 4칩 = 127.50 GiB입니다. 748.5B 핵심 모델(551.9B 백본 + 196.6B Engram)에 DSpark-3(~14B)와 DeepSeek-ViT(~0.49B)를 합친 전체 패키지는 약 763.2B 규모이며, NVMe 총 권장 공간은 약 365 GiB(원본 GGUF ~226 GiB + TP=4 패킹 캐시 123 GiB)입니다.",
    milestones:
      "주: 모든 디코드 수치는 한국어 드리프트를 막는 풀 품질 --experts 6 기준 실측입니다. Wave 5B 최종 빌드의 LiteLLM 게이트웨이 경유 실측은 119.54 avg / 157.40 peak tok/s(CPU 대비 34.25x)입니다.",
    industry:
      "주: 메모리 용량·대역폭·TDP 및 QuietBox 2 MSRP($9,999 USD)는 제조사 1차 공식 사양이며, 데이터센터 SXM GPU와 일부 OEM 장비 시중 단가는 시장 변동에 따른 참고 범위 [추정]입니다. 실효 디코드 속도는 DRAM 리프레시·집단통신·양자화 및 투기적 디코딩 수락률에 따라 달라집니다."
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
      role: "Virtual 1-GPU(BH_VRAM_GIB=140) 대칭 TP=4 추상화, 락프리 스핀 배리어 4칩 동시 구동"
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
      role: "물리 백본 탑재; 본 DeepSeek 호스트 어텐션 구조에서는 OCP 가드로 대기(PCIe+AVX-512 AR 0.2% 채택)"
    },
    {
      subsystem: "GDDR6 Memory Castle",
      topology: "4x 32 GiB (32채널 x 4,080 MiB = 127.50 GiB 가용), 16 GT/s",
      bandwidth: "2,048 GB/s 피크 / 9.87 TB/s BFP2_b 유효",
      role: "15,744 전문가 100% 상주(HOT 2,828 BFP2_b + COLD 12,916 TQ1_75) + Dense BFP4_b + Prefill 스크래치"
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
      verdict: "DDR5 실측 읽기 천장 45.3 GB/s 대역폭 벽 (기준선 1.00x)"
    },
    {
      stage: "Stage 2A (Hybrid Split)",
      architecture: "ACCEL=2: 40L Dense + LM Head 4칩 BFP8_b, Sparse CPU Passive",
      decode: "6.25 / 6.25 tok/s",
      ttft1k: "n/a",
      residency: "0% 라우팅 (Dense만)",
      verdict: "LM Head 5.8x 가속(+79%), 그러나 CPU 희소 전문가 레인이 6.25 tok/s 천장"
    },
    {
      stage: "Stage 2B (Preload + DSpark)",
      architecture: "BFP4_b Dense + 10,771 전문가 BFP2_b 사전적재 + DSpark-3",
      decode: "12.93 / 14.67 tok/s",
      ttft1k: "1.22-1.94 s (단문)",
      residency: "68.4% (10,771)",
      verdict: "칩별 비대칭 27.3/24.4/24.3/24.4 GiB로 10.74 s win_cpu 스톨 제거(3.70x)"
    },
    {
      stage: "Stage 3 (100% GDDR6 PP=4)",
      architecture: "Two-Tier HOT BFP2_b(2,978) + COLD TQ1_75(12,766), PP=4",
      decode: "14.85 / 18.03 tok/s",
      ttft1k: "143.09 s",
      residency: "100% (15,744)",
      verdict: "100% GDDR6 상주 최초 달성, 그러나 PP=4 75% 파이프라인 버블 + CPU 프리필 천장"
    },
    {
      stage: "Wave 1-3 TP=4 (M1 -> M6)",
      architecture: "Virtual 1-GPU 대칭 TP=4 + Zipf + 120타일 K-split + Direct-in-Dst",
      decode: "39.65 -> 70.41 / 90.19",
      ttft1k: "14.46 -> 7.11 s",
      residency: "100% (15,744)",
      verdict: "버블 0% 전환으로 급등; EXPERT_BATCH 86%가 PCIe+NoC I/O 벽임을 규명"
    },
    {
      stage: "Stage 4 (TP=4 M7.2 Wave 4C)",
      architecture: "480타일 5코어 NCRISC, 2D NoC0 mcast, 36타일 SFPU SwiGLU, L2 오버랩",
      decode: "85.10 / 112.47 tok/s",
      ttft1k: "4.85 s",
      residency: "100% (15,744)",
      verdict: "PP=4 대비 디코드 5.73x, 1K TTFT 29.5x 폭증 (0/480 카나리아, 8K)"
    },
    {
      stage: "Stage 5 (M8.2-v3 + Wave 5B)",
      architecture: "M8d-v2 896 KiB 스트리밍 Dense, L3-hot wo_a+wo_b, IntervalSet, 256K + Vision",
      decode: "116.66 / 153.43 tok/s",
      ttft1k: "3.59 s",
      residency: "100% (127.40 GiB)",
      verdict: "최종 챔피온: CPU 대비 33.43x, PP=4 대비 7.86x (LiteLLM 119.54 / 157.40), 256K 7/7 + 28/28 E2E",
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
        "첫 가속기 연동 시도에서 순수 CPU(3.49 tok/s)보다 3.8배 느린 0.92 tok/s로 추락하며 소프트웨어 디퀀트와 동적 캐시 승격 전략의 물리적 한계를 정면으로 드러냈습니다.",
      symptom:
        "BH_DS4_ACCEL=1로 동적 전문가 승격과 72스레드 Active Spin을 활성화하자 디코드 속도가 0.92-3.36 tok/s로 폭락했습니다. 초기 BRISC 소프트웨어 LUT 기반 BH-IQ3(3.75 bpw)도 칩당 실효 대역폭이 84.6 GB/s에 그쳤습니다.",
      rootCause:
        "15,360개 희소 전문가는 매 토큰 콜드 미스를 유발해 18 ms짜리 BAR4 업로드 스톨을 연쇄적으로 일으켰고, 8개 물리 코어에서 libgomp 72스레드가 스핀 락 경합을 일으켰습니다. 또한 BRISC SW 디퀀트(19.8 GB/s raw / 84.6 GB/s 유효 BF16)는 하드웨어 네이티브 BFP4_b(1,325 GB/s, 15.6x)와 BFP2_b(2,469 GB/s, 29.0x)에 근본적으로 상대가 되지 않았습니다.",
      rejected:
        "BRISC 소프트웨어 BH-IQ3(3.75 bpw), 동적 BAR4 전문가 승격(ACCEL=1), 균일 칩당 27 GiB 할당(칩 1-3에서 560+ 전문가 넘침으로 10.74 s 직렬 win_cpu 스톨 유발).",
      breakthrough:
        "100% 정적 사전적재 + Zipf 열도 2계층(HOT 하드웨어 BFP2_b 55.4 us + 5코어 RISC-V COLD BH-TQ1_75 1.75 bpw)과 Passive OpenMP 분리 피닝으로 전환해 15,744 전문가 전원 GDDR6 상주(CPU 레인 0%)를 달성했습니다."
    },
    {
      phase: "부검 2 · PP=4 버블과 정렬 벽",
      stack: "PP=4 (14.85 tok/s) -> Virtual 1-GPU TP=4 (85.10 tok/s)",
      delta: "디코드 5.73x / 1K TTFT 29.5x",
      title: "100% GDDR6 상주 후에도 14.85 tok/s에 갇힌 PP=4 버블과 GGUF 256-블록 벽",
      summary:
        "15,744개 전문가 전원을 128 GiB GDDR6에 올리고도 디코드가 14.85 tok/s, 1K TTFT가 143.09 s에 멈춘 이유를 규명하고 Virtual 1-GPU 대칭 TP=4로 5.73배 점프했습니다.",
      symptom:
        "Stage 3A에서 CPU 전문가 레인을 0%로 만들었음에도 디코드는 14.85 avg / 18.03 peak tok/s, 1K 콜드 TTFT는 143.09 s에 묶였고, Strata의 네이티브 --tp 4 옵션은 실행 자체가 거부되었습니다.",
      rootCause:
        "B=1 단일 스트림에서 PP=4(P=4)는 파이프라인 버블 비율 (P-1)/P = 75%로 매 순간 3칩(360 Tensix 코어)이 유휴 상태이며, 청크 프리필(T>16)이 100% CPU로 떨어졌습니다. 또한 네이티브 --tp 4는 전문가 중간 차원 n_ff=2304를 4분할한 576이 GGUF IQ1_M 슈퍼블록 크기 256으로 나누어떨어지지 않아(576 % 256 = 64 != 0) 텐서 분할을 거부했습니다.",
      rejected:
        "Strata 네이티브 --tp 4 직접 구동, 단일 코어 BRISC COLD 언팩(603 us), 네이티브 스칼라 IQ1_S 언팩(689 us), PP=4 레이어 재배치.",
      breakthrough:
        "호스트가 1개 가상 GPU(BH_VRAM_GIB=140)로 인식하되 내부에서 16x16 타일(K-정렬 64 -> 576 = 9 x 64 나머지 0, 64B 스트립 패딩 2,016 B -> 2,048 B)로 재패킹하는 Virtual 1-GPU 대칭 TP=4를 구현했습니다. M7.2에서 480코어 100% 동기 가동으로 85.10 avg / 112.47 peak tok/s, 1K TTFT 4.85 s(29.5x)를 돌파했습니다."
    },
    {
      phase: "부검 3 · 프리필 I/O 벽과 63K 스캔",
      stack: "Wave 3 Roofline -> M8d-v2 + IntervalSet O(log M)",
      delta: "프리필 -33.8% / 디코드 +32%",
      title: "EXPERT_BATCH 86% PCIe+NoC I/O 병목과 63,000 노드 캐시 선형 스캔 해체",
      summary:
        "TP=4 전환 이후 70 tok/s 대에서 잡힌 프리필 I/O 병목과 호스트 캐시 무효화 오버헤드를 896 KiB 스트리밍 콜백과 IntervalSet 자료구조로 해결해 116.66 / 153.43 tok/s를 열었습니다.",
      symptom:
        "Wave 3에서 EXPERT_BATCH_BF16 B=32가 251-269 us에 정체했고, 256K 컨텍스트와 슬롯 전환을 얹을 때 cudaMemcpy/slot_load마다 디코드 속도가 떨어졌습니다.",
      rootCause:
        "WAVE3_ROOFLINE 프로파일링 결과 실제 Tensix 연산은 35-53 us(14%)뿐이고 216 us(86%)가 토큰당 6회 반복되는 640 KiB PCIe + Tile 0 NoC I/O였습니다. 호스트에서는 가중치 맵이 63,000개 노드를 선형 스캔하며 캐시를 무효화했고, wo_a -> wo_b 구간에서 슬랩당 32 MiB FP32 + 16 MiB FP16 + 16 MiB BF16 메모리 바운스가 발생했습니다.",
      rejected:
        "M5.1 B=32/64 SrcA 반복 재언팩(4-8x 손실), 호스트 측 FP32 전체 버퍼링 후 재전송, wo_b K-split(BH_DENSE_KSPLIT=1: PCIe AllReduce 4배 증가로 5.5 ms -> 10.1 ms 역행).",
      breakthrough:
        "채널당 8 MiB GDDR6 스크래치 위에서 온칩 누적하는 BH_CMD_PREFILL_MOE(T=4096: 83.93 ms/L), 풀 896 KiB 3-배치 스트리밍 Dense 콜백 M8d-v2(bh_prefill -33.8%), 4 MiB L3-hot 융합 wo_a -> BF16 -> wo_b, 그리고 63K 선형 스캔을 제거한 IntervalSet O(log M)(+32% 디코드)을 결합했습니다."
    },
    {
      phase: "부검 4 · 직관에 반한 4대 기각 실험",
      stack: "--experts 4 / SMT Overlap / 400G Eth / GPU Vision",
      delta: "품질 100% · 0/480 카나리아 · 0 MiB Vision",
      title: "겉보기엔 빨라 보였지만 실측으로 기각한 4가지 아키텍처 함정",
      summary:
        "속도나 이론 스펙만 보고 도입했다가 언어 붕괴, SMT 역행, OCP 위험, 전문가 퇴거를 실측으로 확인하고 폐기한 4건의 핵심 의사결정 기록입니다.",
      symptom:
        "(1) --experts 4에서 한국어 응답이 중국어로 드리프트(hangul=0), (2) BH_DEC_OVERLAP=1 활성화 시 디코드가 119.4 -> 66.1 tok/s로 45% 폭락, (3) 400G Eth AllReduce의 전-그리드 MoE 중첩 OCP 위험, (4) GPU 상주 비전의 GDDR6 침식.",
      rootCause:
        "(1) 라우팅 전문가 6 -> 4 축소 시 다국어 경로가 훼손됨. (2) Ryzen 7 9700X의 8 물리코어에서 OMP_WAIT_POLICY=ACTIVE(0..7)와 활성 스핀 오버랩 스레드가 SMT 형제 코어 실행 유닛을 경합. (3) 호스트 CPU 어텐션 구조에서 PCIe+AVX-512 AllReduce는 전체 40층 11.3 ms(0.2%)뿐. (4) GDDR6는 99.92% 만석이라 494 MiB 비전 적재 시 전문가 퇴거 불가피.",
      rejected:
        "--experts 4 축소, BH_DEC_OVERLAP=1 활성 스핀 오버랩, DeepSeek 호스트 어텐션 경로에서의 ERISC 400G Eth AllReduce, GDDR6 상주 비전 인코더.",
      breakthrough:
        "--experts 6 풀 품질 고수, BH_DEC_OVERLAP=0 고정, PCIe Gen4 x4 DMA + AVX-512 AllReduce(2.12 us @ B=6) 채택 및 400G Eth 대기 유지, Zen 5 물리코어 0..7 고정 0-VRAM CPU Vision(1.85 s TTFT, 텍스트 회귀 0%)으로 28/28 E2E 및 0/480 카나리아를 통과했습니다."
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
      workload: "0-VRAM 고정 CPU Vision (672x378)",
      ttft: "1.85 s (LiteLLM 1.06 s)",
      prefill: "ViT 인코드 1,021 ms",
      decode: "직후 텍스트 121.15 - 136.14 tok/s",
      verification: "PASS (OCR + 도형/색상), GDDR6 소비 0 MiB (CPU 코어 0..7 고정), 텍스트 회귀 0%"
    },
    {
      workload: "1K Cold Needle (1,024t)",
      ttft: "3.59 s",
      prefill: "285.2 tok/s",
      decode: "n/a",
      verification: "PASS (4729 Hz), PP=4 1K TTFT(143.09 s) 대비 39.9x 단축"
    },
    {
      workload: "4K / 8K Cold Needle (4,096 / 8,128t)",
      ttft: "11.43 s / 18.39 s",
      prefill: "358.4 / 442.0 tok/s",
      decode: "n/a",
      verification: "PASS, Dense 점유 141.2 MiB/ch 불변"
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
      verification: "7/7 Needle PASS (9643 Hz), 슬롯 0.25 GB, 잔여 RAM 101.86 GiB (swap 0.01 GiB)",
      rowClass: "ds-highlight-row"
    }
  ],

  kernels: [
    {
      title: "GSQ-RCO (IQ1_M) 비균일 비트 패킹 & L1 SRAM 온칩 언팩",
      formula:
        "120 전문가 텐서 (90 IQ1_S + 6 IQ1_M + 19 IQ2_XXS + 1 IQ2_XS + 4 IQ2_S): 평균 1.75 bpw, 원본 대비 100.2% 회복 (AIME25 99.17 / GPQA 91.58 / LCB v6 91.24)",
      explanation:
        "균일 초저비트 양자화는 민감한 라우터와 핵심 전문가를 무너뜨립니다. ISTA-DASLab의 GSQ-RCO는 중요도 기반 최적화로 백본 551.9B를 112.73 GiB로 압축하면서도 품질을 100.2% 보존했습니다. QB2에서는 이를 64B 정렬 BH-TQ1_75(56 B/타일, 2,048 B 스트립)로 재패킹해 1.5 MiB L1 SRAM으로 끌어온 뒤, 타일당 5개 RISC-V 코어가 2,932 B 1-사이클 TCM-LUT로 FPU 행렬곱 뒤에 숨겨 실시간 언팩합니다.",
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
        "단일 스트림 디코드는 매 토큰 활성 가중치를 모두 읽는 메모리 대역폭 지배 연산입니다. Blackhole FPU는 공유 지수 블록 부동소수점(BFP4_b, BFP2_b)을 언패커 하드웨어에서 사이클 손실 없이 직접 공급받습니다. Dense는 BFP4_b(4.41 GiB)에, Zipf 상위 최빈도 전문가 2,828개는 BFP2_b(29.13 GiB, 55.4 us)에 배치해 4칩 합산 2,048 GB/s 물리 대역폭을 유효 9.87 TB/s BF16 처리량으로 증폭했습니다.",
      citations: [
        { label: "TT-Metalium (tt-metal)", url: "https://github.com/tenstorrent/tt-metal" },
        {
          label: "QB2 패키지 영수증",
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
        "748.5B = 551.9B MoE 백본 (15,360 전문가 -> 127.40 GiB GDDR6) + 196.6B Engram (2 테이블 -> 103.00 GiB Host DDR5 mmap, 0 MiB GDDR6)",
      explanation:
        "MoE 라우팅 전문가는 매 토큰 6개 행렬곱을 고속 GDDR6에서 스트리밍해야 하지만, Engram 조건부 메모리는 레이어 1과 14에서 토큰 n-gram 해시로 단 1행만 읽어오는 희소 룩업 테이블입니다. 행렬곱 대역폭이 필요 없는 196.6B 파라미터(IQ4_NL 103.00 GiB)를 Host DDR5 mmap에 격리함으로써, 128 GiB GDDR6 용량 한계 안에 748.5B 초거대 모델을 무손실 수용하는 물리적 해법을 완성했습니다.",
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
        "순수 병렬 드래프터는 뒤쪽 토큰으로 갈수록 토큰 간 의존성이 끊어져 수락률이 급락합니다. DSpark-3는 경량 Markov 순차 헤드(129280x256)와 신뢰도 예측기(conf_proj)로 검증 길이를 동적 조절합니다. QB2에서는 3개 드래프트 층의 384 전문가(7.92 GiB)를 메인 15,360 전문가와 동일한 4칩 GDDR6 풀에 통합해 6토큰 검증 패스를 464.6 us까지 단축, 단일 가중치 로드로 다중 토큰을 무손실 확정했습니다.",
      citations: [
        { label: "DSpark (arXiv:2607.05147)", url: "https://arxiv.org/abs/2607.05147" },
        {
          label: "QB2 평가 영수증",
          url: "https://huggingface.co/yunsooJ/DeepSeek-V4.1-Flash-1214-GSQ-RCO-QB2"
        }
      ]
    },
    {
      title: "Wave 5B: IntervalSet O(log M), Slot-Parking & 0-VRAM 비전",
      formula:
        "63K 노드 선형 스캔 -> IntervalSet O(log M) (+32% 디코드) | 4슬롯 / 16 GiB RAM 풀 (0.24 s 복원) | CPU 코어 0..7 비전 (1.85 s TTFT, 0 MiB GDDR6)",
      explanation:
        "실제 멀티턴·멀티모달 서빙에서 127.40 / 127.50 GiB(99.92%)로 꽉 찬 GDDR6를 단 1 MiB도 침범하면 전문가 퇴거로 즉시 속도 붕괴가 일어납니다. Wave 5B는 슬롯 복원 시 캐시 무효화를 IntervalSet O(log M)으로 교체해 디코드를 32% 끌어올렸고, mmproj-Q8_0(494 MiB)을 Zen 5 물리코어 0..7에 고정해 이미지 TTFT 1.85 s와 텍스트 전용 회귀 0%를 동시 달성했습니다.",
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
        "단일 데스크톱 100% GDDR6 상주(15,744 전문가) + DDR5 Engram(103 GiB) + 256K + 116.66 avg / 153.43 peak tok/s 실측 완료.",
      sourceLabel: "Tenstorrent 공식",
      sourceUrl: "https://tenstorrent.com/hardware/tt-quietbox",
      rowClass: "ds-highlight-row"
    },
    {
      platform: "NVIDIA H100 SXM5 (단일 / 8x 노드)",
      memory: "80 GB HBM3 / GPU (8x HGX 640 GB, ~10 kW 랙, 수십만 달러 추정)",
      bandwidth: "3,350 GB/s / GPU",
      strategy:
        "단일 H100(80 GB)은 IQ1_M 123 GiB 백본 단독 상주 불가(최소 2x 필요). 8x H100이면 원본 FP8/FP4 무압축 가능하나 전력·가격 20-30배 이상.",
      sourceLabel: "NVIDIA H100",
      sourceUrl: "https://www.nvidia.com/en-us/data-center/h100/"
    },
    {
      platform: "NVIDIA H200 SXM (단일)",
      memory: "141 GB HBM3e (700 W SXM 데이터센터 전용, ~$30k-$40k+ 추정)",
      bandwidth: "4,800 GB/s",
      strategy:
        "단일 H200에 IQ1_M 123 GiB 상주 가능(업스트림 ISTA-DASLab이 1-2x H200 검증). 단, 일반 사무실·워크스테이션 설치 불가.",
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
        "단일 GPU 대역폭은 최상급이나 32 GB 용량 벽으로 123 GiB 백본의 ~74%를 호스트 RAM/PCIe로 오프로드해야 해 PCIe 병목 발생.",
      sourceLabel: "NVIDIA RTX 5090",
      sourceUrl: "https://www.nvidia.com/en-us/geforce/graphics-cards/50-series/rtx-5090/"
    },
    {
      platform: "NVIDIA DGX Spark (GB10)",
      memory: "128 GB 일관성 통합 LPDDR5x (256-bit, 초소형 데스크톱)",
      bandwidth: "273 GB/s",
      strategy:
        "통합 128 GB 한계로 123 GiB 백본 + 103 GiB Engram 동시 RAM 상주 불가(SSD 페이징 필수). 대역폭은 QB2의 1/7.5.",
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
      label: "Tenstorrent QuietBox 2 & TT-Metalium (tt-metal)",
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
};
