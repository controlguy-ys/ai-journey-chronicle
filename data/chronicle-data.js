/* Verified, 100% de-identified data module for the AI Engineering Chronicle.
 * Sources: docs/chronicle_dossier.md and docs/deep_research_context.md.
 */

window.CHRONICLE_DATA = {
  eras: [
    {
      id: "era-1",
      tabLabel: "산업 AI 뿌리",
      period: "2026.02 - 2026.07",
      title: "결정론적 안전 경계와 하드웨어 MCP 생태계의 정립",
      summary:
        "산업용 실시간 제어와 바이오공정 시뮬레이션에 LLM을 접목하면서, 확률적 추론과 물리 실행 경계를 분리하고 스키마 기반 도구(MCP)와 6중 안전 게이트를 바닥부터 세운 출발점입니다.",
      plate: null,
      stories: [
        {
          date: "2026.03 - 2026.04",
          stack: "Hardware MCP / 19,287 Help HTML / PLCopen",
          impact: "도구 파편화 해소, 69개 제어·문서 도구 통합",
          title: "파편화된 산업용 MCP 서버를 벤더 독립형 도구 계층으로 통합",
          summary:
            "공식 제어기 문서 19,287개 HTML 파일(69,000+ 토픽, 133개 C API 헤더)을 색인한 문서 MCP와 실시간 변수·트렌드·정적 리뷰 MCP를 단일 플랫폼으로 정리했습니다.",
          autopsy: {
            symptom:
              "초기에는 코드 리뷰(4개 도구)와 문서 생성(7개 도구)을 별도 MCP 서버로 분리 운영하면서 에이전트 컨텍스트와 라우팅 경계가 파편화되었습니다.",
            rootCause:
              "기능 단위로 서버를 증설하다 보니 공통 정적 분석 규칙(PLCopen C001-C040)과 프로젝트 파싱 로직이 중복되고 유지보수 비용이 급증했습니다.",
            breakthrough:
              "문서 색인 전용 br-help(6개 도구), 실시간 제어기 인터페이스 BnR-MCP-Server(32개 도구), 벤더 독립형 industrial-ai 플랫폼(31개 도구)으로 책임을 재편했습니다.",
            measuredImpact:
              "공식 문서 19,287개 파일과 69,000+ 토픽에 근거한 소스 기반 검증 체계를 확립하고, 중복 MCP 프로세스 오버헤드를 제거했습니다."
          }
        },
        {
          date: "2026.04 - 2026.07",
          stack: "2-Tier Safety / Policy Engine / PLC-Target",
          impact: "자율 Full-SP 폐기, 6중 안전 게이트 및 Shadow 승인 확정",
          title: "자율 제어의 환상을 버리고 결정론 우선 안전 게이트를 확립",
          summary:
            "LLM이 공정 설정값(SP) 전체를 직접 덮어쓰거나 임의 Python 코드를 실행하는 구조를 전면 기각하고, 결정론적 정책 엔진과 기존 안전 프로토콜 재사용으로 전환했습니다.",
          autopsy: {
            symptom:
              "자율 에이전트가 제어기 루프 설정값을 매초 계산하거나 신규 OPC-UA 게이트웨이 FB를 새로 작성하려는 구상이 초기 후보로 올랐습니다.",
            rootCause:
              "제약 바이오공정에서는 모델 오판 단 1회가 배치 전체 폐기로 직결되며, 기존 제어기 코드베이스에 이미 1 Hz UDP 스냅샷, TCP JSON 커맨드, 4단계 Authority 상태머신과 비상정지(EMS)가 내장되어 있었습니다.",
            breakthrough:
              "Full Setpoint Generation과 비결정적 Tool-loop를 배제했습니다. Local LLM은 자연어를 구조화된 GoalSpec으로만 변환하고, Python Policy Engine이 6중 게이트로 검증하며 승인 UI에 Approve shadow와 no PLC command 경고를 상시 고정했습니다.",
            measuredImpact:
              "확률적 추론과 결정론적 실행을 물리적으로 격리하는 거버넌스 원칙을 확립해, 이후 대규모 코딩 에이전트와 로컬 인프라 운영의 안전 토대가 되었습니다."
          }
        },
        {
          date: "2026.03 - 2026.06",
          stack: "Spark-Node Ollama / 400K CSV ETL / NMPC",
          impact: "gemma4:31B 53.3 s 지연 체감, 3단계 데이터마트 분리",
          title: "초기 온프레미스 추론 지연 체감과 40만 CSV 파이프라인 분리",
          summary:
            "Spark-Node에 Ollama와 ChromaDB를 올려 로컬 코드 리뷰를 시작하며 대형 모델 응답 지연을 처음 체감했고, 64 GB 공정 로그를 웹 직접 조회에서 3단계 데이터마트로 재설계했습니다.",
          autopsy: {
            symptom:
              "Ollama 통합 테스트(7/7 PASS)에서 gemma4:e4b는 평균 8.0 s였으나 gemma4:31B는 평균 53.3 s가 걸렸고, 64 GB / 40만 개 CSV 배양 데이터를 웹에서 직접 읽으려다 성능 벽에 막혔습니다.",
            rootCause:
              "단일 스트림 대형 모델 추론의 메모리 대역폭 한계와 파일 기반 대용량 시계열 조회의 I/O 병목이 동시에 드러났습니다. 강화학습(RL) 직접 펌프 제어도 공정 제약 위반 위험이 컸습니다.",
            breakthrough:
              "공정 데이터는 Python ETL -> PostgreSQL/TimescaleDB 데이터마트 -> Grafana 시각화 3단계로 분리했고, 공정 제어는 Soft Sensor -> 장기 예측 -> NMPC -> JSON 가드레일 -> PLC 5계층 구조로 정립했습니다.",
            measuredImpact:
              "로컬 AI를 단순 채팅 도구가 아니라 측정 가능한 추론 지연과 데이터 파이프라인 제약 속에서 설계하는 기준선이 형성되었습니다."
          }
        }
      ]
    },
    {
      id: "era-2",
      tabLabel: "통합 메모리의 벽",
      period: "2026.08 - 2026.11",
      title: "통합 메모리 대역폭 돌파, TTFT 착시 규명, 훅 기반 로컬 RAG",
      summary:
        "DGX Spark(GB10, 273 GB/s)에서 실전 코딩 모델을 굴리며 대역폭 장벽과 Reasoning 토큰 지연을 정면으로 계측했고, LLM 크론 없이 동작하는 이벤트 기반 지식 메모리를 구축했습니다.",
      plate: {
        src: "./assets/era_memory_wall.jpg",
        alt: "정밀 가공된 다크 알루미늄 통합 메모리 방열 벽과 코발트 광학 경로를 담은 건축적 하드웨어 랩 사진",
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
              "SGLang(MTP OFF)에서 Qwen3.8-27B-NVFP4가 12.165 tok/s에 정체되어 실시간 코딩 에이전트 체감이 느렸고, 32K 컨텍스트로는 대형 코드베이스 문맥을 담기 부족했습니다.",
            rootCause:
              "GB10 통합 메모리 대역폭(273 GB/s) 환경에서 단일 토큰 디코딩은 순수 메모리 바운드이며, BF16 KV 캐시로 256K를 열면 OOM 위험이 급증합니다. 또한 sm_121 초기 경로에서는 Marlin 폴백 함정이 존재했습니다.",
            breakthrough:
              "FP8 E4M3 KV 캐시(약 101만 토큰 KV 풀)와 32K 출력 하드캡으로 메모리 안전선을 세운 뒤, Unsloth NVFP4 체크포인트와 vLLM nightly MTP speculative tokens=5를 활성화했습니다.",
            measuredImpact:
              "단일 스트림 디코드 속도가 12.165 -> 30.407 tok/s(2.50x)로 뛰며 OpenCode 실전 E2E 코딩 워크플로에 투입 가능한 임계점을 넘었습니다."
          }
        },
        {
          date: "2026.08",
          stack: "Reasoning Model UX / SSE Telemetry",
          impact: "표준 TTFT 0.186 s vs 가시 TTFT 4.245 s 괴리 규명",
          title: "벤치마크 숫자의 함정: 표준 TTFT 착시를 걷어내고 Visible TTFT 확립",
          summary:
            "첫 SSE 패킷 도착 시간(0.186 s)과 실제 화면에 글자가 뜨는 시간(4.245 s) 사이의 22배 괴리를 포착해 이중 TTFT 계측을 표준 벤치마크 규칙으로 고정했습니다.",
          autopsy: {
            symptom:
              "자동화 벤치마크는 평균 TTFT 0.297 s(최소 0.186 s)로 즉각 응답을 보고했지만, 실제 개발자는 매 질문마다 4초 이상 빈 화면을 바라보는 체감 괴리가 발생했습니다.",
            rootCause:
              "Reasoning 모델이 가시 응답 전에 내부 사고 토큰 94개를 먼저 스트리밍하면서 첫 SSE 이벤트 시점이 사용자 체감 지연(4.245 s, 5회 평균 4.364 s)을 완전히 가렸습니다.",
            breakthrough:
              "단일 프롬프트 반복 측정과 표준 TTFT 단독 기록을 금지하고, 표준 TTFT와 첫 가시 텍스트 기준 Visible TTFT를 함께 기록하는 이중 계측 프로토콜을 정착시켰습니다.",
            measuredImpact:
              "이후 모든 로컬 추론 모델과 게이트웨이 평가에서 체감 응답성과 사고 토큰 폭주를 정확히 분리 진단할 수 있게 되었습니다."
          }
        },
        {
          date: "2026.10 - 2026.11",
          stack: "5 Lifecycle Hooks / RTX 4070 BGE-M3 / SQLite FTS5",
          impact: "LLM 크론 0회, 콘솔 팝업 0건(150 s), 테스트 34/34 PASS",
          title: "LLM 예약 크론을 폐기하고 5대 라이프사이클 훅 기반 로컬 RAG 구축",
          summary:
            "주기적 백그라운드 LLM 호출 대신 세션·편집 훅 이벤트만 30초 병합해 RTX 4070 로컬 BGE-M3와 SQLite FTS5로 증분 색인하는 결정론적 지식 엔진을 완성했습니다.",
          autopsy: {
            symptom:
              "초기 구상의 4시간 주기 LLM 크론은 변경이 없어도 토큰을 소모했고, Windows 백그라운드 워커는 실행 때마다 콘솔 창이 번쩍이며 작업을 방해했습니다. 식별자 문자열이 민감정보 필터에 오탐되어 기록이 실패하는 문제도 겹쳤습니다.",
            rootCause:
              "이벤트 구동 대신 시간 폴링에 의존했고, 원격 서버나 CPU 폴백을 허용하면 지연과 장애 표면이 넓어지며, Windows 자식 프로세스 생성 플래그와 요약문 정제 규칙이 누락되어 있었습니다.",
            breakthrough:
              "SessionStart, PostToolUse, Stop, SessionEnd, Interrupt 5대 전역 훅이 큐만 적재하고 단일 detached 워커가 30초 병합 후 RTX 4070 BGE-M3(1024-dim)와 SQLite FTS5 한국어 bigram RRF로 색인하게 고정했습니다. CREATE_NO_WINDOW 플래그로 팝업을 차단했습니다.",
            measuredImpact:
              "150초 연속 관찰에서 콘솔 팝업 0건, 회귀 테스트 34/34 PASS를 달성하고 147개 비활성 스킬을 24종으로 압축하며 단일 24 KB 이내 전역 규칙 동기화 체계를 세웠습니다."
          }
        },
        {
          date: "2026.05 - 2026.11",
          stack: "Spark-Node Disk Rescue / SelfLab 3D glTF Physics",
          impact: "여유 공간 30 -> 107 GB 확보, 20,743 프레임 충돌 0건",
          title: "비루트 디스크 고갈 복구와 3D 디지털 트윈 메시 물리 결함 해결",
          summary:
            "대형 NVFP4/FP8 모델 병행 테스트 중 발생한 디스크 고갈을 정리하고, 3D 시뮬레이션에서 AMR 관통과 시료 증발을 일으킨 좌표 변환 및 바운딩 박스 결함을 수정했습니다.",
          autopsy: {
            symptom:
              "Spark-Node 916 GB 디스크에 여유 공간이 30 GB만 남았고, SelfLab 3D에서는 냉장 16슬롯 포화 시 시료 8개가 증발하며 AMR 로봇이 장비를 관통하거나 수직으로 튀어 올랐습니다.",
            rootCause:
              "중단된 HF .incomplete 파일 11 GB와 미사용 캐시 67 GB가 누적되었고, 3D 검증은 Blender -> glTF 좌표 변환 (x,y,z) -> (x,z,-y)과 실제 삼각형 메시 교차 검사를 빠뜨린 정적 AABB만 검사했습니다.",
            breakthrough:
              "HF 캐시 정리로 107 GB를 회수하고 user linger 기반 비루트 systemd를 확립했습니다. 3D에서는 AMR 수직 승강축을 금지해 고정 마스트로 재설계하고 냉장 슬롯 대기 큐를 도입했습니다.",
            measuredImpact:
              "20,743 프레임 전체에서 차체·마스트 높이 변화 0 mm와 AMR 최소 간격 1.35 m 이상을 검증하며 물리 시뮬레이션 정합성을 복구했습니다."
          }
        }
      ]
    },
    {
      id: "era-3",
      tabLabel: "2-노드 플랫폼 & 1M 프리필",
      period: "2026.12.01 - 2026.12.14",
      title: "2-노드 하이브리드 거버넌스와 1M 베어메탈 실리콘 해부",
      summary:
        "제어면(Spark-Node)과 4x Blackhole 중량 추론(QB2-Node)을 물리 분리해 LiteLLM OSS 3축 거버넌스를 완성하고, 칩 내부 사이클 타이머로 480스레드 배리어 병목을 해부해 1M 프리필을 58초대로 단축했습니다.",
      plate: {
        src: "./assets/era_routing_memory.jpg",
        alt: "밝은 건축용 스톤 표면 위의 중앙 육각 광학 스위칭 프리즘과 4개 컴퓨트 노드를 연결하는 토폴로지 사진",
        pocket: "left",
        theme: "light-stone"
      },
      stories: [
        {
          date: "2026.12.01 - 12.10",
          stack: "Spark-Node LiteLLM v1.112.2 OSS / QB2-Node / Ops Console",
          impact: "7개 Access Group 무비용 OSS 거버넌스, 자동 폴백 완성",
          title: "단일 노드 한계를 깨고 2-노드 하이브리드 플릿과 OSS 3축 거버넌스 구축",
          summary:
            "포털·RAG·게이트웨이를 상시 제어면(Spark-Node)으로 분리하고, 실행 중인 LiteLLM 컨테이너 소스를 직접 감사해 유료 Enterprise 기능 없이 7개 Access Group 거버넌스를 구현했습니다.",
          autopsy: {
            symptom:
              "초기 QB2 단독 플랫폼은 모델 교체나 리부팅마다 Open WebUI와 RAG까지 함께 흔들렸고, LiteLLM에서는 전 팀이 무제한 모델 권한을 쓰며 Enterprise 전용 API 호출 시 403/400 에러가 발생했습니다.",
            rootCause:
              "추론 실리콘과 웹 제어면이 같은 노드에 결합되어 있었고, LiteLLM 문서와 실제 OSS 무료 빌드(v1.112.2) 간 기능 경계가 불분명했습니다. OpenCode v2.4.5의 auth.json 커스텀 프로바이더 키 누락 버그도 겹쳤습니다.",
            breakthrough:
              "Spark-Node에 Caddy, Open WebUI, LiteLLM OSS, Postgres, Qdrant, n8n, OCR, 이미지 생성(_gpu_lock), spark-fallback을 집중시키고 QB2-Node는 4x Blackhole 장문 추론에 전념시켰습니다. 7개 Access Group과 max_parallel_requests로 3축 통제를 완성하고 ai-ops-console과 비상 프록시를 붙였습니다.",
            measuredImpact:
              "QB2 모델 전환이나 점검 중에도 포털·RAG·자동 폴백이 끊기지 않으며, 이미지 생성 스왑 스래싱(22-31 s)과 무분별한 동시 요청을 무비용 OSS만으로 차단했습니다."
          }
        },
        {
          date: "2026.12.03 - 12.05",
          stack: "MiniMax-H3 / Qwen4-35B-A3B vLLM & FP8 / CJK Shield",
          impact: "비디오 1.58x 및 30.79 s Zero-OOM, 한자 55,328토큰 차단",
          title: "비디오 DiT 물리 한계 돌파, 110코어 커스텀 커널 및 CJK 쉴드 개발",
          summary:
            "MiniMax-H3 Arm A->I 튜닝으로 CCL 메모리 누수 4.14 GB/chip을 회수해 30.79초 연속 생성을 달성했고, Qwen4에 110코어 C++ GDN 커널과 55,328토큰 한자 차단 쉴드를 올렸습니다.",
          autopsy: {
            symptom:
              "MiniMax-H3는 부팅 578 s, 웜 E2E 74.57-77.7 s에 5.2초 단발만 가능했고, Arm D2(trace_denoise)는 31.83 GiB 한계를 초과해 OOM이 났습니다. Qwen4 한국어 추론에서는 간체자·한자가 불쑥 혼입되는 고질병이 나타났습니다.",
            rootCause:
              "Arm D1(activation bfloat8_b)은 1.6 Tbps 패브릭에서 타입캐스트 비용이 통신 절감을 넘어 +0.56 s 역행했고, DiT SDPA LoFi는 어텐션 PCC를 0.79-0.93으로 무너뜨렸습니다. 또한 Python 런치 오버헤드와 다국어 토크나이저 한자 로짓이 병목이었습니다.",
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
          title: "실리콘 X-Ray 해부: 480-스레드 Jensen 배리어 병목 파괴와 45x PCIe DMA",
          summary:
            "펌웨어에 4개 사이클 타이머를 직접 심어 43.85초가 순수 배리어 대기로 증발함을 규명하고, 5단계 직교 최적화와 8채널 디바이스 주도 DMA로 1M 프리필을 58.35초(캐시 3.39초)까지 줄였습니다.",
          autopsy: {
            symptom:
              "Python/ttnn의 1M 콜드 프리필은 497.60 s, 베어메탈 C++ tt-lab으로 옮겨도 Default 228.99 s(--fast 166.45 s)가 걸렸고, 11.31 GiB 프리픽스 저장은 BAR0 MMIO에서 171.5 s(67 MB/s)나 멈췄습니다.",
            rootCause:
              "실리콘 X-Ray 계측 결과 DRAM 멀티캐스트는 2.68 s, FPU 행렬곱은 10.63 s에 불과했고 43.85 s가 sync_bar 대기였습니다. 480개 RV32 스레드가 32-스트립마다 동기화할 때 단 한 스레드라도 quickselect(1024) 스파이크를 일으킬 확률이 1-(1-p)^480으로 100%에 수렴하는 Jensen 불평등 직렬화가 원인이었습니다. 4,096 청크는 120코어 배분 불균형(-28.9%)을 일으켰고, 1,350 MHz 클럭은 순간 전력 강하로 보드 행을 유발했습니다.",
            breakthrough:
              "(1) SFPU strip_max 스킵 + 512 Binary Min-Heap으로 sync_bar 43.85 -> 2.57 s(17.1x), (2) 청크 7,680으로 120코어 x 4배치 100% 균등화 및 -Os I-cache 튜닝, (3) 1,300-1,325 MHz 안정 DVFS(47.9-49.8 °C) + 112-strip big_slab, (4) blk4 쿼리 코얼레싱(63.09 s), (5) 64 MiB 핀드 버퍼 8채널 PCIe DMA(171.5 -> 3.80 s, 45x)를 순차 적용했습니다.",
            measuredImpact:
              "1M 콜드 프리필 63.09 s(극한 58.35 s, 17,960 tok/s, ttnn 대비 7.89x), Host RAM 복원 3.39 s(341,107 tok/s 유효), NVMe 재시작 복원 6.35 s, 1M Needle 3/3 + GSM8K 195/200(97.5%)을 통과했습니다."
          }
        },
        {
          date: "2026.12.12 - 12.14",
          stack: "Intel Lunar Lake NPU 4000 / BF16 F3 / Thinking Guard / VM Bridge",
          impact: "6,708 텐서 NPU 외과적 LoRA 병합, Slot 0 서빙 격리",
          title: "울트라북 NPU 4000 외과적 LoRA 병합과 실운영 슬롯 방어선 구축",
          summary:
            "워크스테이션 가속기를 넘어 Intel Lunar Lake NPU 4000(onw NF4)에 6,708개 텐서를 수학적 역치환으로 병합했고, 사고 무한루프 차단(Thinking Guard)과 VM 슬롯 격리 브리지를 구축했습니다.",
          autopsy: {
            symptom:
              "NPU용 Hadamard 회전 NF4 체크포인트에 GGUF 기반 LoRA를 그대로 병합하면 DeltaNet V-헤드 축 불일치로 출력이 붕괴했고, Windows 11 WDDM 50% 핀 메모리 한계에서 DEVICE_LOST가 발생했습니다. 실운영에서는 추론 모델의 사고 루프와 격리 VM 트래픽이 서빙 슬롯을 잠식할 위험이 있었습니다.",
            rootCause:
              "GGUF [2,16,128]과 HF/onw [16,2,128] 간의 V-헤드 축 순열 차이와 WDDM 메모리 상한, 그리고 추론 예산·슬롯 격리 정책의 부재가 원인이었습니다.",
            breakthrough:
              "Hadamard 회전과 V-헤드 역치환으로 6,708개 행렬을 외과적 병합(최대 로짓 오차 0.00072)하고 ONW_EXPERT_GB=11로 WDDM 한계를 우회했습니다. 서버에는 Thinking Guard(4096 예산 + 루프 감지)와 Slot 0 보장 / Slot 1 VM 상한 격리(qb2-vm-bridge)를 기본 적용했습니다.",
            measuredImpact:
              "노트북 NPU(다운로드 53건)에서 한국어 깨짐 0건·128K+비전을 구현하고, 무손실 BF16 F3 레퍼런스 라인과 무중단 슬롯 운영 체계를 동시에 완성했습니다."
          }
        }
      ]
    },
    {
      id: "era-4",
      tabLabel: "748.5B TP=4 베어메탈 정점",
      period: "2026.12.15 - 2026.12.24",
      title: "자가 증폭 메모리, 에이전트 95/100 파일럿, 748.5B 가상 1-GPU TP=4",
      summary:
        "직접 구축한 로컬 플릿으로 10개월치 의사결정 2,119건을 정제해 메모리로 환류하고, 4x Blackhole 128 GiB GDDR6에 748.5B MoE 15,744개 전문가를 전원 상주시켜 116.66 avg / 153.43 peak tok/s를 달성했습니다.",
      plate: {
        src: "./assets/era_silicon_longcontext.jpg",
        alt: "광학 코발트 파동이 가로지르는 정밀 다중 다이 다크 실리콘 타일 매트릭스 등각 촬영 사진",
        pocket: "right",
        theme: "dark"
      },
      stories: [
        {
          date: "2026.12.20",
          stack: "Unified Decision DB / 85.5% Local Fleet Extraction",
          impact: "1,297 세션 -> 2,119 의사결정, 3,638 임베딩 5.08 s",
          title: "로컬 플릿 자가 증폭: 10개월 엔지니어링 결정 2,119건의 통합 DB화",
          summary:
            "외부 유료 API 대신 직접 만든 QB2-Node와 Spark-Node로 의사결정 85.5%를 추출하고, 코사인 병합과 시계열 감사로 2,119건의 정규화 Decision DB를 완성했습니다.",
          autopsy: {
            symptom:
              "10개월간 Claude Code(169), Cowork(19), Codex(1,109)에 흩어진 1,297개 세션과 222개 노트에 기각된 아키텍처와 결정 맥락이 묻혀 재제안이 반복되었습니다.",
            rootCause:
              "단순 원문 적재는 서브에이전트 2,328건의 중복과 구버전 결정을 걸러내지 못해 새 세션에서 과거 실수를 되풀이하는 아키텍처 드리프트를 유발했습니다.",
            breakthrough:
              "로컬 플릿으로 85.5%를 추출한 뒤 RTX 4070 BGE-M3로 3,638개 벡터를 5.08 s 만에 임베딩하고, 코사인 >= 0.92 자동 병합(-23건)과 [0.78, 0.92) 344쌍 시계열 LLM 감사(-79건, SUPERSEDES 44건)를 수행해 SessionStart 훅 자동 주입과 연결했습니다.",
            measuredImpact:
              "비밀정보 스캔 0건으로 2,119건의 활성 의사결정을 확보하며, 로컬 인프라가 스스로의 기억을 정제해 다음 작업 품질을 높이는 자가 증폭 루프를 닫았습니다."
          }
        },
        {
          date: "2026.12.20 - 12.21",
          stack: "Muse-Glimmer-1.5-30B / DFlash-2 / Real-World Pilot",
          impact: "43.4 -> 205.2 tok/s (4.73x), 실전 에이전트 95/100",
          title: "무손실 4칩 DFlash-2 멀티모달 포팅과 실전 코딩 에이전트 95/100 검증",
          summary:
            "Muse-Glimmer-1.5-30B에 4칩 DFlash-2와 0-DRAM CPU Vision을 올려 205.2 tok/s를 뽑아냈고, 원시 트레이스 전수 감사로 실전 코딩 에이전트 95/100(환각 0건)을 확인했습니다.",
          autopsy: {
            symptom:
              "DFlash-2 미적용 단일 속도는 43.4 tok/s에 그쳤고, 4과제 실전 에이전트 파일럿에서는 자동 정규식 채점기가 최초 60/100을 부여해 로컬 모델 품질 저하로 오인할 뻔했습니다.",
            rootCause:
              "원시 JSON 트레이스 감사 결과 OpenCode v2.5.0이 MCP 호출을 execute 코드 모드 래퍼로 감싸 정규식이 탐지하지 못한 것이었습니다. 또한 think 변형의 240초 타임아웃과 65,536 폴백 컨텍스트 초과 한계도 함께 포착되었습니다.",
            breakthrough:
              "output_multiplier(0.1961)와 tanh(20.0) softcap의 정확한 호스트 역변환으로 100% 수학적 무손실 DFlash-2(205.2 tok/s, 32동시 792.3 tok/s)를 완성하고, fast/think 전환 시 끝단만 프리필해 vLLM APC 캐시를 100% 보존했습니다.",
            measuredImpact:
              "실전 에이전트 정밀 채점 95/100(482.97 s, 도구 호출 47회, 인용 decision_id 9/9 실존, 격리 코드 수정 후 unittest 100/100 통과)을 기록하며 상용 API급 실효성을 입증했습니다."
          }
        },
        {
          date: "2026.12.23 - 12.24",
          stack: "DeepSeek-V4.1-Flash 748.5B / bh-gsq-tp4 M8.2-v3 + Wave 5B",
          impact: "3.49 -> 116.66 avg / 153.43 peak tok/s (33.4x), 256K 7/7",
          title: "48시간 베어메탈 대서사시: 748.5B MoE 가상 1-GPU TP=4 100% GDDR6 완성",
          summary:
            "스핀 경합 0.92 tok/s 실패부터 시작해 15,744개 전문가 전원 GDDR6 상주, 가상 1-GPU 대칭 TP=4, IntervalSet O(log M), 256K 슬롯 파킹과 0-VRAM Vision으로 33.4배 도약을 이뤄냈습니다.",
          autopsy: {
            symptom:
              "순수 CPU(3.49 tok/s)에서 첫 가속 시도(동적 BAR4 업로드 + 72스레드 스핀)는 0.92-3.36 tok/s로 오히려 퇴행했고, 100% GDDR6 상주를 달성한 PP=4 단계에서도 파이프라인 직렬 버블 때문에 14.85 tok/s 및 1K TTFT 143 s 천장에 갇혔습니다.",
            rootCause:
              "BRISC 소프트웨어 디퀀트(84.6 GB/s)는 하드웨어 네이티브 BFP2_b(2,469 GB/s, 29x)에 참패했고, 균일 27 GiB 할당은 칩 1-3에서 10.74 s 직렬 CPU 스톨을 불렀습니다. 또한 --experts 4는 한국어->중국어 드리프트(hangul=0)를, BH_DEC_OVERLAP=1 활성 스핀은 Ryzen 9700X SMT 경합으로 119.4 -> 66.1 tok/s 역행을 일으켰습니다.",
            breakthrough:
              "Zipf 열도 티어링(HOT BFP2_b 2,828 + 4코어 RISC-V COLD BH-TQ1_75 12,916)으로 15,744/15,744 전문가를 100% GDDR6에 올리고, 4칩을 단일 가상 GPU 대칭 TP=4(M7.2 85.10 -> M8.2-v3 + Wave 5B)로 재설계했습니다. M8d-v2 스트리밍 Dense(-33.8% prefill), IntervalSet(+32% decode), 256K 슬롯 파킹(0.24-0.27 s), 고정 Zen 5 0-VRAM CPU Vision(1.85 s)을 결합했습니다.",
            measuredImpact:
              "116.66 avg / 153.43 peak tok/s(LiteLLM 경유 119.54 / 157.40 tok/s, PP=4 대비 7.86x), 1K TTFT 3.59 s(39.9x 단축), 256K 7/7 Needle PASS(62.99 tok/s, 잔여 RAM 101.86 GiB), 0/480 canary 및 28/28 E2E PASS를 달성했습니다."
          }
        },
        {
          date: "2026.12.09 - 12.25",
          stack: "Behchmark E2E / Three.js / Canvas 2D / Node Test",
          impact: "4개 0->1 실전 앱 완주, slash-goal 16/16 & voxel 5/5 PASS",
          title: "단순 tok/s를 넘어 로컬 모델이 0->1로 완주한 4개 엔드투엔드 코딩 벤치마크",
          summary:
            "로컬 Qwen4와 DeepSeek-V4.1-Flash가 3D 레이싱, 던전 로그라이크, 2D 아케이드, 3D 복셀 샌드박스를 설계·구현·테스트까지 단독 완주하는 실전 코딩 능력을 검증했습니다.",
          autopsy: {
            symptom:
              "인위적인 단문 알고리즘 점수만으로는 극저비트 양자화(IQ1_M)나 베어메탈 펌웨어가 멀티파일 아키텍처, 물리 루프, 브라우저 런타임 안정성을 망가뜨리지 않는지 확신할 수 없었습니다.",
            rootCause:
              "장기 상태 유지, 3D 좌표 수학, 청크 메시 컬링, 테스트 가능한 모듈 분리 능력이 동시에 요구되는 실전 소프트웨어 구축 검증이 필요했습니다.",
            breakthrough:
              "racing-game(Three.js r187 1.7 km 절차적 트랙), roguelike(무의존성 던전 + node --test), slash-goal(결정론 물리 + Web Audio + 텔레메트리), voxel-sandbox(64x48x64 월드, 206 청크 / 38,742 삼각형 인접 면 컬링, DDA 레이캐스트) 4종을 로컬 모델로 엔드투엔드 구현했습니다.",
            measuredImpact:
              "slash-goal 단위 테스트 16/16 PASS, voxel-sandbox 5/5 PASS 및 브라우저 런타임 에러 0건을 기록하며 748.5B 베어메탈 양자화 모델의 실전 소프트웨어 엔지니어링 신뢰성을 입증했습니다."
          }
        }
      ]
    }
  ],

  explorerProfiles: [
    {
      id: "deepseek-tp4",
      tabLabel: "748.5B TP=4 베어메탈",
      headline: "단일 128 GiB 데스크톱에 748.5B MoE 15,744개 전문가 전원 상주",
      description:
        "PP=4 파이프라인 버블(14.85 tok/s)을 깨고 4개 Blackhole P300c를 단일 가상 GPU 대칭 TP=4(M8.2-v3 + Wave 5B)로 통합해 상용 API급 디코드와 256K 컨텍스트, 0-VRAM 비전을 동시에 구현했습니다.",
      specs: [
        { label: "대상 노드 / 실리콘", value: "QB2-Node (4x Blackhole P300c, 480 Tensix / 2,400 RISC-V, 128 GiB GDDR6)" },
        { label: "핵심 병목", value: "PP=4 75% 유휴 파이프라인 버블, 63K 노드 캐시 선형 스캔, SMT 스핀 경합" },
        { label: "돌파 해법", value: "HOT BFP2_b(2,828) + COLD BH-TQ1_75(12,916) Zipf 티어링, M8d-v2 스트리밍 Dense, IntervalSet O(log M), 0-VRAM Zen 5 Vision" },
        { label: "기각한 대안", value: "--experts 4(한국어->중국어 드리프트), BH_DEC_OVERLAP=1(119.4->66.1 tok/s SMT 역행), GPU 상주 Vision(전문가 퇴거)" }
      ],
      metrics: [
        { label: "평균 / 피크 디코드 (직접 / LiteLLM)", value: "116.66 / 153.43 tok/s", barPct: 100, note: "CPU 3.49 tok/s 대비 33.4x, PP=4 대비 7.86x (LiteLLM 119.54 / 157.40)" },
        { label: "1K 콜드 TTFT / 멀티턴 슬롯 복원", value: "3.59 s / 0.24 s", barPct: 96, note: "PP=4 143 s 대비 39.9x 단축, 256K 7/7 Needle PASS (62.99 tok/s)" },
        { label: "GDDR6 전문가 상주율 / 비전 VRAM", value: "100% / 0 MiB", barPct: 100, note: "15,744/15,744 전원 GDDR6 상주, 고정 Zen 5 비전 TTFT 1.85 s" }
      ]
    },
    {
      id: "qwen4-1m",
      tabLabel: "1M 프리필 & DMA 캐시",
      headline: "실리콘 사이클 X-Ray로 480-스레드 배리어 정체를 17.1배 축소",
      description:
        "1M 토큰 프리필에서 실제 FPU 연산보다 4배 길었던 43.85초 배리어 대기를 Min-Heap, 7,680 청크 균등화, 1,325 MHz DVFS, 8채널 PCIe DMA로 해체했습니다.",
      specs: [
        { label: "대상 노드 / 런타임", value: "QB2-Node / 베어메탈 C++ tt-lab (tt-model v5.1, Q4PrefixCache)" },
        { label: "핵심 병목", value: "480 RV32 스레드 quickselect Jensen 불평등 배리어(43.85 s), BAR0 MMIO 67 MB/s(171.5 s)" },
        { label: "돌파 해법", value: "SFPU strip_max + 512 Min-Heap + chunk 7,680 + 1,325 MHz DVFS + 64 MiB 핀드 8채널 PCIe DMA" },
        { label: "기각한 대안", value: "1,350 MHz uncapped(FPU 순간 전력 강하 hang), -O2 컴파일(TRISC I-cache 미스로 -Os 대비 2.5 s 지연)" }
      ],
      metrics: [
        { label: "1M 콜드 프리필 TTFT (극한 / blk4)", value: "58.35 s / 63.09 s", barPct: 92, note: "ttnn 497.60 s 대비 7.89-8.53x, 원본 tt-lab 228.99 s 대비 3.63-3.92x" },
        { label: "교차 문서 1M 프리픽스 복원 (RAM / NVMe)", value: "3.39 s / 6.35 s", barPct: 98, note: "유효 341,107 tok/s, 8채널 DMA 저장 171.5 -> 3.80 s (45x)" },
        { label: "sync_bar 배리어 대기 시간", value: "2.57 s (기존 43.85 s)", barPct: 94, note: "17.1x 감소, 1M Needle 3/3 + GSM8K 195/200(97.5%) 검증" }
      ]
    },
    {
      id: "spark-gateway",
      tabLabel: "2-노드 LiteLLM 허브",
      headline: "제어면과 중량 실리콘을 분리한 무비용 OSS 3축 라우팅 거버넌스",
      description:
        "Spark-Node(GB10 128 GiB)가 상시 단일 진입점·RAG·OCR·이미지·자동 폴백을 전담하고, QB2-Node가 초대형·초장문 추론에 집중하는 이기종 로컬 플릿 토폴로지입니다.",
      specs: [
        { label: "제어면 / 폴백 노드", value: "Spark-Node (DGX Spark GB10, 128 GiB 통합 메모리, 273 GB/s, LiteLLM v1.112.2 OSS)" },
        { label: "핵심 병목", value: "단일 노드 장애 전파, 무제한 팀 권한, Enterprise API 403/400 혼선, 이미지 GPU 스왑 스래싱" },
        { label: "돌파 해법", value: "컨테이너 소스 감사 기반 7개 Access Group + max_parallel_requests + _gpu_lock 직렬화 + ai-ops-console + qb2-vm-bridge" },
        { label: "트레이드오프", value: "스트림 헤더 전송 후 중도 단절은 프록시 단독 복구 불가 -> 콘솔 헬스체크 및 Slot 0/1 격리로 보완" }
      ],
      metrics: [
        { label: "Spark-Node NVFP4 + MTP-5 가속", value: "30.407 tok/s", barPct: 76, note: "SGLang MTP OFF 12.165 tok/s 대비 2.50x, FP8 E4M3 256K 컨텍스트" },
        { label: "OSS 기능별 접근 제어 계층", value: "7 Access Groups", barPct: 100, note: "chat/pro/extreme/ocr/embedding/image-fast/image-hq 무비용 완전 분리" },
        { label: "로컬 플릿 자가 추출 비중", value: "85.5% (1,811건)", barPct: 86, note: "QB2 + Spark 자체 인프라로 10개월치 의사결정 추출 완료" }
      ]
    },
    {
      id: "hook-rag",
      tabLabel: "훅 기반 RAG & Decision DB",
      headline: "LLM 예약 크론 없이 동작하는 이벤트 구동 로컬 엔지니어링 메모리",
      description:
        "5대 라이프사이클 훅과 RTX 4070 BGE-M3 + SQLite FTS5 하이브리드 색인으로 1,297개 세션을 2,119건의 정규화 의사결정으로 통합해 아키텍처 드리프트를 차단합니다.",
      specs: [
        { label: "실행 노드 / 스택", value: "Dev-Workstation (RTX 4070 8 GB, BGE-M3 FP16 1024-dim + SQLite FTS5 RRF)" },
        { label: "핵심 병목", value: "LLM 크론 토큰 낭비, Windows 백그라운드 콘솔 팝업, 147개 비활성 스킬 컨텍스트 잠식" },
        { label: "돌파 해법", value: "5대 전역 훅 -> 30초 병합 워커 -> CREATE_NO_WINDOW 격리 -> SessionStart 자동 요약 주입, 스킬 24종 정선" },
        { label: "기각한 대안", value: "4시간 주기 LLM heartbeat 크론, 원격 임베딩 서버 의존 및 CPU 임베딩 폴백" }
      ],
      metrics: [
        { label: "정규화 엔지니어링 의사결정", value: "2,119건 (1,297 세션)", barPct: 100, note: "코사인 >= 0.92 병합(-23) + 344쌍 시계열 감사(-79, SUPERSEDES 44)" },
        { label: "3,638개 벡터 임베딩 소요 시간", value: "5.08 s", barPct: 95, note: "RTX 4070 로컬 BGE-M3 FP16 고정, 백그라운드 LLM 크론 호출 0회" },
        { label: "품질 및 팝업 억제 검증", value: "34/34 PASS / 0 팝업", barPct: 100, note: "150초 연속 관찰 콘솔 팝업 0건, 비밀정보 스캔 0건" }
      ]
    },
    {
      id: "multimodal-edge",
      tabLabel: "멀티모달 & 에지 NPU",
      headline: "비디오 DiT, 30B 멀티모달 DFlash-2, 울트라북 NPU 4000까지의 확장",
      description:
        "특정 모델이나 단일 벤더에 묶이지 않고 비디오 생성(MiniMax-H3), 1M 멀티모달(Muse-Glimmer-1.5), Intel Lunar Lake NPU 4000(onw)까지 동일한 수학적 정밀도로 확장했습니다.",
      specs: [
        { label: "대상 하드웨어", value: "QB2-Node (4x Blackhole P300c) + NPU-Laptop (Intel Lunar Lake NPU 4000, OpenVINO)" },
        { label: "핵심 병목", value: "DiT CCL 메모리 누수, tanh(20.0) softcap 드래프터 오차, GGUF->onw V-헤드 축 불일치 및 WDDM 50% 제약" },
        { label: "돌파 해법", value: "Arm I CCL 회수(+4.14 GB/chip), 100% 무손실 DFlash-2 역변환, 6,708 텐서 Hadamard 외과적 LoRA 병합" },
        { label: "실전 검증", value: "Muse-Glimmer 실전 에이전트 95/100(unittest 100/100), NPU 한국어 깨짐 0건(다운로드 53건)" }
      ],
      metrics: [
        { label: "Muse-Glimmer-1.5 DFlash-2 디코드", value: "205.2 tok/s (32동시 792.3)", barPct: 96, note: "기준 43.4 tok/s 대비 4.73x, 0-DRAM 50L ViT CPU 오프로드" },
        { label: "MiniMax-H3 768p 웜 E2E / 체인드 길이", value: "48.89 s / 30.79 s (739f)", barPct: 88, note: "웜 1.58x, 콜드 2.15x, 부팅 5.7x(578->101.3 s), Zero-OOM" },
        { label: "Intel NPU 4000 외과적 병합 정확도", value: "최대 오차 0.00072", barPct: 99, note: "6,708개 행렬 정밀 병합, 아웃라이어 0, 128K + Vision" }
      ]
    }
  ],

  huggingface: {
    handle: "yunsooJ",
    profileUrl: "https://huggingface.co/yunsooJ",
    summary:
      "비인증 Hugging Face Hub API와 모델 카드 원문으로 공개 접근성(private: false, gated: false)을 검증한 8개 Apache-2.0 저장소입니다. 업스트림 가중치를 무단 재배포하지 않고 최적화 오버레이, 커스텀 Tensix/RISC-V 커널, 컨테이너 패키지만 공개합니다.",
    repos: [
      {
        name: "DeepSeek-V4.1-Flash-1214-GSQ-RCO-QB2",
        url: "https://huggingface.co/yunsooJ/DeepSeek-V4.1-Flash-1214-GSQ-RCO-QB2",
        date: "2026-12-24",
        hardware: "4x Blackhole P300c / bh-gsq-tp4 + Strata",
        era: "Era 4 정점",
        role:
          "748.5B MoE 가상 1-GPU 대칭 TP=4 베어메탈 패키지. 15,744개 전문가 100% GDDR6 상주, 116.66 avg / 153.43 peak tok/s, 256K 컨텍스트, 0.24 s 슬롯 복원, 0-VRAM Zen 5 비전."
      },
      {
        name: "muse-glimmer-1.5-30b-tenstorrent-uncensored-qb2",
        url: "https://huggingface.co/yunsooJ/muse-glimmer-1.5-30b-tenstorrent-uncensored-qb2",
        date: "2026-12-21",
        hardware: "4x Blackhole P300c / vLLM + tt-metal",
        era: "Era 4 멀티모달",
        role:
          "1M 컨텍스트 멀티모달(이미지+네이티브 비디오) 및 100% 수학적 무손실 4칩 DFlash-2 포트. 단일 205.2 tok/s(4.73x), 32동시 792.3 tok/s, 실전 에이전트 95/100 검증."
      },
      {
        name: "Qwen4-35B-A3B-SC117-BF16-F3-QB2",
        url: "https://huggingface.co/yunsooJ/Qwen4-35B-A3B-SC117-BF16-F3-QB2",
        date: "2026-12-13",
        hardware: "4x Blackhole P300c / tt-lab v5.1",
        era: "Era 3-4 레퍼런스",
        role:
          "3/4비트 이중 양자화 손실을 배제한 무손실 BF16 + FP16 LoRA 단일 라운딩 병합 패키지. 20개 ssm_out V-헤드 정확 역순열, 1M 컨텍스트 및 0-MiB CPU 비전 탑재."
      },
      {
        name: "Qwen4-35B-A3B-abliterated-multilingual-nf4-onw",
        url: "https://huggingface.co/yunsooJ/Qwen4-35B-A3B-abliterated-multilingual-nf4-onw",
        date: "2026-12-12",
        hardware: "Intel Lunar Lake NPU 4000+ / OpenVINO (onw)",
        era: "Era 3-4 에지 확장 (53 dl)",
        role:
          "울트라북 NPU용 Hadamard 회전 NF4/INT4 외과적 LoRA 병합(6,708 텐서, 최대 오차 0.00072, 한국어 깨짐 0건). 128K 컨텍스트 + 비전, WDDM 50% 메모리 한계 회피."
      },
      {
        name: "Qwen4-35B-A3B-SC117-GSQ-RCO-QB2",
        url: "https://huggingface.co/yunsooJ/Qwen4-35B-A3B-SC117-GSQ-RCO-QB2",
        date: "2026-12-12",
        hardware: "4x Blackhole P300c / tt-lab v5.1",
        era: "Era 3 1M 프리필 돌파",
        role:
          "베어메탈 tt-lab 1M 콜드 프리필 58.35 s(17,960 tok/s) 및 45x PCIe DMA 프리픽스 캐시(RAM 3.39 s / NVMe 6.35 s), GSM8K 448.2 avg / 668.8 peak tok/s 프로덕션 패키지."
      },
      {
        name: "Qwen4-35B-A3B-FP8",
        url: "https://huggingface.co/yunsooJ/Qwen4-35B-A3B-FP8",
        date: "2026-12-05",
        hardware: "4x Blackhole P300c / tt-model v5.1",
        era: "Era 3 FP8 커널",
        role:
          "60.2 GB 온더플라이 [128,128] 블록 FP8 로더(96/96 BF16 greedy 패리티), 23개 융합 Tensix C++ 커널, 36.9x 캐시 30K TTFT 가속, 55,328 한자 차단 CJK Shield 포함."
      },
      {
        name: "qwen4-35b-a3b-tenstorrent-qb2",
        url: "https://huggingface.co/yunsooJ/qwen4-35b-a3b-tenstorrent-qb2",
        date: "2026-12-04",
        hardware: "4x Blackhole P300c / vLLM 0.31.0",
        era: "Era 3 고동시성 서빙",
        role:
          "네이티브 vLLM 0.31.0 연속 배칭(1M 컨텍스트, BFP8 Paged KV 2.1M 토큰) + 110코어 커스텀 C++ Gated DeltaNet 커널(PCC=1.000000). B=32 757.2 / B=64 855.8 tok/s E2E."
      },
      {
        name: "minimax-h3-tenstorrent-qb2-opt",
        url: "https://huggingface.co/yunsooJ/minimax-h3-tenstorrent-qb2-opt",
        date: "2026-12-03",
        hardware: "4x Blackhole P300c / tt-metal + tt-dit",
        era: "Era 3 비디오 최적화 (36 dl)",
        role:
          "MiniMax-H3 Arm I 물리 한계 튜닝. 5.2초 768p 웜 48.89 s(1.58x), 콜드 48.98 s(2.15x), 부팅 5.7x, CCL +4.14 GB/chip 회수로 체인드 최대 30.79 s(739f) Zero-OOM 달성."
      }
    ]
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
    { label: "LiteLLM Proxy Routing, Virtual Keys & Fallbacks", url: "https://docs.litellm.ai/docs/routing" },
    { label: "BGE-M3 Multi-Lingual Hybrid Retrieval (arXiv:2402.03216)", url: "https://arxiv.org/abs/2402.03216" },
    { label: "OpenVINO GenAI & Optimum Intel NF4 NPU Deployment", url: "https://docs.openvino.ai/" },
    { label: "EvalPlus / LiveCodeBench / Aider Polyglot / SWE-bench", url: "https://github.com/evalplus/evalplus" }
  ]
};
