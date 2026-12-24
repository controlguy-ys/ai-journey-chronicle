# DeepSeek-V4.1-Flash (748.5B MoE) on Tenstorrent QuietBox 2 심층 기술 도시에

> **핵심 요약 (Top-Line Summary)**
> 본 문서는 748.5B 파라미터 초대형 MoE 모델(`DeepSeek-V4.1-Flash-1214`, 551.9B 백본 + 196.6B Engram, 보조 DSpark-3/ViT 포함 약 763.2B)을 단일 데스크톱 워크스테이션인 **Tenstorrent QuietBox 2 (2x Blackhole P300c = 4 ASIC, 480 Tensix 코어, 2,400 RISC-V 코어, 128 GiB GDDR6 + Ryzen 7 9700X + 256 GB DDR5)** 위에 100% GDDR6 전문가 상주(`15,744 / 15,744`)로 이식하여 `0.92 tok/s`(스핀 경합 실패) / `3.49 tok/s`(CPU 기준선)에서 **`116.66 avg / 153.43 peak tok/s`**(LiteLLM 게이트웨이 경유 **`119.54 / 157.40 tok/s`**), 256K 컨텍스트 7/7 Needle PASS, `0.24 s` 슬롯 복원, `1.85 s` 0-VRAM CPU 비전까지 돌파한 전 과정을 1차 실리콘 영수증과 외부 공식 스펙·논문으로 검증·정리한 기술 기준서다.

- **작성 기준일**: 2026-12-24
- **공개 기준 패키지**: [`yunsooJ/DeepSeek-V4.1-Flash-1214-GSQ-RCO-QB2`](https://huggingface.co/yunsooJ/DeepSeek-V4.1-Flash-1214-GSQ-RCO-QB2) (`tt-model` schema v5.1, Apache-2.0, `bh-gsq-tp4` M8.2-v3/M8d-v2 + `strata-dsv41-tp4` Wave 5B, 통합 캐시 해시 `48b0214aee3a2673`)
- **업스트림 양자화 원천**: [`ISTA-DASLab/DeepSeek-V4.1-Flash-1214-GSQ-RCO-GGUF`](https://huggingface.co/ISTA-DASLab/DeepSeek-V4.1-Flash-1214-GSQ-RCO-GGUF) (rev `02631ea947c2548e52b520d72a8fe63d43804bf5`, MIT)
- **수치 표기 원칙**: 모든 수치는 **[실측]**(실제 QB2 실리콘/영수증 계측), **[공식 스펙]**(제조사·논문·업스트림 모델 카드 공표치), **[산출/추정]**(검증된 파라미터·바이트 수식에서 파생된 계산치 또는 참고 추정치)으로 명확히 구분한다.

---

## 1. 모델 아키텍처와 파라미터·파일 해부 (`748.5B` -> `123 GiB` GDDR6 + `103 GiB` DDR5)

### 1.1 파라미터 구성 (`748.5B` 핵심 + 보조 서브시스템 = `~763.2B`)
`DeepSeek-V4.1-Flash-1214`는 단일 디코더 스택이 아니라 **40계층 Causal Encoder-Decoder (CED)** 구조(20계층 Causal Encoder + 20계층 Decoder)에 **Compressed Sparse Attention 2.0 (CSA2)**, **Single-Pass mHC**, **Engram 조건부 메모리**, **DSpark-3 반자기회귀 드래프터**, **DeepSeek-ViT 비전 인코더**를 결합한 멀티모달 MoE다 ([arXiv:2609.19969](https://arxiv.org/abs/2609.19969), [ISTA-DASLab 모델 카드](https://huggingface.co/ISTA-DASLab/DeepSeek-V4.1-Flash-1214-GSQ-RCO-GGUF)).

| 구성 요소 | 파라미터 규모 | 구조 및 정밀도 | GGUF 원본 용량 [공식 스펙/실측] | QB2 최종 배치 계층 |
|---|---:|---|---:|---|
| **메인 트랜스포머 백본** | **551.9B** (임베딩 제외 551.2B) [공식 스펙] | 40L CED (`d_model=5120`, `n_ff=2304`), 1 공유 전문가 + **384 라우팅 전문가/층 = 15,360 메인 전문가**, `top-6` 활성, `GSQ-RCO IQ1_M` (`1.75 bpw`) | 5-샤드 합계 `121,039,698,661 B` = **`112.73 GiB`** (`121.04 GB`; HF 카드 메타 포함 `~114.2 GiB`) | **100% 4x Blackhole GDDR6** (Dense `BFP4_b` + HOT `BFP2_b` / COLD `BH-TQ1_75`) |
| **Engram 조건부 메모리** | **196.6B** [공식 스펙] | 2개 희소 n-gram 룩업 테이블(레이어 1, 14), `IQ4_NL` (`4.50 bpw`, 행렬곱 가중치가 아닌 토큰당 1행 희소 조회) | `110,595,290,720 B` = **`103.00 GiB`** (`110.60 GB`) | **100% Host DDR5 RAM (`mmap`)** (`0 MiB` GDDR6) |
| **핵심 모델 소계** | **`748.5B`** (`551.9B + 196.6B`) | 1M 네이티브 컨텍스트 지원, 토큰당 활성 파라미터: **프리필 ~8B / 디코드 ~15.0~16.0B** (`6.48B` 메인 Dense + `8.49B` 활성 MoE `@top-6`) [공식 스펙/실측] | **`215.73 GiB`** (`231.64 GB`) | GDDR6 + Host DDR5 역할 분리 |
| **DSpark-3 드래프터** | `~14B`급 [산출] | 3개 드래프트 층 x 128 라우팅 전문가 = **384 드래프터 전문가** (`MXFP4`) + BF16 Dense + Markov 순차 헤드(`129280x256`, `Q8_0`) | `8,506,280,032 B` = **`7.92 GiB`** (`~8.0 GiB` / `8.51 GB`) | **100% 4x Blackhole GDDR6** (`BH_DSPARK_BH=1`, 384 전문가 전부 통합 풀 수용) |
| **DeepSeek-ViT 비전 프로젝터** | `~0.49B` [산출] | `mmproj-Q8_0` (`BF16` 원본 `0.97 GB`의 절반) | `518,043,616 B` = **`494.04 MiB`** (`0.482 GiB` / `0.52 GB`) | **100% Host Zen 5 CPU 코어 0..7 고정** (`0 MiB` GDDR6) |
| **전체 패키지 합계** | **`~763.2B`** [공식 스펙] | **총 15,744 라우팅 전문가** (`15,360 + 384`), 통합 TP=4 패킹 캐시 `123.0 GiB` (NVMe, 웜 리로드 `~25 s`) | 원본 GGUF 합계 `~224.1 GiB` (HF 캐시+토크나이저 `~226 GiB`) + 패킹 캐시 `123 GiB` (`~365 GiB` NVMe 권장) | **4x Blackhole GDDR6 (`127.40 / 127.50 GiB`) + Host DDR5 (`~147 GiB` 사용 / `101.86 GiB` 여유)** |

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

> **핵심 실리콘 발견 (PCIe 링크와 AllReduce의 실제 동작)**: Blackhole ASIC 실리콘 자체는 PCIe Gen5 인터페이스를 지원하지만, 실제 **QuietBox 2 메인보드 실측(`DESIGN_TP4.md`)**에서는 4개의 Blackhole ASIC이 PCIe 스위치 없이 **각각 독립된 CPU 루트 포트 4개에 PCIe Gen4 x4 (`16.0 GT/s x4`)** 로 직결되어 있으며 칩당 실효 DMA 대역폭은 **`~6.0 GB/s`** (4칩 병렬 합산 **`~24 GB/s`**)다. 또한 보드 내부와 Samtec/QSFP 케이블로 **400G 이더넷 링(`0-1-2-3-0`, 8링크/16포트, 787 GB/s 합산)** 이 물리 연결되어 있으나, 본 DeepSeek TP=4 아키텍처에서는 어텐션·mHC가 호스트 CPU에서 실행되어 활성화 벡터가 어차피 호스트 RAM에 필요하므로 **4x 병렬 PCIe Gen4 x4 DMA + Zen 5 AVX-512 AllReduce**(`T=1: ~3.7 us`, `T=6: ~22 us`, 전체 40계층 합산 **`11.3 ms = 0.2%`**)를 능동 집합 경로로 채택하고 400G ETH 링은 대기/OCP 안전 경계로 유지했다.

| 물리 컴포넌트 | 검증된 제원 [공식 스펙 / 실측] | DeepSeek-V4.1-Flash TP=4 내 역할 |
|---|---|---|
| **Host CPU** | **AMD Ryzen 7 9700X** (Zen 5, 1 소켓, **8코어 / 16스레드**, 최대 `5.58 GHz`, **`32 MiB` 공유 L3 캐시**, 풀 512-bit **AVX-512** `bf16/vnni/vbmi2`, 단일 NUMA 노드 CPUs `0..15`) [공식 스펙/실측] | OpenMP `0..7` 1:1 물리코어 피닝: `CSA2` 희소 어텐션(`sparse_attn_finish` `vdpbf16ps` 피크 91.6%), `mHC` 잔차 혼합(`bh_hc_fused_impl`), RMSNorm/RoPE, 라우터, 토큰 샘플러, 0-VRAM `mmproj-Q8_0` 비전 인코딩, `4 MiB` L3-hot `wo_a -> BF16 -> wo_b` 타일링. 보조 스레드 완전 분리: `BhPipeWorker` (CPU 11), `Tp4AsyncReducer` (CPU 12), Chip `1..3` 워커 (CPUs `13..15`). |
| **Host DDR5 RAM** | **256 GB DDR5-5600 UDIMM** (OS 가용 **`249.3 GiB`**), 듀얼채널 이론 대역폭 **`89.6 GB/s`** [공식 스펙], QB2 8스레드 STREAM 실측 읽기 천장 **`45.3 GB/s`** [실측] | **`Engram-IQ4_NL` `103.00 GiB`** 메모리 매핑(토큰당 1행 희소 조회), Strata 런타임·활성 KV 버퍼·핀드 DMA 버퍼(`4 x 40 MiB` + `4 x 1 MiB`)·비전 가중치(`494 MiB`) 약 `~44 GiB`, 멀티턴 **Slot-Parking 풀** (최대 4슬롯 / `16 GiB` 상한, 256K 슬롯 1개 `0.25 GB`). 256K + 3슬롯 완주 후 **`101.86 GiB` 여유** (`0.01 GiB` 스왑) [실측]. |
| **PCIe DMA 버스** | 실리콘 사양: PCIe Gen5 지원 [공식 스펙] / **QB2 실측 활성 링크**: **4x 독립 CPU 루트 포트 PCIe Gen4 x4** (`16.0 GT/s x4`, 무스위치). 칩당 `BAR0=512 MiB`, `BAR2=1 MiB`, `BAR4=32 GiB` 프리페치. 실효 DMA **`~6.0 GB/s/chip` (`~24 GB/s` 합산)** [실측] | **핵심 규칙**: CPU의 BAR4 MMIO 읽기는 비캐시 직렬화로 `50~150 MB/s`에 정체하므로 전면 금지. 호스트->칩 업로드는 WC `write_dram` (`4.5~5.5 GB/s/chip`) 또는 핀드 버퍼를 사용하고, 칩->호스트 출력은 반드시 **디바이스 주도 PCIe DMA 쓰기 (`noc_write_wide_bulk`)** 로 `TENSTORRENT_IOCTL_PIN_PAGES` 핀드 호스트 버퍼에 기록. |
| **2x Blackhole P300c 카드 (4 ASIC)** | Board 0 (`BH0 + BH1`), Board 1 (`BH2 + BH3`). **`AICLK=1,350 MHz`**, `AXICLK=960 MHz`, `ARCCLK=800 MHz`. 카드당 TBP `550~600 W`, 수랭 일체형, 시스템 피크 `1,300~1,500 W` (1,600 W PSU), 공식 MSRP **`$9,999 USD`** [공식 스펙/실측] | Strata `ds4_model.cu`에는 1개의 논리 장치(`Virtual 1-GPU`, `BH_VRAM_GIB=140`)로 추상화하고, 내부 4개 고정 스레드가 `BH0..BH3`를 락프리 스핀 배리어로 대칭 TP=4 동시 구동. |
| **480 Tensix 코어 & 2,400 RISC-V 코어** | 칩당 **120 가용 Tensix 타일** (`480` 합산). 타일당 **5개 Baby RISC-V 코어**: `BRISC` (데이터 쓰기/제어), `NCRISC` (데이터 읽기, `8 KiB` TCM), `TRISC0/1/2` (언팩/연산/팩, 각 `4 KiB` TCM) = 칩당 600 / **총 2,400 RISC-V 코어** [공식 스펙/실측]. FPU 행렬엔진 `TT_OP_MVMUL` (`~82.9 TFLOPS/chip`, 4칩 `~331.6 TFLOPS`), 네이티브 `BFP8_b`/`BFP4_b`/`BFP2_b`, 32레인 SFPU 벡터엔진. | 480개 타일 전체의 5개 RISC-V 코어가 `2,932 B` 1-사이클 TCM-LUT로 `1.75 bpw` `BH-TQ1_75`를 온칩 병렬 언팩(`0/480` 스택 카나리아 오류). FPU는 `TTI_REPLAY` + Direct-in-`Dst`로 가중치 타일 재사용 행렬곱 실행. 36타일 분산 SFPU가 DeepSeek-V4.1 클램프 SwiGLU(`g<=+10`, `u in [-10,+10]`, `~31 ns/32 floats`)를 직접 수행. |
| **L1 SRAM & Dual 2D Torus NoC** | 타일당 **`1.5 MiB` 소프트웨어 관리 L1 SRAM** (`180 MiB/chip`, **`720 MiB` 4칩 합산**). 하드웨어 캐시/프리페처 없음. 2개 독립 2D Torus NoC (`NoC0` + `NoC1`) [공식 스펙/실측]. | `NoC0` 하드웨어 2D 멀티캐스트(`2 rects`, `dual_noc=1`)로 입력 활성화 1회 브로드캐스트. M7a에서 `448 KiB` `BH_MOE_GU` 단일 슈퍼웨이브(`49` 토큰-전문가 수용) 확보, M8d-v2에서 풀 `896 KiB` 3-배치 핑퐁(`BH_INPUT 128 KiB + BH_GATHER 768 KiB`)으로 스트리밍 Dense 프리필 구현. |
| **400G 이더넷 패브릭 (물리 링)** | 칩 간 400G 이더넷 링 **`0-1-2-3-0`** (이웃당 2x 400G = **8링크 / 16 활성 포트**: Board 0 PCB `0-1`, Board 1 PCB `2-3`, 외부 Samtec/QSFP `0-3` & `1-2`). ERISC 실측: `0.62 us` (1 KB), `0.95 us` (16 KB), `49 GB/s/link`, `197 GB/s/pair`, **`787 GB/s` 합산** [실측]. | `tt-lab` Qwen4/MiniMax 등 디바이스 상주 집단통신에 검증 완료. 단, 본 DeepSeek-V4.1-Flash TP=4에서는 호스트 CPU 어텐션 구조상 PCIe+AVX-512 AllReduce가 `11.3 ms (0.2%)`에 불과하고 전-그리드 MoE 동시 구동 시 OCP 트립 가드레일이 존재하므로 **ERISC 400G AllReduce는 비활성 대기** 상태로 유지(향후 Phase 3 온칩 어텐션 전환 시 즉시 재사용 가능). |
| **128 GiB GDDR6 Memory Castle** | 칩당 **8 GDDR6 채널 x `4,080 MiB`** = `32,640 MiB` (`31.875 GiB` 가용, 명목 `32 GiB`) -> 4칩 합산 **`127.50 GiB` 가용** (`128 GiB` 명목). 16 GT/s, **`512 GB/s/chip`** 피크 -> **`2,048 GB/s` 합산** [공식 스펙]. 4칩 동시 실측 스트리밍: `BFP2_b` `383~391 GB/s` raw -> **`2,469~2,500 GB/s` 유효 BF16/칩 (`9.87 TB/s` 4칩)** [실측]. | **전체 15,744/15,744 라우팅 전문가 100% 상주 (`0` CPU 전문가 레인)** + Dense `BFP4_b` + Prefill 스크래치 `8 MiB/ch` = **`127.40 / 127.50 GiB` (`99.92%` 가용 / `99.53%~99.6%` 명목)** 점유. 비전 인코더 점유량 **`0 MiB`**. |

### 2.2 정확한 GDDR6 메모리 분할 계산 (`4,080 MiB/채널 x 8채널/칩 x 4칩 = 127.50 GiB`)
모든 수치는 `DESIGN_TP4.md` 및 `bench_tp4_m8_wave5.json` (`48b0214aee3a2673`)의 실제 바이트 레이아웃을 교차 검산한 결과다.

- **핵심 실리콘 정렬 규칙**: Blackhole GDDR6 NoC 읽기는 반드시 **64바이트 정렬 주소**를 요구한다. TP=4 분할 시 전문가 중간 차원 `n_ff = 2304 / 4 = 576` (`9 x 64 = 36 x 16` 타일)에 대해 `BH-TQ1_75` (`56 B/타일`)의 원시 스트립 크기는 `36 x 56 = 2,016 B` (`% 64 == 32`)로 홀수 스트립이 깨진다. 이를 `2,048 B` (`+32 B/스트립`)로 64바이트 패딩하여 실리콘 무결성을 확보했다.
- **전문가 1개당 채널별 바이트 (`9 gu strips + 40 dn strips`)**:
  - **HOT `BFP2_b` (`80 B/타일`)**: `gu = 9 x 25,600 = 230,400 B` + `dn = 40 x 2,880 = 115,200 B` = **`345,600 B/ch` (`337.5 KiB/ch`)** (타일 패드 포함 명세 `346,112 B/ch`)
  - **COLD `BH-TQ1_75` (`56 B/타일`, 64B 스트립 패딩)**: `gu = 9 x 17,920 = 161,280 B` + `dn = 40 x 2,048 = 81,920 B` = **`243,200 B/ch` (`237.5 KiB/ch`)** (타일 패드 포함 명세 `243,712 B/ch`)

| GDDR6 파티션 (`BH0..BH3` 완전 대칭 TP=4) | 채널당 용량 (`4,080 MiB` 중) | 칩당 용량 (`31.875 GiB` 중) | 4칩 합산 (`127.50 GiB` 중) | 점유율 (가용 대비) | 근거 구분 |
|---|---:|---:|---:|---:|---|
| **Dense 가중치 (`BFP4_b` + Markov `BFP8`)** | `141.20 MiB` (예약 한도 `144 MiB`) | **`1.10 GiB`** (`1,129.6 MiB`) | **`4.41 GiB`** (한도 `4.50 GiB`) | `3.46%` | **[실측]** (`dense_ch_mib=141.2`) |
| **Prefill MoE 온칩 스크래치 (`[4072..4080 MiB)`)** | `8.00 MiB` | **`0.06 GiB`** (`64.0 MiB`) | **`0.25 GiB`** (`256 MiB`) | `0.20%` | **[실측]** (`BH_PREFILL_DRAM_MIB=8`) |
| **HOT 라우팅 전문가 (`2,828`개, HW `BFP2_b`)** | `932.09 MiB` | **`7.28 GiB`** (`7,456.7 MiB`) | **`29.13 GiB`** | `22.85%` | **[실측+산출]** (`2,828 x 345,600 B x 32ch`) |
| **COLD 라우팅 전문가 (`12,916`개, `BH-TQ1_75`)** | `2,995.64 MiB` | **`23.40 GiB`** (`23,965.1 MiB`) | **`93.61 GiB`** | `73.42%` | **[실측+산출]** (`12,916 x 243,200 B x 32ch`) |
| **전문가 풀 소계 (`15,744 / 15,744` = 100%)** | `3,927.73 MiB` / `3,928.00 MiB` | **`30.69 GiB`** | **`122.74 GiB`** (NVMe 캐시 **`123.0 GiB`**) | `96.27%` | **[실측]** (`cpu_lane_experts=0`) |
| **비전 인코더 (`mmproj-Q8_0`)** | `0.00 MiB` | **`0.00 GiB`** | **`0.00 GiB`** | `0.00%` | **[실측]** (`gddr6_mib=0`, CPU 고정) |
| **여유/정렬 마진 (`dense` 여백 + 풀 꼬리)** | `3.07 MiB` (+ FW 예약 `16 MiB`) | **`0.025 GiB`** (+ FW `0.125 GiB`) | **`0.10 GiB`** (+ 명목 차 `0.50 GiB`) | `0.08%` | **[산출]** (`99.6%` 명목 GDDR6 점유) |

### 2.3 Host DDR5 RAM 메모리 배치 (`256 GB` 명목 / `249.3 GiB` OS 가용)

| Host DDR5 파티션 | 점유 용량 | 역할 및 설계 이유 (왜 GDDR6가 아닌 DDR5인가) | 근거 구분 |
|---|---:|---|---|
| **Engram 조건부 메모리 (`Engram-IQ4_NL`)** | **`103.00 GiB`** (`110.60 GB`) | 196.6B 파라미터 2개 테이블은 행렬곱이 아니라 토큰당 1행 희소 룩업(`mmap`). GDDR6 대역폭이 전혀 필요 없으며, DDR5에 두어 GDDR6 103 GiB를 온전히 MoE 전문가에 양보. | **[공식 스펙/실측]** |
| **Strata 런타임 + 활성 256K KV + 핀드 DMA 버퍼 + OS 캐시** | **`~43.4 GiB`** | 활성 KV 버퍼(`256K` 기준 `~0.25~0.35 GiB`), 칩당 핀드 PCIe DMA 스테이징 버퍼(`4 x 40 MiB` + `4 x 1 MiB`), `mmproj-Q8_0` 비전 가중치(`494 MiB`), 프로세스/페이지 캐시. | **[실측+산출]** |
| **Multi-Turn Slot-Parking RAM 풀** | 최대 **`16.0 GiB`** 상한 (실측 3슬롯 `~0.45 GB`) | `STRATA_DS4_SLOT_KEEP=1` (`CAP=4`, `GB=16`). `64K=0.07 GB`, `128K=0.13 GB`, `256K=0.25 GB` 초압축 슬롯을 RAM에 주차하고 초과 시 NVMe 스필오버. 교차 대화 복원 **`0.24~0.27 s`**. | **[실측]** |
| **잔여 여유 RAM (256K + 3슬롯 완주 후)** | **`101.86 GiB` 여유** (`0.01 GiB` / `8.4 MiB` 스왑) | `249.3 - 101.86 ≈ 147.44 GiB` 정상 상태 사용(256K + Vision ON + 3 슬롯 동시 유지 상태에서도 OOM·스왑 스래싱 제로). | **[실측]** |

---

## 3. 48시간 베어메탈 진화 연대기와 실패 부검 (0.92 -> 116.66 / 153.43 tok/s)

### 3.1 전체 마일스톤 실측 벤치마크 표 (`--experts 6` 풀 품질 기준)

| 단계 | 아키텍처 / 핵심 구성 | 최대 컨텍스트 | Warm Avg Decode [실측] | Peak Decode [실측] | 1K Cold TTFT [실측] | 4K / 8K TTFT [실측] | CPU 대비 배율 | 핵심 돌파 또는 병목 진단 |
|---|---|---:|---:|---:|---:|---:|---:|---|
| **실패 0 (스핀 경합)** | `BH_DS4_ACCEL=1` 동적 BAR4 승격 + 72스레드 Active Spin | 8K | **`0.92 ~ 3.36 tok/s`** | `3.36 tok/s` | n/a | n/a | `0.26x` | 콜드 전문가 미스마다 `18 ms` BAR4 업로드 스톨 + 8코어에서 libgomp 72스레드 스핀 스래싱 -> **CPU보다 느림** |
| **Stage 1 (CPU 기준선)** | 순수 AMD Ryzen 7 9700X AVX-512 (8C/16T) | 8K | **`3.49 tok/s`** | `3.49 tok/s` | n/a | n/a | `1.00x` | DDR5 실측 읽기 천장 `45.3 GB/s`에 갇힌 메모리 대역폭 벽 |
| **Stage 2A (Hybrid Split)** | `ACCEL=2`: 40L Dense + LM Head 4칩 `BFP8_b`, Sparse 전문가 CPU AVX-512 + Passive OMP | 8K | **`6.25 tok/s`** (`6.08~6.25`) | `6.25 tok/s` | n/a | n/a | `1.79x` | LM Head `5.8x` 가속(29.6 ms/tok), 그러나 CPU 희소 전문가 레인이 `6.25 tok/s` 천장 형성 |
| **Stage 2B (Preload + DSpark)** | Stage 1+2: `BFP4_b` Dense + `10,771` 전문가 `BFP2_b` 사전적재(`68.4%`) + DSpark-3 + 111 GB NVMe 캐시(`62 s` 부팅) | 8K | **`12.93 tok/s`** | **`14.67 tok/s`** (Py `16.03`) | `1.22~1.94 s` (단문) | n/a | `3.70x` | 칩별 비대칭 `27.3/24.4/24.3/24.4 GiB`로 `10.74 s` `win_cpu` 스톨 제거; 잔여 31.6% CPU 레인이 병목 |
| **Stage 3 (100% GDDR6 PP=4)** | Stage 3A Two-Tier Hybrid: HOT `BFP2_b` (`2,978`) + 4코어 RISC-V COLD `BH-TQ1_75` (`12,766`) = **15,744/15,744 (100% GDDR6)** + DSpark Chip 0 융합 | 8K | **`14.85 tok/s`** (`14.84` ref) | **`18.03 tok/s`** (`18.37` ref) | **`143.09 s`** | n/a | `4.26x` | 100% GDDR6 상주 달성했으나 **PP=4 파이프라인 직렬 버블(75% 칩 유휴)** + 프리필 100% CPU 실행이 치명적 천장 |
| **Wave 1 TP=4** | Virtual 1-GPU 대칭 TP=4 (`M1-M3 + V1`) | 8K | **`39.65 tok/s`** | **`53.17 tok/s`** | **`14.46 s`** | `48.22 / 80.92 s` | `11.36x` | 파이프라인 버블 0% 전환만으로 디코드 `2.67x`, 1K TTFT `9.9x` 급등 |
| **Wave 2 TP=4** | `M5.1` + Decode-Zipf (`expert_heat_decode.bin`) + `V3` CPU | 8K | **`48.36 tok/s`** | **`65.24 tok/s`** | **`9.22 s`** | `30.33 / 48.05 s` | `13.86x` | Zipf 열도 티어링 + `packed8` 도입; 단 `B=32/64`에서 `SrcA` 재언팩 병목 포착 |
| **Wave 3 TP=4** | `M6` (120타일 K-split `gu`, SrcA 재사용 Direct-in-Dst) + `V4` + 분리 CPU 피닝 | 8K | **`70.41 tok/s`** | **`90.19 tok/s`** | **`7.11 s`** | `23.90 / 37.62 s` | `20.17x` | `EXPERT_BATCH`의 86%가 PCIe+NoC I/O 벽임을 규명 -> M7 설계 착수 |
| **Stage 4 (TP=4 M7.2 Wave 4C)** | 480타일 5코어 NCRISC, 2D `NoC0` mcast, 36타일 분산 SFPU SwiGLU, `DN_STEAL`, GDDR6 상주 `BH_CMD_PREFILL_MOE`, L2 핑퐁 오버랩 | 8K | **`85.10 tok/s`** | **`112.47 tok/s`** | **`4.85 s`** | `13.86 / 22.11 s` | `24.38x` | PP=4 대비 **디코드 `5.73x`, 1K TTFT `29.5x`** 돌파 (`0/480` 카나리아) |
| **Stage 5 (M8.2-v3 + Wave 5B Champion)** | `M8d-v2` 896 KiB 3-Placement 스트리밍 Dense 콜백, L3-hot 융합 `wo_a -> BF16 -> wo_b`, `IntervalSet` O(log M) 무효화, **256K + Slot-Parking + 0-VRAM CPU Vision** | **256K** (`262,144`) | **`116.66 tok/s`** (LiteLLM **`119.54`**) | **`153.43 tok/s`** (LiteLLM **`157.40`**) | **`3.59 s`** | **`11.43 / 18.39 s`** | **`33.43x`** (LiteLLM `34.25x`) | PP=4 대비 **디코드 `7.86x`, 1K TTFT `39.9x`**, 256K 7/7 Needle PASS, `28/28` E2E PASS, `0/480` 카나리아 |

### 3.2 256K 컨텍스트 스케일링 & 멀티모달·슬롯 실측 (`M8.2-v3 + Wave 5B`, `tp4-256k-e6`)

| 워크로드 / 컨텍스트 길이 | 실측 TTFT | 프리필 처리량 | 디코드 처리량 | 슬롯 / GDDR6 점유 | 품질 / Needle 판정 |
|---|---:|---:|---:|---|---|
| **7-프롬프트 웜 디코드 (엔진 / 직접 HTTP / LiteLLM)** | `0.20~0.35 s` | n/a | **`116.66 / 153.43`** (HTTP `115.85/152.30`, LiteLLM **`119.54/157.40`**) | `0` CPU 레인, `lm_head=358.7 us` | **7/7 PASS** (EN/KO/수학/Py/C++/추론) |
| **멀티턴 4K 슬롯 파킹 (`3,974 -> 3,994 -> 4,056t`)** | 콜드 `11.69 s` -> 웜 히트 **`0.27 s`** -> 교차 복원 **`0.24 s`** (LiteLLM `0.16~0.62 s`) | `340 tok/s` (콜드) | n/a | RAM 풀 `<= 16 GiB` (`CAP=4`) | **4/4 PASS** (교차 세션 무손실 복원) |
| **0-VRAM 고정 CPU Vision (`672x378` 이미지)** | **`1.85 s`** (HTTP `1.99 s`, LiteLLM `1.06 s`) | ViT 인코드 `1,021 ms` | 비전 직후 텍스트 `121.15~136.14 tok/s` | **`0 MiB` GDDR6** (CPU 코어 `0..7` 고정) | **PASS** (OCR + 도형/색상 + 텍스트 회귀 0%) |
| **1K Cold Needle (`1,024t`)** | **`3.59 s`** | `285.2 tok/s` | n/a | `141.2 MiB/ch` Dense 불변 | **PASS** (`4729 Hz`) |
| **4K Cold Needle (`4,096t`)** | **`11.43 s`** | `358.4 tok/s` | n/a | `141.2 MiB/ch` | **PASS** |
| **8K Cold Needle (`8,128t`)** | **`18.39 s`** | `442.0 tok/s` | n/a | `141.2 MiB/ch` | **PASS** |
| **32K Cold Needle (`32,768t`)** | **`61.77 s`** | **`530.5 tok/s`** | `85.65 tok/s` | `bh_prefill 1K-32K = 71.7 s` (`-33.8%`) | **PASS** |
| **64K Cold Needle (`65,536t`)** | **`125.46 s`** | `522.4 tok/s` | `82.14 tok/s` | 슬롯 **`0.07 GB`** | **PASS** (`7492 Hz`) |
| **128K Cold Needle (`131,072t`)** | **`273.27 s`** | `479.6 tok/s` | `76.63 tok/s` | 슬롯 **`0.13 GB`** | **PASS** (`8517 Hz`) |
| **256K Cold Needle (`262,104t`)** | **`636.65 s`** | `411.7 tok/s` | **`62.99 tok/s`** | 슬롯 **`0.25 GB`**, 잔여 RAM **`101.86 GiB`**, swap `0.01 GiB` | **PASS** (`9643 Hz`, 7/7 완주) |

### 3.3 핵심 실패 부검 4건 (기각된 대안과 실리콘 근거)

1. **부검 #1: SW 디퀀트(`BH-IQ3`)와 동적 BAR4 승격 + Active Spin의 참패 (`0.92 tok/s`)**
   - **증상**: 초기에 BRISC 소프트웨어 LUT `BH-IQ3` (`3.75 bpw`)를 시도했고, 이어 `BH_DS4_ACCEL=1` 동적 전문가 승격 + 72스레드 Active Spin을 켰더니 순수 CPU (`3.49 tok/s`)보다 느린 **`0.92~3.36 tok/s`** 로 추락.
   - **원인**: `BH-IQ3` SW 디퀀트는 칩당 `19.8 GB/s` raw (`84.6 GB/s` 유효 BF16)에 그쳐 하드웨어 네이티브 `BFP4_b` (`1,325 GB/s`, **15.6x**)와 `BFP2_b` (`2,469 GB/s`, **29.0x**)에 참패. 또한 15,360개 희소 전문가의 콜드 미스마다 `18 ms` PCIe BAR4 업로드 스톨이 발생했고 8개 물리 코어에서 72개 스레드가 스핀 락 경합을 일으킴.
   - **돌파**: 동적 승격을 폐기하고 **100% 정적 사전적재 + Zipf 열도 2계층(HOT `BFP2_b` 55.4 us + 5코어 RISC-V COLD `BH-TQ1_75`)** 및 Passive/분리 CPU 피닝으로 전환.
2. **부검 #2: PP=4 파이프라인 버블과 GGUF 256-블록 정렬 벽 (`14.85 tok/s` / `1K TTFT 143 s`)**
   - **증상**: 15,744 전문가 100% GDDR6 상주에 성공하고도 디코드가 `14.85 tok/s`, 1K 콜드 TTFT가 `143 s`에 묶임. Strata 네이티브 `--tp 4`는 실행 자체가 거부됨.
   - **원인**: 단일 사용자(`B=1`)에서 PP=4는 파이프라인 버블 비율 $(P-1)/P = 3/4 = 75\%$ 로 매 순간 3개 칩(360 Tensix 코어)이 유휴 상태. 게다가 네이티브 `--tp 4`는 `n_ff=2304`를 4분할한 `576`이 GGUF `IQ1_M` 슈퍼블록 크기 `256`으로 나누어떨어지지 않아(`576 % 256 = 64 != 0`) 코드를 거부함. 또한 청크 프리필(`T > 16`)이 100% CPU로 빠지는 경로가 존재.
   - **돌파**: 호스트가 1개 가상 GPU로 인식하되 내부에서 16x16 타일(K-정렬 64 -> `576 = 9 x 64` 나머지 0!)로 재패킹하는 **Virtual 1-GPU 대칭 TP=4 (`BH_TP4=1`)** 를 설계하고 프리필 GEMM/MoE를 전부 4칩으로 오프로드 -> `85.10 -> 116.66 tok/s`, `1K TTFT 143 s -> 3.59 s` (`39.9x`).
3. **부검 #3: 프리필 `EXPERT_BATCH` 86% PCIe+NoC 벽과 63K 노드 캐시 스캔 (`+32%` 디코드 역전)**
   - **증상**: Wave 3에서 `EXPERT_BATCH_BF16 B=32`가 `251~269 us`에 정체하고, 256K 확장 및 슬롯 전환 시 `cudaMemcpy`/`slot_load`마다 디코드가 무거워짐.
   - **원인**: 실제 Tensix 연산은 `35~53 us (14%)`뿐이고 **`~216 us (86%)`가 토큰당 6회 반복되는 `640 KiB` PCIe+Tile 0 NoC I/O**였음. 또한 호스트 가중치 맵이 `63,000`개 노드를 선형 스캔하며 캐시를 무효화하고, `wo_a -> wo_b` 사이에 슬랩당 `32 MiB FP32 + 16 MiB FP16 + 16 MiB BF16` 메모리 바운스가 발생.
   - **돌파**: 채널당 `8 MiB` GDDR6 스크래치 위에서 `x_bf16`/`y_fp32`를 온칩 누적하는 `BH_CMD_PREFILL_MOE` (`T=4096: 83.93 ms/L`), 896 KiB 3-배치 스트리밍 `M8d-v2` (`bh_prefill -33.8%`), `4 MiB` L3-hot 융합 `wo_a -> BF16 -> wo_b`, 그리고 **`IntervalSet` $O(\log M)$ 무효화(`+32%` 디코드)** 로 동시 돌파.
4. **부검 #4: 직관에 반한 4가지 기각 실험 (`--experts 4`, `BH_DEC_OVERLAP=1`, `wo_b` K-split, `400G Eth AllReduce`)**
   - **`--experts 4` 기각**: 속도는 빨랐지만 한국어 프롬프트(`KO1`)가 중국어로 드리프트(`hangul=0`)하여 풀 품질 `--experts 6` 고수.
   - **`BH_DEC_OVERLAP=1` 기각**: 디코드 중 CPU/BH 활성 스핀 오버랩을 켜자 Ryzen 9700X의 SMT 형제 코어가 `OMP_WAIT_POLICY=ACTIVE` (`0..7`)와 충돌하며 **`119.4 -> 66.1 tok/s`로 45% 폭락** -> 즉시 `0` 고정.
   - **`wo_b` K-split (`BH_DENSE_KSPLIT=1`) 기각**: 4칩 출력 PCIe DMA + AllReduce 4배 증가로 `wo_b` 프리필이 `5.5 ms -> 10.1 ms` 역행 -> `BH_DENSE_KSPLIT=2` (N-샤딩 유지) 확정.
   - **ERISC `400G Eth AllReduce` & GPU 비전 기각**: PCIe+AVX-512 AllReduce가 `11.3 ms (0.2%)`에 불과해 400G Eth의 OCP 트립 위험을 감수할 실익이 없었고, GPU 상주 비전은 `494 MiB` 때문에 100% 전문가 상주를 깨뜨리므로 CPU 코어 `0..7` 고정(`0 MiB` GDDR6)으로 확정.

---

## 4. 알고리즘·커널 수학 원리 및 글로벌 하드웨어 비교

### 4.1 4대 핵심 알고리즘·커널 원리

1. **메모리 대역폭 지배 디코드 & L1 SRAM 온더플라이 언팩**:
   - 단일 스트림 자동회귀 디코드의 물리 상한은 다음과 같다.
     $$\text{Throughput (tok/s)} \approx \frac{\text{Effective Bandwidth (GB/s)}}{\text{Active Weight Bytes / tok} + \text{KV Cache Read / tok}} \times \text{Accepted Tokens / Step (DSpark-3)}$$
   - `BFP2_b` (`~2.5 bpw` 포함 공유지수)와 `BH-TQ1_75` (`1.75 bpw`)는 BF16(`16 bpw`) 대비 가중치 전송량을 **6.4x ~ 9.1x** 줄인다. 4칩 합산 GDDR6 피크 `2,048 GB/s` (실측 `BFP2_b` 유효 BF16 환산 **`9.87 TB/s`**)로 압축된 타일을 `1.5 MiB` L1 SRAM으로 끌어온 뒤, 타일당 5개 RISC-V 코어(`BRISC + NCRISC + TRISC0/1/2`)가 1-사이클 TCM-LUT로 FPU 연산 뒤에 숨겨 실시간 디퀀트하므로 GDDR6 대역폭 병목을 정면 돌파한다.
2. **PP=4 파이프라인 버블 vs TP=4 대칭 실행 수학**:
   - 배치 크기 $B=1$, 파이프라인 스테이지 $P=4$ 에서 PP=4의 유휴 비율은 $(P-1)/P = 3/4 = 75\%$ 이며 매 토큰에 1개 칩(`512 GB/s`, 120 Tensix)만 작동한다.
   - 대칭 TP=4는 모든 Dense/MoE 행렬을 4칩에 분할해 매 토큰에 480 Tensix 코어와 `2,048 GB/s`를 동시 투입한다. `BH_CMD_MOE_LAYER`는 레이어당 1회 도어벨로 `gate_up` -> 36타일 분산 SFPU SwiGLU -> `DN_STEAL`(`3.00 -> 2.67` 스트립/타일) `down` -> 로컬 누적까지 온칩 완결한 뒤 단 1회 `[T, 5120]` BF16 DMA + AVX-512 4-way 합산(`2.12 us @ B=6`)만 수행한다.
3. **MLA -> CED + CSA2 + FP4 KV 초압축 수학 (`256K = 0.25 GB`)**:
   - 기존 DeepSeek-V2/V3의 **MLA (Multi-Head Latent Attention, [arXiv:2405.04434](https://arxiv.org/abs/2405.04434))** 는 저랭크 잠재 벡터 $\mathbf{c}_t^{KV} \in \mathbb{R}^{512}$ 와 분리 RoPE 키 $\mathbf{k}_t^R \in \mathbb{R}^{64}$ 합계 `576` 원소만 저장하고 $\mathbf{W}^K, \mathbf{W}^V$ 를 쿼리 행렬에 흡수(Matrix Absorption)하여 MHA 대비 KV를 ~93~96% 압축했다.
   - `DeepSeek-V4.1-Flash` ([arXiv:2609.19969](https://arxiv.org/abs/2609.19969))는 이를 한 단계 더 밀어붙여 **20L Encoder -> 20L Decoder 계층 간 KV 재사용 + CSA2 희소 인덱싱 + FP4 KV 양자화**를 결합, 토큰당 글로벌 KV 점유를 **`~890 B/tok`** 으로 줄였다. 표준 40L MHA BF16 (`1.25 MiB/tok`, 256K 시 **`320 GiB`**) 대비 **`>1,300x`**, 비양자화 40L MLA (`~11.25 GiB @ 256K`) 대비 **`~45x`** 작아져, QB2 실측 256K 슬롯이 **`0.25 GB`** (4K 슬롯 복원 **`0.24 s`**)에 안착했다.
4. **DSpark-3 신뢰도 스케줄 반자기회귀 투기적 디코딩 ([arXiv:2607.05147](https://arxiv.org/abs/2607.05147))**:
   - 순수 병렬 드래프터(DFlash)의 토큰 간 의존성 결여로 인한 수락률 급감(suffix decay)을 경량 **Markov 순차 헤드(`129280x256` BFP8)** 로 보완하고, 신뢰도 헤드(`conf_proj`)가 검증 길이를 동적 조절한다. 3개 드래프트 층의 384 전문가 전체를 메인 모델과 동일한 4칩 GDDR6 풀에 통합(`BH_DSPARK_BH=1`)하고 `DSPARK_T6_25E` 6-토큰 검증 패스를 **`464.6 us`** (M8.2-v3)까지 단축해 1회 가중치 로드로 다중 토큰을 무손실 확정한다.

### 4.2 748.5B 초거대 MoE 로컬 구동 관점의 글로벌 하드웨어 비교

| 플랫폼 | 가속기 메모리 용량 & 규격 [공식 스펙] | 메모리 대역폭 [공식 스펙] | 소비전력 / 폼팩터 [공식 스펙] | 대략적 장비 단가 [공식/추정] | 748.5B MoE (`IQ1_M` 123 GiB + Engram 103 GiB) 로컬 상주·구동 적합성 | 1차 출처 |
|---|---|---|---|---|---|---|
| **Tenstorrent QuietBox 2 (2x Blackhole P300c)** | **128 GiB GDDR6** (4x 32 GiB) + **256 GB DDR5** | **2,048 GB/s** (4x 512 GB/s; `BFP2_b` 유효 `9.87 TB/s` 실측) | `1,300~1,500 W` 피크 (1,600 W PSU), 데스크톱 수랭 타워 | **`$9,999 USD`** [공식 스펙] | **단일 워크스테이션 100% GDDR6 상주 + 256K + `116.66 avg / 153.43 peak tok/s` 실측 완료**. Engram 103 GiB는 256 GB DDR5에 매핑. | [Tenstorrent QuietBox](https://tenstorrent.com/hardware/tt-quietbox), [HF 모델 카드](https://huggingface.co/yunsooJ/DeepSeek-V4.1-Flash-1214-GSQ-RCO-QB2) |
| **NVIDIA DGX Spark (GB10)** | **128 GB** 일관성 통합 LPDDR5x (256-bit) | **273 GB/s** | 초소형 데스크톱 (~170~240 W급) [추정] | ~$3,000~$4,000대 [추정] | 통합 128 GB 한계로 123 GiB 백본 + 103 GiB Engram 동시 RAM 상주 불가(SSD 페이징 필수). 대역폭이 QB2의 `1/7.5`로 대형 MoE 단일 스트림 한계. | [NVIDIA DGX Spark](https://www.nvidia.com/en-us/products/workstations/dgx-spark/) |
| **NVIDIA GeForce RTX 5090 (단일)** | **32 GB** GDDR7 (512-bit) | **1,792 GB/s** | `575 W` TBP, PCIe 데스크톱 카드 | ~$1,999+ (카드 단독) [공식 스펙] | 대역폭은 최상급이나 32 GB VRAM 벽으로 123 GiB 가중치의 ~74%를 호스트 RAM/PCIe 오프로드해야 해 PCIe 병목 발생(4장 구성 시 128 GB이나 소비전력·호스트 슬롯 급증). | [NVIDIA RTX 5090](https://www.nvidia.com/en-us/geforce/graphics-cards/50-series/rtx-5090/) |
| **Apple Mac Studio (M3 Ultra, 512 GB)** | 최대 **512 GB** 통합 LPDDR5 | **819 GB/s** | 저소음 데스크톱 워크스테이션 (~270 W급) [추정] | ~$9,499+ (512 GB 구성) [추정] | 512 GB 대용량으로 백본+Engram 전부 통합 메모리 상주 가능. 단, 대역폭이 QB2(2,048 GB/s)의 `40%` 수준이며 하드웨어 `BFP2_b` 가속 없음. | [Apple Mac Studio](https://www.apple.com/mac-studio/) |
| **NVIDIA H100 SXM5 (단일 / 8x 노드)** | **80 GB** HBM3 (8x 시 640 GB) | **3,350 GB/s** / GPU | `700 W` / GPU (8x HGX 서버 ~10 kW 데이터센터 랙) | 서버급 (~$25k~$30k+/GPU, 8x 노드 수십만 달러) [추정] | 단일 H100(80 GB)은 123 GiB 백본 단독 상주 불가(최소 2x H100 필요). 8x H100이면 원본 FP8/FP4 무압축 서빙 가능하나 전력·가격·데이터센터 설비가 20~30배 이상. | [NVIDIA H100](https://www.nvidia.com/en-us/data-center/h100/) |
| **NVIDIA H200 SXM (단일)** | **141 GB** HBM3e | **4,800 GB/s** | `700 W` / GPU (데이터센터 SXM 서버 전용) | 서버급 (~$30k~$40k+/GPU) [추정] | 단일 H200(141 GB)에 `IQ1_M` 123 GiB 상주 가능(업스트림 ISTA-DASLab이 1~2x H200에서 DSpark 1.17~1.51x 검증). 단, 일반 사무실·데스크톱 설치 불가. | [NVIDIA H200](https://www.nvidia.com/en-us/data-center/h200/) |
| **NVIDIA B200 SXM (단일)** | **180~192 GB** HBM3e | **8,000 GB/s** | `1,000 W` / GPU (데이터센터 HGX/GB200 전용) | 서버급 [추정] | 최고 대역폭·FP4 네이티브로 압도적 성능이나 1 kW 액랭 데이터센터 인프라 필수. QB2는 **1/10 이하 예산·일반 워크스테이션 폼팩터**로 100+ tok/s 영역에 진입. | [NVIDIA Blackwell](https://www.nvidia.com/en-us/data-center/technologies/blackwell-architecture/) |

---

## 5. `@ds-animator` & `@ds-builder`용 구조화 데이터 계약 (Structured Data Contract)

아래 데이터는 `deepseek-hardware-sim.js` 및 `data/deepseek-qb2-data.js`, 그리고 `chart_deepseek_memory_budget.svg` / `chart_deepseek_pp_vs_tp.svg`가 그대로 바인딩할 수 있도록 100% 검증된 수치로 잠근 계약이다.

### 5.1 5대 하드웨어 매핑 진화 단계 (`simulator.stages`)

| `id` | `label` | `shortLabel` | `tokAvg` [실측] | `tokPeak` [실측] | `activeCores` | `gddrResidency` | `pcieState` | `bottleneck` | `summary` |
|---|---|---|---:|---:|---|---|---|---|---|
| `cpu` | `1. CPU 기준선 (Zen 5 AVX-512)` | `CPU 기준선` | `3.49` | `3.49` | `0 / 480` | `0% (0 / 15,744)` | `유휴 (미사용)` | `DDR5 45.3 GB/s 대역폭 벽` | 4칩 Blackhole 미사용. Ryzen 7 9700X가 748.5B 가중치를 DDR5에서 직접 읽어 3.49 tok/s에 정체. |
| `hybrid` | `2. 하이브리드 분할 (Dense BH + Sparse CPU)` | `Hybrid PCIe` | `6.25` | `6.25` | `480 (간헐)` | `0% 라우팅 (Dense만)` | `포화 / BAR4 스톨 위험` | `CPU 희소 전문가 레인 & BAR4 18ms 스톨` | 40L Dense + LM Head만 4칩 BFP8_b(5.8x 가속). 동적 BAR4 승격+72스레드 스핀 시 0.92 tok/s 추락, Passive 분할로 6.25 tok/s 확보. |
| `pp4` | `3. 100% GDDR6 상주 (PP=4 파이프라인)` | `PP=4 GDDR6` | `14.85` | `18.03` | `120 / 480 (25%)` | `100% (15,744 / 15,744)` | `직렬 스테이지 핸드오프` | `PP=4 75% 파이프라인 버블 & 1K TTFT 143s` | HOT BFP2_b(2,978) + COLD BH-TQ1_75(12,766)로 100% GDDR6 상주 달성. 그러나 B=1에서 3칩(360코어)이 매 순간 유휴. |
| `tp4_m72` | `4. Virtual 1-GPU 대칭 TP=4 (M7.2 Wave 4C)` | `TP=4 M7.2` | `85.10` | `112.47` | `480 / 480 (100%)` | `100% (15,744 / 15,744)` | `4x Gen4 x4 병렬 DMA (~24 GB/s)` | `프리필 Dense/캐시 스캔 & 8K 컨텍스트 한계` | 4칩을 단일 가상 GPU TP=4로 통합. 5코어 NCRISC + 2D NoC0 mcast + 분산 SFPU SwiGLU로 디코드 5.73x, 1K TTFT 4.85s(29.5x) 도약. |
| `tp4_m82` | `5. M8.2-v3 + Wave 5B (256K + Vision)` | `M8.2 + Wave 5B` | `116.66` | `153.43` | `480 / 480 (100%)` | `100% (2,828 HOT + 12,916 COLD)` | `Zero-Copy 스트리밍 + AVX-512 AR (0.2%)` | `실리콘 균형점 도달 (0/480 카나리아)` | 896 KiB 스트리밍 Dense(-33.8%), L3-hot wo_a+wo_b, IntervalSet(+32%), 256K 7/7 PASS, 0.24s 슬롯 복원, 0-VRAM CPU 비전 완성(LiteLLM 119.54 / 157.40 tok/s). |

### 5.2 4대 워크로드 데이터 플로우 경로 (`simulator.workloads`)

| `id` | `label` | `shortLabel` | `metric` [실측] | `pathNote` |
|---|---|---|---|---|
| `decode` | `자기회귀 디코드 + DSpark-3 검증` | `디코드 + DSpark-3` | `116.66 avg / 153.43 peak tok/s (DSPARK T6 = 464.6 us)` | `GDDR6 (2,828 HOT BFP2_b + 12,916 COLD TQ1_75) -> NoC0 mcast -> 1.5 MiB L1 (5-RISC-V 언팩) -> FPU MVMUL / 36-타일 SFPU SwiGLU -> 4x PCIe Gen4 x4 핀드 DMA -> Zen 5 AVX-512 4-way AllReduce (2.12 us) -> CSA2/mHC` |
| `engram` | `Engram 조건부 메모리 Host-RAM 룩업` | `Engram DDR5` | `103.00 GiB DDR5 mmap / 0 MiB GDDR6` | `Zen 5 CPU (토큰 n-gram 해시) -> 256 GB Host DDR5 (196.6B Engram-IQ4_NL 테이블, 토큰당 1행 희소 조회) -> 레이어 1 & 14 engram_kv (25600x6144, TP=4 4칩 BFP4_b) 합류` |
| `slot` | `256K 컨텍스트 Slot-Cache 복원` | `256K 슬롯 복원` | `4K 복원 0.24~0.27 s / 256K 슬롯 0.25 GB (7/7 Needle)` | `Host DDR5 Slot-Parking 풀 (최대 4슬롯 / 16 GiB, NVMe 스필오버) -> IntervalSet O(log M) 선택 무효화 -> 활성 CSA2+FP4 KV 버퍼 즉시 복원 -> 잔여 101.86 GiB RAM 유지` |
| `vision` | `0-VRAM Zen 5 고정 CPU 비전` | `0-VRAM CPU 비전` | `ViT 1,021 ms / 이미지 TTFT 1.85 s / 0 MiB GDDR6` | `672x378 입력 이미지 -> Host DDR5 (mmproj-Q8_0 494 MiB) -> Zen 5 물리코어 0..7 고정 실행(GOMP 친화도 우회) -> 비전 토큰 임베딩만 4칩 TP=4 텍스트 프리필 경로로 주입 (GDDR6 전문가 0개 축출)` |

### 5.3 7대 클릭형 하드웨어 컴포넌트 인스펙터 스펙 (`simulator.components`)

1. **`cpu` (`Zen 5 Host CPU · Ryzen 7 9700X`)**:
   - `role`: `오케스트레이션 · CSA2 어텐션 · mHC · AVX-512 AllReduce · 0-VRAM 비전`
   - `specs`: `8코어/16스레드 Zen 5 (최대 5.58 GHz), 32 MiB 공유 L3, 풀 AVX-512 (BF16/VNNI), CPUs 0..7 OpenMP / 11 PipeWorker / 12 AsyncReducer / 13..15 Chip 1..3 완전 분리 피닝`
   - `memoryMath`: `4 MiB L3-hot 융합 wo_a -> BF16 -> wo_b (슬랩당 64 MiB DRAM 바운스 제거); sparse_attn_finish vdpbf16ps 피크 91.6%`
   - `bottleneck`: `BH_DEC_OVERLAP=1 시 SMT 형제 코어 경합으로 119.4 -> 66.1 tok/s 역행 -> 디코드 오버랩 0 고정`
2. **`ddr5` (`256 GB Host DDR5-5600 RAM`)**:
   - `role`: `Engram 103 GiB 매핑 · 256K Slot-Cache 풀 · 0-VRAM 비전 가중치`
   - `specs`: `256 GB 명목 / 249.3 GiB OS 가용, 듀얼채널 이론 89.6 GB/s, QB2 8스레드 STREAM 실측 읽기 45.3 GB/s`
   - `memoryMath`: `Engram-IQ4_NL 103.00 GiB + 런타임/KV/DMA/mmproj(494 MiB) ~44 GiB + 슬롯 풀(상한 16 GiB; 256K=0.25 GB) -> 256K+3슬롯 후 101.86 GiB 여유 (스왑 0.01 GiB)`
   - `bottleneck`: `45.3 GB/s 대역폭은 순수 CPU 디코드(3.49 tok/s)의 물리 천장이나, 토큰당 1행 희소 조회(Engram)와 0.25 GB 슬롯 복원에는 충분`
3. **`pcie` (`4x 독립 PCIe Gen4 x4 루트 포트 DMA`)**:
   - `role`: `호스트 <-> 4칩 활성화 스트리밍 & 4-way 부분합 수집`
   - `specs`: `Blackhole 실리콘 Gen5 지원 / QB2 실측: 무스위치 4x 독립 CPU 루트 포트 PCIe Gen4 x4 (16 GT/s x4), 칩당 ~6.0 GB/s (합산 ~24 GB/s), BAR4=32 GiB`
   - `memoryMath`: `디코드 T=6 출력 120 KiB -> 20 us DMA + 2.12 us AVX-512 합산 (40층 AllReduce 11.3 ms = 0.2%); 프리필 40 MiB 핀드 DMA 버퍼 8.5 ms(in)+6.7 ms(out)`
   - `bottleneck`: `CPU BAR4 MMIO 읽기는 50~150 MB/s로 붕괴하므로 금지 -> 디바이스 주도 noc_write_wide_bulk DMA 쓰기만 허용`
4. **`tensix` (`4x Blackhole P300c · 480 Tensix & 2,400 RISC-V`)**:
   - `role`: `대칭 TP=4 행렬곱(MVMUL) · 5-코어 실시간 TQ1_75 언팩 · 분산 SFPU SwiGLU`
   - `specs`: `2x P300c 카드 (Board 0: BH0+BH1, Board 1: BH2+BH3), 1,350 MHz AICLK, 칩당 120 Tensix (총 480) x 5 RISC-V (BRISC/NCRISC/TRISC0..2 = 총 2,400), FPU ~331.6 TFLOPS`
   - `memoryMath`: `gate_up 120타일 5T3S K-split(유휴 0%), down DN_STEAL(3.00 -> 2.67 스트립/타일), 36타일 분산 SFPU SwiGLU(~31 ns/32f), DSPARK_T6_25E = 464.6 us`
   - `bottleneck`: `PP=4에서는 매 토큰 360/480 코어가 유휴(75% 버블); TP=4 전환으로 480/480 전 타일 동기 가동 (0/480 스택 카나리아)`
5. **`l1noc` (`720 MiB 온칩 L1 SRAM & Dual 2D Torus NoC`)**:
   - `role`: `소프트웨어 관리 스크래치패드 · 2D NoC0 멀티캐스트 · 896 KiB 스트리밍 핑퐁`
   - `specs`: `타일당 1.5 MiB L1 SRAM (칩당 180 MiB, 4칩 720 MiB), 하드웨어 캐시 없음, Dual 2D Torus NoC (NoC0 + NoC1)`
   - `memoryMath`: `M7a 448 KiB BH_MOE_GU 단일 슈퍼웨이브(49 토큰-전문가, 3웨이브 -> 1웨이브); M8d-v2 896 KiB 3-배치 핑퐁(128 KiB IN + 768 KiB GATHER) -> bh_prefill -33.8%`
   - `bottleneck`: `하드웨어 프리페처 부재 -> M5.1에서 B=32/64 SrcA 재언팩 4x~8x 발생, Direct-in-Dst + TTI_REPLAY로 해결`
6. **`eth` (`400G 이더넷 링 패브릭 · 0-1-2-3-0`)**:
   - `role`: `물리 4칩 링 백본 (787 GB/s 보유 · 본 DeepSeek 호스트 어텐션 구조에서는 대기)`
   - `specs`: `8x 400G 링크 / 16 활성 포트 (Board 0 PCB 0-1, Board 1 PCB 2-3, 외부 QSFP 0-3 & 1-2); ERISC 실측 0.62 us (1 KB), 49 GB/s/link, 787 GB/s 합산`
   - `memoryMath`: `DeepSeek TP=4에서 호스트 CPU가 어텐션/mHC를 수행해 PCIe+AVX-512 AllReduce가 11.3 ms (0.2%)뿐 -> ERISC 활성화 시 OCP 트립 가드레일 대비 실익 미미`
   - `bottleneck`: `전-그리드 MoE 연산과 400G ETH 대용량 전송 중첩 시 과전류(OCP) 보호 트립 주의; 향후 온칩 어텐션(Phase 3) 전환 시 즉시 투입 가능`
7. **`gddr6` (`128 GiB GDDR6 Memory Castle · 2,048 GB/s`)**:
   - `role`: `15,744 / 15,744 전체 라우팅 전문가 100% 상주 (99.6% 명목 점유)`
   - `specs`: `4x 32 GiB (칩당 8채널 x 4,080 MiB = 31.875 GiB, 4칩 127.50 GiB 가용), 16 GT/s, 512 GB/s/chip (4칩 2,048 GB/s; BFP2_b 유효 BF16 9.87 TB/s 실측)`
   - `memoryMath`: `칩당 Dense BFP4_b 1.10 GiB (141.2 MiB/ch) + Prefill 스크래치 0.06 GiB (8 MiB/ch) + HOT BFP2_b(2,828) 7.28 GiB + COLD TQ1_75(12,916) 23.40 GiB = 31.85 / 31.875 GiB (4칩 127.40 GiB, Vision 0 MiB)`
   - `bottleneck`: `64B NoC 정렬 필수(TQ1_75 k=576 스트립 2,016 B -> 2,048 B 패딩); 0.27 MiB/ch 여유만 남긴 극한 밀도이므로 비전·Engram은 반드시 호스트 DDR5로 격리`

### 5.4 SVG 차트 2종 검증 데이터 (`chart_deepseek_memory_budget.svg` & `chart_deepseek_pp_vs_tp.svg`)
- **`chart_deepseek_memory_budget.svg` (`960x560`)**:
  - 원본 규모 비교: BF16 환산 748.5B (`~1,497 GB` [산출]) -> 업스트림 GGUF (`IQ1_M` `112.73 GiB` + `Engram` `103.00 GiB` + `DSpark-3` `7.92 GiB` + `mmproj` `0.48 GiB` = `224.13 GiB`) -> QB2 물리 배치:
    - **4x Blackhole GDDR6 (`127.50 GiB` 가용)**: COLD `BH-TQ1_75` (`12,916` 전문가, `93.61 GiB`, `73.4%`) + HOT `BFP2_b` (`2,828` 전문가, `29.13 GiB`, `22.8%`) + Dense `BFP4_b` (`4.41 GiB`, `3.5%`) + Prefill 스크래치 (`0.25 GiB`, `0.2%`) + 마진 (`0.10 GiB`) + Vision (`0.00 GiB`).
    - **Host DDR5 RAM (`249.3 GiB` 가용)**: `Engram-IQ4_NL` (`103.00 GiB`) + 런타임·활성 256K KV·`mmproj-Q8_0` (`~44.4 GiB`) + 256K 슬롯 파킹 풀(실측 256K 슬롯 `0.25 GB`, 상한 `16 GiB`) + **잔여 여유 `101.86 GiB`** (`swap 0.01 GiB`).
- **`chart_deepseek_pp_vs_tp.svg` (`960x540`)**:
  - 좌측/상단 **PP=4 (Stage 3A)**: `BH0 -> BH1 -> BH2 -> BH3` 직렬 타임라인, 칩당 25% 활성 / **75% 파이프라인 버블(360/480 코어 유휴)**, `14.85 avg / 18.03 peak tok/s`, `1K TTFT 143.09 s`.
  - 우측/하단 **Virtual 1-GPU 대칭 TP=4 (M7.2 -> M8.2-v3 + Wave 5B)**: 4칩 480 Tensix 코어 100% 동시 가동 + 4x PCIe Gen4 x4 DMA & AVX-512 AllReduce (`0.2%`, `2.12 us @ B=6`) + `DSpark-3` (`464.6 us`), `M7.2`: `85.10 / 112.47 tok/s` (`1K TTFT 4.85 s`), `M8.2-v3 + Wave 5B`: **`116.66 avg / 153.43 peak tok/s`** (`7.86x` vs PP=4, `33.43x` vs CPU), `1K TTFT 3.59 s` (`39.9x` 단축), LiteLLM 경유 **`119.54 / 157.40 tok/s`**.

---

## 6. 검증된 1차 출처 목록 (Clickable Primary References)

1. **QB2 DeepSeek-V4.1-Flash 공개 패키지 & 실리콘 평가 영수증**: [yunsooJ/DeepSeek-V4.1-Flash-1214-GSQ-RCO-QB2](https://huggingface.co/yunsooJ/DeepSeek-V4.1-Flash-1214-GSQ-RCO-QB2) (`README.md`, `code/docs/DESIGN_TP4.md`, `code/docs/DESIGN_M7.md`, `code/docs/WAVE3_ROOFLINE.md`, `code/eval/bench_tp4_m8_wave5.json`, `code/PORT-NOTES.md`)
2. **업스트림 GSQ-RCO GGUF 모델 카드 & 품질 벤치마크**: [ISTA-DASLab/DeepSeek-V4.1-Flash-1214-GSQ-RCO-GGUF](https://huggingface.co/ISTA-DASLab/DeepSeek-V4.1-Flash-1214-GSQ-RCO-GGUF)
3. **DeepSeek-V4.1-Flash 아키텍처 논문 (CED, CSA2, FP4 KV, 890 B/tok)**: [arXiv:2609.19969](https://arxiv.org/abs/2609.19969)
4. **DSpark 신뢰도 스케줄 반자기회귀 투기적 디코딩 논문**: [arXiv:2607.05147](https://arxiv.org/abs/2607.05147)
5. **GSQ (Gumbel-Softmax Quantization) 논문**: [arXiv:2604.18556](https://arxiv.org/abs/2604.18556) / [IST-DASLab/GSQ](https://github.com/IST-DASLab/GSQ)
6. **RCO (Riemannian Constrained Optimization) 논문**: [arXiv:2605.00649](https://arxiv.org/abs/2605.00649) / [IST-DASLab/RCO](https://github.com/IST-DASLab/RCO)
7. **DeepSeek-V2 Multi-Head Latent Attention (MLA) 원논문**: [arXiv:2405.04434](https://arxiv.org/abs/2405.04434)
8. **Strata 호스트 추론 프레임워크**: [Niko1221/Strata](https://github.com/Niko1221/Strata)
9. **Tenstorrent QuietBox 2 & Blackhole 아키텍처 / TT-Metalium**: [Tenstorrent QuietBox](https://tenstorrent.com/hardware/tt-quietbox), [tenstorrent/tt-metal](https://github.com/tenstorrent/tt-metal)
10. **비교 하드웨어 공식 제원**: [AMD Ryzen 7 9700X](https://www.amd.com/en/products/processors/desktops/ryzen/9000-series/amd-ryzen-7-9700x.html), [NVIDIA DGX Spark](https://www.nvidia.com/en-us/products/workstations/dgx-spark/), [NVIDIA RTX 5090](https://www.nvidia.com/en-us/geforce/graphics-cards/50-series/rtx-5090/), [NVIDIA H100](https://www.nvidia.com/en-us/data-center/h100/), [NVIDIA H200](https://www.nvidia.com/en-us/data-center/h200/), [NVIDIA Blackwell](https://www.nvidia.com/en-us/data-center/technologies/blackwell-architecture/), [Apple Mac Studio](https://www.apple.com/mac-studio/)

---

## 7. 미해결 사항 및 검증 유의점 (Unresolved & Caveats)

1. **실측 PCIe 세대 표기 정정**: Blackhole ASIC 실리콘은 PCIe Gen5를 지원하지만, 실제 QuietBox 2 메인보드의 4개 무스위치 독립 CPU 루트 포트는 **PCIe Gen4 x4 (`16 GT/s x4`, 칩당 `~6.0 GB/s`, 4칩 합산 `~24 GB/s`)** 로 동작함이 1차 하드웨어 감사(`DESIGN_TP4.md`)로 확인되었다. 시뮬레이터와 페이지 본문에서는 실리콘 사양과 QB2 실측 활성 링크를 정확히 병기해야 한다.
2. **400G 이더넷 링 vs PCIe+AVX-512 AllReduce 역할 구분**: QuietBox 2에는 400G 이더넷 링(`0-1-2-3-0`, 787 GB/s)이 물리적으로 탑재되어 있으나, 본 DeepSeek-V4.1-Flash TP=4 런타임은 호스트 CPU 어텐션 구조 때문에 **4x 병렬 PCIe Gen4 x4 DMA + Zen 5 AVX-512 AllReduce (`0.2%` 오버헤드)** 를 능동 경로로 사용하고 400G ETH 링은 대기 상태로 유지한다. 시뮬레이터에서 ETH 링크는 물리 토폴로지 및 대기(Phase 3 예약) 상태를 명확히 구분해 표시해야 과장을 피할 수 있다.
3. **비교 하드웨어 단가·소비전력**: Tenstorrent QuietBox 2 MSRP(`$9,999 USD`)와 NVIDIA/AMD 공식 메모리·대역폭·TDP는 1차 출처로 검증했으나, 데이터센터 SXM GPU와 일부 OEM/메모리 구성의 시중 가격은 시장 변동성이 커 범위 `[추정]`으로만 표기했다.
