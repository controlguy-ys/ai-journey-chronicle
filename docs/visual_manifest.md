# Visual Direction & Asset Manifest

- Aesthetic Direction: **Architectural Hardware-Lab Editorial** (cool architectural stone paper + deep matte obsidian keynote stage + single Precision Signal Cobalt focal accent; zero beige/cream, zero dark neon purple, zero pure `#000000`/`#FFFFFF` tokens).
- Unified Style Anchor (for all Nano Banana photographic plates):
  `Medium-format architectural hardware-lab photograph in crisp directional cool studio light, matte anodized obsidian aluminum, precision-machined titanium heatsink arrays, mineral slate surfaces, hairline cobalt optical telemetry reflections, architectural depth of field, zero text, zero letters, zero logos.`
- De-identification Status: Audited across all raster images (visual inspection via `read_file`, zero embedded text/logos/watermarks) and all SVG/Markdown files (`0` hits for personal names, emails, company/customer names, private IPs, local paths, tokens, or em/en-dashes).

---

## 1. Finalized CSS Palette Tokens

| Token | Hex | Role | Contrast / WCAG Note |
|---|---|---|---|
| `--bg-page` | `#F6F8FA` | Primary light architectural stone page ground | Seamless match for transparent SVGs and native HTML tables |
| `--bg-surface` | `#FCFDFF` | Elevated clean sheet surface | Subtle structural lift over `--bg-page` |
| `--bg-subtle` | `#EDF1F6` | Quiet table header / segmented control tint | Low-chroma cool stone tint |
| `--bg-obsidian` | `#0C1117` | Opening hero stage & dark chapter backdrop | Matches `hero_scene.jpg` upper obsidian wall |
| `--bg-obsidian-soft` | `#151D27` | Secondary dark mineral slate surface | Smooth continuation of dark chapter plates |
| `--ink-primary` | `#10151C` | Primary ink on light surfaces | `17.5:1` on `--bg-page` (WCAG AAA) |
| `--ink-secondary` | `#4A5564` | Secondary / metadata ink on light surfaces | `7.2:1` on `--bg-page` (WCAG AAA) |
| `--ink-on-dark` | `#F2F5F9` | Primary display & body ink on dark obsidian plates | `17.2:1` on `--bg-obsidian` (WCAG AAA) |
| `--ink-on-dark-muted` | `#B6C3D4` | Secondary ink on dark obsidian plates | `10.5:1` on `--bg-obsidian` (WCAG AAA) |
| `--line-subtle` | `#D5DDE6` | `1px` architectural hairline on light surfaces | Structural separation without heavy boxes |
| `--line-dark` | `#263242` | `1px` hairline on dark obsidian surfaces | Quiet divider on dark stages |
| `--accent-primary` | `#1A56DB` | Precision Signal Cobalt focal accent (light ground) | `6.1:1` on `--bg-page` (WCAG AA/AAA) |
| `--accent-on-dark` | `#639BFF` | Precision Signal Cobalt highlight (dark stage) | `6.8:1` on `--bg-obsidian` (WCAG AAA) |
| `--accent-trial` | `#B8421E` | Oxide Vermilion (reserved strictly for SVG failure / bottleneck series) | `5.6:1` on `--bg-page` (WCAG AA) |

---

## 2. Raster Photographic Plates & 2.5D Depth Layers (`./assets/`)

All 5 raster assets are exact `1344 x 756` (`16:9`), visually inspected via `read_file`, 100% text-free and logo-free.

| Relative Path | Format & Size | Plane / Section | Composition & Open Copy Pocket | Typography Pairing & Parallax Guidance |
|---|---|---|---|---|
| `./assets/hero_scene.jpg` | JPEG, `1344x756` (`16:9`), 571 KB | Hero Cover `z-scene` (Full-bleed Opening Stage) | Upper **58%** is a calm, uniform matte obsidian-charcoal concrete wall (`#0F141A` to `#21272E`); lower **38%** shows precision anodized compute chassis fins with subtle cobalt telemetry channels receding right. | Place monumental Korean `<h1>` + `<=25`-word subtitle + single CTA cleanly inside the upper 14% to 52% pocket using `--ink-on-dark` (`#F2F5F9`, >12:1 contrast, no full-screen dark scrim needed). Drift `z-scene` slowly on scroll/pointer (`1.0x`). |
| `./assets/hero_fg_silhouette.png` | 32-bit RGBA PNG, `1344x756` (`16:9`), 261 KB | Hero Cover `z-near` (Foreground Depth Layer) | Native transparent cutout (**86.3% transparent**, `13.7%` opaque, `topY = 50.3%`). Crisp anodized cylindrical heatsink baffles anchored off bottom-right (right 36%, bottom 50%) and bottom-left corner (left 19%, bottom 21%). | Layer in front of `hero_scene.jpg` (and optionally in front of lower hero headline edge for Z-sandwiched 2.5D parallax). Drift `2x-2.5x` faster than `z-scene` with subtle opposing fine-pointer parallax; disable transform under `prefers-reduced-motion: reduce`. Clamp inward movement so outer bled edges stay offscreen. |
| `./assets/era_memory_wall.jpg` | JPEG, `1344x756` (`16:9`), 487 KB | Era 2 Chapter Plate (Local Inference Memory Wall & DGX Spark Tuning) | **Left 50%** is smooth, calm dark mineral slate (`#12171E` to `#1E252D`). Right 50% shows densely packed matte obsidian heatsink blocks meeting a vertical brushed titanium barrier with a single cobalt optical beam piercing the aperture. | Ideal for left-aligned `--ink-on-dark` (`#F2F5F9`) editorial beat overlay inside the left 46% pocket, or clean 16:9 asymmetric chapter header. |
| `./assets/era_silicon_longcontext.jpg` | JPEG, `1344x756` (`16:9`), 623 KB | Era 3 / 4 Chapter Plate (Tenstorrent QB2 1M Prefill & 748.5B TP=4 Silicon) | Left 58% shows an isometric dark multi-die silicon tile matrix with copper-titanium micro-grid interconnects and a horizontal cobalt optical wave; **right 42%** is calm dark mineral slate (`#0F141B` to `#1B2129`). | Ideal for right-aligned `--ink-on-dark` (`#F2F5F9`) beat overlay inside the right 38% pocket, or full-width chapter break with subtle scroll parallax. |
| `./assets/era_routing_memory.jpg` | JPEG, `1344x756` (`16:9`), 703 KB | Era 3 / 4 Platform & Memory Plate (Central LiteLLM Hub & Hook-Driven Knowledge Graph) | Central dark anodized hexagonal optical prism linking 4 compute blocks via hairline cobalt fibers on **cool brushed light-medium architectural stone** (`#8E949B` to `#B8BDC3`). **Upper-left 45%** is calm uncluttered stone. | Because the ground is light-medium stone, pair with `--ink-primary` (`#10151C`) dark ink if overlaying text in the upper-left pocket, or display as an unboxed 16:9 editorial plate directly on `--bg-page` (`#F6F8FA`). |

---

## 3. Subtractive Inline-Ready SVG Data Visuals (`./assets/chart_*.svg`)

All 3 SVGs use transparent backgrounds (blending seamlessly onto `--bg-page: #F6F8FA` or `--bg-surface: #FCFDFF`), `tabular-nums`, zero outer card chrome/shadows, zero fabricated numbers, and were visually verified at 2x resolution in headless Chromium via `read_file`.

| Relative Path | `viewBox` & Aspect | Title & Visual Family | Intended Section | Verified Primary Data Sources |
|---|---|---|---|---|
| `./assets/chart_trial_breakthrough.svg` | `0 0 960 540` (`16:9`) | **DeepSeek-V4.1-Flash (748.5B) 추론 처리량 단계별 돌파**: Linear horizontal average-bar + peak-diamond progression (`0` to `160 tok/s`) highlighting the `0.92 tok/s` spin regression, `3.49` CPU baseline, `14.85` PP=4 ceiling, and `85.10 -> 116.66 avg / 153.43 peak tok/s` Virtual 1-GPU TP=4 jump. | Era 4 / Technical Progression & Breakthroughs | `docs/chronicle_dossier.md` Section 1 & Section 4 Dataset A; `docs/deep_research_context.md` Section 3.1 & Section 5 (#8) |
| `./assets/chart_context_throughput.svg` | `0 0 960 580` (`~1.66:1`) | **Qwen4-35B-A3B 1M 컨텍스트 프리필 지연시간 단축**: Aligned two-band linear bar chart (`0-500 s` cold 1M prefill from `497.60 s` down to `58.35 s` + zoomed `0-10 s` prefix cache restore at `6.35 s` NVMe and `3.39 s` Host RAM). | Era 3 / Silicon X-Ray 1M Prefill Analysis | `docs/chronicle_dossier.md` Section 1, Era 3 #5 & Section 4 Dataset B; `docs/deep_research_context.md` Section 2.3 & Section 5 (#4) |
| `./assets/chart_fleet_topology.svg` | `0 0 1000 596` (`~1.68:1`) | **2-노드 로컬 AI 플랫폼 및 훅 기반 지식 메모리 토폴로지**: Subtractive architectural schematic separating clients, `Spark-Node` (LiteLLM OSS 3-axis governance + Ops Console + fallback services), `QB2-Node` (4x Blackhole heavy inference), `Dev-Workstation` (5-lifecycle-hook BGE-M3 + FTS5 Decision DB feedback loop), and `NPU-Laptop` (Lunar Lake NPU 4000). | Architecture / Interactive Explorer & Memory Section | `docs/chronicle_dossier.md` Era 3 #1-2, Era 4 #1 & Section 4 Dataset C; `docs/deep_research_context.md` Section 4.1-4.2 |

---

## 4. Integration Notes for `@builder`

1. Use relative paths `./assets/...` throughout `index.html`, `styles.css`, and `app.js` for zero-config GitHub Pages hosting.
2. Omit `decoding="async"` on Beat-0 hero layer `<img>` elements (`hero_scene.jpg`, `hero_fg_silhouette.png`) so the opening cover renders cleanly on frame one without flash.
3. All SVG charts can be embedded via `<img src="./assets/chart_*.svg" alt="..." loading="lazy">` or inlined directly; their typography uses `'Pretendard', 'Noto Sans KR', 'Malgun Gothic', -apple-system, sans-serif` with `tabular-nums`, matching the site's 2-font system seamlessly.
4. Keep native HTML comparison tables (`docs/deep_research_context.md` Table 2.1, Table 3.2, Table 5) as semantic `<table>` elements rather than converting them to images.
