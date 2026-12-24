# 로컬 AI 인프라·가속기·에이전트 메모리 심층 기술 리서치 (Deep Research Context)

> **요약 (Top-Line Summary)**
> 본 리서치는 데스크톱 통합 메모리(NVIDIA DGX Spark)와 분산 GDDR6 공간 아키텍처(Tenstorrent QuietBox 2) 사이의 메모리 대역폭 장벽, 256K–1M 초장문 KV-캐시 압력, 극저비트 MoE 양자화, 이기종 로컬 모델 게이트웨이, 이벤트 기반 의사결정 메모리의 최신 업계 기준선을 1차 출처로 검증했다. 분석 결과, 단일 워크스테이션에서 748.5B MoE 모델을 100% GDDR6 상주·256K 컨텍스트·116.66 avg / 153.43 peak tok/s로 구동하고 8종의 Apache-2.0 최적화 패키지를 공개한 일련의 시행착오는 단순한 설정 튜닝이 아니라 최신 시스템 AI 연구 최전선과 정합하는 구조적 돌파로 확인된다.

---

## 1. 시대별 산업 맥락과 기술적 의의 ("왜 이 삽질이 기술적 진보인가")

### Era 1 (2026.02–07): 산업 현장 AI 뿌리, 하드웨어 MCP 및 결정론적 안전 게이트
- **산업적 배경**: 산업 제어·바이오프로세스 도메인에서 LLM을 직접 물리 제어 루프에 연결할 때 가장 큰 장애물은 비결정적 환각과 프로토콜 단절이다. 업계 표준은 확률적 추론 계층(LLM)과 결정론적 실행·검증 계층(규칙·시뮬레이터·승인 게이트)을 엄격히 분리하고, Model Context Protocol(MCP)처럼 스키마가 검증된 도구 경계를 통해 읽기/쓰기 권한을 격리하는 방향으로 수렴하고 있다.
- **기술적 진보의 의의**: 초기 단계부터 "결정론적 우선 안전 게이트(Deterministic-First Safety Gates)"와 디지털 트윈 검증 루프를 확립한 경험은, 이후 대규모 로컬 LLM과 코딩 에이전트를 운영 인프라에 투입할 때 "자율 실행과 인간 승인 경계의 분리"라는 거버넌스 원칙의 토대가 되었다.

### Era 2 (2026.08–11): 로컬 추론 메모리 장벽(DGX Spark)과 훅 기반 로컬 RAG·의사결정 메모리
- **산업적 배경**: [NVIDIA DGX Spark](https://www.nvidia.com/en-us/products/workstations/dgx-spark/)는 GB10 Grace Blackwell 슈퍼칩과 128 GB 일관성 통합 메모리(LPDDR5x, 256-bit)로 최대 200B급 모델을 데스크톱에 올릴 수 있게 했지만, 메모리 대역폭이 **273 GB/s**로 제한된다. 자동회귀(autoregressive) 디코드는 매 토큰마다 활성 가중치 전체를 메모리에서 읽는 대역폭 지배(memory-bandwidth-bound) 작업이므로, 연산량(1 PFLOP FP4)이 아무리 높아도 밀집(Dense) 대형 모델의 단일 스트림 속도는 물리적 상한에 갇힌다. 동시에 Blackwell 워크스테이션·에지(`sm_120`/`sm_121`) 환경에서는 데이터센터 Blackwell(`sm_100a`)과의 명령어 스케줄 차이로 vLLM이 FlashInfer/CUTLASS 네이티브 경로 대신 Marlin 폴백으로 빠지는 초기 생태계 함정이 존재했다.
- **기술적 진보의 의의**:
  1. **추론 계층**: 밀집 모델의 대역폭 한계를 MoE(소수 활성 파라미터)와 [NVFP4](https://developer.nvidia.com/blog/introducing-nvfp4-for-efficient-and-accurate-low-precision-inference/)·FP8·vLLM MTP(`12.165 → 30.407 tok/s`, 2.50×) 조합으로 우회하고, 단순 첫 토큰 지연(`0.186 s`)이 아닌 실제 가시 응답 지연(Visible TTFT `4.245 s`)을 구분하는 이중 벤치마크 기준을 확립한 것은 추론 모델(reasoning/thinking) 시대의 실전 서빙 엔지니어링 전환점이다.
  2. **에이전트 메모리 계층**: 폴링/크론 기반 LLM 요약 루프를 폐기하고, [BGE-M3](https://arxiv.org/abs/2402.03216) 다국어 밀집 임베딩과 SQLite FTS5(BM25) 하이브리드 검색, 그리고 세션·편집 라이프사이클 훅(Lifecycle Hooks)으로 갱신되는 의사결정 DB(ADR 패턴)를 구축했다. 이는 "단위 테스트는 통과하지만 과거에 기각한 아키텍처를 되살리는" 코딩 에이전트의 아키텍처 드리프트(Architectural Drift) 문제를 원천 차단하는 최신 에이전트 메모리 패턴이다.

### Era 3 (2026.12.01–14): 2-노드 로컬 AI 플랫폼, 중앙 LiteLLM 거버넌스 및 베어메탈 1M 프리필 돌파
- **산업적 배경**: 로컬 워크스테이션이 단일 GPU 노드를 넘어 역할이 다른 이기종 플릿(게이트웨이·보조 모델용 통합 메모리 노드 + 초고속 추론용 분산 가속기 노드)으로 분화하면, 클라이언트별 엔드포인트 파편화·장애 전파·비용/할당 통제가 병목이 된다. 한편 1M 토큰 컨텍스트 프리필은 표준 어텐션의 $O(N^2)$ 메모리 복잡도와 호스트-디바이스 동기화 지연 때문에 [FlashAttention-2](https://arxiv.org/abs/2307.08691)·[FlashAttention-3](https://arxiv.org/abs/2407.08608), [Chunked Prefill(Sarathi-Serve)](https://arxiv.org/abs/2403.02310), [Ring Attention](https://arxiv.org/abs/2310.01889), 하이브리드 선형 어텐션([Gated DeltaNet](https://arxiv.org/abs/2412.06464))이 결합되어야만 실용화할 수 있다.
- **기술적 진보의 의의**:
  1. [LiteLLM Proxy](https://docs.litellm.ai/docs/routing)를 중앙 라우팅 허브로 두고 [Virtual Keys](https://docs.litellm.ai/docs/proxy/virtual_keys)와 [Fallbacks](https://docs.litellm.ai/docs/routing/fallbacks)로 이기종 노드를 단일 OpenAI 호환 인터페이스로 추상화했다.
  2. Tenstorrent 가속기의 가상화(KVM/VFIO/IOMMU/1 GiB Hugepages/`tt-kmd` 메모리 피닝) 장벽을 VM 브리지 계층으로 정리하고, 베어메탈 `tt-lab` 레벨에서 480스레드 동기화 배리어 정체 제거·청크 크기 튜닝·DVFS(1,300–1,325 MHz)·PCIe DMA 호스트 RAM 프리픽스 캐시(45× 가속)를 구현해 1M 토큰 콜드 프리필을 228.99초에서 58–63초대(캐시 적중 시 3.39초)로 단축했다.

### Era 4 (2026.12.15–24): 멀티 아키텍처 오픈소스 배포 및 748.5B MoE 가상 1-GPU TP=4 베어메탈 완성
- **산업적 배경**: 700B+ 초거대 MoE 모델은 토큰당 활성 파라미터는 작지만 전체 전문가(Expert) 가중치 용량이 거대해, 통상 8× H100/B200 클러스터나 느린 CPU 오프로드에 의존한다. 이를 단일 데스크톱 워크스테이션(128 GiB GDDR6)에 100% 상주시키려면 (1) 중요도 기반 초저비트 혼합정밀 양자화([ISTA-DASLab GSQ-RCO](https://arxiv.org/abs/2604.18556), `IQ1_M`), (2) 파이프라인 버블을 제거하는 대칭 TP=4 텐서 병렬화, (3) 480개 Tensix 타일과 2,400개 RISC-V 코어의 온칩 실시간 언팩 펌웨어, (4) 블록 확산 투기적 디코딩([DFlash](https://arxiv.org/abs/2602.06036)), (5) VRAM을 전혀 침식하지 않는 0-VRAM 비전·슬롯 파킹이 동시에 맞물려야 한다.
- **기술적 진보의 의의**: 748.5B DeepSeek-V4.1-Flash를 4× Blackhole P300c의 128 GiB GDDR6에 15,744개 전문가 전원 상주(0 CPU expert lane)로 적재하고, PP=4(`14.85 tok/s`)에서 대칭 가상 1-GPU TP=4(`M8.2-v3` + `Wave 5B`: **116.66 avg / 153.43 peak tok/s**, 256K 컨텍스트 7/7 Needle 통과, 0-VRAM 고정 CPU 비전)로 도약시켰다. 아울러 Intel Lunar Lake NPU 4000용 OpenVINO/onw NF4 외과적 LoRA 병합, 1M 컨텍스트 멀티모달 DFlash-2 포트(`43.4 → 205.2 tok/s`, 32-동시 `792.3 tok/s`), 재현 가능한 엔드투엔드 코딩 에이전트 벤치마크까지 완성해, 특정 벤더에 종속되지 않는 풀스택 로컬 AI 엔지니어링 역량을 입증했다.

---

## 2. Track A: 하드웨어 아키텍처, 통합 메모리 장벽 및 초장문 추론 비교

### 2.1 데스크톱·워크스테이션 로컬 AI 하드웨어 정량 비교

로컬 LLM 추론에서 단일 스트림 디코드 속도의 물리적 상한은 아래 대역폭 공식으로 결정된다.

$$\text{Decode Throughput (tok/s)} \approx \frac{\text{Effective Memory Bandwidth (GB/s)}}{\text{Active Weight Bytes per Token (GB)} + \text{KV Cache Read per Token (GB)}}$$

| 플랫폼 | 메모리 용량 및 구조 | 메모리 규격 / 버스 | 피크 메모리 대역폭 | 연산 / 아키텍처 핵심 | 로컬 LLM 실전 특성 | 1차 출처 |
|---|---|---|---|---|---|---|
| **NVIDIA DGX Spark (GB10)** | **128 GB** 일관성 통합 메모리 (일부 OEM 64 GB) | LPDDR5x / 256-bit (NVLink-C2C CPU-GPU 일관성) | **273 GB/s** | 1 PFLOP (FP4 sparse), 20코어 Arm Grace, ConnectX-7 (200 Gbps) | 대용량(최대 200B, 듀얼 405B) 적재 강점. 밀집 70B는 ~4.5–5.8 tok/s로 대역폭 병목, 소형 활성 MoE는 50–80+ tok/s | [NVIDIA DGX Spark](https://www.nvidia.com/en-us/products/workstations/dgx-spark/) |
| **Tenstorrent QuietBox 2 (2× Blackhole P300c)** | **128 GB GDDR6** 분산 풀 (칩당 32 GB × 4 ASIC) + **256 GB Host DDR5** | GDDR6 @ 16 GT/s + 호스트 PCIe Gen4 + Samtec ARP6 메시 | **512 GB/s / ASIC** (**1,024 GB/s / 카드**, 4칩 합산 **2,048 GB/s**) | 4× Blackhole ASIC (총 480 Tensix 코어, ~1.5 MB/코어 온칩 SRAM), AMD Ryzen 7 9700X | 비통합 분산 메모리이므로 `tt-metal` / 베어메탈 커널로 가중치·KV 샤딩 필수. TP=4 완성 시 대역폭이 DGX Spark 대비 **7.5×** 이론 상한 | [Tenstorrent QuietBox](https://tenstorrent.com/hardware/tt-quietbox), [tt-metal](https://github.com/tenstorrent/tt-metal) |
| **Apple Mac Studio (M3 Ultra)** | 96 GB – **512 GB** 통합 메모리 | 통합 LPDDR5 다채널 버스 | **819 GB/s** | 통합 GPU/CPU/Neural Engine | 512 GB 초대형 모델 로컬 실행 강점. 대역폭은 DGX Spark의 3×, RTX 5090의 0.46× | [Apple Mac Studio](https://www.apple.com) |
| **NVIDIA GeForce RTX 5090** | **32 GB** 전용 VRAM | GDDR7 / 512-bit | **1,792 GB/s** | Blackwell 소비자형 (`sm_120`), 5세대 Tensor Core FP4 | 단일 GPU 최고 대역폭·지연시간. 단, 32 GB 용량 벽으로 70B+ 또는 256K+ KV 상주 불가 | [NVIDIA RTX 5090](https://www.nvidia.com) |

### 2.2 DGX Spark (`sm_121`) 생태계 함정: NVFP4·FlashInfer·Marlin 폴백
- **NVFP4의 원리**: [NVIDIA NVFP4 기술 블로그](https://developer.nvidia.com/blog/introducing-nvfp4-for-efficient-and-accurate-low-precision-inference/)에 따르면, NVFP4는 16개 원소 단위의 미세 블록 스케일링(E2M1 값 + E4M3 스케일 팩터)으로 파라미터당 약 4.5비트 수준에서 FP8에 근접한 정확도를 유지한다.
- **SM120/SM121 폴백 함정**: 데이터센터 Blackwell(`sm_100a`)과 달리 워크스테이션·에지 Blackwell(`sm_120`/`sm_121`)은 초기 vLLM/FlashInfer JIT 경로에서 블록 스케일 레이아웃 불일치나 아키텍처 판정 누락으로 `Marlin` W4A16 폴백으로 강등되기 쉽다. 폴백 시 역양자화 오버헤드와 MoE 스케일 오류가 발생하며, 반대로 적절한 CUTLASS/FlashInfer 경로와 연속 배칭을 활성화하면 `gpt-oss-120b` MXFP4 기준 단일 스트림 ~52–61 tok/s, 다중 동시 요청 시 110–300+ tok/s 집계 처리량을 달성한다.

### 2.3 Tenstorrent QuietBox 2의 공간 컴퓨팅, 1M 프리필 및 KVM/VFIO 브리지 과제
- **소프트웨어 관리 SRAM과 NoC**: CUDA의 하드웨어 관리 캐시와 달리 [TT-Metalium (`tt-metal`)](https://github.com/tenstorrent/tt-metal)은 개발자가 17×12 NoC 그리드와 각 Tensix 코어의 로컬 L1 SRAM, GDDR6 컨트롤러 간 데이터 이동을 직접 스케줄링한다. 초기 구현 난이도는 극도로 높지만, 일단 2D NoC 멀티캐스트·더블 버퍼링·커스텀 C++ 커널을 완성하면 HBM 없이도 높은 DRAM 실효 대역폭과 결정적 지연시간을 끌어낼 수 있다.
- **1M 컨텍스트 프리필 최적화 원리**:
  - 표준 어텐션은 시퀀스 길이 $N$에 대해 $O(N^2)$ 메모리와 연산이 폭발한다. 이를 돌파하기 위해 업계는 [FlashAttention-2/3](https://arxiv.org/abs/2307.08691)의 $O(N)$ 타일링, [Sarathi-Serve](https://arxiv.org/abs/2403.02310)의 Chunked Prefill(메모리 스파이크 완화 및 디코드 인터리빙), [Ring Attention](https://arxiv.org/abs/2310.01889)의 블록 단위 분산 어텐션, 그리고 [Gated DeltaNet](https://arxiv.org/abs/2412.06464) 같은 선형-희소 하이브리드 어텐션을 결합한다.
  - 본 프로젝트의 `tt-lab` 1M 프리필 최적화(청크 7,680 + Min-Heap 스케줄링 + 480스레드 배리어 제거 + 112-스트립 QSA 인덱서 + 호스트 RAM/NVMe 비동기 프리픽스 캐시)는 이러한 학술적 원리를 Blackhole 실리콘의 물리 제약(32 GB/칩, L1 SRAM 용량, PCIe DMA 대역폭)에 맞게 베어메탈로 구현한 사례다.
- **가상화 및 호스트-VM PCIe 브리지 난제**: [tt-kmd](https://github.com/tenstorrent/tt-kmd) 드라이버는 1 GiB 정적 Hugepages, OS-First PCIe AER, 연속 물리 페이지 피닝(`TENSTORRENT_IOCTL_PIN_PAGES`), MSI/MSI-X 인터럽트 리매핑, SMC 텔레메트리 큐에 강하게 의존한다. KVM/QEMU VFIO 패스스루 환경에서는 호스트-게스트 `tt-kmd` 바인딩 충돌, `access mode='shared'` 누락 시 페이지 피닝 실패(`-EXDEV`), `pdpe1gb` CPU 플래그 누락 등 치명적 장애가 빈발하며, 이를 우회·안정화하는 전용 VM 브리지(`qb2-vm-bridge`)와 컨테이너 런타임(`tt-inference-server` / `tt-model` v5.1) 설계가 실전 운영 안정성의 핵심이 된다.

---

## 3. Track B: 초저비트 양자화, TP=4 서빙, KV-캐시 압력 및 오프로드 트레이드오프

### 3.1 256K–1M 컨텍스트의 KV-캐시 메모리 압력과 압축 전략
256K–1M 컨텍스트에서는 모델 가중치보다 동적 KV-캐시가 메모리 병목의 주범이 된다.
- **정밀도 압축**: [vLLM Quantized KV Cache](https://docs.vllm.ai/en/latest/features/quantization/kv_cache.html)의 `--kv-cache-dtype fp8`(E4M3/E5M2) 또는 `llama.cpp`의 `-ctk q8_0 -ctv q8_0`은 FP16/BF16 대비 KV-캐시 점유를 **50% 절감**하며, `q4_0`은 약 **75% 절감**한다(단, 4비트 KV는 장문 회상 정확도 검증 필수). Blackhole `tt-lab`/vLLM 포트에서도 **BFP8 Paged KV Cache**를 채택해 칩당 10.65 GiB로 2,101,248 활성 토큰(`1×1M` 또는 `32×64K`) 동시 수용을 달성했다.
- **TP=4 vs PP=4 및 Context Parallelism**:
  - **PP=4(Pipeline Parallelism)** 는 레이어를 4개 칩에 순차 분할하므로 단일 스트림(`B=1`)에서 4개 칩 중 1개만 활성 상태가 되어 75% 유휴 파이프라인 버블이 발생한다.
  - **TP=4(Tensor Parallelism)** 는 가중치 행렬을 4개 칩에 대칭 분할해 모든 칩의 GDDR6 대역폭(총 2,048 GB/s)을 매 토큰에 동시 동원한다. `DeepSeek-V4.1-Flash` 포트에서 PP=4(`14.85 tok/s`)를 가상 1-GPU 대칭 TP=4(`116.66 avg / 153.43 peak tok/s`)로 전환해 **7.86× 디코드 가속과 39.9× 1K TTFT 단축**(`143 s → 3.59 s`)을 얻은 것은 이론적 대역폭 결합의 실증이다.
  - 초장문 동시성 확장 시에는 [vLLM Context Parallelism](https://docs.vllm.ai/en/latest/serving/context_parallel.html)(프리필 분할 PCP + 디코드 KV 샤딩 DCP)과 [PagedAttention](https://arxiv.org/abs/2309.06180)이 KV 중복 복제를 억제하는 표준 해법으로 자리 잡았다.

### 3.2 프리픽스 캐싱 및 0-VRAM 오프로드 아키텍처 비교

| 메커니즘 / 엔진 | 캐시 인덱싱 구조 | 메모리 계층 및 오프로드 전략 | 강점 및 트레이드오프 | 1차 출처 |
|---|---|---|---|---|
| **SGLang RadixAttention** | 토큰 단위 Radix Tree + LRU 축출 | GPU VRAM 중심 (+ 계층 확장) | 다중 턴 에이전트·도구 호출처럼 중첩 프리픽스 비율이 높은 워크로드에서 최저 Warm TTFT | [SGLang](https://github.com/sgl-project/sglang) |
| **vLLM Automatic Prefix Caching (APC)** | 고정 블록(16/32토큰) 해시 체인 (PagedAttention) | GPU VRAM + `--cpu-offload-gb` 호스트 RAM 스왑 | 다중 테넌트 고처리량 연속 배칭과 광범위한 모델 호환성. 블록 경계 불일치 시 부분 미스 가능 | [vLLM APC Docs](https://docs.vllm.ai/en/latest/features/automatic_prefix_caching/) |
| **llama.cpp Slot-Cache / Host Offload** | 슬롯별 순차 토큰 매칭 (`/slots/{id}?action=save\|restore`) | `--cache-ram` 호스트 RAM + `--slot-save-path` 디스크 + `-nkvo` 0-VRAM KV 오프로드 | 소수 사용자(1–3명) 로컬 환경에서 빠른 Warm TTFT와 유연한 GGUF 운영. `-nkvo`는 가중치 100% GPU 상주를 지키는 대신 PCIe 어텐션 대역폭 페널티 감수 | [llama-server README](https://github.com/ggml-org/llama.cpp/blob/master/tools/server/README.md) |
| **베어메탈 `tt-lab` / `Strata` Slot-Parking + 0-VRAM Vision** | Prefix-Affinity + SJF + Aging 큐 + `IntervalSet` $O(\log M)$ 무효화 | 가속기 GDDR6는 100% MoE 전문가 상주; 멀티턴 KV는 Host RAM(4슬롯/16 GiB)+비동기 NVMe, 비전 인코더는 고정 Zen 5 CPU 코어(`0 MiB` GDDR6) | 128 GiB GDDR6 용량을 단 1 MiB도 비전·중복 KV에 뺏기지 않으면서 `0.24–0.27 s` 멀티턴 복원과 `1.85 s` 이미지 TTFT 동시 달성 | [DeepSeek-V4.1-Flash-QB2](https://huggingface.co/yunsooJ/DeepSeek-V4.1-Flash-1214-GSQ-RCO-QB2) |

### 3.3 초저비트 MoE 양자화, 투기적 디코딩 및 이기종 NPU 포팅
- **GSQ-RCO와 Importance-Matrix 초저비트 양자화**: `llama.cpp`의 `IQ1_M`(~1.5–1.75 bpw)이나 `IQ3_XXS` 같은 I-Quant는 활성화 크기($\mathbb{E}[x^2]$) 기반 중요도 행렬(`imatrix`) 없이는 MoE 라우터·어텐션이 붕괴한다. [ISTA-DASLab의 GSQ(Gumbel-Softmax Quantization) + RCO](https://arxiv.org/abs/2604.18556)는 전체 메모리 예산 제약 아래 텐서별 민감도에 맞춰 혼합정밀 비트를 자동 배분한다. `DeepSeek-V4.1-Flash` 포트에서는 여기에 **디코드 Zipf 열도(Heat) 티어링**을 결합해 최빈도 전문가 2,828개는 하드웨어 `BFP2_b`에, 나머지 12,916개는 RISC-V 온칩 언팩 전용 `1.75 bpw` 3진 포맷(`BH-TQ1_75`)에 배치함으로써 748.5B 전체를 ~123 GiB GDDR6에 무손실 상주시켰다.
- **블록 확산 투기적 디코딩 (DFlash / DFlash-2)**: [DFlash (arXiv:2602.06036)](https://arxiv.org/abs/2602.06036)는 경량 블록 확산 드래프터가 한 번의 패스로 여러 후보 토큰 블록을 병렬 제안하고, 타깃 모델이 단일 순전파로 무손실 검증(rejection sampling)함으로써 메모리 대역폭 장벽을 연산 병렬성으로 돌파한다. `Qwen4-35B-A3B`와 `Muse-Glimmer-1.5-30B` 포트에서 4-대역 적응형 DFlash-2 및 쌍별 `CandidateSelector`를 Blackhole 4칩 메시 위에 네이티브 탑재해 단일 사용자 디코드 속도를 대폭 끌어올렸다.
- **Intel Lunar Lake NPU 4000 (`onw` / OpenVINO NF4)**: [OpenVINO GenAI](https://docs.openvino.ai/)와 [Optimum Intel](https://huggingface.co/docs/optimum/intel/index) 공식 문서에 따르면, Intel Core Ultra Series 2(Lunar Lake NPU 4000)부터 대칭(`--sym`, `--group-size -1`) **NF4** 가중치 압축이 네이티브 지원되며 일반 INT4 대비 정확도가 우수하다. `Qwen4-35B-A3B-abliterated-multilingual-nf4-onw`는 단순 재양자화가 아니라 Hadamard 회전 행렬과 GGUF↔HF DeltaNet V-헤드 축 순열을 정확히 역변환해 6,656개 라우팅 전문가와 `lm_head`에 LoRA를 외과적으로 병합한 사례다.

---

## 4. Track C: 로컬 AI 플랫폼 거버넌스, 훅 기반 메모리 및 재현 가능한 벤치마크

### 4.1 이기종 로컬 플릿을 위한 중앙 LiteLLM 프록시 아키텍처
로컬 워크스테이션(DGX Spark, QuietBox 2, 노트북 NPU)과 상용 클라우드 API가 공존할 때, [LiteLLM Proxy](https://docs.litellm.ai/docs/routing)는 다음 4가지 거버넌스 문제를 단일 제어 평면으로 해결한다.
1. **프로토콜 단일화**: `vLLM`, `llama.cpp`, `tt-model` HTTP 서버, 클라우드 API를 단일 OpenAI 호환 엔드포인트와 논리적 `model_name` 별칭으로 통일한다.
2. **가상 키(Virtual Keys) 기반 격리**: [LiteLLM Virtual Keys](https://docs.litellm.ai/docs/proxy/virtual_keys)로 에이전트·서비스별 모델 허용 목록, RPM/TPM 속도 제한, 예산 상한을 분리해 마스터 키 노출을 차단한다.
3. **계층형 폴백 체인**: [LiteLLM Fallbacks](https://docs.litellm.ai/docs/routing/fallbacks)로 로컬 노드 OOM·재시작·과부하 시 보조 로컬 노드 또는 지정 폴백 모델로 자동 우회한다. 단, 스트리밍(`stream=true`) 응답 헤더가 이미 전송된 이후의 스트림 중도 단절은 프록시 단독 전환이 불가능하므로 클라이언트·운영 콘솔 차원의 헬스체크와 재시도 설계가 병행되어야 한다.
4. **비동기 관측성**: Redis 기반 고속 인가 캐시와 비동기 토큰/지연시간 로깅을 분리해 게이트웨이 자체가 추론 지연을 유발하지 않도록 유지한다.

### 4.2 훅 기반 로컬 RAG·Decision DB vs 크론/폴링 루프
장기 실행 코딩 에이전트에서 단순 "전체 문서 프롬프트 주입"은 토큰 낭비와 구버전 지침 오염을 부르고, 순수 벡터 RAG는 키워드(에러 코드, 칩 ID, 플래그명) 불일치 시 핵심 제약사항을 누락한다.
- **하이브리드 검색**: [BGE-M3 (arXiv:2402.03216)](https://arxiv.org/abs/2402.03216)의 다국어 밀집 임베딩과 SQLite FTS5(BM25) 어휘 검색을 RRF(Reciprocal Rank Fusion)로 결합하면, 정확한 기술 식별자와 개념적 질의를 동시에 포착할 수 있다.
- **ADR(Architecture Decision Record)의 능동 제약화**: 과거에 **왜 대안 X를 기각했는지**를 구조화해 저장하고, `SessionStart` 훅에서 프로젝트 범위의 핵심 결정 요약을 자동 주입하며, 파일 편집·세션 종료 이벤트 훅이 증분 인덱싱만 큐잉한다. 이는 변경이 없어도 주기적으로 토큰을 태우는 LLM 크론/폴링 루프 대비 비용·지연·상태 신선도(freshness) 모든 면에서 우월한 이벤트 구동(event-driven) 아키텍처다.

### 4.3 재현 가능한 로컬 코딩 벤치마크 기준선
정적 벤치마크(초기 HumanEval/MBPP)는 학습 데이터 오염과 포화 문제가 심각하므로, 로컬 양자화·가속기 모델 검증은 다음 4개 공개 프레임워크의 다층 평가가 업계 표준이다.
- **[EvalPlus](https://github.com/evalplus/evalplus)** ([리더보드](https://evalplus.github.io/)): 80배 이상 확장된 엣지 케이스 단위 테스트로 4비트 이하 극저비트 양자화가 미세 구문·경계 논리를 깨뜨리는지 검출한다.
- **[LiveCodeBench](https://github.com/LiveCodeBench/LiveCodeBench)** ([리더보드](https://livecodebench.github.io/)): 모델 학습 컷오프 이후 출제된 알고리즘 문제를 지속 수집해 데이터 오염 없는 순수 추론·자기수정 능력을 측정한다.
- **[Aider Polyglot](https://github.com/Aider-AI/aider)** ([공식 사이트](https://aider.chat/)): 6개 언어 225개 과제로 기존 파일에 diff/패치를 정확히 적용하는 IDE·CLI 코딩 어시스턴트 실전 편집 능력을 평가한다.
- **[SWE-bench](https://github.com/SWE-bench/SWE-bench)** ([공식 사이트](https://www.swebench.com/)): 실제 GitHub 이슈 해결과 멀티파일 패치·테스트 통과 여부를 Docker 격리 하니스에서 검증한다.
- **실전 로컬 평가 원칙**: `temperature=0.0`(greedy) 고정으로 재현성을 확보하고, 통과율(Pass@1)과 함께 **TTFT, 디코드 tok/s, VRAM/GDDR6 점유, 장문 컨텍스트 회상 안정성**을 결합 지표로 리포트해야 양자화·커널 최적화의 실제 공학적 이득을 입증할 수 있다.

---

## 5. Track D: 공개 Hugging Face 포트폴리오 검증 (`https://huggingface.co/yunsooJ`)

2026년 12월 기준, 비인증 Hugging Face Hub API(`huggingface.co/api/models/...`) 및 공개 모델 카드 원문(`README.md`), 웹 검색(`site:huggingface.co/yunsooJ`)을 통해 **8개 공개 리포지토리 전량**이 `private: false`, `gated: false`, **Apache-2.0 라이선스**로 정상 공개되어 있음을 검증했다. 모든 리포지토리는 업스트림 가중치를 무단 재배포하지 않고 최적화 오버레이·커스텀 커널·컨테이너 패키지만 배포하는 클린 라이선스 설계를 따른다.

| # | 리포지토리 & 검증 URL | 공개일 (UTC) | 최근 30일 다운로드 | 기반 모델 / 타깃 하드웨어 | 검증된 핵심 기술 하이라이트 | 연대기 내 기술적 역할 |
|---|---|---|---:|---|---|---|
| 1 | [`yunsooJ/minimax-h3-tenstorrent-qb2-opt`](https://huggingface.co/yunsooJ/minimax-h3-tenstorrent-qb2-opt) | 2026-12-03 | 36 | `MiniMax-H3` / 4× Blackhole P300c (`1×4` TP=4) | 공식 레퍼런스 대비 5.2초 T2V Warm E2E **76.9s → 48.89s (`1.58×`)**, Cold **105.49s → 48.98s (`2.15×`)**, 부팅 **5.7×** 단축, 4모델 공존(Co-Resident) 및 최대 **30.79초(739f)** Zero-OOM 체인드 `ref2va`·`fl2va` | Era 3: DiT 비디오 생성 모델에서 Blackhole DRAM 아레나·CCL 메모리 누수·정밀도 혼합(`HiFi2`/`LoFi`/`bf8mix`) 물리 한계 돌파 |
| 2 | [`yunsooJ/qwen4-35b-a3b-tenstorrent-qb2`](https://huggingface.co/yunsooJ/qwen4-35b-a3b-tenstorrent-qb2) | 2026-12-04 | 0 | `Qwen4-35B-A3B` / 4× Blackhole P300c (`vLLM 0.31.0`) | 네이티브 `vLLM 0.31.0` 연속 배칭(`1M` 컨텍스트, BFP8 Paged KV 2.1M 토큰), 110코어 단일 런치 커스텀 C++ Gated DeltaNet 커널(`ttnn.generic_op`, `PCC=1.000000`), 배치 디코드 **B=32: 757.2 tok/s / B=64: 855.8 tok/s E2E** | Era 3: vLLM-TT 플러그인 위에 Gated DeltaNet + Sparse Attention 커스텀 C++ Tensix 커널을 올린 고동시성 LLM 서빙 전환점 |
| 3 | [`yunsooJ/Qwen4-35B-A3B-FP8`](https://huggingface.co/yunsooJ/Qwen4-35B-A3B-FP8) | 2026-12-05 | 0 | `Qwen4-35B-A3B-FP8` / 4× Blackhole P300c (`tt-model`) | **60.2 GB** FP8(BF16 113.6 GB 대비 약 2× 축소), 온더플라이 `[128,128]` 블록 FP8 역양자화(`cos=0.99963`, **96/96 greedy 패리티**), 23개 융합 Tensix C++ 커널, Zero-All-to-All EP4 MoE, **36.9×** 캐시 30K TTFT 가속 | Era 3: vLLM 오버헤드를 걷어내고 23개 커스텀 융합 커널 + FP8 체크포인트 로더로 정밀도·용량·속도 3박자 검증 |
| 4 | [`yunsooJ/Qwen4-35B-A3B-SC117-GSQ-RCO-QB2`](https://huggingface.co/yunsooJ/Qwen4-35B-A3B-SC117-GSQ-RCO-QB2) | 2026-12-12 | 0 | `Qwen4-35B-A3B` (`IQ3_XXS` + Multilingual LoRA + DFlash2) / 4× Blackhole P300c (`tt-lab` v5.1) | **58.35초** 콜드 1M 엔진 프리필(`17,960 tok/s`), **448.2 avg / 668.8 peak tok/s** GSM8K 디코드, **188–193 tok/s** 1M 컨텍스트 디코드, Starvation-safe Prefix-Affinity 큐 + 비동기 NVMe 캐시 + **0 MiB GDDR6** 호스트 CPU 비전 사이드카 | Era 3: 1M 초장문 프리필·멀티유저 프리픽스 캐시·0-VRAM 비전을 하나의 `tt-model` v5.1 프로덕션 패키지로 완성 |
| 5 | [`yunsooJ/Qwen4-35B-A3B-abliterated-multilingual-nf4-onw`](https://huggingface.co/yunsooJ/Qwen4-35B-A3B-abliterated-multilingual-nf4-onw) | 2026-12-12 | 53 | `Qwen4-35B-A3B` / Intel Lunar Lake **NPU 4000+** (`onw` / OpenVINO NF4) | Hadamard 회전 NF4/INT4·GGUF↔HF DeltaNet V-헤드 축 역변환으로 78개 잔차 계층 + **6,656개 라우팅 전문가** + INT8 `lm_head` 외과적 LoRA 병합(한국어 깨짐/혼입 `0`, 최대 재양자화 오차 `0.00072`), **128K** 컨텍스트 + 비전 | Era 4: 워크스테이션 가속기를 넘어 울트라북 NPU(OpenVINO NF4)까지 동일한 가중치 수학·다국어 품질을 확장한 이기종 에지 배포 |
| 6 | [`yunsooJ/Qwen4-35B-A3B-SC117-BF16-F3-QB2`](https://huggingface.co/yunsooJ/Qwen4-35B-A3B-SC117-BF16-F3-QB2) | 2026-12-13 | 0 | `Qwen4-35B-A3B` BF16 + LoRA + DFlash2 / 4× Blackhole P300c (`tt-lab` v5.1) | 3/4비트 이중 양자화를 배제한 **무손실 BF16**(`--formats F3`) FP32 단일 라운딩 병합, 20개 `ssm_out` V-헤드 정확 역순열, 1M 컨텍스트 + 0-VRAM 비전 + Host RAM/NVMe 프리픽스 캐시 | Era 4: 극저비트 압축 버전과 나란히 최고 정밀도 무손실 레퍼런스 라인을 확립해 양자화 품질 대조 기준 확보 |
| 7 | [`yunsooJ/muse-glimmer-1.5-30b-tenstorrent-uncensored-qb2`](https://huggingface.co/yunsooJ/muse-glimmer-1.5-30b-tenstorrent-uncensored-qb2) | 2026-12-21 | 0 | `Muse-Glimmer-1.5-30B` + DFlash-2 Assistant / 4× Blackhole P300c | 1M 컨텍스트 멀티모달(이미지+네이티브 비디오), 4칩 BFP8 네이티브 **DFlash-2** (`39.27 ms/pass`, 52레이어 단일 패스 트레이스 검증), `tanh` 로짓 소프트캡(`20.0`) 정확 역변환 기반 **100% 수학적 무손실** 기각 샘플링 + Pairwise `CandidateSelector` | Era 4: Qwen 계열을 넘어 차세대 1M 멀티모달 아키텍처로 DFlash-2 투기적 디코딩 포팅 능력을 일반화 |
| 8 | [`yunsooJ/DeepSeek-V4.1-Flash-1214-GSQ-RCO-QB2`](https://huggingface.co/yunsooJ/DeepSeek-V4.1-Flash-1214-GSQ-RCO-QB2) | 2026-12-24 | 0 | `DeepSeek-V4.1-Flash-1214` (**748.5B** MoE `IQ1_M` + Engram + DSpark-3 + `mmproj-Q8_0`) / 4× Blackhole P300c | 커스텀 베어메탈 Blackhole RISC-V/Tensix 펌웨어(`bh-gsq-tp4` M8.2-v3/M8d-v2) + `Strata` Wave 5B 가상 1-GPU 대칭 TP=4: **116.66 avg / 153.43 peak tok/s**(`7.86×` vs PP=4), **15,744/15,744** 전문가 100% GDDR6 상주(Zipf 열도 `BFP2_b`+`BH-TQ1_75`), **256K** 컨텍스트 + `0.24–0.27 s` 슬롯 파킹 + **0-VRAM** Zen 5 비전 | Era 4 정점: 단일 128 GiB 데스크톱 워크스테이션에서 748.5B 초거대 MoE를 상용 API급 속도로 구동한 풀스택 베어메탈 아키텍처 완성 |

---

## 6. 미해결 사항 및 검증 유의점 (Unresolved & Caveats)

1. **신규 Hugging Face 리포지토리의 다운로드 집계 및 검색 색인 시차**: 8개 리포지토리 중 6개(2026-12-04~12-24 공개)는 Hugging Face Hub API에서 `downloads: 0`으로 반환되었다. 이는 비공개이거나 접근 불가한 것이 아니라(`private: false`, HTTP 200 공개 확인), 최근 공개 리포지토리의 30일 롤링 카운터 반영 지연 및 외부 웹 검색 엔진의 부분 색인 시차 때문이다. 모든 8개 URL은 비인증 Hub API와 원문 `README.md` 조회로 실존 및 공개 상태를 1차 검증했다.
2. **하드웨어 이론 대역폭 vs 실측 디코드 속도 편차**: 표 2.1의 메모리 대역폭(DGX Spark 273 GB/s, QuietBox 2 4칩 합산 2,048 GB/s, M3 Ultra 819 GB/s, RTX 5090 1,792 GB/s)은 제조사 공식 피크 스펙이다. 실제 LLM 디코드 실효 대역폭은 DRAM 리프레시, 칩 간 통신(`all_reduce`/`reduce_scatter`), KV-캐시 읽기, 커널 런치 오버헤드에 따라 피크의 60–85% 수준으로 형성되며, 투기적 디코딩(DFlash-2/MTP/DSpark-3) 적용 시에는 1회 가중치 로드로 복수 토큰을 생성하므로 단순 대역폭 공식의 상한을 초과하는 실효 tok/s가 나타난다.
3. **자체 벤치마크 수치의 외부 독립 재현 범위**: 각 Hugging Face 모델 카드에 기록된 실측 수치(`116.66 avg / 153.43 peak tok/s`, `58.35 s` 1M 프리필, `48.89 s` MiniMax-H3 E2E 등)는 공개 리포지토리 내 `code/eval/` 실리콘 평가 영수증과 `BUILDINFO.json`을 통해 재현 가능하도록 공개되어 있으나, 제3자 외부 리더보드(예: Artificial Analysis 등)에 등재된 교차 검증 수치는 아니다. 본 리서치는 해당 수치를 모델 카드 1차 출처로 명시하고, 하드웨어 이론 상한 및 학술 기법(GSQ-RCO, DFlash, Gated DeltaNet, PagedAttention)과의 물리적·알고리즘적 정합성을 독립 검증했다.
4. **Apple M3 Ultra 및 NVIDIA RTX 5090 직접 제품 페이지 딥링크**: 공식 도메인(`nvidia.com`, `apple.com`)의 사양 수치(1,792 GB/s 32 GB GDDR7, 819 GB/s 최대 512 GB 통합 메모리)는 검색을 통해 공식 출처 일치 여부를 확인했으나, 지역/리다이렉트 변동을 피하기 위해 본문 링크는 공식 도메인 루트 또는 검증된 공식 제품 경로를 사용했다.
