# AI 인프라 & 온프레미스 추론 연대기 증거 도시에 (Chronicle Dossier)

- 작성 기준일: 2026-12-24
- 작성 범위: 2026-02 ~ 2026-12 (10개월간의 로컬 LLM 추론, 베어메탈 가속기 커널 튜닝, 중앙 라우팅 게이트웨이, Hook 기반 지식 메모리, 실전 에이전트 벤치마크 기록)
- 비식별화 상태: 완료 (개인 실명, 사명, 사내 이메일, 사설 IP, 내부 호스트명, 로컬 파일 경로, 인증 키/토큰 일체 제거. 공개 Hugging Face 핸들 `yunsooJ` 및 공개 저장소 링크만 사용자 요청에 따라 유지)
- 익명 노드 표기: `Spark-Node` (NVIDIA DGX Spark GB10, 128 GiB 통합 메모리), `QB2-Node` (Tenstorrent QuietBox 2, 2x Blackhole P300c = 4x Blackhole ASIC, 480 Tensix 코어, 128 GiB GDDR6, Ryzen 7 9700X + 249 GiB DDR5), `Dev-Workstation` (Windows 11 + RTX 4070 Laptop 8 GB), `NPU-Laptop` (Intel Core Ultra Lunar Lake NPU 4000, 32 GB RAM), `Edge-Node` (산업용 에지 장치 / ARMv8.0 Cortex-A53), `PLC-Target` (산업용 실시간 제어기)

---

## 1. 핵심 수치 요약 (Verified Executive Metrics)

| 축 | 출발점 (초기 기준선) | 최종 돌파구 (2026-12-24 기준) | 실측 개선 폭 |
|---|---|---|---|
| **748.5B MoE 디코드 (`DeepSeek-V4.1-Flash-1214`, `QB2-Node`)** | 순수 CPU (`Ryzen 7 9700X`): `3.49 tok/s` (최악 스핀 경합 시 `0.92 tok/s`) | Virtual 1-GPU 대칭 TP=4 (`M8.2-v3` + `Wave 5B`, `--experts 6`, 256K): **`116.66 avg / 153.43 peak tok/s`** (LiteLLM 경유 `119.54 / 157.40 tok/s`) | **33.4x** (CPU 대비) / **7.86x** (PP=4 `14.84 tok/s` 대비) |
| **748.5B 1K 콜드 TTFT & 컨텍스트** | PP=4 100% GDDR6 하이브리드: `143 s`, 최대 컨텍스트 `8K` | TP=4 `M8.2-v3`: **`3.59 s`** (`256K` 콜드 7/7 Needle PASS, 멀티턴 슬롯 복원 **`0.24~0.27 s`**) | **39.9x** TTFT 단축 / **32x** 컨텍스트 확장 (`8K -> 256K`, VRAM 증가 `+0.35 GiB`) |
| **1M 컨텍스트 콜드 프리필 (`Qwen4-35B-A3B`, `QB2-Node`)** | `tt-metal/ttnn`: `497.60 s` / 원본 `tt-lab` Default: `228.99 s` (`--fast`: `166.45 s`) | 베어메탈 `tt-lab` 최적화 (`Min-Heap` + `chunk=7680` + `1300~1325 MHz` + `blk4`): **`63.09 s`** (극한 튜닝 `58.35 s`, `17,960 tok/s`) | **7.89x** (`ttnn` 대비) / **3.63x** (원본 `tt-lab` 대비) |
| **1M 교차 문서 재질의 TTFT (`Q4PrefixCache`)** | 매번 1M 재연산 (`166.45~497.60 s`), BAR0 MMIO 저장 `171.5 s` (`67 MB/s`) | 8채널 디바이스 주도 PCIe DMA 저장 `3.80 s` (`45x`) + Host RAM 복원 **`3.39 s`** (`341,107 tok/s` 유효) / NVMe 재시작 복원 **`6.35 s`** | **49x ~ 146x** 체감 응답 단축 |
| **비디오 생성 E2E (`MiniMax-H3`, `1344x768`, 4-step)** | 공식 기준 `74.57~77.7 s` (콜드 `105.49 s`, 부팅 `578 s`, 최대 `5.2 s` 단발) | Arm I 최적화: 웜 **`48.89 s`**, 콜드 **`48.98 s`**, 부팅 `101.3 s`, 체인드 최대 **`30.79 s`** (`739f`, Zero-OOM) | **1.58x** 웜 / **2.15x** 콜드 / **5.7x** 부팅 / **5.9x** 영상 길이 |
| **30B 멀티모달 추론 (`Muse-Glimmer-1.5-30B`, `QB2-Node`)** | DFlash-2 미적용 단일 사용자: `43.4 tok/s` | Native 4-chip DFlash-2 + `CandidateSelector`: Python **`205.2 tok/s`** (`4.73x`), 32동시 **`792.3 tok/s`**, 1M 컨텍스트 + 0-DRAM CPU Vision | **4.73x** 단일 / **95/100** 실전 에이전트 파일럿 달성 (환각 0건) |
| **로컬 엔지니어링 메모리 (`Decision DB` + `LocalKnowledge`)** | 분산된 세션 로그·노트, 주기적 LLM 크론 구상 | 5대 라이프사이클 Hook + `RTX 4070` `BGE-M3`(1024d) + SQLite FTS5 하이브리드: **1,297 세션 -> 2,119건 정규화 의사결정**, `3,638` 벡터 임베딩 `5.08 s` | LLM 크론 호출 0회, 콘솔 팝업 0건(150초 관찰), 기각 대안 재제안 방지 |

---

## 2. 연대기 전체 흐름 (4개 시대, 2026-02 ~ 2026-12)

### Era 1 (2026-02 ~ 2026-07): 산업 현장 AI 뿌리, Hardware MCP, 결정론 우선 안전 아키텍처

#### 시대 배경 및 목표
산업용 바이오공정 PLC 제어, 실시간 데이터 연계, 디지털 트윈 시뮬레이션에 AI와 LLM 에이전트를 도입하면서, "AI가 물리 설비를 직접 건드려도 되는가"라는 현장 안전 경계와 도구화(MCP) 구조를 바닥부터 정립한 시기.

#### 핵심 기술 이정표
1. **자체 산업용 MCP 생태계 구축 (2026-03 ~ 2026-04)**
   - 공식 제어기 Help 문서 **19,287개 HTML 파일 (69,000+ 토픽, 133개 C API 헤더)**을 색인한 `br-help` MCP(6개 도구)와 실시간 변수 읽기/쓰기/트렌드/빌드용 `BnR-MCP-Server`(32개 도구), 벤더 독립형 `industrial-ai` 플랫폼(31개 도구, PLCopen 정적 리뷰 룰 C001-C040)을 구축.
   - 초기 `br-code-review`(4개)와 `br-doc-generator`(7개)를 별도 서버로 띄웠다가 도구 파편화를 겪고 `industrial-ai`로 통합 정리(2026-04-14).
2. **초기 온프레미스 LLM 서빙 출발 (`Spark-Node`, 2026-03 ~ 2026-04)**
   - `Spark-Node` (NVIDIA DGX Spark GB10, 128 GiB 통합 메모리, 1 PFLOP FP4)에 Ollama + ChromaDB 스택을 올려 `bge-m3`(1.5 GB)와 `qwen3.5:27b`(17 GB)로 로컬 RAG 및 코드 리뷰를 개시.
   - 2026-04-09 Ollama 통합 테스트(7/7 PASS): `gemma4:e4b` 평균 지연 `8.0 s` (연결성 `0.25 s`, 알람 분류 `11.93 s`), `gemma4:31B` 평균 지연 **`53.3 s`** -> 로컬 대형 모델의 응답 지연 한계를 처음 체감.
3. **2-Tier Safety & 6중 안전성 게이트 확립 (2026-04 ~ 2026-07)**
   - **삽질/교훈 1 (자율 제어 환상 폐기)**: 기술적으로는 AI 에이전트가 제어기 전 루프 설정값(SP)을 매초 덮어쓸 수 있었지만, 제약 바이오공정에서 모델 오판 1회가 배치 전체 폐기로 이어짐을 확인. **Full Setpoint Generation을 전면 배제**하고, 결정론적 실시간 제어·인터록은 `PLC-Target`이 독점하며 AI는 **Pure Advisory -> Bounded Supervisory Trim**만 수행하는 2-Tier Safety 원칙을 확정.
   - **삽질/교훈 2 (중복 게이트웨이 재발명 방지)**: 초기에는 `OPC-UA + 신규 AIGateway FB`를 새로 짜려 했으나, 기존 제어기 코드베이스에 이미 1 Hz UDP 스냅샷 + TCP JSON 커맨드 + 4단계 Authority 상태머신(`LOCAL/SERVICE/SCADA/AI`) + 비상정지(EMS)가 내장되어 있음을 분석으로 발견해 신규 FB 구상을 폐기하고 기존 안전 프로토콜을 재사용.
   - **삽질/교훈 3 (비결정적 Tool-loop / 임의 코드 실행 배제)**: 자율 에이전트 설계에서 LLM이 임의 Python 코드를 실행하는 Sandbox Agent나 경로가 매번 달라지는 Tool-loop Agent를 배제하고, **결정론 우선 Agent** (Local LLM은 자연어를 구조화된 `GoalSpec`으로만 변환, 실행 가능 여부와 범위 검증은 Python Policy Engine이 6중 게이트로 판정)를 채택. 승인 화면 CTA도 일반 `Approve` 대신 `Approve shadow` + `"no PLC command"` 상시 노출로 오작동 여지를 차단.
4. **대규모 공정 데이터 파이프라인 & 물리 시뮬레이션 (`ML-SelfLab`, 2026-06 ~ 2026-11)**
   - 64 GB / **40만 개 CSV** 배양 런 데이터를 웹에서 직접 읽으려던 시도가 성능 한계에 부딪혀, `Python ETL -> PostgreSQL/TimescaleDB 데이터마트 -> Grafana 시각화` 3단계 분리 아키텍처로 전환.
   - RL(강화학습)로 펌프를 직접 제어하는 대신 **5계층 구조**(Soft Sensor -> 장기 예측 -> **NMPC** -> JSON 정책 가드레일 -> PLC 실행)를 수립하고, RL은 terminal cost/배치 간 개선기로 한정.

---

### Era 2 (2026-08 ~ 2026-11): 통합 메모리의 벽, TTFT 착시 발견, Hook 기반 로컬 RAG & 하네스 통합

#### 시대 배경 및 목표
`Spark-Node`에서 실전 코딩용 27B~120B 모델을 굴리며 통합 메모리 대역폭과 추론 UX의 현실적 병목을 정면으로 맞닥뜨렸고, 동시에 폭증하는 AI 코딩 세션·규칙·스킬·지식을 "LLM 크론 없이" 결정론적 로컬 메모리 시스템으로 통합한 시기.

#### 핵심 삽질과 돌파구 (War Stories)
1. **DGX Spark 추론 속도 정체 & `Unsloth NVFP4 + vLLM MTP` 2.5x 돌파 (2026-08)**
   - **증상**: `Spark-Node`에서 `Qwen3.8-27B-NVFP4`를 SGLang(MTP OFF)으로 서빙하자 디코드가 **`12.165 tok/s`**에 묶여 실전 코딩 에이전트 체감이 둔화. 기존 32K 컨텍스트로는 대형 코드베이스 문맥도 부족.
   - **원인**: 통합 메모리 대역폭 제약을 받는 GB10 환경에서 단일 토큰 디코딩은 메모리 바운드이며, BF16 KV 캐시는 256K 확장 시 OOM 위험을 유발.
   - **해결**: `FP8 E4M3` KV 캐시(약 101만 토큰 KV 풀) + 256K 컨텍스트 + 32K 출력 하드캡으로 메모리 보호를 걸고, `Unsloth NVFP4` 체크포인트 + vLLM nightly **`MTP speculative tokens=5`**를 활성화.
   - **성과**: 디코드 속도 `12.165 -> 30.407 tok/s` (**2.50x** 향상), OpenCode 실전 E2E 연동 성공.
2. **표준 TTFT의 착시 발견 -> `Visible TTFT` 이중 측정 도입 (2026-08)**
   - **증상**: 벤치마크 지표상 첫 SSE 토큰 도착 시간(표준 TTFT)은 **`0.186 s`** (5회 평균 `0.297 s`)로 매우 쾌적해 보였지만, 실제 사용자는 4초 이상 빈 화면을 기다리는 괴리가 발생.
   - **원인**: Reasoning 모델이 사용자 출력 전에 내부 추론(`reasoning`) 토큰 94개를 먼저 생성하면서 첫 가시 텍스트가 **`4.245 s`** (평균 **`4.364 s`**)에야 출력됨.
   - **교훈**: 단일 프롬프트 반복 측정과 표준 TTFT 단독 기록을 금지하고, **표준 TTFT + Visible TTFT 이중 계측**을 표준 벤치마크 프로토콜로 고정.
3. **디스크 고갈과 비루트 운영 제약 우회 (`Spark-Node`, 2026-05 ~ 2026-06)**
   - `Nemotron-3-Super-120B-A12B-NVFP4`(86 GB), `Nemotron-3-Nano-30B-A3B-FP8`(31 GB), `Devstral-Small-2-24B`(25 GB) 병행 테스트 중 916 GB 디스크 중 840 GB가 차 여유 공간이 30 GB로 급감 -> 다운로드 중단 `.incomplete` 조각 11 GB와 미사용 HF 캐시 67 GB를 정리해 107 GB 확보.
   - `sudo` 없는 환경에서 전역 systemd 등록이 차단되자, user linger + 사용자 systemd 서비스로 원격 데스크톱 및 로컬 서비스 자동 기동 경로를 확립.
4. **LLM 크론 거부 -> 5대 라이프사이클 Hook 기반 결정론적 Local RAG (`LocalKnowledge`, 2026-10 ~ 2026-11)**
   - **증상/갈등**: 초기 설계는 4시간 주기 heartbeat LLM 예약 작업 + 원격 `Spark-Node` 임베딩을 제안했으나, 토큰 낭비와 비결정적 백그라운드 LLM 호출을 원천 거부. 또한 Windows에서 백그라운드 워커가 실행될 때마다 콘솔 창이 번쩍이며 작업 흐름을 방해하고, `knowledge_record` 요약문의 식별자 문자열이 민감정보 필터에 오탐되어 저장이 실패하는 문제가 발생.
   - **해결**:
     - 전역 5대 라이프사이클 Hook (`SessionStart`, `PostToolUse`, `Stop`, `SessionEnd`, `Interrupt`)이 변경 이벤트만 큐에 넣고, 단일 detached 워커가 30초 병합(coalescing) 후 증분 색인.
     - 임베딩은 원격 서버나 CPU 폴백을 금지하고 `Dev-Workstation` 로컬 **RTX 4070 Laptop 8 GB (`LM Studio` `BGE-M3` FP16, 1024-dim)** + SQLite FTS5 한국어 bigram + RRF 하이브리드 검색으로 고정.
     - Windows 자식 프로세스 창 숨김(`CREATE_NO_WINDOW`) 적용 후 150초 실측 관찰에서 **콘솔 팝업 0건**, 회귀 테스트 **34/34 PASS**. 요약문 정제 규칙으로 필터 오탐 제거.
5. **멀티 에이전트 하네스 단일화 & 컨텍스트 예산 복구 (2026-11)**
   - **증상**: Codex, Claude Code, Antigravity 간 규칙 파일이 중복 주입되고, 비활성 스킬 **147개**가 컨텍스트 예산을 잠식하며, C 드라이브에 임시 Git worktree 수십 개가 누적.
   - **해결**: 단일 마스터 `global-rules.md`에서 24 KB 한도 이내로 자동 동기화하는 스크립트(`sync_gemini_md.py`)와 `agy_hook_bridge.py` 구축, `include_only` 필터로 핵심 스킬 **24종**만 정선, 완료 후 임시 worktree 정리 의무화.
6. **3D 디지털 트윈 시뮬레이션 물리 결함 디버깅 (`SelfLab 3D`, 2026-11)**
   - **증상**: 3D 공정 시뮬레이션에서 냉장 보관 16슬롯 포화 후 3차 입고 시 첫 8개 시료가 반출 없이 증발하고, AMR 로봇이 장비를 관통하거나 수직으로 통통 튀어 오르는 비현실적 동작이 발생.
   - **원인**: 정적 바운딩 박스 검사만으로 통과 판정을 내렸고, Blender -> glTF 좌표 변환 `(x,y,z) -> (x,z,-y)` 및 평가된 삼각형 메시 교차 검증이 누락됨.
   - **해결**: AMR 수직 승강축을 금지하고 고정 마스트로 재설계(**20,743 프레임** 전체에서 차체·마스트 높이 변화 `0 mm`, AMR 최소 간격 `>= 1.35 m` 검증), 샘플링 포트를 실제 장비 외곽 지지대 위치로 현실화, 냉장 슬롯 입고 대기 큐 도입.

---

### Era 3 (2026-12-01 ~ 2026-12-14): 2-노드 AI 플랫폼, LiteLLM OSS 거버넌스, Tenstorrent QB2 베어메탈 1M 프리필 돌파

#### 시대 배경 및 목표
`QB2-Node` (Tenstorrent QuietBox 2: 2x Blackhole P300c = 4x Blackhole ASIC, 480 Tensix 코어, 128 GiB GDDR6, 400G 이더넷 링, Ryzen 7 9700X + 249 GiB DDR5)를 투입하면서, 단일 노드의 한계를 넘어 **2-노드 하이브리드 로컬 AI 플랫폼**을 완성하고, 공식 Python/TTNN 스택의 병목을 칩 내부 사이클 프로파일링으로 해부해 **베어메탈 RISC-V/Tensix 펌웨어 직접 수정** 영역으로 진입한 결정적 전환기.

#### 핵심 삽질과 돌파구 (War Stories)
1. **단일 노드 -> 2-노드 하이브리드 플랫폼 & LiteLLM 중앙 허브 진화 (2026-12-01 ~ 12-10)**
   - **1단계 (`local-ai-platform`, 12-01)**: `QB2-Node` 단독으로 Open WebUI + LiteLLM + Qdrant + CPU EmbeddingGemma 2 + Gemma 4 31B (`1/16/32` 유저 모드 스위칭, DFlash2 `~170 tok/s`)를 구성. 그러나 추론 모델 전환·리부팅 시 포털·RAG·게이트웨이까지 흔들리는 구조적 한계 노출.
   - **2단계 (`local-ai-platform-spark`, 12-06)**: **제어면/포털과 중량 추론 실리콘을 물리 분리**.
     - `Spark-Node` (상시 단일 진입점): Caddy, Open WebUI, LiteLLM `v1.112.2` OSS (`:4000`), Postgres, Qdrant, Tika, n8n 3.4.4 + 격리 Code Sandbox + SearXNG, `bge-m3` RAG (`:7997`), `GLM-OCR` (`:8020`, `max_num_seqs=4`), 이미지 생성 `Qwen-Image`/`Anima` (`:8040/:8041`, `_gpu_lock` 직렬 처리), 폴백 LLM (`spark-llm :8010`, Basalt NVFP4 64K / llama-server 32K).
     - `QB2-Node` (전용 장문·초대형 추론): 4x Blackhole P300c, 장애/전환 시 LiteLLM이 `spark-fallback`으로 자동 전환.
     - 자체 통합 운영 콘솔(`ai-ops-console`: React + FastAPI BFF + `qb2-agent`)을 개발해 4칩 텔레메트리, 프로파일 원클릭 전환, Hugging Face Hub 검색, Virtual Key 발급을 통합.
2. **LiteLLM `v1.112.2` OSS vs Enterprise 경계 소스 감사 & 3축 거버넌스 (2026-12-10)**
   - **삽질**: 초기에 부서별 팀이 모두 `all-proxy-models` 무제한 상태였고, 개인 `user_id` 없이 공용 키에 묶여 추적·차단이 불가했으며, 레거시 DB 모델 3종이 `/v1/models`에 혼입됨. 게다가 LiteLLM 문서만 보고 Enterprise 전용 기능(`Organizations`, `Team Admin`, `/key/regenerate`, `model_max_budget`)을 호출하면 403/400으로 차단됨.
   - **해결**: 실행 중인 컨테이너의 Python 소스를 직접 감사해 OSS 무료 지원 경계를 100% 판별하고, **7개 기능별 Access Groups** (`cap-chat-standard`, `cap-llm-pro`, `cap-llm-extreme`, `cap-ocr`, `cap-embedding`, `cap-image-fast`, `cap-image-hq`) + `allowed_routes` + `metadata` JSON + `max_parallel_requests` (QB2 4-레인 독점 및 Spark 이미지 `_gpu_lock` 스왑 스래싱 `22~31 s` 방지)로 3축 거버넌스를 무비용 OSS만으로 구현.
   - **부수 버그 돌파**: OpenCode `v2.4.5`에서 `auth.json`의 키가 custom provider에 적용되지 않는 버그를 확인 -> 키를 별도 파일로 분리하고 `{file:...}` 참조 문법으로 해결.
3. **비디오 생성(`MiniMax-H3`) 6단계 Arm A->I 물리 한계 튜닝 (2026-12-03, HF #1)**
   - **삽질 (문서화된 부정 실험)**: `Arm D1`(activation `bfloat8_b`)은 1.6 Tbps 패브릭에서 타입캐스트 오버헤드가 AllGather 절감보다 커 `+0.56 s` 역행; `Arm D2`(`trace_denoise=True`)는 31.83 GiB/chip 한계를 ~0.5 GB 초과해 DRAM OOM; `DiT SDPA LoFi`는 어텐션 PCC가 `0.79~0.93`으로 열화 -> 선형 matmul만 `LoFi`로 두고 SDPA는 `HiFi2` 유지.
   - **돌파구**: BFP8 DiT + Host-Fused Turbo LoRA(312 텐서) + 4모델 Co-Residency + Video VAE 36L ViT `bf8mix`(PSNR `41.24 dB`, PCC `0.99932`, `-20%`) + CCL ping-pong 캐시 정리(`+4.14 GB/chip` 회수) + 동적 아레나 상한(preamble `7.9 s -> 0.1 s`, `79x`).
   - **성과**: 5.2초 `1344x768` T2V 웜 `74.57 s -> 48.89 s` (공식 대비 `-37%`, `1.58x`), 콜드 `105.49 s -> 48.98 s` (`2.15x`), 부팅 `578 s -> 101.3 s` (`5.7x`), 디스크 `115 GB -> 75.7 GB`, 단일 샷 `10.14 s` 및 체인드 `ref2va` **`30.79 s` (`739f`, `5.9x`)** Zero-OOM 달성.
4. **vLLM + 커스텀 C++ Tensix 커널 & 한자 혼입 차단 (`Qwen4-35B-A3B`, 2026-12-04 ~ 12-05, HF #2~#3)**
   - **돌파구 1 (vLLM 0.31.0 + `ttnn.generic_op`)**: 30개 Gated DeltaNet 레이어를 110코어 1-launch 멀티헤드 루프 C++ 커널로 작성(`B=1: 3.8x`, `B=32: 4.2x`, `PCC=1.000000`, `B=32` 디코드 `759.4 tok/s`), BFP8 Paged KV(`2.1M` 토큰 풀 in `10.65 GiB/chip`), Block-128 QSA Sparse Indexer로 `100 tok (32.14 tok/s) -> 65K tok (32.28 tok/s)` **컨텍스트 길이 무관 등속 추론** 달성. 1M 단독 스펙 디코드 피크 **`213.94 tok/s`** (`50%` 깊이 `HYPERION-1M-8834-ZENITH` Needle PASS).
   - **돌파구 2 (FP8 로더 + CJK 쉴드)**: `[128, 128]` 블록 단위 FP8 온더플라이 디퀀트로 체크포인트 용량을 `113.6 GB -> 60.2 GB`로 절반 축소(`cos=0.99963`, `96/96` BF16 greedy 일치). 한국어 추론 도중 간체자/한자가 튀어나오는 고질병을 해결하기 위해 `tiktoken.model`의 한자 토큰 **55,328개**에 `-1e4` 페널티를 주는 **Host-Sampler CJK Shield (`QWEN_BLOCK_CJK=1`)** 개발(96/96 JSON 정확도 무손상).
5. **실리콘 X-Ray 해부: 베어메탈 `tt-lab` 1M 프리필 `228.99 s -> 63.09 s (극한 58.35 s)` / 캐시 `3.39 s` (2026-12-12, HF #4)**
   - **배경**: Python/`ttnn` 스택의 1M 콜드 프리필은 **`497.60 s`**, 단일 C++ 베어메탈 `tt-lab`으로 옮겨도 Default `228.99 s`, `--fast` `166.45 s`가 걸림.
   - **실리콘 X-Ray 발견 (통념 파괴)**: `brisc_q4_pf.cpp` 펌웨어에 QSA 5개 서브스테이지 + 인덱서 4개 사이클 타이머(`dram_mcast`, `fpu_mm`, `cpu_filt`, `sync_bar`)를 직접 심어 1,048,000 토큰을 계측한 결과, **DRAM 멀티캐스트는 `2.68 s`, FPU 행렬곱은 `10.63 s`에 불과했고, 무려 `43.85 s`가 순수 배리어 대기(`sync_bar`)로 증발**하고 있었음.
   - **진짜 근본 원인 (480-스레드 Jensen 불평등 직렬화)**: 칩당 120코어 x 4개 RV32 CPU(480 스레드)가 후보 버퍼 1,024개가 찰 때마다 `quickselect(1024)`(~90 us)를 호출. 개별 확률 $p$가 낮아도 매 32-스트립 슬랩마다 동기화하면 어느 한 스레드가 스파이크를 일으킬 확률이 $1 - (1-p)^{480} \approx 100\%$가 되어 **65만 회 슬랩마다 최악 지연이 누적**. 여기에 ReLU 후 `0.0f` 점수가 역순 스캔에서 매번 `quickselect`를 촉발하고, DFlash2 tap 링 덮어쓰기에 `2.52 s`가 낭비됨.
   - **5단계 직교 최적화**:
     1. **SFPU `strip_max` 스킵 + 512 Binary Min-Heap + 56-스트립 슬랩**: 1M 기준 `89.6%+` 스트립을 3명령어 루프로 스킵, `0.0f` 삽입 제거, `sync_bar`를 **`43.85 s -> 2.57 s` (`17.1x` 감소)**, 1M TTFT `166.45 s -> 108.62 s` (100% 비트 일치 Top-512).
     2. **청크 `4,096 -> 7,680` 확장**: `4,096`(256 qb4/칩)에서는 16코어가 3배치, 104코어가 2배치를 맡는 1.5배 불균형(`-28.9%` 효율 손실) 발생 -> `7,680`(480 qb4/칩)으로 확장해 120코어 x 4배치 **100% 균등 분배**, 총 청크 수 `256 -> 137` (`-46.5%`). 또한 작은 TRISC I-cache 특성상 `-O2`(`11.98 s`)보다 `-Os`(`9.41 s`)가 `2.5 s` 더 빠름을 실측 확인 -> `102.56 s`.
     3. **DVFS 클럭 스윕 (`1,300 MHz` 안정점, 이후 `1,325 MHz`)**: `1,350 MHz` uncapped는 120코어 FPU 순간 전력 강하로 보드 hang 발생. `--pf-aiclk 1300`은 1M 3회 연속(314만 토큰) 최고 `49.8 °C` 무스로틀링 안정 동작 -> Exact `85.96 s` (`88.75 s` HiFi2). 후속 `112-strip big_slab` + `1,325 MHz`(`47.9 °C`) + NOC0/NOC1 더블버퍼 파이프라이닝으로 **`58.35 s` (`17,960 tok/s`)**까지 추가 돌파.
     4. **`--pf-idx-blk4` 쿼리 코얼레싱**: 4토큰 블록 키 대칭성 활용 -> `qsa_idx 20.95 -> 8.23 s`, `qsa_flash 19.15 -> 8.84 s`, 1M TTFT **`63.09 s` (`16,732 tok/s`)**, 1M Needle 3/3 + GSM8K `195/200 (97.5%)` 통과.
     5. **Host 256 GB DDR5 + NVMe 프리픽스 캐시 (`Q4PrefixCache`)**: BAR0 MMIO 읽기가 8바이트 비게시 직렬화로 `67 MB/s` (`11.31 GiB` 저장에 **`171.5 s`**)에 막힘 -> `TENSTORRENT_IOCTL_PIN_PAGES` 64 MiB 핀드 버퍼 + 8채널 디바이스 주도 `TT_PF_OP_DMA_OUT` 커널 구현으로 저장 시간 **`171.5 s -> 3.80 s` (`45x`)**, 4칩 병렬 업로드(`~17.6 GB/s`) + 온디바이스 `EXPORT_QSA`로 교차 문서 1M 복원 **`3.39 s` (RAM) / `6.35 s` (서버 재시작 후 NVMe)** 달성. 비동기 NVMe 라이터로 저장 시 `1.53 s` 디스크 스톨도 제거.
6. **이종 아키텍처 확장: Intel Lunar Lake NPU 4000 (`onw`) & Lossless BF16 병합 (2026-12-12 ~ 12-13, HF #5~#6)**
   - **Intel NPU 4000 (`HF #5`, 53 dl)**: `ryugyosoft/Qwen4-35B-A3B-nf4-onw`의 Hadamard 회전 NF4 / 회전 비대칭 INT4 / INT8 포맷 내부에 `SC117` Rank-2 Abliteration(`L8-L33`, **6,708개 행렬**)과 `LPFchan` Rank-37 다국어 수정 LoRA를 정밀 병합. GGUF `[2,16,128]` -> HF/onw `[16,2,128]` DeltaNet V-헤드 역치환을 수학적으로 보정해 아웃라이어 `0`, 최대 로짓 오차 `0.00072`, 한국어 한자/깨진 문자 `0` 검증. Windows 11 WDDM의 NPU 핀 메모리 50% 상한(`ZE_RESULT_ERROR_DEVICE_LOST`)을 `ONW_EXPERT_GB=11`로 회피.
   - **Lossless BF16 (`HF #6`)**: 3-bit/4-bit 이중 양자화 손실을 없애기 위해 공식 BF16에 FP16 LoRA를 FP32 단일 라운딩으로 병합하고, 0-MiB GDDR6 CPU Vision 사이드카(27L ViT, 3D M-RoPE)를 결합해 1M 컨텍스트를 `2,600 / 4,080 MiB/ch`에 안착.
7. **실운영 방어선 구축: `Thinking Guard`, `qb2-vm-bridge`, 비상 프록시 (2026-12-13 ~ 12-14)**
   - 추론 모델이 사고 토큰을 무한 루프로 생성하며 슬롯을 점유하는 현상을 막기 위해 **`Thinking Guard`** (`reasoning_budget_tokens=4096` + `thinking_loop_detect=true`) 기본 적용.
   - 격리 KVM 자율 에이전트 VM을 연결하는 경량 asyncio TCP 브리지(`qb2-vm-bridge`, `:9200/:6080`)를 구축하되, `Batch=2 x 512K` 구성에서 **Slot 0은 일반 서빙에 무조건 보장하고 VM 트래픽은 Slot 1로 상한 격리**.
   - `Spark-Node` 점검 시에도 추론 중단이 없도록 Windows 로컬 비상 LiteLLM 프록시(`temp-litellm-pc`)를 마련.

---

### Era 4 (2026-12-15 ~ 2026-12-24): 통합 Decision DB, 로컬 에이전트 95/100 파일럿, 748.5B DeepSeek-V4.1-Flash Virtual 1-GPU TP=4 대서사시

#### 시대 배경 및 목표
구축한 로컬 AI 인프라로 자신의 10개월치 엔지니어링 의사결정 2,119건을 자동 정제해 메모리로 환류(자가 증폭 루프)하고, 30B 멀티모달 모델의 실전 코딩 에이전트 점수를 검증한 뒤, **4x Blackhole 128 GiB GDDR6 안에 748.5B 초거대 MoE 모델(`DeepSeek-V4.1-Flash-1214`)의 15,744개 전문가를 100% 상주시켜 `116.66 avg / 153.43 peak tok/s` + 256K 컨텍스트 + 0-VRAM Vision**을 달성한 정점기.

#### 핵심 삽질과 돌파구 (War Stories)
1. **로컬 플릿 자가 증폭: Unified Archive & Decision DB (`claude-decision-db`, 2026-12-20)**
   - 10개월간(`2026-02-26 ~ 2026-12-19`) 축적된 **1,297개 메인 세션**(Claude Code 169, Cowork 19, Codex 1,109; 서브에이전트 2,328건 중복 제외), **222개 메모리/노트**, **85개 설정 인벤토리**를 로컬 SQLite + FTS5 + BGE-M3(`dim=1024`) DB로 통합.
   - **핵심 의의**: 의사결정 추출의 **85.5%** (`codex-llm-qb2` 676건 + `codex-llm-spark` 644건 + `llm-qb2` 470건 + `llm-spark` 21건)를 외부 유료 API가 아닌 **직접 구축한 `QB2-Node` + `Spark-Node` 로컬 플릿으로 수행**. `RTX 4070` `BGE-M3`로 `3,638`개 벡터를 **`5.08 s`** 만에 임베딩하고, 코사인 `>= 0.92` 자동 병합(-23건) + `[0.78, 0.92)` 344쌍 LLM 시계열 감사(중복 -79건, `SUPERSEDES` 44건)를 거쳐 **2,119건의 정규화 의사결정** 확정(비밀정보 스캔 0건). `SessionStart` 훅으로 매 세션 시작 시 핵심 결정을 자동 주입.
2. **30B 멀티모달 포팅 & 로컬 에이전트 실전 파일럿 `95 / 100` (`Muse-Glimmer-1.5-30B`, 2026-12-20 ~ 12-21, HF #7)**
   - **포팅 돌파구**: 4x Blackhole 네이티브 DFlash-2 5레이어 드래프터(`~0.66 GB/chip`) + Pairwise `CandidateSelector` + `output_multiplier(0.1961)` & `tanh(20.0)` softcap 정확한 호스트 역변환으로 **100% 수학적 무손실** 스펙 디코딩 달성: Python greedy **`43.4 -> 205.2 tok/s` (`4.73x`)**, 32동시 **`792.3 tok/s`**, 1M KV 풀(`14.86 GB/chip`), 50레이어 ViT-G/14 CPU 오프로드(`0.00 GB/chip` DRAM, 이미지+비디오 지원). 또한 `fast/think` 전환 시 시스템 프롬프트를 건드리지 않고 생성 끝단(tail)만 프리필해 **vLLM Automatic Prefix Caching(APC) 100% 보존**.
   - **실전 파일럿 삽질 & 결과 (4과제, 클라우드 기준 100점 대비)**:
     - 자동 정규식 채점기는 최초 `60/100`을 매겼으나, 원시 JSON 트레이스를 전수 감사한 결과 OpenCode `v2.5.0`이 MCP 호출을 `execute` 코드 모드 래퍼(`tools.asx.*`, `tools.local_knowledge.decision_search(...)`)로 감싸 실행해 정규식이 오탐한 것임을 규명 -> **정밀 실측 `95 / 100`** (`482.97 s`, 도구 호출 47회, 인용 `decision_id` **9/9 실존, 환각 0건**, 실제 코드 수정 과제에서 격리 사본 3파일만 정확 수정 후 **`unittest` 100/100 통과**).
     - 동시에 실전 한계 3종도 명확히 계측: (a) `think` 변형은 탐색 루프 과다로 240초 타임아웃, (b) `qb2-qwen4` 장애 시 `Spark-Node` 폴백에서 `prompt 67,231 > 65,536` 컨텍스트 초과 실패, (c) 도구 스키마 인자 없는 1차 시험 호출로 턴 증가.
3. **클라이맥스: 748.5B `DeepSeek-V4.1-Flash-1214` on 4x Blackhole: `3.49 -> 116.66 avg / 153.43 peak tok/s` 48시간 베어메탈 대서사시 (2026-12-23 ~ 12-24, HF #8)**
   748.5B 파라미터(15,360 메인 전문가 + 384 DSpark-3 드래프터 전문가 = 총 **15,744개 전문가**, `IQ1_M` 114.2 GiB + `Engram-IQ4_NL` 103 GiB + `DSpark-3 MXFP4` 8.0 GiB + `mmproj-Q8_0` 494 MiB)를 4x Blackhole(128 GiB GDDR6) + Ryzen 7 9700X에 얹기까지의 단계별 실리콘 사투 기록:

   | 단계 | 아키텍처 / 실험 | 실측 성능 | 발견한 병목 / 기각 사유 |
   |---|---|---|---|
   | **0. CPU 기준선** | 순수 Ryzen 7 9700X AVX-512 | **`3.49 tok/s`** | DDR5 메모리 대역폭 한계 |
   | **실패 A (SW Dequant)** | BRISC 소프트웨어 TCM-LUT `BH-IQ3` (3.75 bpw) | `19.8 GB/s` raw (`84.6 GB/s` eff BF16) | 하드웨어 네이티브 `BFP4_b`(`1,325 GB/s`, **15.6x**) 및 `BFP2_b`(`2,469 GB/s`, **29.0x**, 4칩 `9.87 TB/s`)에 참패 -> HW 네이티브 포맷으로 선회 |
   | **실패 B (동적 승격 + 스핀 경합)** | `BH_DS4_ACCEL=1` 동적 BAR4 업로드 + active spin 72스레드 | **`0.92 ~ 3.36 tok/s`** (CPU보다 느림!) | 15,360 전문가 콜드 미스마다 `18 ms` BAR4 업로드 스톨 + 8코어에서 libgomp 72스레드 스핀 스래싱 |
   | **1. Hybrid Split (`ACCEL=2`)** | 40L Dense + LM Head(`129280x5120`) 4칩 BFP8_b + Sparse CPU AVX-512 + Passive OMP | **`6.08 ~ 6.25 tok/s`** (`+79%`) | LM Head 5.8x 가속 성공, 그러나 희소 전문가 CPU 레인이 6.25 tok/s 천장 형성 |
   | **2. Stage 1+2 Preloaded Pool + DSpark-3** | `BFP4_b` Dense + 10,771 전문가 `BFP2_b` 사전 적재(`68.4%`) + DSpark-3 드래프터 + 111 GB NVMe 캐시(`62 s` 부팅) | **`12.93 avg / 14.67 peak tok/s`** (Python `16.03 tok/s`) | 균일 `BH_VRAM_GIB=27` 시 칩 1~3에서 560+ 전문가 넘침 -> **`10.74 s` 직렬 `win_cpu` 스톨** 발생! 칩별 비대칭 `27.3, 24.4, 24.3, 24.4 GiB`(`2,812` 슬롯/칩)로 `win_cpu = 0 ms` 해결 |
   | **3. Stage 3A Two-Tier 100% GDDR6 (PP=4)** | HOT `BFP2_b` (`2,978`, `55.4 us`) + 4-코어 RISC-V COLD **`BH-TQ1_75`** (`1.75 bpw`, `12,766`, `161.6 us`) = **15,744/15,744 (100% GDDR6, CPU 전문가 0%)** + DSpark Chip 0 융합 (`cpu_mv 2,524 ms -> 3.0 ms`) | **`14.85 avg / 18.03 peak tok/s`** (7/7 프롬프트 완승) | 100% GDDR6 상주 달성했으나 **PP=4 파이프라인 직렬 병목**으로 `1K TTFT = 143 s` & 디코드 `14.85 tok/s` 천장. 단일 코어 BRISC `603 us` 및 네이티브 `IQ1_S` 스칼라 `689 us`는 기각 |
   | **4. Virtual 1-GPU 대칭 TP=4 (`M7.2`, Wave 4C)** | 4칩을 단일 가상 GPU 대칭 TP=4로 재설계 (`strata-dsv41-tp4` + `M7.2`: 480타일 NCRISC, 2D NoC0 mcast, K-split 5T3S, 36타일 분산 SFPU SwiGLU, `DN_STEAL`, `OUT_BF16`, Level-2 Attn/MoE 핑퐁 오버랩, 16-CPU 분리 피닝) | **`85.10 avg / 112.47 peak tok/s`**, `1K TTFT = 4.85 s` (`4K=13.86 s`, `8K=22.11 s`) | PP=4 대비 **디코드 5.73x, 1K TTFT 29.5x 폭증**. `--experts 4`는 `80.12 tok/s`에도 한국어가 중국어로 드리프트(`hangul=0`)하여 기각 -> `--experts 6` 고수. ERISC 400G AllReduce는 PCIe+AVX-512 AllReduce가 `11.3 ms(0.2%)`임을 계측해 불필요 판정 |
   | **5. M8.2-v3 + Wave 5B Champion (2026-12-24 최종)** | `M8d-v2` 896 KiB 3-Placement 스트리밍 Dense 콜백(`bh_prefill -33.8%`), L3-hot 융합 `wo_a -> BF16 -> wo_b`, `IntervalSet` O(log M) 캐시 무효화(`+32%` 디코드, 63K 노드 스캔 제거), **256K 컨텍스트 + 슬롯 파킹(`0.24~0.27 s`)**, **0-VRAM 피닝 CPU Vision(`1.85 s` TTFT)** | **`116.66 avg / 153.43 peak tok/s`** (LiteLLM **`119.54 / 157.40 tok/s`**), `1K TTFT = 3.59 s`, `256K` Needle **7/7 PASS**, `0/480` canary, `28/28` E2E PASS | `BH_DEC_OVERLAP=1` 활성 스핀 오버랩은 Ryzen 9700X SMT 형제 코어 경합으로 **`119.4 -> 66.1 tok/s` 역행**해 기각. `wo_b` K-split은 `5.5 ms -> 10.1 ms` PCIe 바운스로 기각. GPU 상주 Vision은 100% 전문가 상주 깨뜨려 기각 |

   **DeepSeek-V4.1-Flash-1214 (M8.2-v3 + Wave 5B, 256K) 컨텍스트별 실측 스케일링**:
   - `1K`: TTFT `3.59 s` (`285.2 tok/s` prefill)
   - `4K`: TTFT `11.43 s` (`358.4 tok/s` prefill) -> 멀티턴 슬롯 히트 **`0.27 s`**, 교차 대화 슬롯 복원 **`0.24 s`**
   - `8K`: TTFT `18.39 s` (`442.0 tok/s` prefill)
   - `32K`: TTFT `61.77 s` (`530.5 tok/s` prefill, `85.65 tok/s` decode)
   - `64K`: TTFT `125.46 s` (`522.4 tok/s` prefill, `82.14 tok/s` decode, 슬롯 `0.07 GB`)
   - `128K`: TTFT `273.27 s` (`479.6 tok/s` prefill, `76.63 tok/s` decode, 슬롯 `0.13 GB`)
   - `256K`: TTFT `636.65 s` (`411.7 tok/s` prefill, **`62.99 tok/s` decode**, 슬롯 `0.25 GB`, 잔여 호스트 RAM `101.86 GiB`, swap `0.01 GiB`, 7/7 Needle PASS)
   - 0-VRAM 피닝 CPU Vision (`672x378`, OCR+도형 인식): ViT 인코드 `1,021 ms`, TTFT **`1.85 s`**, GDDR6 소비 **`0 MiB`**, 텍스트 전용 회귀 0%.

4. **실전 자율 코딩 벤치마크 (`Behchmark`, 2026-12-09 ~ 12-25)**
   단순 `tok/s` 숫자를 넘어 로컬 모델이 실제 복잡한 소프트웨어를 0->1로 완주하는지 검증한 4개 엔드투엔드 코딩 프로젝트:
   - **`racing-game` (2026-12-09)**: `Qwen4` 기반 Three.js r187 + Vite 3D 레이싱 게임 (1.7 km 절차적 트랙, 3대 AI 라이벌, 드리프트 물리, 추격/콕핏 카메라).
   - **`roguelike` (2026-12-21)**: 무의존성 2D 절차적 던전 로그라이크 (시드 던전, 시야/전장의 안개, 보스, `node --test` 스위트).
   - **`slash-goal` (2026-12-24, `litellm/qb2-deepseek-v4.1-flash`)**: 무의존성 1280x720 Canvas 2D 아케이드 게임 (결정론 물리 엔진 분리, Web Audio 신시사이저, `window.__GOAL_GAME__` 실시간 텔레메트리, 단위 테스트 **16/16 PASS**).
   - **`voxel-sandbox` (2026-12-24 ~ 12-25, `litellm/qb2-deepseek-v4.1-flash`)**: Three.js + Vite 마인크래프트형 3D 복셀 샌드박스 (`64x48x64` 시드 `1337` 월드, 절차적 Canvas 픽셀 아틀라스, 인접 면 컬링으로 206 청크 / 19,371 가시 면 / 38,742 삼각형 생성, DDA 레이캐스트, AABB 충돌, 낮/밤/비행/파괴·배치, 단위 테스트 **5/5 PASS** + 브라우저 런타임 에러 0건).

---

## 3. 검증된 공개 Hugging Face 포트폴리오 (전체 8개 저장소)

모든 저장소는 비인증 공개 Hugging Face REST API(`https://huggingface.co/api/models?author=yunsooJ`)로 `private=False` 공개 접근성을 직접 검증함 (Datasets 0, Spaces 0, Models 8, 라이선스 전원 Apache-2.0, 가중치 미재배포 원칙 준수).

- **공개 프로필**: `https://huggingface.co/yunsooJ`

| # | 공개 저장소 & URL | 공개일 (UTC) | 타깃 하드웨어 / 런타임 | 기술적 역할 & 핵심 실측 지표 |
|---|---|---|---|---|
| 1 | [`yunsooJ/minimax-h3-tenstorrent-qb2-opt`](https://huggingface.co/yunsooJ/minimax-h3-tenstorrent-qb2-opt) | 2026-12-03 | QB2 (4x Blackhole P300c) / `tt-metal` + `tt-dit` | 비디오 생성(`MiniMax-H3`) Arm I 물리 한계 튜닝 (다운로드 36). 5.2s 768p 웜 `74.57 -> 48.89 s` (`1.58x`), 콜드 `2.15x`, 부팅 `5.7x`, CCL 누수 `+4.14 GB/chip` 회수로 체인드 최대 `30.79 s` (`5.9x`) Zero-OOM. |
| 2 | [`yunsooJ/qwen4-35b-a3b-tenstorrent-qb2`](https://huggingface.co/yunsooJ/qwen4-35b-a3b-tenstorrent-qb2) | 2026-12-04 | QB2 (4x Blackhole P300c) / `vLLM 0.31.0` + `ttnn.generic_op` | 네이티브 vLLM 연속 배치(`max_num_seqs=32`, 1M 컨텍스트) + 커스텀 C++ Tensix GDN 커널(`3.8~4.2x`, `B=32: 759.4 tok/s`), BFP8 Paged KV(`2.1M` 토큰), QSA 희소 인덱서(`65K` 등속 `32.28 tok/s`), 1M 스펙 디코드 피크 `213.94 tok/s`. |
| 3 | [`yunsooJ/Qwen4-35B-A3B-FP8`](https://huggingface.co/yunsooJ/Qwen4-35B-A3B-FP8) | 2026-12-05 | QB2 (4x Blackhole P300c) / `tt-model` v5.1 | `[128,128]` 블록 FP8 온더플라이 로더(`60.2 GB` vs BF16 `113.6 GB`, `96/96` 패리티), 23개 융합 Tensix C++ 커널, MTP-4 `104.5 tok/s` 코딩(`121.2` JSON), 한자 55,328토큰 차단 CJK Shield(`QWEN_BLOCK_CJK=1`). |
| 4 | [`yunsooJ/Qwen4-35B-A3B-SC117-GSQ-RCO-QB2`](https://huggingface.co/yunsooJ/Qwen4-35B-A3B-SC117-GSQ-RCO-QB2) | 2026-12-12 | QB2 (4x Blackhole P300c) / 베어메탈 `tt-lab` (`tt-model` v5.1) | 1M 극한 프리필(`228.99 -> 58.35 s`, `17,960 tok/s`), `448.2 avg / 668.8 peak tok/s` GSM8K, 멀티유저 기아방지 프리픽스 캐시(45x PCIe DMA, RAM `3.39 s`), 0-MiB GDDR6 CPU Vision(3D M-RoPE), `Batch=2 x 1M` 옵션. |
| 5 | [`yunsooJ/Qwen4-35B-A3B-abliterated-multilingual-nf4-onw`](https://huggingface.co/yunsooJ/Qwen4-35B-A3B-abliterated-multilingual-nf4-onw) | 2026-12-12 | Intel Lunar Lake NPU 4000+ / `OpenVINO (onw)` | 노트북 NPU 이종 아키텍처 확장 (다운로드 53). Hadamard 회전 NF4/INT4/INT8 + GGUF->HF V-헤드 역치환으로 6,708개 텐서 정밀 LoRA 병합(아웃라이어 0, 한자 혼입 0), 128K + Vision, WDDM 50% 제약 회피(`ONW_EXPERT_GB=11`). |
| 6 | [`yunsooJ/Qwen4-35B-A3B-SC117-BF16-F3-QB2`](https://huggingface.co/yunsooJ/Qwen4-35B-A3B-SC117-BF16-F3-QB2) | 2026-12-13 | QB2 (4x Blackhole P300c) / 베어메탈 `tt-lab` (`tt-model` v5.1) | 3/4-bit 이중 양자화를 배제한 무손실 BF16 + FP16 LoRA 단일 라운딩 병합(`F3` BF16 Router/LM-Head + HiFi2 BFP8C + 4-offset BFP4C), 1M 컨텍스트 `2,600 / 4,080 MiB/ch`, 6개 프로파일 + 0-MiB CPU Vision. |
| 7 | [`yunsooJ/muse-glimmer-1.5-30b-tenstorrent-uncensored-qb2`](https://huggingface.co/yunsooJ/muse-glimmer-1.5-30b-tenstorrent-uncensored-qb2) | 2026-12-21 | QB2 (4x Blackhole P300c) / `vLLM` + `tt-metal` 오버레이 | 30B 멀티모달(이미지+네이티브 비디오 50L ViT-G/14 CPU 오프로드, 0-DRAM) + 1M KV + 무손실 4칩 DFlash-2 + `CandidateSelector` (`43.4 -> 205.2 tok/s` `4.73x`, 32동시 `792.3 tok/s`) + APC 보존 tail `fast/think` 라우터. 실전 에이전트 `95/100`. |
| 8 | [`yunsooJ/DeepSeek-V4.1-Flash-1214-GSQ-RCO-QB2`](https://huggingface.co/yunsooJ/DeepSeek-V4.1-Flash-1214-GSQ-RCO-QB2) | 2026-12-24 | QB2 (4x Blackhole P300c) / 자체 베어메탈 `bh-gsq-tp4` + `Strata` (`tt-model` v5.1) | 플래그십 748.5B MoE Virtual 1-GPU 대칭 TP=4 (`M8.2-v3/M8d-v2` + `Wave 5B`). 15,744/15,744 전문가 100% GDDR6(HOT `BFP2_b` 2,828 + COLD `BH-TQ1_75` 12,916), **`116.66 avg / 153.43 peak tok/s`**, 256K 7/7 Needle PASS, `0.24 s` 슬롯 복원, 0-VRAM CPU Vision(`1.85 s`). |

---

## 4. 시각화 차트용 검증 데이터셋 (Chart-Ready Datasets for `@visuals` & `@builder`)

### Dataset A: `DeepSeek-V4.1-Flash-1214` (748.5B) QB2 최적화 진화 (`chart_trial_breakthrough.svg`)
- `Spin Contention Fail (72t)`: `0.92` tok/s (실패/병목)
- `CPU Baseline (Zen 5)`: `3.49` tok/s (기준선)
- `Hybrid Split (Dense BH + Sparse CPU)`: `6.25` tok/s (`1.79x`)
- `Stage 1+2 (68.4% BFP2_b + DSpark-3)`: `12.93` avg / `14.67` peak tok/s (`3.70x`)
- `Stage 3A (100% GDDR6 PP=4)`: `14.85` avg / `18.03` peak tok/s (`4.26x`, 1K TTFT `143 s`)
- `Virtual 1-GPU TP=4 (M7.2 Wave 4C)`: `85.10` avg / `112.47` peak tok/s (`24.38x`, 1K TTFT `4.85 s`)
- `TP=4 M8.2-v3 + Wave 5B (256K + Vision)`: `116.66` avg / `153.43` peak tok/s (`33.43x`, LiteLLM `119.54 / 157.40`, 1K TTFT `3.59 s`)

### Dataset B: `Qwen4-35B-A3B` 1M 컨텍스트 프리필 단계별 TTFT 단축 (`chart_context_throughput.svg`)
- `tt-metal / ttnn (rc5)`: `497.60` s (`~2,106` tok/s)
- `tt-lab Default (F3, 2048, 1100 MHz)`: `228.99` s (`4,586` tok/s)
- `tt-lab --fast (F5, 4096, 1100 MHz)`: `166.45` s (`6,313` tok/s, `qsa_idx=82.13 s`)
- `Step 3A (smax + Zero/Tap-Skip)`: `152.67` s (`6,885` tok/s)
- `Step 3B (512 Min-Heap + slab56)`: `108.62` s (`9,688` tok/s, `sync_bar 43.85 -> 2.57 s`)
- `Step 3C (chunk=7680 100% 균등)`: `102.56` s (`10,264` tok/s)
- `Step 4A (Exact LoFi, 1300 MHz)`: `85.96` s (`12,255` tok/s)
- `Step 4B (Ultra-Fast blk4, 1300 MHz)`: `63.09` s (`16,732` tok/s, `3.63x`)
- `HF v5.1 Extreme (112-slab, 1325 MHz)`: `58.35` s (`17,960` tok/s, `3.92x`)
- `NVMe Prefix Cache HIT (재시작 후)`: `6.35` s (`173,969` tok/s 유효)
- `Host RAM Prefix Cache HIT (교차 문서)`: `3.39` s (`341,107` tok/s 유효, 서버 `3.07 s`)

### Dataset C: 2-노드 AI 플릿 & Hook 기반 지식 메모리 토폴로지 (`chart_fleet_topology.svg`)
- **클라이언트 계층**: Open WebUI (웹 포털), OpenCode / IDE / SDK, n8n 자동화 + 격리 Code Sandbox + SearXNG, Ephemeral KVM VM (`qb2-vm-bridge` -> Slot 1 격리)
- **중앙 게이트웨이 & 제어면 (`Spark-Node`, NVIDIA DGX Spark GB10, 128 GiB Unified)**:
  - `LiteLLM v1.112.2 OSS` (3축 거버넌스: 7 Access Groups / Teams / 최소권한 Virtual Keys, QB2 장애 시 자동 폴백)
  - `Ops Console` (텔레메트리, 모델 전환, 키 관리)
  - 로컬 GPU 서비스: `spark-fallback` LLM (64K NVFP4), `bge-m3` RAG, `GLM-OCR`, 직렬 `_gpu_lock` `Qwen-Image`/`Anima`, `Qdrant` + `Postgres` + `Tika`
- **전용 중량 추론 실리콘 (`QB2-Node`, 4x Blackhole P300c, 480 Tensix / 2,400 RISC-V, 128 GiB GDDR6, 249 GiB DDR5)**:
  - `DeepSeek-V4.1-Flash` 748.5B TP=4 (`116.66 tok/s`, 256K, 0-VRAM CPU Vision, Slot-Parking)
  - `Qwen4-35B-A3B` 베어메탈 `tt-lab` (`58.35 s` 1M 콜드 / `3.39 s` RAM 캐시, `448 tok/s` 디코드)
  - `Muse-Glimmer-1.5-30B` 멀티모달 (`205.2 tok/s` DFlash-2, 1M) / `MiniMax-H3` 비디오 (`48.89 s`)
- **로컬 워크스테이션 지식 메모리 (`Dev-Workstation`, RTX 4070 8 GB + `NPU-Laptop` Lunar Lake NPU 4000)**:
  - 5대 라이프사이클 Hook (`SessionStart`, `PostToolUse`, `Stop`, `SessionEnd`, `Interrupt`) -> 30초 병합 워커 -> `BGE-M3` (1024-dim) + SQLite FTS5 (`2,119` 정규화 의사결정, `LocalKnowledge` MCP) -> `SessionStart` 자동 주입

---

## 5. GitHub 퍼블리싱 준비 상태 점검 (Read-Only Audit)

- **확인된 공개 GitHub 핸들**: `controlguy-ys` (로컬 활성 오픈소스 저장소 원격에서 확인).
- **GitHub CLI (`gh`)**: 미설치 (`gh not installed`).
- **SSH 인증**: GitHub SSH 접속 시 `Permission denied (publickey)` (GitHub용 SSH 키 미등록).
- **HTTPS 인증 (`credential.helper = manager`)**: Windows Credential Manager(GCM)에 GitHub HTTPS 자격증명 엔트리 존재 -> **기존/생성된 HTTPS 원격 저장소에 대한 `git push` 가능**. 단, 신규 GitHub 저장소 생성 및 GitHub Pages 활성화는 GitHub 웹 UI, GitHub REST API, 또는 `gh` 설치/로그인 중 하나가 필요.
- **필수 커밋 전 조치 (CRITICAL)**: 전역 Git 설정에 사내 이메일과 실명이 등록되어 있으므로, `ai-journey-chronicle` 저장소 초기화 시 반드시 **로컬 저장소 전용 비식별 Git 작성자** (`git config user.name` / `git config user.email`, 예: `controlguy-ys` 및 GitHub noreply 주소)를 먼저 설정한 뒤 첫 커밋을 생성해야 함.
