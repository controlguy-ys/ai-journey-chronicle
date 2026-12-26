# DeepSeek-V4.1-Flash (748.5B MoE) on Tenstorrent QuietBox 2 심층 기술 도시에

> **핵심 요약 (Top-Line Summary)**
> 본 문서는 748.5B 파라미터 초대형 MoE 모델(`DeepSeek-V4.1-Flash-1214`, 551.9B 백본 + 196.6B Engram, 보조 DSpark-3/ViT 포함 약 763.2B)을 단일 데스크톱 워크스테이션인 **Tenstorrent QuietBox 2 (2x Blackhole P300c = 4 ASIC, 480 Tensix 코어, 2,400 RISC-V 코어, 128 GiB GDDR6 + Ryzen 7 9700X + 256 GB DDR5)** 위에 100% GDDR6 전문가 상주(`15,744 / 15,744`, `0` CPU 전문가 레인)로 이식하여 `0.92 tok/s`(스핀 경합 실패) / `3.49 tok/s`(CPU 기준선)에서 **`v5.1 M8.2-v3` (256K, `116.66 / 153.43 tok/s`)** 를 거쳐 **`v6.2 M12 v4.2 + SmartQueue` (풀 1M 컨텍스트 `1,048,576`, `116.20 avg / 150.86 peak tok/s` 디코드, Zero-PCIe 온칩 희소 어텐션 체인 `13.56 ms/L` / `3.05x`, `>1,050 tok/s` 무손실 콜드 프리필, `1M` 콜드 `18m 42s` 무손실 / `15m 54s` M11 Fast, 실측 `1M` 웜 `129 ms` / `599 ms` `0.98 GB` RAM 복원, 4-레인 `SmartQueue` 선점 스케줄링, `1.80 s` 0-VRAM CPU 비전, `92.4%-98.2%` Blackhole 활용률)** 까지 돌파한 전 과정을 1차 실리콘 영수증과 외부 공식 스펙·논문으로 검증·정리한 기술 기준서다.

- **작성 기준일**: 2026-12-26
- **공개 기준 패키지**: [`yunsooJ/DeepSeek-V4.1-Flash-1214-GSQ-RCO-QB2`](https://huggingface.co/yunsooJ/DeepSeek-V4.1-Flash-1214-GSQ-RCO-QB2) (**`v6.2 M12 v4.2 + SmartQueue`**, `2026-12-26T00:32Z`, `code/` 다이제스트 `8267c89afa4c281c`, `tt-model` schema `5.1`, Apache-2.0, `bh-gsq-tp4` M12 v4.2 + `strata-dsv41-tp4`, 통합 NVMe 캐시 해시 `48b0214aee3a2673`, `v5.1/v6.0/v6.1` 캐시 100% 호환·재패킹 0회, `~25 s` 웜 리로드)
- **업스트림 양자화 원천**: [`ISTA-DASLab/DeepSeek-V4.1-Flash-1214-GSQ-RCO-GGUF`](https://huggingface.co/ISTA-DASLab/DeepSeek-V4.1-Flash-1214-GSQ-RCO-GGUF) (rev `02631ea947c2548e52b520d72a8fe63d43804bf5`, MIT)
- **수치 표기 원칙**: 모든 수치는 **[실측]**(실제 QB2 실리콘/영수증 계측), **[공식 스펙]**(제조사·논문·업스트림 모델 카드 공표치), **[산출/추정]**(검증된 파라미터·바이트 수식에서 파생된 계산치 또는 참고 추정치)으로 명확히 구분한다.

---

## 1. 모델 아키텍처와 파라미터·파일 해부 (`748.5B` -> `123 GiB` GDDR6 + `103 GiB` DDR5)

### 1.1 파라미터 구성 (`748.5B` 핵심 + 보조 서브시스템 = `~763.2B`)
`DeepSeek-V4.1-Flash-1214`는 단일 디코더 스택이 아니라 **40계층 Causal Encoder-Decoder (CED / YOCO)** 구조(20계층 Causal Encoder `L0..20` + 20계층 Decoder `L21..39`)에 **Compressed Sparse Attention 2.0 (CSA2)**, **Lightning Indexer (`idx_topk=512`)**, **Single-Pass mHC**, **Engram 조건부 메모리**, **DSpark-3 반자기회귀 드래프터**, **DeepSeek-ViT 비전 인코더**를 결합한 멀티모달 MoE다 ([arXiv:2609.19969](https://arxiv.org/abs/2609.19969), [ISTA-DASLab 모델 카드](https://huggingface.co/ISTA-DASLab/DeepSeek-V4.1-Flash-1214-GSQ-RCO-GGUF)).

| 구성 요소 | 파라미터 규모 | 구조 및 정밀도 | GGUF 원본 용량 [공식 스펙/실측] | QB2 최종 배치 계층 (`v6.2 M12 v4.2`) |
|---|---:|---|---:|---|
| **메인 트랜스포머 백본** | **551.9B** (임베딩 제외 551.2B) [공식 스펙] | 40L CED/YOCO (`d_model=5120`, `n_ff=2304`), 1 공유 전문가 + **384 라우팅 전문가/층 = 15,360 메인 전문가**, `top-6` 활성, `GSQ-RCO IQ1_M` (`1.75 bpw`) | 5-샤드 합계 `121,039,698,661 B` = **`112.73 GiB`** (`121.04 GB`; HF 카드 메타 포함 `~114.2 GiB`) | **100% 4x Blackhole GDDR6** (Dense `BFP4_b` + HOT `BFP2_b` / COLD `BH-TQ1_75`) |
| **Engram 조건부 메모리** | **196.6B** [공식 스펙] | 2개 희소 n-gram 룩업 테이블(레이어 1, 14), `IQ4_NL` (`4.50 bpw`, 행렬곱 가중치가 아닌 토큰당 1행 희소 조회) | `110,595,290,720 B` = **`103.00 GiB`** (`110.60 GB`) | **100% Host DDR5 RAM (`mmap`)** (`0 MiB` GDDR6) |
| **핵심 모델 소계** | **`748.5B`** (`551.9B + 196.6B`) | **풀 1M (`1,048,576`) 네이티브 컨텍스트** 기본 활성화 (`tp4-1m-e6`), 토큰당 활성 파라미터: **프리필 ~8B / 디코드 ~15.0~16.0B** (`6.48B` 메인 Dense + `8.49B` 활성 MoE `@top-6`) [공식 스펙/실측] | **`215.73 GiB`** (`231.64 GB`) | GDDR6 + Host DDR5 역할 분리 |
| **DSpark-3 드래프터** | `~14B`급 [산출] | 3개 드래프트 층 x 128 라우팅 전문가 = **384 드래프터 전문가** (`MXFP4`) + BF16 Dense + Markov 순차 헤드(`129280x256`, `Q8_0`) | `8,506,280,032 B` = **`7.92 GiB`** (`~8.0 GiB` / `8.51 GB`) | **100% 4x Blackhole GDDR6** (`BH_DSPARK_BH=1`, 384 전문가 전부 통합 풀 수용, `461.0 us`) |
| **DeepSeek-ViT 비전 프로젝터** | `~0.49B` [산출] | `mmproj-Q8_0` (`BF16` 원본 `0.97 GB`의 절반) | `518,043,616 B` = **`494.04 MiB`** (`0.482 GiB` / `0.52 GB`) | **100% Host Zen 5 CPU 코어 0..7 고정** (`0 MiB` GDDR6, `1.80 s` TTFT) |
| **전체 패키지 합계** | **`~763.2B`** [공식 스펙] | **총 15,744 라우팅 전문가** (`15,360 + 384`), 통합 TP=4 패킹 캐시 `123.0 GiB` (NVMe, 웜 리로드 `~25 s`, 재패킹 0회) | 원본 GGUF 합계 `~224.1 GiB` (HF 캐시+토크나이저 `~226 GiB`) + 패킹 캐시 `123 GiB` + 영구 슬롯 최대 `64 GiB` (`~415 GiB` NVMe 권장) | **4x Blackhole GDDR6 (`127.40 / 127.50 GiB`) + Host DDR5 (`~150 GiB` 사용 / `94.27-98.0 GiB` 여유, `80 GiB / 64-slot` `FastSlotBuf`)** |

### 1.2 GSQ-RCO `IQ1_M` 비균일 양자화의 품질 보존 검증
ISTA-DASLab의 **GSQ (Gumbel-Softmax Quantization, [arXiv:2604.18556](https://arxiv.org/abs/2604.18556))** 와 **RCO (Riemannian Constrained Optimization, [arXiv:2605.00649](https://arxiv.org/abs/2605.00649))** 는 120개 라우팅 전문가 텐서(`ffn_gate_exps`, `ffn_up_exps`, `ffn_down_exps`)와 391개 밀집 텐서에 서로 다른 양자화 사다리를 적용한다. `IQ1_M` 빌드에서는 120개 전문가 텐서를 `90 IQ1_S + 6 IQ1_M + 19 IQ2_XXS + 1 IQ2_XS + 4 IQ2_S`로, 밀집 391개 텐서를 `243~244 Q5_K + 80~81 Q8_0 + 67 BF16`(정규화층 F32)로 정밀 배분하여, 평균 `1.75 bpw`에서 원본 FP8/FP4 대비 **100.2% 벤치마크 회복률**을 달성했다 ([ISTA-DASLab 모델 카드](https://huggingface.co/ISTA-DASLab/DeepSeek-V4.1-Flash-1214-GSQ-RCO-GGUF), reasoning effort 50, temp 1.0).

| 빌드 | 평균 bpw | 백본 용량 (GB) | AIME25 [공식 스펙] | GPQA-Diamond [공식 스펙] | LiveCodeBench v6 [공식 스펙] | 평균 | 원본 대비 회복률 |
|---|---:|---:|---:|---:|---:|---:|---:|
| Base (FP8 Dense / FP4 Expert) | n/a | 원본 | `99.58` | `91.25` | `90.67` | `93.83` | `100.0%` |
| GSQ-RCO `IQ1_S` | `1.50` | `103.84 GB` | `99.58` | `89.90` | `88.95` | `92.81` | `98.9%` |
| **GSQ-RCO `IQ1_M` (QB2 채택)** | **`1.75`** | **`121.04 GB`** | **`99.17`** | **`91.58`** | **`91.24`** | **`94.00`** | **`100.2%`** |
| GSQ-RCO `IQ2_XXS` | `2.00` | `138.81 GB` | `99.58` | `91.08` | `89.90` | `93.52` | `99.7%` |

---

## 2. Tenstorrent QuietBox 2 물리 하드웨어 마이크로아키텍처 & 메모리 배치 해부

### 2.1 물리 하드웨어 제원 (실측 토폴로지 + 공식 스펙 교차 검증)

> **핵심 실리콘 진화 (`v5.1` -> `v6.2 M12 v4.2`)**: QuietBox 2 메인보드의 4개 Blackhole ASIC은 스위치 없이 **각각 독립된 CPU 루트 포트 4개에 PCIe Gen4 x4 (`16.0 GT/s x4`, 칩당 `~6.0 GB/s`, 합산 `~24 GB/s`)** 로 직결되어 있으며, 보드 내부 및 Samtec/QSFP 케이블로 **400G 이더넷 링(`0-1-2-3-0`, 8링크/16포트, 787 GB/s 합산)** 이 물리 연결되어 있다. `v5.1`까지는 프리필 시 `wq_b`, 희소 어텐션, `wo_chain` 사이에 Q/K/V와 어텐션 출력이 호스트 PCIe를 왕복(`41.4 ms/L`)했지만, **`v6.2 M12 v4.2`에서는 `wq_b -> SPARSE_ATTN (하드웨어 Tensix SFPU O_ACC + 비동기 4코어 BFP8_KV + 영구 L1 가중치 캐시 + DIST_A|DIRECT_DMA) -> wo_chain`을 480개 타일 온칩 Zero-PCIe 체인으로 융합**하여 **`13.56 ms/L` (`3.05x` 가속, `cos=0.9999974`, `0/480` 카나리아)** 로 단축하고, **`M10c` `73.3 TFLOP/s` `BFP8_K` 온칩 인덱서(`26.4x`)** 와 호스트 갭 제거를 결합해 **Blackhole 실칩 활용률 `92.4%-98.2%`** 를 달성했다. 디코드 단계 AllReduce는 `11.3 ms (0.2%)`에 불과하므로 4x PCIe DMA + AVX-512 경로를 유지하고 400G ETH 링은 대기/OCP 안전 경계로 유지한다.

| 물리 컴포넌트 | 검증된 제원 [공식 스펙 / 실측] | DeepSeek-V4.1-Flash TP=4 `v6.2 (M12 v4.2 + SmartQueue)` 내 역할 |
|---|---|---|
| **Host CPU** | **AMD Ryzen 7 9700X** (Zen 5, 1 소켓, **8코어 / 16스레드**, 최대 `5.58 GHz`, **`32 MiB` 공유 L3 캐시**, 풀 512-bit **AVX-512** `bf16/vnni/vbmi2`, 단일 NUMA 노드 CPUs `0..15`) [공식 스펙/실측] | `GOMP_CPU_AFFINITY=0-7` 내장 내성 + 분리 워커 피닝(`[pipe=11, red=12, p1=13, p2=14, p3=15]`, `BH_PIPE_CPU=11`, `BH_PF_OMP_THREADS=0`): `27.2x` AVX-512 `i_wproj`, 4칩 병렬 `bh_up` 밀집 패킹, 융합 비임시 `bh_embed_hc_entry`, `19.1x` 병렬 `compress_win`, `L1/L2` 블록 `bh_tp4_detile_sum4_nt_f32` (`BH_PF_DETILE_AR=1`), 증분 1M 토크나이저(`85-186x`, `4-21 ms`), 인프로세스 4-레인 `SmartQueue`, 0-VRAM `mmproj-Q8_0` 비전 인코딩(`1.80 s`). |
| **Host DDR5 RAM** | **256 GB DDR5-5600 UDIMM** (OS 가용 **`249.3 GiB`**), 듀얼채널 이론 대역폭 **`89.6 GB/s`** [공식 스펙], QB2 8스레드 STREAM 실측 읽기 천장 **`45.3 GB/s`** [실측] | **`Engram-IQ4_NL` `103.00 GiB`** mmap + 1M 정상 상태 런타임/활성 KV/핀드 DMA/비전(`494 MiB`) 약 **`~47 GiB`** (`~150 GiB` 사용) + 지연 할당 **`FastSlotBuf` `80 GiB / 64-slot`** (`1M` 무손실 슬롯 = **`0.98 GB`**, 저장 `0.1 s`, 복원 `0.0 s` + `dT=31` **`599 ms`**) + `16 GiB` 고정 프리픽스 캐시 + `IdxSrcShadow` 4-슬롯 LRU. **1M 완주 후 잔여 여유 RAM `94.27-98.0 GiB` (`0.01 GiB` 스왑)** [실측]. |
| **PCIe DMA 버스** | 실리콘 사양: PCIe Gen5 지원 [공식 스펙] / **QB2 실측 활성 링크**: **4x 독립 CPU 루트 포트 PCIe Gen4 x4** (`16.0 GT/s x4`, 무스위치). 칩당 `BAR0=512 MiB`, `BAR2=1 MiB`, `BAR4=32 GiB`. 실효 DMA **`~6.0 GB/s/chip` (`~24 GB/s` 합산)** [실측] | CPU BAR4 MMIO 읽기(`50~150 MB/s`) 전면 금지; 디바이스 주도 PCIe DMA 쓰기(`noc_write_wide_bulk`)만 허용. **`v6.2 M12 v4.2`** 에서 `wq_b -> SPARSE_ATTN -> wo_chain`을 온칩 Zero-PCIe 체인으로 융합하고 `PREFILL_MOE` 이중 복사 DMA를 제거하여 프리필 PCIe 왕복 병목을 근본 해체. |
| **2x Blackhole P300c 카드 (4 ASIC)** | Board 0 (`BH0 + BH1`), Board 1 (`BH2 + BH3`). **`AICLK=1,350 MHz`**, `AXICLK=960 MHz`, `ARCCLK=800 MHz`. 카드당 TBP `550~600 W`, 수랭 일체형, 시스템 피크 `1,300~1,500 W` (1,600 W PSU), 공식 MSRP **`$9,999 USD`** [공식 스펙/실측] | Strata에 1개 논리 장치(`Virtual 1-GPU`, `BH_VRAM_GIB=140`)로 추상화하고 4개 고정 스레드가 `BH0..BH3`를 대칭 TP=4 동시 구동. `--prefill-chunk 32768`, `BH_PREFILL_DRAM_MIB=8` 유지로 `v5.1/v6.0/v6.1` NVMe 캐시와 100% 호환. |
| **480 Tensix 코어 & 2,400 RISC-V 코어** | 칩당 **120 가용 Tensix 타일** (`480` 합산). 타일당 **5개 Baby RISC-V 코어** (`BRISC`, `NCRISC`, `TRISC0/1/2` = **총 2,400 RISC-V 코어**) [공식 스펙/실측]. FPU `~82.9 TFLOPS/chip` (4칩 `~331.6 TFLOPS`), 네이티브 `BFP8_b`/`BFP4_b`/`BFP2_b`, 32레인 SFPU 벡터엔진. | 5-코어 1-사이클 TCM-LUT(`2,932 B`)로 `1.75 bpw` `BH-TQ1_75` 병렬 언팩(`0/480` 카나리아). **`v6.2 M12 v4.2`** 에서 하드웨어 Tensix SFPU `O_ACC` + 비동기 4코어 `BFP8_KV` 오버랩으로 Zero-PCIe 어텐션 체인(`13.56 ms/L`)과 **`M10c` `73.3 TFLOP/s` `BFP8_K` 온칩 `INDEX_TOPK`(`30.01 ms @ 1M`, `26.4x`)** 를 동시에 구동하여 **`92.4%-98.2%` 실칩 활용률** 달성. |
| **L1 SRAM & Dual 2D Torus NoC** | 타일당 **`1.5 MiB` 소프트웨어 관리 L1 SRAM** (`180 MiB/chip`, **`720 MiB` 4칩 합산**). Dual 2D Torus NoC (`NoC0` + `NoC1`) [공식 스펙/실측]. | `NoC0` 2D 멀티캐스트 + `M7a` `448 KiB` 슈퍼웨이브 + `M8d-v2` `896 KiB` 스트리밍 핑퐁에 더해 **`M12 v4.2` 영구 L1 가중치 캐시 + `DIST_A|DIRECT_DMA`** 로 Q/K/V와 어텐션 출력을 L1/NoC 링 내부에서 직접 전달. |
| **400G 이더넷 패브릭 (물리 링)** | 칩 간 400G 이더넷 링 **`0-1-2-3-0`** (8링크/16포트, ERISC 실측 `0.62 us @ 1 KB`, `49 GB/s/link`, **`787 GB/s` 합산**) [실측]. | `tt-lab` Qwen4/MiniMax 등 디바이스 상주 집단통신에 검증 완료. 본 DeepSeek TP=4에서는 PCIe+AVX-512 AllReduce가 `0.2%`에 불과하고 전-그리드 MoE 동시 구동 시 OCP 보호 경계를 지키기 위해 대기 상태로 유지. |
| **128 GiB GDDR6 Memory Castle** | 칩당 **8 GDDR6 채널 x `4,080 MiB`** = `31.875 GiB` 가용 -> 4칩 합산 **`127.50 GiB` 가용** (`128 GiB` 명목). **`2,048 GB/s` 합산** [공식 스펙], `BFP2_b` 유효 BF16 **`9.87 TB/s` 4칩** [실측]. | **전체 15,744/15,744 라우팅 전문가 100% 상주 (`0` CPU 전문가 레인)** + Dense `BFP4_b` + Prefill 스크래치 `8 MiB/ch` = **`127.40 / 127.50 GiB` (`99.92%` 가용 / `99.6%` 명목)** 점유. 비전 인코더 점유량 **`0 MiB`**. |

### 2.2 정확한 GDDR6 메모리 분할 계산 (`4,080 MiB/채널 x 8채널/칩 x 4칩 = 127.50 GiB`)
`v5.1 -> v6.0 -> v6.1 -> v6.2` 전 버전이 동일한 `BH_PREFILL_DRAM_MIB=8` 및 통합 캐시 해시(`48b0214aee3a2673`)를 유지하므로 `127.40 / 127.50 GiB` 대칭 TP=4 GDDR6 분할이 1바이트도 바뀌지 않으며 NVMe 캐시 재패킹이 필요 없다.

- **핵심 실리콘 정렬 규칙**: Blackhole GDDR6 NoC 읽기는 **64바이트 정렬 주소**를 요구한다. TP=4 분할 `n_ff = 2304 / 4 = 576` (`9 x 64 = 36 x 16` 타일)에서 `BH-TQ1_75` (`56 B/타일`)의 원시 스트립 `2,016 B`를 `2,048 B` (`+32 B/스트립`)로 64B 패딩해 실리콘 무결성을 확보했다.
- **전문가 1개당 채널별 바이트 (`9 gu strips + 40 dn strips`)**:
  - **HOT `BFP2_b` (`80 B/타일`)**: `345,600 B/ch` (`337.5 KiB/ch`, 패드 포함 `346,112 B/ch`)
  - **COLD `BH-TQ1_75` (`56 B/타일`, 64B 패딩)**: `243,200 B/ch` (`237.5 KiB/ch`, 패드 포함 `243,712 B/ch`)

| GDDR6 파티션 (`BH0..BH3` 완전 대칭 TP=4) | 채널당 용량 (`4,080 MiB` 중) | 칩당 용량 (`31.875 GiB` 중) | 4칩 합산 (`127.50 GiB` 중) | 점유율 (가용 대비) | 근거 구분 |
|---|---:|---:|---:|---:|---|
| **Dense 가중치 (`BFP4_b` + Markov `BFP8`)** | `141.20 MiB` (한도 `144 MiB`) | **`1.10 GiB`** (`1,129.6 MiB`) | **`4.41 GiB`** (한도 `4.50 GiB`) | `3.46%` | **[실측]** (`dense_ch_mib=141.2`) |
| **Prefill MoE 온칩 스크래치 (`[4072..4080 MiB)`)** | `8.00 MiB` | **`0.06 GiB`** (`64.0 MiB`) | **`0.25 GiB`** (`256 MiB`) | `0.20%` | **[실측]** (`BH_PREFILL_DRAM_MIB=8`, 재패킹 0회) |
| **HOT 라우팅 전문가 (`2,828`개, HW `BFP2_b`)** | `932.09 MiB` | **`7.28 GiB`** (`7,456.7 MiB`) | **`29.13 GiB`** | `22.85%` | **[실측+산출]** (`2,828 x 345,600 B x 32ch`) |
| **COLD 라우팅 전문가 (`12,916`개, `BH-TQ1_75`)** | `2,995.64 MiB` | **`23.40 GiB`** (`23,965.1 MiB`) | **`93.61 GiB`** | `73.42%` | **[실측+산출]** (`12,916 x 243,200 B x 32ch`) |
| **전문가 풀 소계 (`15,744 / 15,744` = 100%)** | `3,927.73 MiB` / `3,928.00 MiB` | **`30.69 GiB`** | **`122.74 GiB`** (NVMe 캐시 **`123.0 GiB`**) | `96.27%` | **[실측]** (`cpu_lane_experts=0`) |
| **비전 인코더 (`mmproj-Q8_0`)** | `0.00 MiB` | **`0.00 GiB`** | **`0.00 GiB`** | `0.00%` | **[실측]** (`gddr6_mib=0`, CPU 고정) |
| **여유/정렬 마진 (`dense` 여백 + 풀 꼬리)** | `3.07 MiB` (+ FW 예약 `16 MiB`) | **`0.025 GiB`** (+ FW `0.125 GiB`) | **`0.10 GiB`** (+ 명목 차 `0.50 GiB`) | `0.08%` | **[산출]** (`99.6%` 명목 GDDR6 점유) |

### 2.3 Host DDR5 RAM 메모리 배치 (`256 GB` 명목 / `249.3 GiB` OS 가용, `v6.2` 풀 1M 기준)

| Host DDR5 파티션 | 점유 용량 | 역할 및 설계 이유 (왜 GDDR6가 아닌 DDR5인가) | 근거 구분 |
|---|---:|---|---|
| **Engram 조건부 메모리 (`Engram-IQ4_NL`)** | **`103.00 GiB`** (`110.60 GB`) | 196.6B 파라미터 2개 테이블은 행렬곱이 아니라 토큰당 1행 희소 룩업(`mmap`). GDDR6 대역폭을 쓰지 않고 103 GiB를 온전히 MoE 전문가에 양보. | **[공식 스펙/실측]** |
| **1M 정상 상태 런타임 + 활성 1M KV + 핀드 DMA + `mmproj-Q8_0`** | **`~47.0 GiB`** (`~150 GiB` 합산 사용) | 풀 `1M` 활성 KV(`~0.98 GB`), `IdxSrcShadow` 4-슬롯 LRU, 핀드 PCIe DMA 스테이징 버퍼, `mmproj-Q8_0` 비전 가중치(`494 MiB`), 프로세스/페이지 캐시. | **[실측+산출]** |
| **`FastSlotBuf` 멀티유저 RAM 슬롯 풀 + 고정 프리픽스 캐시** | 상한 **`80 GiB / 64-slot`** + **`16 GiB`** 프리픽스 (지연 할당; 1M 슬롯 **`0.98 GB`**) | `STRATA_DS4_SLOT_CAP=64`, `STRATA_DS4_SLOT_GB=80`, `STRATA_DS4_PREFIX_GB=16`. 활성 세션당 지연 할당되어 1M 무손실 슬롯 저장 **`0.1 s`**, 복원 `0.0 s` + `dT=31` **`599 ms`** (`4/4` 니들 PASS). | **[실측]** |
| **잔여 여유 RAM (풀 1M 완주 후)** | **`94.27-98.0 GiB` 여유** (`0.01 GiB` 스왑) | `1M` 풀 컨텍스트 + Vision ON + SmartQueue 스트레스 완주 상태에서도 OOM·스왑 스래싱 제로. | **[실측]** |

---

## 3. 베어메탈 진화 연대기와 실패 부검 (`0.92` -> `v5.1 256K` -> `v6.2 M12 v4.2 1M + SmartQueue`)

### 3.1 전체 마일스톤 실측 벤치마크 표 (`--experts 6` 풀 품질 기준)

| 단계 | 아키텍처 / 핵심 구성 | 최대 컨텍스트 | Warm Avg Decode [실측] | Peak Decode [실측] | 1K Cold TTFT [실측] | 64K / 256K / 1M Cold [실측] | CPU 대비 배율 | 핵심 돌파 또는 병목 진단 |
|---|---|---:|---:|---:|---:|---:|---:|---|
| **실패 0 (스핀 경합)** | `BH_DS4_ACCEL=1` 동적 BAR4 승격 + 72스레드 Active Spin | 8K | **`0.92 ~ 3.36 tok/s`** | `3.36 tok/s` | n/a | n/a | `0.26x` | 콜드 미스마다 `18 ms` BAR4 스톨 + 8코어 72스레드 스핀 스래싱 -> **CPU보다 느림** |
| **Stage 1 (CPU 기준선)** | 순수 AMD Ryzen 7 9700X AVX-512 (8C/16T) | 8K | **`3.49 tok/s`** | `3.49 tok/s` | n/a | n/a | `1.00x` | DDR5 실측 읽기 천장 `45.3 GB/s` 메모리 대역폭 벽 |
| **Stage 2A (Hybrid Split)** | `ACCEL=2`: 40L Dense + LM Head 4칩 `BFP8_b`, Sparse CPU AVX-512 | 8K | **`6.25 tok/s`** | `6.25 tok/s` | n/a | n/a | `1.79x` | LM Head `5.8x` 가속, 그러나 CPU 희소 전문가 레인이 `6.25 tok/s` 천장 형성 |
| **Stage 2B (Preload + DSpark)** | `BFP4_b` Dense + `10,771` 전문가 `BFP2_b`(`68.4%`) + DSpark-3 + 111 GB 캐시 | 8K | **`12.93 tok/s`** | **`14.67 tok/s`** | `1.22~1.94 s` | n/a | `3.70x` | 비대칭 분할로 `10.74 s` `win_cpu` 스톨 제거; 잔여 31.6% CPU 레인이 병목 |
| **Stage 3 (100% GDDR6 PP=4)** | HOT `BFP2_b` (`2,978`) + COLD `BH-TQ1_75` (`12,766`) = **15,744/15,744 (100% GDDR6)** | 8K | **`14.85 tok/s`** (`14.84` ref) | **`18.03 tok/s`** (`18.37` ref) | **`143.09 s`** | n/a | `4.26x` | 100% GDDR6 상주 달성했으나 **PP=4 파이프라인 버블(75% 유휴)** + CPU 프리필이 치명적 천장 |
| **Wave 1-3 TP=4** | Virtual 1-GPU 대칭 TP=4 (`M1-M6`, Zipf `BFP2_b`, Direct-in-Dst) | 8K | **`39.65 -> 70.41 tok/s`** | **`53.17 -> 90.19 tok/s`** | **`14.46 -> 7.11 s`** | n/a | `11.4x -> 20.2x` | 버블 0% 전환으로 급등; `EXPERT_BATCH` 86% PCIe+NoC 벽 규명 |
| **Stage 4 (TP=4 M7.2 Wave 4C)** | 480타일 5코어 NCRISC, 2D `NoC0` mcast, 36타일 분산 SFPU SwiGLU, `PREFILL_MOE` | 8K | **`85.10 tok/s`** | **`112.47 tok/s`** | **`4.85 s`** | n/a | `24.38x` | PP=4 대비 디코드 `5.73x`, 1K TTFT `29.5x` 돌파 (`0/480` 카나리아) |
| **Stage 5 (`v5.1 M8.2-v3 + Wave 5B`)** | `M8d-v2` 896 KiB 스트리밍 Dense, L3-hot `wo_a+wo_b`, `IntervalSet`, 256K + 0-VRAM 비전 | **256K** (`262,144`) | **`116.66 tok/s`** (LiteLLM `119.54`) | **`153.43 tok/s`** (LiteLLM `157.40`) | **`3.59 s`** | `125.46 s / 636.65 s / n/a` | **`33.43x`** | 첫 100+ tok/s 256K 마일스톤(7/7 Needle PASS, `28/28` E2E); 단 256K `411.7 t/s` 및 FIFO HOL 잔존 |
| **Stage 6 (`v6.0 / v6.1 M10c + SmartQueue`)** | 풀 1M 확장, `M10c` `73.3 TFLOP/s BFP8_K` 온칩 인덱서(`26.4x`), 증분 1M 토크나이저, 4-레인 `SmartQueue` (`kv_only=1`) + `80 GiB / 64-slot` `FastSlotBuf` | **1M** (`1,048,576`) | **`116.18 tok/s`** (v6.1 `117.37`) | **`150.94 tok/s`** (v6.1 `153.10`) | **`3.21 s`** | `93.75 s / 372.98 s / 1,537.39 s` (M11 `1,374.69 s`) | `33.29x` | 1M 개방 + `~373 s` FIFO HOL 제거(5명 동시 `17.1-19.4 s`, `19.3-21.8x`); 단 분리 프리필 `41.4 ms/L` PCIe 왕복 잔존 |
| **Stage 7 (`v6.2 M12 v4.2 + SmartQueue` 현재)** | **Zero-PCIe 온칩 `wq_b -> SA (SFPU O_ACC + 4코어 BFP8_KV + 영구 L1 캐시) -> wo_chain` (`13.56 ms/L`, `3.05x`)**, 무복사 `PREFILL_MOE`, `C=32K`, 호스트 갭 제거(`92.4%-98.2%` 활용률) + opt-in `M11 Fast` + `SmartQueue` | **1M** (`1,048,576`) | **`116.20 tok/s`** (`0` 디코드 회귀) | **`150.86 tok/s`** (`DSPARK 461.0 us`) | **`2.43 s`** (**`58.9x`** vs PP=4) | **`61.99 s / 247.11 s / 1,121.67 s`** (`18m 42s`; M11 **`953.70 s` / `15m 54s`**) | **`33.30x`** (프리필 `>1,050 t/s`) | **디코드 무회귀 + 4x 컨텍스트(1M) + `1.51x` 무손실 프리필(`1,061 t/s` 피크) + `98.2%` 실칩 활용률 + 4-레인 선점 완성** |

### 3.2 `v6.2 (M12 v4.2 + SmartQueue)` 풀 1M 컨텍스트 스케일링·웜 복원·다중유저 실측표

| 워크로드 / 컨텍스트 길이 | 실측 TTFT | 프리필 처리량 | 디코드 처리량 | 메모리 / 활용률 / 검증 판정 |
|---|---:|---:|---:|---|
| **7-프롬프트 웜 디코드 (`e=6`, EN/KO/Math/Py/C++/Think)** | `0.12-0.30 s` | n/a | **`116.20 avg / 150.86 peak tok/s`** | **7/7 PASS**, `0` CPU 레인, `GOMP_CPU_AFFINITY=0-7`, `DSPARK 461.0 us` |
| **0-VRAM 고정 CPU Vision (`672x378`, OCR + 도형)** | **`1.80 s`** | CPU 코어 `0..7` | `99.8 tok/s` (비전 직후 텍스트 **`143.66 tok/s`**) | **2/2 PASS**, **`0 MiB` GDDR6** |
| **1K Lossless Cold Needle (`1,024t`)** | **`2.43 s`** | `421 tok/s` | `77.2-96.9 tok/s` | **PASS** (`58.9x` vs PP=4 `143.09 s`, `0/480` 카나리아) |
| **4K Lossless Cold Needle (`4,096t`)** | **`6.37 s`** | `643 tok/s` | `77.2-96.9 tok/s` | **PASS** (Zero-PCIe 체인 `13.56 ms/L`, `cos=0.9999974`) |
| **16K Lossless Cold Needle (`16,384t`)** | **`17.46 s`** | `938 tok/s` | `77.2-96.9 tok/s` | **PASS** (`0` 폴백, `0` CPU 전문가) |
| **64K Lossless Cold Needle (`65,536t`)** | **`61.99 s`** | **`1,057 tok/s`** | `77.2-96.9 tok/s` | **PASS** (`1.51x` vs v6.0 `93.75 s`) |
| **256K Lossless Cold Needle (`262,144t`)** | **`247.11 s`** | **`1,061 tok/s`** | `63.9 tok/s` | **PASS** (`1.51x` vs v6.0 `372.98 s`, `2.58x` vs v5.1 `636.65 s`) |
| **512K Lossless Cold Needle (`524,288t`)** | **`518.96 s`** | **`1,010 tok/s`** | `54.8 tok/s` | **PASS** (`1.45x` vs v6.0 `752.92 s`) |
| **1M Lossless Cold Needle (`1,047,792t`)** | **`1,121.67 s` (`18m 42s`)** | **`934 tok/s`** | `36.9 tok/s` | **7/7 PASS**, **`98.2%` BH util**, `-415.7 s` (`1.37x`) vs v6.0 무손실(v6.0 M11보다도 `253 s` 빠름) |
| **M11 Fast Cold (`tp4-1m-e6-fast`, `64K / 256K / 1M`)** | **`54.12 / 215.74 / 953.70 s` (`15m 54s`)** | **`1,211 / 1,215 / 1,099 tok/s`** | `80.5 / 57.9 / 36.3 tok/s` (정확 `e=6 / topk=512` 디코드 유지) | **3/3 PASS** (`1M 7319 Hz` PASS, `1.61x` vs v6.0 무손실; `T>=256` 콜드 청크 한정 `e=4/topk=256`) |
| **실제 1M 활성 KV 웜 후속 (`dT=4 / 31 / 499`)** | **`129 ms` / `554 ms` / `4.12 s`** | n/a | `36.9-42.1 tok/s` | **PASS** (`1,047,796-1,048,369t` 활성 컨텍스트) |
| **실제 1M `0.98 GB` RAM 슬롯 저장/복원 (`dT=31`)** | 저장 `0.1 s` / 복원 `0.0 s` + **`599 ms`** | n/a | `36.9-42.1 tok/s` | **4/4 니들 PASS**, 잔여 RAM **`94.27-98.0 GiB`** (`0.01 GiB` 스왑) |
| **SmartQueue 다중유저 선점 (`S2 / S3 / S4a`, `C=32K`, `BH_SA_CHAIN=1`)** | `S2` P0 **`12.28 s`** (`45K` P2보다 `31.12 s` 선행); `S3` `fast_lcp` **`116 ms`** @ `99.93%`; `S4a` **`P0 10.48 s < P1-B 14.05 s < P1-A 17.58 s < P2 51.68 s`** | `16K` 유휴 / `8K` 경합 `kv_only=1` | `71.5-118.3 tok/s` | **3/3 PASS**, `0` 오류 (`~373 s` FIFO HOL 제거; `v6.1` S3 5명 vs 256K 벌크 `17.10-19.37 s` = `19.3-21.8x`) |

### 3.3 핵심 실패 부검 7건 (기각된 대안과 실리콘 근거)

1. **부검 #1: SW 디퀀트(`BH-IQ3`)와 동적 BAR4 승격 + Active Spin의 참패 (`0.92 tok/s`)**
   - `BH-IQ3` SW 디퀀트(`84.6 GB/s`)가 네이티브 `BFP2_b`(`2,469 GB/s`, `29x`)에 참패했고, 콜드 미스마다 `18 ms` BAR4 스톨과 8코어 72스레드 스핀 경합이 겹쳤다 -> 100% 정적 사전적재 + Zipf 2계층(`HOT BFP2_b` + 5코어 RISC-V `COLD BH-TQ1_75`) + 분리 피닝으로 해결.
2. **부검 #2: PP=4 파이프라인 버블과 GGUF 256-블록 정렬 벽 (`14.85 tok/s` / `1K TTFT 143.09 s`)**
   - `B=1`에서 PP=4는 `75%` 유휴(360/480 코어 대기)이며 `n_ff=2304/4=576`이 GGUF 256-블록으로 나누어떨어지지 않아 네이티브 `--tp 4`가 거부됐다 -> K-정렬 64(`576 = 9x64`) 16x16 타일 재패킹 + **Virtual 1-GPU 대칭 TP=4**로 돌파.
3. **부검 #3: 프리필 `EXPERT_BATCH` 86% PCIe+NoC 벽과 63K 노드 캐시 스캔 (`v5.1 M8.2-v3`)**
   - `BH_CMD_PREFILL_MOE` (`8 MiB/ch` GDDR6 스크래치), `M8d-v2` 896 KiB 3-배치 스트리밍 Dense, `4 MiB` L3-hot 융합 `wo_a -> BF16 -> wo_b`, `IntervalSet O(log M)`(`+32%` 디코드)로 256K `116.66 / 153.43 tok/s` 달성.
4. **부검 #4: 직관에 반한 4가지 기각 실험 (`--experts 4` 전역, `BH_DEC_OVERLAP=1`, `wo_b` K-split, `400G Eth AllReduce`)**
   - 전역 `--experts 4`는 한국어->중국어 드리프트(`hangul=0`)로 기각(단, `M11 Fast`는 `T>=256` 콜드 프리필 청크에만 opt-in 적용하고 모든 디코드·단문 웜 턴은 `e=6 / topk=512` 100% 유지); `BH_DEC_OVERLAP=1`은 Ryzen SMT 경합으로 `119.4 -> 66.1 tok/s` 폭락해 `0` 고정; `wo_b` K-split은 `5.5 -> 10.1 ms` 역행으로 기각; 400G Eth AllReduce는 `0.2%` 오버헤드 대비 OCP 트립 위험으로 대기 유지.
5. **부검 #5 (`v6.1 SmartQueue`): `~373 s` FIFO Head-of-Line 블로킹과 `fast_lcp()` 23번 토큰 충돌 버그**
   - **증상**: `--parallel 2/4` 연속 배칭을 켜면 1M 컨텍스트가 분할되고 디코드가 떨어졌으며, `--parallel 1` FIFO에서는 256K 콜드 요청 하나가 들어오면 후속 단문 사용자가 `~373 s` 동안 완전히 막혔다. 또한 초기 `fast_lcp()`는 앞 16토큰 뒤 4,096토큰 경계만 샘플링해, 23번 토큰(Run-ID)만 다른 65,536t 문서 쌍을 `hit=65,536 (P0)`으로 오판하는 치명적 버그가 실칩 S4a 게이트에서 포착되었다.
   - **돌파**: 엔진을 `--parallel 1`로 유지해 `150+ tok/s`와 풀 1M을 보존하되, 인프로세스 4-레인 `SmartQueue` (`P0/P1/P2/P3`)와 비트 동일 YOCO **`GEN 0 kv_only=1 after=<N>`** 슬라이싱(`L21..L39` + 드래프터 100% 스킵, 오라클 `max_diff=0.00e+00`, `16K` 유휴 / `8K` 경합), 연속 배수 청크(`64 -> 256 -> ... -> 16384`) + 정확 이진 탐색 `fast_lcp()`(`0%` 오탐, `116 ms` @ `99.93%` 히트), 사용자별 DRR 및 SSE `: queued` 2초 하트비트를 결합해 `S4a` 4-way 경합에서 **`P0 10.48 s < P1 14.05-17.58 s < P2 51.68 s` (`0` 오류)** 를 달성했다.
6. **부검 #6 (`v6.2 M12 v4.2`): 분리 어텐션 `41.4 ms/L` PCIe 왕복 벽 -> Zero-PCIe 온칩 체인 (`13.56 ms/L`, `3.05x`)**
   - **증상**: `v6.0`에서 `M10c` `73.3 TFLOP/s` `BFP8_K` 온칩 인덱서(`26.4x`)와 증분 1M 토크나이저(`85-186x`)를 넣었음에도, 1M 무손실 프리필이 `1,537.39 s` (`64K-256K` 피크 `703 t/s`)에 묶였다.
   - **원인**: 레이어마다 `wq_b`, 희소 어텐션, `wo_chain`이 분리 실행되며 Q/K/V와 어텐션 출력이 PCIe를 왕복(`41.4 ms/L`)했고, 호스트 측 `i_wproj`·밀집 패킹·`compress_win` 및 `GOMP_CPU_AFFINITY=0-7` 간섭이 칩 유휴 갭을 만들었다.
   - **돌파**: 480개 타일 전체에 **`wq_b -> SPARSE_ATTN (하드웨어 Tensix SFPU O_ACC + 4코어 BFP8_KV + 영구 L1 가중치 캐시 + DIST_A|DIRECT_DMA) -> wo_chain`** Zero-PCIe 온칩 체인을 융합해 **`13.56 ms/L` (`3.05x`, `cos=0.9999974`, `0/480` 카나리아)** 를 달성하고, 무복사 `PREFILL_MOE` DMA + `BH_PF_DETILE_AR=1` + `C=32K` + 호스트 갭 제거(`27.2x` AVX-512 `i_wproj`, 4칩 병렬 `bh_up`, `19.1x` `compress_win`, 분리 피닝 `[11..15]`)를 결합해 **`92.4%-98.2%` Blackhole 활용률**, **`64K 61.99 s (1,057 t/s)`**, **`256K 247.11 s (1,061 t/s)`**, **`1M 1,121.67 s (18m 42s)`** 무손실(M11 Fast **`15m 54s / 1,099 t/s`**)을 돌파했다.
7. **부검 #7 (`Hybrid CLS-v2` 평가 및 QB2 코어 기각)**:
   - O(1) KV 압축(`~27-32 MiB`)을 내세운 `hybrid-cls-v2` (Online-TTT LoRA 역전파 + Hippocampus + Bloom SPILL)를 검토했으나, **DeepSeek-V4.1-Flash는 MLA+YOCO 덕분에 풀 1M 무손실 KV 자체가 이미 `0.98 GB`에 불과**하다. 반면 Online-TTT는 프리필 연산을 3-4배 악화시키고, 역전파 커널 부재 및 YOCO `L21..L39` 스킵과 정면 충돌하며, 손실 압축 SPILL 리스크를 유발하므로 QB2 베어메탈 엔진 코어 통합을 공식 기각했다(향후 잡음이 많은 외부 로그용 경량 호스트 노이즈 게이트 정도만 독립 프론트엔드 옵션으로 검토).

---

## 4. 알고리즘·커널 수학 원리 및 글로벌 하드웨어 비교

### 4.1 5대 핵심 알고리즘·커널 원리

1. **메모리 대역폭 지배 디코드 & 2,400 RISC-V 온더플라이 언팩**:
   $$\text{Throughput (tok/s)} \approx \frac{\text{Effective Bandwidth (GB/s)}}{\text{Active Weight Bytes / tok} + \text{KV Cache Read / tok}} \times \text{Accepted Tokens / Step (DSpark-3)}$$
   `BFP2_b`와 `BH-TQ1_75` (`1.75 bpw`)는 BF16 대비 전송량을 **6.4x ~ 9.1x** 줄이고, 4칩 유효 BF16 환산 `9.87 TB/s`로 L1에 끌어온 타일을 2,400개 RISC-V 코어가 TCM-LUT로 FPU 연산 뒤에 숨겨 디퀀트한다.
2. **PP=4 파이프라인 버블 vs TP=4 대칭 실행 & Zero-PCIe 온칩 체인 (`M12 v4.2`)**:
   - `B=1`, $P=4$에서 PP=4 유휴 비율 $(P-1)/P = 75\%$ 를 대칭 TP=4로 `0%`로 제거하고, **`v6.2 M12 v4.2`** 에서 프리필 어텐션 파이프라인(`wq_b -> SPARSE_ATTN [SFPU O_ACC + BFP8_KV] -> wo_chain`)까지 480타일 L1/NoC 온칩 체인으로 닫아 PCIe 왕복을 소거(`41.4 -> 13.56 ms/L`, `3.05x`)하며 Blackhole 활용률을 **`92.4%-98.2%`** 로 끌어올렸다.
3. **MLA + YOCO + CSA2 + FP4 KV 초압축 수학 (`1M = 0.98 GB`)**:
   - 20L Encoder -> 20L Decoder KV 재사용(YOCO) + `M10c` `73.3 TFLOP/s BFP8_K` 희소 인덱싱(`idx_topk=512`) + FP4 KV 양자화로 토큰당 글로벌 KV를 `~890-980 B/tok` 수준으로 압축해 **풀 1M 무손실 KV 슬롯이 단 `0.98 GB`** 에 수렴한다. 덕분에 Host DDR5 `80 GiB / 64-slot` `FastSlotBuf`에 수십 개 1M 대화를 주차하고 **`599 ms`** 만에 무손실 복원(`4/4` 니들 PASS)할 수 있다.
4. **무손실 YOCO `kv_only=1` 선점 슬라이싱 (`SmartQueue`)**:
   - 중간 프리필 슬라이스(`after >= 2668`)에서는 출력 토큰이 필요 없으므로 YOCO 후단(`L21..L39`)과 DSpark-3 드래프터를 100% 생략해도 앞단 Encoder가 생성하는 KV 텐서가 비트 단위 동일(`max_diff = 0.00e+00`)하다. 이를 4-레인 스케줄러(`P0-P3`)와 결합해 `--parallel 1`의 1M·`150+ tok/s` 성능을 유지한 채 `~373 s` FIFO HOL 블로킹을 제거했다.
5. **DSpark-3 신뢰도 스케줄 반자기회귀 투기적 디코딩 ([arXiv:2607.05147](https://arxiv.org/abs/2607.05147))**:
   - 3개 드래프트 층의 384 전문가 전체를 메인 GDDR6 풀에 통합(`BH_DSPARK_BH=1`)하고, `v6.2`에서 6-토큰 검증 패스 `DSPARK`를 **`461.0 us`** 까지 단축해 풀 1M + Vision 활성화 상태에서도 `116.20 avg / 150.86 peak tok/s`를 유지한다.

### 4.2 748.5B 초거대 MoE 로컬 구동 관점의 글로벌 하드웨어 비교

| 플랫폼 | 가속기 메모리 용량 & 규격 [공식 스펙] | 메모리 대역폭 [공식 스펙] | 소비전력 / 폼팩터 [공식 스펙] | 대략적 장비 단가 [공식/추정] | 748.5B MoE (`IQ1_M` 123 GiB + Engram 103 GiB) 로컬 상주·구동 적합성 | 1차 출처 |
|---|---|---|---|---|---|---|
| **Tenstorrent QuietBox 2 (2x Blackhole P300c)** | **128 GiB GDDR6** (4x 32 GiB) + **256 GB DDR5** | **2,048 GB/s** (4x 512 GB/s; `BFP2_b` 유효 `9.87 TB/s` 실측) | `1,300~1,500 W` 피크 (1,600 W PSU), 데스크톱 수랭 타워 | **`$9,999 USD`** [공식 스펙] | **단일 워크스테이션 100% GDDR6 상주 + 풀 1M + `116.20 / 150.86 tok/s` 디코드 + `>1,050 tok/s` 무손실 프리필 + `SmartQueue` 다중유저 실측 완료 (`v6.2`)**. Engram 103 GiB와 `80 GiB` 슬롯 풀은 256 GB DDR5에 매핑. | [Tenstorrent QuietBox](https://tenstorrent.com/hardware/tt-quietbox), [HF 모델 카드](https://huggingface.co/yunsooJ/DeepSeek-V4.1-Flash-1214-GSQ-RCO-QB2) |
| **NVIDIA DGX Spark (GB10)** | **128 GB** 일관성 통합 LPDDR5x (256-bit) | **273 GB/s** | 초소형 데스크톱 (~170~240 W급) [추정] | ~$3,000~$4,000대 [추정] | 통합 128 GB 한계로 123 GiB 백본 + 103 GiB Engram 동시 RAM 상주 불가. 대역폭이 QB2의 `1/7.5`로 게이트웨이·30B NVFP4 보조 추론에 최적. | [NVIDIA DGX Spark](https://www.nvidia.com/en-us/products/workstations/dgx-spark/) |
| **NVIDIA GeForce RTX 5090 (단일)** | **32 GB** GDDR7 (512-bit) | **1,792 GB/s** | `575 W` TBP, PCIe 데스크톱 카드 | ~$1,999+ (카드 단독) [공식 스펙] | 대역폭은 최상급이나 32 GB VRAM 벽으로 123 GiB 가중치의 ~74%를 호스트 RAM/PCIe 오프로드해야 해 PCIe 병목 발생. | [NVIDIA RTX 5090](https://www.nvidia.com/en-us/geforce/graphics-cards/50-series/rtx-5090/) |
| **Apple Mac Studio (M3 Ultra, 512 GB)** | 최대 **512 GB** 통합 LPDDR5 | **819 GB/s** | 저소음 데스크톱 워크스테이션 (~270 W급) [추정] | ~$9,499+ (512 GB 구성) [추정] | 512 GB 대용량으로 백본+Engram 전부 통합 메모리 상주 가능. 단, 대역폭이 QB2(2,048 GB/s)의 `40%` 수준이며 하드웨어 `BFP2_b` 가속 없음. | [Apple Mac Studio](https://www.apple.com/mac-studio/) |
| **NVIDIA H100 SXM5 (단일 / 8x 노드)** | **80 GB** HBM3 (8x 시 640 GB) | **3,350 GB/s** / GPU | `700 W` / GPU (8x HGX 서버 ~10 kW 랙) | 서버급 (~$25k~$30k+/GPU) [추정] | 단일 H100(80 GB)은 123 GiB 백본 단독 상주 불가(최소 2x 필요). 8x 노드는 전력·가격·데이터센터 설비가 20~30배 이상. | [NVIDIA H100](https://www.nvidia.com/en-us/data-center/h100/) |
| **NVIDIA H200 SXM (단일)** | **141 GB** HBM3e | **4,800 GB/s** | `700 W` / GPU (데이터센터 SXM 전용) | 서버급 (~$30k~$40k+/GPU) [추정] | 단일 H200(141 GB)에 `IQ1_M` 123 GiB 상주 가능. 단, 일반 데스크톱 설치 불가. | [NVIDIA H200](https://www.nvidia.com/en-us/data-center/h200/) |
| **NVIDIA B200 SXM (단일)** | **180~192 GB** HBM3e | **8,000 GB/s** | `1,000 W` / GPU (데이터센터 액랭 전용) | 서버급 [추정] | 최고 대역폭·FP4 네이티브이나 1 kW 액랭 인프라 필수. QB2는 **1/10 이하 예산·일반 워크스테이션 폼팩터**로 100+ tok/s와 1M 서빙 달성. | [NVIDIA Blackwell](https://www.nvidia.com/en-us/data-center/technologies/blackwell-architecture/) |

---

## 5. 시뮬레이터 & SVG 차트용 구조화 데이터 계약 (`v6.2 M12 v4.2 + SmartQueue`)

### 5.1 6대 하드웨어 매핑 진화 단계 (`simulator.stages`)

| `id` | `label` | `shortLabel` | `tokAvg` [실측] | `tokPeak` [실측] | `activeCores` | `gddrResidency` | `pcieState` | `bottleneck` | `summary` |
|---|---|---|---:|---:|---|---|---|---|---|
| `cpu` | `1. CPU 기준선 (Zen 5 AVX-512)` | `CPU 기준선` | `3.49` | `3.49` | `0 / 480` | `0% (0 / 15,744)` | `유휴 (미사용)` | `DDR5 45.3 GB/s 대역폭 벽` | 4칩 Blackhole 미사용. Ryzen 7 9700X가 DDR5에서 직접 읽어 3.49 tok/s에 정체. |
| `hybrid` | `2. 하이브리드 분할 (Dense BH + Sparse CPU)` | `Hybrid PCIe` | `6.25` | `6.25` | `480 (간헐)` | `0% 라우팅 (Dense만)` | `포화 / BAR4 스톨 위험` | `CPU 희소 전문가 레인 & BAR4 18ms 스톨` | 40L Dense + LM Head만 4칩 BFP8_b. 동적 BAR4 승격+72스레드 스핀 시 0.92 tok/s 추락, Passive 분할로 6.25 tok/s. |
| `pp4` | `3. 100% GDDR6 상주 (PP=4 파이프라인)` | `PP=4 GDDR6` | `14.85` | `18.03` | `120 / 480 (25%)` | `100% (15,744 / 15,744)` | `직렬 스테이지 핸드오프` | `PP=4 75% 파이프라인 버블 & 1K TTFT 143.09 s` | HOT BFP2_b + COLD BH-TQ1_75로 100% GDDR6 상주 달성. 그러나 B=1에서 3칩(360코어)이 매 순간 유휴. |
| `tp4_m72` | `4. Virtual 1-GPU 대칭 TP=4 (M7.2 Wave 4C)` | `TP=4 M7.2` | `85.10` | `112.47` | `480 / 480 (100%)` | `100% (15,744 / 15,744)` | `4x Gen4 x4 병렬 DMA (~24 GB/s)` | `프리필 Dense/캐시 스캔 & 8K 한계` | 4칩 대칭 TP=4 + 5코어 NCRISC + 2D NoC0 mcast + 분산 SFPU SwiGLU로 1K TTFT 4.85 s(29.5x) 도약. |
| `tp4_m82` | `5. M8.2-v3 · 256K (v5.1)` | `M8.2 · 256K` | `116.66` | `153.43` | `480 / 480 (100%)` | `100% (2,828 HOT + 12,916 COLD)` | `Zero-Copy 스트리밍 + AVX-512 AR (0.2%)` | `256K 411.7 t/s & 분리 어텐션 41.4 ms/L & FIFO HOL` | 896 KiB 스트리밍 Dense, IntervalSet(+32%), 256K 7/7 PASS, 0.24 s 슬롯 복원, 0-VRAM 비전 달성. |
| `tp4_m12` *(기본)* | `6. M12 v4.2 · 1M + SmartQueue (v6.2)` | `M12 v4.2 · 1M` | `116.20` | `150.86` | `480 / 480 (98.2% util)` | `100% (15,744 / 15,744, 재패킹 0회)` | `Zero-PCIe 온칩 체인 (13.56 ms/L, 3.05x)` | `실리콘 균형점 (0/480 카나리아, 0 디코드 회귀)` | Zero-PCIe 온칩 `wq_b -> SA -> wo_chain`, M10c `73.3 TFLOP/s` 인덱서, `>1,050 t/s` 무손실 프리필(1M `18m 42s` / M11 `15m 54s`), 1M 웜 `129 ms` / `599 ms` `0.98 GB` 복원, 4-레인 `SmartQueue` (`P0 10.48 s`, `fast_lcp 116 ms`). |

### 5.2 핵심 워크로드 데이터 플로우 경로 (`simulator.workloads`)

| `id` | `label` | `shortLabel` | `metric` [실측] | `pathNote` |
|---|---|---|---|---|
| `decode` | `자기회귀 디코드 + DSpark-3 + Engram` | `디코드 + DSpark-3` | `116.20 avg / 150.86 peak tok/s (DSPARK 461.0 us)` | `GDDR6 (2,828 HOT BFP2_b + 12,916 COLD TQ1_75) -> NoC0 mcast -> 1.5 MiB L1 (5-RISC-V 언팩) -> FPU MVMUL / 36-타일 SFPU SwiGLU -> 4x PCIe Gen4 x4 DMA -> AVX-512 AllReduce + Host DDR5 Engram-IQ4_NL (103 GiB mmap)` |
| `prefill_chain` | `1M Zero-PCIe 온칩 어텐션 체인 & M10c 인덱서` | `1M Zero-PCIe 체인` | `13.56 ms/L (3.05x) / 1,061 t/s (256K) / 98.2% BH util` | `M10c BFP8_K 온칩 INDEX_TOPK (73.3 TFLOP/s, 26.4x) -> 영구 L1 가중치 캐시 + DIST_A|DIRECT_DMA -> wq_b -> SPARSE_ATTN (SFPU O_ACC + 4코어 BFP8_KV) -> wo_chain 온칩 완결 (Q/K/V PCIe 왕복 0회, cos=0.9999974)` |
| `slot` | `1M FastSlotBuf RAM 복원 + SmartQueue 선점` | `1M 슬롯 + SmartQueue` | `129 ms dT=4 / 599 ms (0.98 GB 복원) / P0 10.48 s` | `4-레인 SmartQueue (P0/P1/P2/P3 + DRR) -> 정확 배수 청크 fast_lcp (116 ms @ 99.93%) -> 비트 동일 YOCO kv_only=1 슬라이싱 (16K/8K) -> 80 GiB / 64-slot FastSlotBuf (1M=0.98 GB, 잔여 94.3-98.0 GiB RAM)` |
| `vision` | `0-VRAM Zen 5 고정 CPU 비전` | `0-VRAM CPU 비전` | `이미지 TTFT 1.80 s / 후속 텍스트 143.66 tok/s / 0 MiB GDDR6` | `672x378 입력 이미지 -> Host DDR5 (mmproj-Q8_0 494 MiB) -> Zen 5 코어 0..7 고정 실행 -> 비전 토큰 임베딩만 4칩 TP=4 텍스트 프리필로 주입 (GDDR6 전문가 0개 축출)` |

### 5.3 SVG 차트 검증 데이터 (`v6.2 M12 v4.2`)
- **`chart_trial_breakthrough.svg` (`960x540`)**: `0.92` 스핀 -> `3.49` CPU -> `6.25` Hybrid -> `14.85 / 18.03` PP=4 -> `85.10 / 112.47` M7.2 -> `116.66 / 153.43` M8.2-v3 (256K) -> **`v6.2 M12 v4.2 (1M + Zero-PCIe + SmartQueue: 116.20 / 150.86 dec, >1,050 t/s prefill, 98.2% util)`**.
- **`chart_deepseek_memory_budget.svg` (`960x560`)**: GDDR6 `127.40 / 127.50 GiB` (`99.92%`) 불변 + Host DDR5 `249.3 GiB`: `103.00 GiB` Engram `IQ4_NL` + `~47 GiB` 1M 런타임/KV/DMA + 지연 할당 `80 GiB / 64-slot` `FastSlotBuf` (`0.98 GB/1M`, `599 ms` 복원) + `16 GiB` 프리픽스 + `494 MiB` ViT (`1.80 s`, `0 MiB` VRAM) -> **`94.3-98.0 GiB` 잔여 여유 (`0.01 GiB` 스왑)**.
- **`chart_deepseek_pp_vs_tp.svg` (`960x540`)**: PP=4 (`75%` 버블, `14.85 tok/s`, `1K 143.09 s`) vs TP=4 `v6.2 M12 v4.2` (Zero-PCIe `13.56 ms/L / 3.05x`, `M10c` `73.3 TFLOP/s`, `98.2%` BH util, `1K 2.43 s` [`58.9x`], `64K-256K >1,050 t/s`, `1M 18m 42s` 무손실 / `15m 54s` M11 Fast, `116.20 / 150.86 tok/s` 디코드).

---

## 6. 검증된 1차 출처 목록 (Clickable Primary References)

1. **QB2 DeepSeek-V4.1-Flash 공개 패키지 & `v6.2 M12 v4.2` 실리콘 평가 영수증**: [yunsooJ/DeepSeek-V4.1-Flash-1214-GSQ-RCO-QB2](https://huggingface.co/yunsooJ/DeepSeek-V4.1-Flash-1214-GSQ-RCO-QB2) (`README.md` `2026-12-26T00:32Z`, digest `8267c89afa4c281c`, Apache-2.0)
2. **업스트림 GSQ-RCO GGUF 모델 카드 & 품질 벤치마크**: [ISTA-DASLab/DeepSeek-V4.1-Flash-1214-GSQ-RCO-GGUF](https://huggingface.co/ISTA-DASLab/DeepSeek-V4.1-Flash-1214-GSQ-RCO-GGUF)
3. **DeepSeek-V4.1-Flash 아키텍처 논문 (CED/YOCO, CSA2, FP4 KV)**: [arXiv:2609.19969](https://arxiv.org/abs/2609.19969)
4. **DSpark 신뢰도 스케줄 반자기회귀 투기적 디코딩 논문**: [arXiv:2607.05147](https://arxiv.org/abs/2607.05147)
5. **GSQ (Gumbel-Softmax Quantization) 논문**: [arXiv:2604.18556](https://arxiv.org/abs/2604.18556) / [IST-DASLab/GSQ](https://github.com/IST-DASLab/GSQ)
6. **RCO (Riemannian Constrained Optimization) 논문**: [arXiv:2605.00649](https://arxiv.org/abs/2605.00649) / [IST-DASLab/RCO](https://github.com/IST-DASLab/RCO)
7. **DeepSeek-V2 Multi-Head Latent Attention (MLA) 원논문**: [arXiv:2405.04434](https://arxiv.org/abs/2405.04434)
8. **Strata 호스트 추론 프레임워크**: [Niko1221/Strata](https://github.com/Niko1221/Strata)
9. **Tenstorrent QuietBox 2 & Blackhole 아키텍처 / TT-Metalium**: [Tenstorrent QuietBox](https://tenstorrent.com/hardware/tt-quietbox), [tenstorrent/tt-metal](https://github.com/tenstorrent/tt-metal)
10. **비교 하드웨어 공식 제원**: [AMD Ryzen 7 9700X](https://www.amd.com/en/products/processors/desktops/ryzen/9000-series/amd-ryzen-7-9700x.html), [NVIDIA DGX Spark](https://www.nvidia.com/en-us/products/workstations/dgx-spark/), [NVIDIA RTX 5090](https://www.nvidia.com/en-us/geforce/graphics-cards/50-series/rtx-5090/), [NVIDIA H100](https://www.nvidia.com/en-us/data-center/h100/), [NVIDIA H200](https://www.nvidia.com/en-us/data-center/h200/), [NVIDIA Blackwell](https://www.nvidia.com/en-us/data-center/technologies/blackwell-architecture/), [Apple Mac Studio](https://www.apple.com/mac-studio/)
