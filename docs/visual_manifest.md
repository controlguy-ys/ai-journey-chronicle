# Visual Direction & Asset Manifest

- Aesthetic Direction: **Architectural Hardware-Lab Editorial** (cool architectural stone paper + deep matte obsidian keynote stage + single Precision Signal Cobalt focal accent; zero beige/cream, zero dark neon purple, zero pure `#000000`/`#FFFFFF` tokens).
- Unified Style Anchor (for all photographic plates):
  `Medium-format architectural hardware-lab photograph in crisp directional cool studio light, matte anodized obsidian aluminum, precision-machined titanium heatsink arrays, mineral slate surfaces, hairline cobalt optical telemetry reflections, architectural depth of field, zero text, zero letters, zero logos.`
- De-identification & Scope Status: Audited across all raster images (visual inspection via `read_file`, zero embedded text/logos/watermarks) and all SVG/Markdown files (`0` hits for personal names, affiliations, emails, private IPs, internal hostnames, local paths, credentials, workplace/industrial terms, or em/en-dashes).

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
| `./assets/hero_scene.jpg` | JPEG, `1344x756` (`16:9`), 571 KB | Hero Cover `z-scene` (Full-bleed Opening Stage) | Upper **58%** is a calm, uniform matte obsidian-charcoal concrete wall (`#0F141A` to `#21272E`); lower **38%** shows precision anodized compute chassis fins with subtle cobalt telemetry channels receding right. | Place monumental `<h1>` + `<=25`-word subtitle + single CTA cleanly inside the upper 14% to 52% pocket using `--ink-on-dark` (`#F2F5F9`, >12:1 contrast, no full-screen dark scrim needed). Drift `z-scene` slowly on scroll/pointer (`1.0x`). |
| `./assets/hero_fg_silhouette.png` | 32-bit RGBA PNG, `1344x756` (`16:9`), 261 KB | Hero Cover `z-near` (Foreground Depth Layer) | Native transparent cutout (**86.3% transparent**, `13.7%` opaque, `topY = 50.3%`). Crisp anodized cylindrical heatsink baffles anchored off bottom-right (right 36%, bottom 50%) and bottom-left corner (left 19%, bottom 21%). | Layer in front of `hero_scene.jpg` for 2.5D parallax. Drift `2x-2.5x` faster than `z-scene` with subtle opposing fine-pointer parallax; disable transform under `prefers-reduced-motion: reduce`. Clamp inward movement so outer bled edges stay offscreen. |
| `./assets/era_memory_wall.jpg` | JPEG, `1344x756` (`16:9`), 487 KB | Era 1 Chapter Plate (Memory Wall & Local Inference Foundations) | **Left 50%** is smooth, calm dark mineral slate (`#12171E` to `#1E252D`). Right 50% shows densely packed matte obsidian heatsink blocks meeting a vertical brushed titanium barrier with a single cobalt optical beam piercing the aperture. | Pair with left-aligned `--ink-on-dark` (`#F2F5F9`) editorial beat overlay inside the left 46% pocket. |
| `./assets/era_routing_memory.jpg` | JPEG, `1344x756` (`16:9`), 703 KB | Era 2 Chapter Plate (2-Node Personal AI Lab & 1M Context Prefill) | Central dark anodized hexagonal optical prism linking 4 compute blocks via hairline cobalt fibers on **cool brushed light-medium architectural stone** (`#8E949B` to `#B8BDC3`). **Upper-left 45%** is calm uncluttered stone. | Pair with `--ink-primary` (`#10151C`) dark ink inside the upper-left pocket with a subtle feathered stone gradient. |
| `./assets/era_silicon_longcontext.jpg` | JPEG, `1344x756` (`16:9`), 623 KB | Era 3 Chapter Plate & DeepSeek Hero (`748.5B TP=4` Silicon) | Left 58% shows an isometric dark multi-die silicon tile matrix with copper-titanium micro-grid interconnects and a horizontal cobalt optical wave; **right 42%** is calm dark mineral slate (`#0F141B` to `#1B2129`). | Pair with right-aligned `--ink-on-dark` (`#F2F5F9`) beat overlay inside the right 38% pocket, and full-bleed hero backdrop on `deepseek-qb2.html`. |

---

## 3. Bilingual Subtractive SVG Data Visuals (`./assets/chart_*.svg` EN Default + `./assets/ko/chart_*.svg` KO)

All 10 SVGs (5 English defaults in `./assets/` + 5 Korean variants in `./assets/ko/` with identical `viewBox` dimensions) use transparent backgrounds, `tabular-nums`, zero outer card chrome/shadows, strict XML validity, and were visually audited at 2x scale in headless Chromium via `read_file`.

| Relative Path (EN default / KO variant) | `viewBox` & Aspect | Visual Family & Verified Metrics | Intended Section |
|---|---|---|---|
| `./assets/chart_trial_breakthrough.svg` & `./assets/ko/chart_trial_breakthrough.svg` | `0 0 960 540` (`16:9`) | **DeepSeek-V4.1-Flash (748.5B) Decode Throughput Progression**: Linear horizontal average-bar + peak-diamond chart (`0` to `160 tok/s`) tracking `0.92 tok/s` spin regression, `3.49` CPU baseline, `14.85` PP=4 ceiling, `85.10` M7.2, `116.66 / 153.43` M8.2-v3 (256K), and **`v6.2 M12 v4.2 + SmartQueue (1M)` (`116.20 avg / 150.86 peak tok/s`, zero decode regression, `>1,050 t/s` lossless prefill, `3.05x` on-chip chain, `98.2%` BH util)**. | `index.html` `#progression` |
| `./assets/chart_context_throughput.svg` & `./assets/ko/chart_context_throughput.svg` | `0 0 960 580` (`~1.66:1`) | **Qwen4-35B-A3B 1M-Context Prefill TTFT Reduction**: Two-band linear bar chart (`0-500 s` cold 1M prefill from `497.60 s` down to `58.35 s` + zoomed `0-10 s` prefix cache restore at `6.35 s` NVMe and `3.39 s` Host RAM). | `index.html` `#progression` |
| `./assets/chart_fleet_topology.svg` & `./assets/ko/chart_fleet_topology.svg` | `0 0 1000 596` (`~1.68:1`) | **Two-Node Personal AI Lab & Hook-Driven Knowledge Memory Topology**: Subtractive architectural schematic separating clients, `Spark-Node` (LiteLLM v1.112.2 OSS local router, lab monitor/profile switcher, fallback services), `QB2-Node` (4x Blackhole heavy inference featuring `DeepSeek-V4.1-Flash` `v6.2 M12 v4.2`, `116.2 / 150.9 tok/s`, `1M ctx`, `>1,050 t/s` prefill, `SmartQueue`, `0-VRAM ViT`), `Dev-Workstation` (5-lifecycle-hook BGE-M3 + FTS5 Decision DB loop), and `NPU-Laptop` (Lunar Lake NPU 4000). | `index.html` `#progression` |
| `./assets/chart_deepseek_memory_budget.svg` & `./assets/ko/chart_deepseek_memory_budget.svg` | `0 0 960 560` (`~1.71:1`) | **DeepSeek-V4.1-Flash 748.5B Physical Memory Budget (`v6.2` 1M)**: Stacked 4-chip GDDR6 (`127.40 / 127.50 GiB`, 15,744 experts 100% resident, `0 MiB` Vision) + Host DDR5 (`249.3 GiB`: `103.00 GiB` Engram `IQ4_NL`, `~47 GiB` 1M runtime/KV/DMA, `80 GiB / 64-slot FastSlotBuf` at `0.98 GB / 1M slot` & `599 ms` restore + `16 GiB` prefix, `494 MiB` ViT at `1.80 s` TTFT, **`94.3 - 98.0 GiB` free post-1M**, `0.01 GiB` swap). | `deepseek-qb2.html` `#memory-map` |
| `./assets/chart_deepseek_pp_vs_tp.svg` & `./assets/ko/chart_deepseek_pp_vs_tp.svg` | `0 0 960 540` (`16:9`) | **PP=4 Serial Pipeline vs Virtual 1-GPU Symmetric TP=4 (`v6.2 M12 v4.2`)**: Direct architectural and latency comparison (`14.85 -> 116.20 avg / 150.86 peak tok/s`, `143.09 s -> 2.43 s` 1K TTFT `58.9x`, Zero-PCIe on-chip chain `13.56 ms/L / 3.05x`, `73.3 TFLOP/s BFP8_K` indexer, `98.2%` BH util, `64K-256K >1,050 t/s`, `1M 18m 42s` lossless / `15m 54s` M11 Fast). | `deepseek-qb2.html` `#autopsy` |

---

## 4. Integration Notes

1. Use relative paths `./assets/...` throughout `index.html`, `deepseek-qb2.html`, `styles.css`, `app.js`, and `deepseek-hardware-sim.js` for zero-config GitHub Pages hosting.
2. Omit `decoding="async"` on opening hero layer `<img>` elements (`hero_scene.jpg`, `hero_fg_silhouette.png`) so the opening cover renders cleanly on frame one without flash.
3. All chart `<img>` tags default to `./assets/chart_*.svg` (English) and declare `data-svg-en` / `data-svg-ko` attributes swapped live by the header `.lang-switch` control.
4. Keep comparison tables as semantic native HTML `<table>` elements rather than converting them to images.
