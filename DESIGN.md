# LinePulse AI — 2036 Spatial Ceramic Design System (`DESIGN.md`)

Extracted and synthesized from `stitch-ref/stitch-export.html` as the visual, structural, and typographic source of truth for **LinePulse AI** (Autonomous Industrial OS for CNC Machining).

---

## 1. Design Philosophy: 2036 Spatial Ceramic
- **Aesthetic**: Tactile, bright, architectural ceramic surfaces floating on a cool pearl canvas—replacing dark-mode "cyberpunk" dashboards with cleanroom-grade precision.
- **Depth & Lighting**: Soft, diffused multi-layered ambient shadows (`rgba(15, 23, 42, 0.05–0.08)`) paired with 1px pure white specular edge highlights (`border: 1px solid #FFFFFF` or `rgba(255,255,255,0.8)`), frosted glass (`backdrop-blur-xl`), and subtle ambient radial glows.
- **Geometry**: Generous `28px` squircle radii (`rounded-[28px]`) on primary ceramic trays and bento cards, `18px–20px` on nested telemetry panels, and `9999px` full pills for navigation bars, CTAs, and status badges.

---

## 2. Color Palette (Spatial Ceramic Tokens)

| Token | Hex | Usage |
| :--- | :--- | :--- |
| **Pearl Canvas** (`--bg-canvas`) | `#F4F6FA` | Primary page background, cleanroom base |
| **Surface Bright** (`--bg-surface-bright`) | `#F8F9FF` | Subtle lifted section backgrounds & radial glow highlights |
| **Surface Low** (`--bg-surface-low`) | `#EFF3FF` | Nested bento wells, waveform containers, metric tiles |
| **Surface High** (`--bg-surface-high`) | `#DFE9FC` | Active nav pills, case study containers, subtle dividers |
| **Elevated Glass Card** (`--bg-card`) | `#FFFFFF` | Primary ceramic cards (`bg-white/85` to `bg-white/95` + `backdrop-blur-xl`) |
| **Obsidian Ink** (`--ink-primary`) | `#0F172A` | Primary headings, primary CTA pill fill, high-contrast telemetry |
| **Slate Secondary Ink** (`--ink-secondary`) | `#475569` | Body copy, secondary labels, axis/metadata |
| **Muted Outline Ink** (`--ink-muted`) | `#64748B` | Captions, struck-through rerouted machine IDs |
| **Emerald Active** (`--accent-emerald`) | `#10B981` | Healthy spindle state, OEE gains, verified 8D signatures, SLA safe |
| **Emerald Tint** (`--accent-emerald-soft`) | `#D1FAE5` | Healthy status badge background (`#065F46` text) |
| **Cyan Telemetry** (`--accent-cyan`) | `#06B6D4` | CP-SAT solver routing paths, orbital 3D rings, live edge stream |
| **Cyan Tint** (`--accent-cyan-soft`) | `#CFFAFE` | Solver badge background (`#155E75` text) |
| **Amber Drift** (`--accent-amber`) | `#F59E0B` | Tool wear warning, thermal drift threshold alert |
| **Amber Tint** (`--accent-amber-soft`) | `#FEF3C7` | Warning badge background (`#92400E` text) |
| **Critical Fault** (`--accent-rose`) | `#EF4444` | Critical spindle lockup risk, rerouted degraded line (`CNC-02`) |

---

## 3. Typography & Minimum Readability Guardrails

- **Primary Sans (`--font-sans`)**: `Plus Jakarta Sans` (weights 400, 500, 600, 700, 800) — used for display headlines, section titles, navigation, and body copy.
- **Technical Mono (`--font-mono`)**: `JetBrains Mono` (weights 400, 500, 600, 700) — used for CNC telemetry (`14,200 RPM`, `120ms`, `0.124 mm/s²`), SHAP values, timestamps, and badge pills.

### Strict Font-Size Floor (No Cramped Micro-Text)
- **Display Hero**: `48px–72px` (`clamp(2.75rem, 5vw, 4.5rem)`), `line-height: 1.06`, `letter-spacing: -0.03em`, weight `700`.
- **Headline LG**: `36px–42px`, `line-height: 1.15`, `letter-spacing: -0.02em`, weight `700`.
- **Headline MD**: `24px–28px`, `line-height: 1.25`, `letter-spacing: -0.015em`, weight `600`.
- **Headline SM**: `20px`, `line-height: 1.35`, weight `600`.
- **Body Text (Global Default)**: **`17px–18px`** (`1.0625rem`–`1.125rem`), `line-height: 1.65`, weight `400`.
- **Labels, Badges, Captions & Code Telemetry (Minimum Floor)**: **`14px` (`0.875rem`) minimum** globally across all UI labels, pills, chart axes, table cells, and status badges. Never render 10px–13px micro-text.

---

## 4. Radii, Shadows & Surface Elevation

- **Squircle Card Radius**: `28px` (`rounded-[28px]` / `rounded-squircle`) for all primary bento cards, 3D viewport trays, and dashboard panels.
- **Inner Module Radius**: `18px` (`rounded-[18px]`) for nested telemetry wells, Gantt lanes, and SHAP bars.
- **Pill Radius**: `9999px` (`rounded-full`) for floating header nav, action buttons, and status pills.
- **Ceramic Card Shadow**: `0 12px 32px -4px rgba(15, 23, 42, 0.06), 0 4px 12px -2px rgba(15, 23, 42, 0.02)`
- **Elevated Tray Shadow**: `0 24px 50px -12px rgba(15, 23, 42, 0.08), 0 4px 16px -2px rgba(15, 23, 42, 0.02)`
- **Specular Border**: `1px solid rgba(255, 255, 255, 0.9)`

---

## 5. Structural Layout & Component Architecture (from `stitch-export.html`)

1. **Floating Navigation Pill**: Fixed top `max-w-7xl` ceramic glass pill (`bg-white/80 backdrop-blur-xl rounded-full`) with brand mark (`LinePulse`), live OS badge, center anchor links (`Platform`, `Causal Twin`, `8D Compliance`, `ROI Calculator`), and dual CTAs (`Launch Live Control Tower` → `/dashboard`, `Book Plant Pilot`).
2. **Hero Section**: Asymmetric 12-col grid (or full-bleed 3D canvas with directional `#F4F6FA` ceramic scrim on left) featuring eyebrow pulse pill, bold `Zero Unplanned Downtime. Zero Missed OEM SLAs.` headline, 18px subheadline, primary/secondary pill CTAs, 3-column micro proof strip (`120ms CP-SAT Dispatch`, `₹18L–₹35L/yr Saved Per Plant`, `100% Ready IATF 16949 Audits`), and right-side **3D Interactive CNC Spindle / Ceramic Machine Display** with floating telemetry overlays.
3. **3-Step Bento Architecture Grid**:
   - **Step 01 — Causal Predictive Watcher**: Harmonic waveform + critical wear threshold + SHAP feature bars (`Tool Wear`, `Torque`, `Process Temp`).
   - **Step 02 — OR-Tools Schedule Recovery**: Node routing visualization (`CNC-02 Degraded` → `CNC-03 Calibrated` in `<150ms`) + Late Penalty `₹0.00` & OEE Preserved.
   - **Step 03 — One-Click IATF 8D Dossier**: D1–D8 checklist + SHA-256 verification pill.
4. **Quantified Economic Ledger (ROI Strip)**: 4-column metric grid (`94.8% Plant OEE`, `0 min SLA Breaches`, `3 Secs 8D Turnaround`, `₹28.4L Annual Net Profit Recovered`).
5. **Control Tower (`/dashboard`)**: Live Digital Twin combining React Flow causal machine topology (`CNC-01`..`CNC-04`), real-time telemetry & SHAP breakdown, `Inject Tool Drift` simulation trigger, Before/After CP-SAT Gantt schedule comparison, `Watcher → Simulator → Planner` AI reasoning trace, and one-click IATF 16949 8D Audit Dossier modal/drawer.
