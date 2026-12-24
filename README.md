# AI Infrastructure Engineering Chronicle

An independent local AI hardware lab archive documenting the progression from single-workstation unified-memory walls to 1M-context bare-metal prefill, two-node LiteLLM OSS routing, and 748.5B MoE virtual 1-GPU symmetric TP=4 inference on four Blackhole P300c chips.

## Live Site

- **Main Engineering Chronicle (English default, live EN / KO switcher)**: [https://controlguy-ys.github.io/ai-journey-chronicle/](https://controlguy-ys.github.io/ai-journey-chronicle/)
- **748.5B DeepSeek on QuietBox 2 Hardware Deep Dive & Interactive Simulator**: [https://controlguy-ys.github.io/ai-journey-chronicle/deepseek-qb2.html](https://controlguy-ys.github.io/ai-journey-chronicle/deepseek-qb2.html)

## Architecture & Highlights

- **Bilingual Support (EN Default / KO Switcher)**: Both pages render in idiomatic systems-engineering English by default (`<html lang="en">`) with an in-header `EN / KO` switcher persisted via `localStorage` (`chronicle_lang`) and overridable via `?lang=en` or `?lang=ko`. Toggling updates all static copy, dynamic sections, SVG charts (`./assets/chart_*.svg` <-> `./assets/ko/chart_*.svg`), and the live canvas hardware simulator without resetting active view state.
- **Opening 2.5D Depth Cover**: Scroll- and pointer-responsive multi-plane hardware lab cover with full `prefers-reduced-motion` support.
- **Chronological War Stories & Autopsies (`#chronicle`)**: Three AI-infrastructure era filter tabs covering 12 debugging case studies, each structured as Symptom -> Root cause -> Breakthrough -> Measured impact.
- **Technical Progression (`#progression`)**: Three subtractive SVG visualizations, three native HTML comparison tables, and literature-grounded synthesis.
- **Architecture Explorer (`#explorer`)**: Interactive five-profile workbench comparing primary bottlenecks, adopted fixes, rejected alternatives, and silicon measurements.
- **Verified Public Hugging Face Portfolio (`#huggingface`)**: Eight Apache-2.0 repositories under [huggingface.co/yunsooJ](https://huggingface.co/yunsooJ) verified via unauthenticated Hub API checks.
- **748.5B DeepSeek on QuietBox 2 (`./deepseek-qb2.html`)**: Interactive HiDPI hardware-mapping simulator covering 4x Blackhole P300c (480 Tensix cores, 128 GiB GDDR6) + Zen 5 CPU / 256 GiB DDR5, physical memory layout, 0.92 -> 116.66 avg / 153.43 peak tok/s regression autopsies, and GSQ-RCO / MLA / Engram / DSpark-3 kernel analysis.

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
