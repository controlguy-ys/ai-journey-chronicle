# AI 인프라 삽질 연대기 및 기술적 진보

단일 워크스테이션 환경에서 통합 메모리 대역폭 장벽, 1M 컨텍스트 프리필 동기화 병목, 이기종 2-노드 라우팅 거버넌스, 748.5B MoE 가상 1-GPU 대칭 TP=4 베어메탈 추론까지 돌파한 10개월(2026.02 - 2026.12)의 엔지니어링 기록과 심층 리서치 아카이브입니다.

## 주요 구성

- **Opening 2.5D Depth Cover**: 스크롤 및 포인터 반응형 2.5D 하드웨어 랩 커버(`prefers-reduced-motion` 완전 지원)
- **연대기 및 기술 부검 (`#chronicle`)**: 4개 시대별 필터 탭과 15개 핵심 디버깅 사례의 4단계 부검(증상 -> 근본 원인 -> 돌파구 -> 실측 임팩트)
- **기술적 진보 및 심층 리서치 (`#progression`)**: 3종의 검증된 SVG 데이터 시각화, 네이티브 HTML 비교 표 3종, 1차 학술·공식 문헌 기반 분석
- **인터랙티브 아키텍처 탐색기 (`#explorer`)**: 5개 핵심 노드 및 최적화 프로파일의 실측 수치와 기각 대안 비교
- **공개 Hugging Face 포트폴리오 (`#huggingface`)**: Apache-2.0 공개 저장소 8종([huggingface.co/yunsooJ](https://huggingface.co/yunsooJ)) 직접 링크 및 기술적 역할 정리
- **748.5B DeepSeek on QuietBox 2 심층 해부 (`./deepseek-qb2.html`)**: 4x Blackhole P300c(480 Tensix 코어, 128 GB GDDR6) + Zen 5 호스트 CPU/256 GB DDR5 인터랙티브 하드웨어 매핑 시뮬레이터, 물리 메모리 배치 해부, 0.92 -> 116.66 avg / 153.43 peak tok/s 삽질 부검, GSQ-RCO/MLA/Engram/DSpark-3 커널 분석 및 업계 하드웨어 비교

## 로컬 미리보기

번들러나 빌드 단계 없이 순수 정적 HTML5, CSS, Vanilla JavaScript로 동작합니다.

```bash
python -m http.server 8124
```

브라우저에서 `http://localhost:8124` (메인 연대기) 또는 `http://localhost:8124/deepseek-qb2.html` (748.5B DeepSeek 심층 해부 및 하드웨어 시뮬레이터)을 열면 모든 이미지, SVG 차트, 인터랙티브 시뮬레이터를 확인할 수 있습니다.

## GitHub Pages 배포

- 저장소 루트에 `.nojekyll`이 포함되어 있으며 모든 에셋은 상대 경로(`./assets/...`, `./data/...`)를 사용합니다.
- GitHub Pages 설정에서 `main` 브랜치 루트(`/`)를 선택하면 즉시 배포됩니다.

## 비식별화 원칙

이 저장소의 모든 문서, 코드, 에셋에는 개인 실명, 소속 기관, 사내 이메일, 사설 IP, 내부 호스트명, 로컬 파일 경로, 인증 토큰이 포함되어 있지 않습니다. 공개 Hugging Face 프로필과 Apache-2.0 저장소 링크만 유지합니다.
