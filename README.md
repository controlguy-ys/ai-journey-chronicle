# AI Infrastructure Engineering Chronicle

An independent local AI hardware lab archive documenting the progression from single-workstation unified-memory walls to 1M-context bare-metal prefill, two-node LiteLLM OSS routing, and 748.5B MoE virtual 1-GPU symmetric TP=4 inference (`v6.2 M12 v4.2`, full 1M context, Zero-PCIe On-Chip Sparse Attention Chain, and 4-lane `SmartQueue`) on four Blackhole P300c chips.

## Live Site

- **Unified 6-Model QuietBox 2 Hardware Observatory (3×2 Hub + 6 Deep Reports · 11 EN/KO SVGs · 87 Receipts · EN/KO/JA/ZH)**: [https://tech.overtimeworks.kr/en/qb2/](https://tech.overtimeworks.kr/en/qb2/) · [GSQ-RCO Interactive Visualizers A & B (`minicpm5-gsq-rco`)](https://tech.overtimeworks.kr/en/qb2/minicpm5-gsq-rco) (16-weight Block GSQ Explorer + `<1 ms` 111-group MCKP Knapsack Allocator + KaTeX proofs + live KO/Python collapse tabs; source & commit chain [`9617000`](https://github.com/controlguy-ys/tt-notes/commit/9617000a148605d5847ddd36f3a513b1bc687332) · [`c2348af`](https://github.com/controlguy-ys/tt-notes/commit/c2348af) · [`88dab1f`](https://github.com/controlguy-ys/tt-notes/commit/88dab1f) at [github.com/controlguy-ys/tt-notes](https://github.com/controlguy-ys/tt-notes))
- **Main Engineering Chronicle (English default, live EN / KO switcher)**: [https://controlguy-ys.github.io/ai-journey-chronicle/](https://controlguy-ys.github.io/ai-journey-chronicle/)
- **748.5B DeepSeek on QuietBox 2 Hardware Deep Dive & Interactive Simulator**: [https://controlguy-ys.github.io/ai-journey-chronicle/deepseek-qb2.html](https://controlguy-ys.github.io/ai-journey-chronicle/deepseek-qb2.html)

## Architecture & Highlights

- **Bilingual Support (EN Default / KO Switcher)**: Both pages render in idiomatic systems-engineering English by default (`<html lang="en">`) with an in-header `EN / KO` switcher persisted via `localStorage` (`chronicle_lang`) and overridable via `?lang=en` or `?lang=ko`. Toggling updates all static copy, dynamic sections, SVG charts (`./assets/chart_*.svg` <-> `./assets/ko/chart_*.svg`), and the live canvas hardware simulator without resetting active view state.
- **Opening 2.5D Depth Cover**: Scroll- and pointer-responsive multi-plane hardware lab cover with full `prefers-reduced-motion` support.
- **Chronological War Stories & Autopsies (`#chronicle`)**: Three AI-infrastructure era filter tabs covering 12 debugging case studies (2026.05 - 2026.12.26), each structured as Symptom -> Root cause -> Breakthrough -> Measured impact.
- **Technical Progression (`#progression`)**: Three subtractive SVG visualizations, three native HTML comparison tables (including full `1K..1M` `v6.2 M12 v4.2` lossless + `M11 Fast` + 1M warm scaling), and literature-grounded synthesis.
- **Architecture Explorer (`#explorer`)**: Interactive five-profile workbench comparing primary bottlenecks, adopted fixes, rejected alternatives, and silicon measurements.
- **Verified Public Hugging Face Portfolio (`#huggingface`)**: Nine Apache-2.0 repositories under [huggingface.co/yunsooJ](https://huggingface.co/yunsooJ) verified via unauthenticated Hub API checks, led by `hy4.1-flash-220b-gsq-rco-qb2` (220B Zero-BFP2, AIME25 `100%`, GPQA `96%`, `85.5 / 123.8 tok/s`) and `DeepSeek-V4.1-Flash-1214-GSQ-RCO-QB2` (`v6.2 M12 v4.2 + SmartQueue`), complemented by `Qwen4-35B-A3B` Phase C (`KL R²=0.9995`, `511.7 tok/s`) and 100% QB2-standalone `MiniCPM5-15B` (`PPL R²=0.99992`, `-80.8%` KL, `36.6x` KO PPL rescue) real-silicon GSQ-RCO studies.
- **748.5B DeepSeek on QuietBox 2 (`./deepseek-qb2.html`)**: Interactive 6-stage HiDPI hardware-mapping simulator covering 4x Blackhole P300c (480 Tensix cores, 128 GiB GDDR6) + Zen 5 CPU / 256 GiB DDR5, `v6.2 M12 v4.2` Zero-PCIe On-Chip Sparse Attention Chain (`13.56 ms/L`, `3.05x`, `98.2%` BH util), `116.20 avg / 150.86 peak tok/s` decode, `>1,050 tok/s` lossless prefill (`1M` in `18m 42s` / `15m 54s` M11 Fast), `129 ms` / `599 ms` 1M warm restore, 4-lane `SmartQueue` multi-user preemption, `1.80 s` 0-VRAM CPU Vision, and GSQ-RCO / MLA / YOCO / Engram / DSpark-3 kernel analysis.

## Local Preview

Pure static HTML5, CSS, and Vanilla JavaScript with zero build step or bundler dependencies.

```bash
python -m http.server 8124
```

Open `http://localhost:8124/` (main chronicle) or `http://localhost:8124/deepseek-qb2.html` (748.5B DeepSeek deep dive and hardware simulator). Pass `?lang=ko` or `?lang=en` to force a language directly.

## GitHub Pages Deployment

- `.nojekyll` is present at the repository root and all assets use relative paths (`./assets/...`, `./data/...`).
- Deploying from the `main` branch root (`/`) serves both pages directly.

## Scope & De-Identification Policy

This repository focuses strictly on independent local AI hardware, bare-metal inference, quantization, local routing, and open-weight releases. All documents, source files, and assets exclude personal legal names, affiliations, emails, private IP addresses, internal hostnames, local filesystem paths, and credentials. Only the public Hugging Face handle and Apache-2.0 repository links are retained.
