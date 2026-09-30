# CS Lab Design System Specification

> Extracted directly from the Stitch project **CS Lab IDE** (`projects/15537420336016592988`).  
> This document acts as the visual source of truth for the entire platform.

---

## 1. Color Palette

The color system is derived from Material Design 3 and tailored for academic engineering software with dual light/dark workspaces (light administrative and dashboard surfaces, charcoal/dark IDE terminal).

### 1.1 Primary & Brand Palette
| Token | Hex Value | Role / Usage |
| :--- | :--- | :--- |
| `primary` | `#003636` / `#061445` (Theme anchor: `#003636`) | Main brand accent, active state text, primary button backgrounds |
| `primary-container` | `#064e4e` (Theme Indigo: `#1e2a5a`) | High-priority container background, active navigation pill background |
| `on-primary` | `#ffffff` | Text/icons on primary surfaces |
| `on-primary-container` | `#83bebd` / `#8792c9` | Text/icons on primary container surfaces |
| `primary-fixed` | `#b1eded` / `#dde1ff` | Chip/badge tint background |
| `primary-fixed-dim` | `#96d1d0` / `#b8c4fe` | Accent glows, muted primary indicators |
| `on-primary-fixed` | `#002020` / `#091747` | High contrast text on fixed primary tints |
| `on-primary-fixed-variant` | `#084f4f` / `#384475` | Medium contrast text on fixed primary tints |

### 1.2 Secondary & Tertiary Palette
| Token | Hex Value | Role / Usage |
| :--- | :--- | :--- |
| `secondary` | `#795900` / `#5a51b1` | Secondary accents, metric progress, OS course badges |
| `secondary-container` | `#ffc329` / `#a29aff` | In-progress indicators, warning cards, secondary progress bars |
| `on-secondary` | `#ffffff` | Content on secondary surfaces |
| `on-secondary-container` | `#6f5100` / `#362b8b` | Content on secondary container surfaces |
| `secondary-fixed` | `#ffdf9f` / `#e4dfff` | Amber badge background |
| `tertiary` | `#233143` / `#2a1300` | Deep slate/navy tertiary accent, Networks course badge |
| `tertiary-container` | `#39475a` / `#482500` | Tertiary container backgrounds |
| `tertiary-fixed` | `#d5e3fc` / `#ffdcc1` | Submitted/info badge backgrounds |
| `on-tertiary-fixed` | `#0d1c2e` / `#2e1500` | Text on tertiary badge |

### 1.3 Surface, Background & Neutral Palette
| Token | Hex Value | Role / Usage |
| :--- | :--- | :--- |
| `background` | `#f7f9fb` / `#fbf8fd` | Application canvas background |
| `surface` | `#FFFFFF` | Standard card, sidebar, topbar, modal backgrounds |
| `surface-bright` | `#f7f9fb` | Highlighted surfaces, example problem containers |
| `surface-dim` | `#d8dadc` / `#dbd9de` | Darkened light surfaces |
| `surface-container-lowest` | `#ffffff` | Editor canvas, pure white card contents |
| `surface-container-low` | `#f2f4f6` / `#f5f3f7` | Inset backgrounds, sidebar hover state, search inputs |
| `surface-container` | `#eceef0` / `#efedf2` | Neutral containers, dividers |
| `surface-container-high` | `#e6e8ea` / `#eae7ec` | Elevated containers, hovered list rows |
| `surface-container-highest`| `#e0e3e5` / `#e4e1e6` | Outlines, progress bar tracks |
| `on-surface` | `#191c1e` / `#1b1b1f` | Main body typography on light surfaces |
| `on-surface-variant` | `#3f4848` / `#45464f` | Secondary labels, descriptions |
| `text-main` | `#0F172A` | Slate-900 high-emphasis text |
| `text-muted` | `#64748B` | Slate-500 muted text, timestamps, table subtitles |
| `outline` | `#707978` / `#767680` | Subtle borders, structural dividers |
| `outline-variant` | `#bfc8c8` / `#c6c5d0` | Low-contrast element borders (opacity 20%-50%) |
| `glass-stroke` | `rgba(255, 255, 255, 0.3)` | Glassmorphic highlight borders (top and left) |

### 1.4 Status & Feedback Palette
| State | Badge BG | Badge Text / Dot | Border | Usage |
| :--- | :--- | :--- | :--- | :--- |
| **Success / Graded / Active** | `#D1FAE5`/60 or `primary-fixed/30` | `#059669` / `#10B981` | `#A7F3D0` | Graded assignments (90%+), active users, accepted tests |
| **In Progress / Warning** | `secondary-fixed/20` (`#ffdf9f`) | `#795900` / `#D97706` | `secondary-fixed/50` | Work in progress, pending review |
| **Submitted / Info** | `tertiary-fixed/30` (`#d5e3fc`) | `#0d1c2e` / `#0369A1` | `tertiary-fixed/50` | Submitted labs, student roles |
| **Error / Failed / Suspended** | `#FEE2E2` / `error-container` (`#ffdad6`) | `#ba1a1a` / `#EF4444` | `#FECACA` / `error` | Test failures, suspended users, missed deadlines |

### 1.5 Terminal & Code Palette (Dark Surface)
| Token / Element | Hex Value | Usage |
| :--- | :--- | :--- |
| `terminal-bg` | `#27272a` (zinc-800) | Bottom IDE console / test panel background |
| `terminal-header` | `#33363d` | Test result tab bar, test case column headers |
| `terminal-border` | `#3f3f46` / `zinc-700` | Console dividers and card boundaries |
| `terminal-subcard-bg` | `#33363d` | Test detail outer container |
| `terminal-code-block` | `#27272a` | Test input/output monospace preview |
| `code-keyword` | `#003636` (in light editor) | C++/Python keywords |
| `code-type` | `#2b6767` | Type declarations (`vector`, `int`, `unordered_map`) |
| `code-string` | `#6f5100` | String literals and library includes |
| `code-comment` | `#64748B` | Inline comments |
| `code-number` | `#084f4f` | Numeric constants |
| `code-func` | `#39475a` | Function and method names |
| `submit-accent` | `#F79D2A` (hover `#e08922`)| Online IDE "Submit" primary action button |

---

## 2. Typography

The platform utilizes a structured multi-font system:
- **Headlines & Display:** `Outfit` (fallback: `Inter`, sans-serif) for energetic, crisp titles.
- **Body & Labels:** `Inter`, sans-serif for high-legibility UI copy and data labels.
- **Code & Terminal:** `JetBrains Mono`, monospace for source code, terminal output, and numeric constraints.
- **Iconography:** `Material Symbols Outlined` (Google Fonts).

### 2.1 Font Scale & Hierarchy

| Style Token | Font Family | Size | Line Height | Weight | Letter Spacing | Common Usage |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `display-lg` | Outfit | 48px | 1.1 (52.8px) | 600 (SemiBold) | `-0.03em` | Auth headings, major hero titles |
| `display-lg-mobile`| Outfit | 32px | 1.2 (38.4px) | 600 (SemiBold) | `-0.02em` | Mobile page titles |
| `headline-xl` | Outfit | 32px | 1.3 (41.6px) | 500 / 600 | `-0.01em` | Desktop page titles (Dashboard, IDE problem title) |
| `headline-md` | Outfit | 24px | 1.4 (33.6px) | 500 / 600 | Normal | Section headings, card group titles, modal titles |
| `body-lg` | Inter | 18px | 1.6 (28.8px) | 400 (Regular) | Normal | Introductory body copy, lead descriptions |
| `body-base` | Inter | 16px | 1.6 (25.6px) | 400 (Regular) / 500 | Normal | Standard body copy, problem descriptions, form inputs |
| `body-sm` | Inter | 14px | 1.5 (21.0px) | 400 (Regular) | Normal | Secondary subtitles, table cells, constraint text |
| `label-md` | Inter | 13px–14px | 1.2 (16.8px) | 500 / 600 | `0.02em`–`0.05em` | Button text, navigation items, status badges, table headers |
| `code-base` / `mono` | JetBrains Mono | 14px | 1.5–1.6 (22px) | 400 / 500 | Normal | Code editor text, line numbers, terminal test cases, diffs |
| `caption-xs` | Inter | 11px–12px | 1.2 | 500 / 600 | Normal | Small badge counters, progress % labels, timestamps |

---

## 3. Spacing System

Based on a strict 4px base grid (`unit: 4px`):

| Token | Dimension | Tailwind Equivalent | Primary Usage |
| :--- | :--- | :--- | :--- |
| `unit` | 4px | `1` | Micro-offsets, indicator dots |
| `xs` | 8px (0.5rem) | `2` | Element internal gaps, icon-to-label gap |
| `sm` | 16px (1rem) | `4` | Card internal padding, button X padding, form element gap |
| `gutter` | 24px (1.5rem) | `6` | Grid gap between dashboard cards, pane splits |
| `md` | 24px (1.5rem) | `6` | Standard container padding, modal body padding |
| `margin-edge` | 32px (2rem) | `8` | Canvas horizontal page gutters |
| `lg` | 40px (2.5rem) | `10` | Section spacing, auth card padding |
| `xl` | 64px (4rem) | `16` | Major layout separations, top header brand margin |

---

## 4. Border Radius

| Token | Value | Tailwind Class | Application |
| :--- | :--- | :--- | :--- |
| `sm` | 4px (0.25rem) | `rounded-sm` | Small badges, diff tags, execution time chips |
| `md` | 6px–8px (0.5rem) | `rounded-md` / `rounded-lg` | Buttons, select dropdowns, editor panels, table avatars |
| `DEFAULT` | 16px (1rem) | `rounded-DEFAULT` / `rounded-xl` | IDE workspace panes, terminal frame, standard cards |
| `lg` | 24px–32px (2rem)| `rounded-2xl` / `rounded-[24px]` | Bento metric cards, large user management glass containers |
| `full` | 9999px | `rounded-full` | Pills, status badges, circular avatars, search bars, CTA buttons |

---

## 5. Shadows & Glassmorphism

### 5.1 Elevation Levels
- **Level 1 (Subtle cards & inputs):**  
  `box-shadow: 0 1px 3px 0 rgba(0, 0, 0, 0.05), 0 1px 2px 0 rgba(0, 0, 0, 0.03);`  
  (Tailwind: `shadow-sm shadow-primary/5`)
- **Level 2 (Bento cards & panels):**  
  `box-shadow: 0 4px 24px -4px rgba(6, 78, 78, 0.04), 0 2px 8px -2px rgba(6, 78, 78, 0.02);`
- **Level 3 (Auth cards & floating action containers):**  
  `box-shadow: 0 8px 30px rgba(6, 78, 78, 0.06);`
- **Level 4 (Terminal & popover modals):**  
  `box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.25), 0 8px 10px -6px rgba(0, 0, 0, 0.2);`

### 5.2 Glassmorphism Recipe (`glass-card` / `glass-panel`)
```css
.glass-panel {
  background: rgba(255, 255, 255, 0.85);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  border-top: 1px solid rgba(255, 255, 255, 0.5);
  border-left: 1px solid rgba(255, 255, 255, 0.5);
  border-right: 1px solid rgba(191, 200, 200, 0.2);
  border-bottom: 1px solid rgba(191, 200, 200, 0.2);
}
```

---

## 6. Button Styles

### 6.1 Primary Solid Button
- **Structure:** `px-6 py-2.5` (or `py-3.5` for full-width pills), `rounded-full` or `rounded-lg`
- **Styling:** `bg-primary text-on-primary font-label-md text-label-md shadow-sm`
- **Hover/Active:** `hover:bg-primary-container active:scale-95 transition-all duration-150`

### 6.2 Primary Accent (IDE Submit Button)
- **Structure:** `px-4 py-1.5 rounded-md font-label-md text-label-md`
- **Styling:** `bg-[#F79D2A] text-white hover:bg-[#e08922] shadow-sm shadow-[#F79D2A]/20 transition-colors`

### 6.3 Secondary / Outlined Button
- **Structure:** `px-4 py-1.5` (IDE) or `px-6 py-2.5` (Dashboard), `rounded-md` or `rounded-full`
- **Styling:** `border border-primary text-primary bg-white hover:bg-surface-container-low transition-colors`

### 6.4 Sidebar Navigation Link Button
- **Inactive:** `px-4 py-3 rounded-xl text-text-muted hover:text-on-surface hover:bg-surface-container-high transition-all flex items-center gap-sm`
- **Active:** `px-4 py-3 rounded-xl bg-primary-container text-on-primary-container font-bold flex items-center gap-sm shadow-sm`

### 6.5 Icon Action Buttons
- **Style:** `w-9 h-9 p-2 rounded-full text-text-muted hover:text-primary hover:bg-[#E0F2FE] transition-colors flex items-center justify-center`
- **Destructive Icon:** `hover:text-error hover:bg-[#FEE2E2]`

---

## 7. Input & Form Styles

### 7.1 Text / Email / Password Inputs
- **Base Style:** `w-full py-3 bg-surface-container-low border border-outline-variant/30 rounded-full font-body-sm text-[15px] text-text-main placeholder:text-on-surface-variant/40 outline-none transition-all`
- **With Icon:** `pl-12 pr-4` (Icon centered vertically at `left-4`)
- **Focus State:** `focus:ring-2 focus:ring-primary/20 focus:border-primary`
- **Rectangular Alternative (Auth/IDE Forms):** `rounded-DEFAULT (16px)` with `bg-surface-container-lowest border-outline-variant/50`

### 7.2 Select / Dropdowns
- **Appearance:** `appearance-none bg-surface-container-low border border-outline-variant/30 rounded-full px-4 py-3 font-body-sm text-[14px] text-text-main cursor-pointer`
- **IDE Topbar Select:** Compact `rounded-md px-3 py-1.5 font-label-md text-label-md bg-surface-container-lowest border-outline-variant`

### 7.3 Checkbox
- **Size & Style:** `w-4 h-4 rounded text-primary-container border-outline-variant focus:ring-primary-container cursor-pointer`

---

## 8. Card Styles

### 8.1 Bento Metric Card
- **Structure:** `glass-card rounded-xl p-5 flex flex-col justify-between gap-4 border border-outline-variant/20`
- **Header:** Course code badge (e.g. `CS301` in `bg-primary-fixed/30 text-primary-container rounded-md px-2 py-1 text-[10px] font-semibold`) + Course title + Grade pill
- **Donut Metric Section:** Inset subcard (`p-3 rounded-lg bg-surface-container-lowest/50 border border-outline-variant/20`) containing an SVG circular ring chart (`stroke-width: 3.2`) with completed/pending legend dots
- **Progress Track:** `w-full bg-surface-container-highest rounded-full h-1.5 overflow-hidden` with `bg-primary h-1.5 rounded-full progress-bar-fill`

### 8.2 Standard List Card
- **Structure:** `glass-card rounded-xl p-4 flex flex-col divide-y divide-outline-variant/20`
- **Row:** `py-3 flex items-center justify-between first:pt-1 last:pb-1` with course thumbnail badge (`w-9 h-9 rounded-lg font-bold text-[12px]`)

---

## 9. Table Styles

### 9.1 Container & Header
- **Container:** `glass-card rounded-xl overflow-hidden` with responsive `overflow-x-auto` wrapper
- **Table Element:** `w-full text-left border-collapse min-w-[800px]`
- **Header Row (`<thead>`):** `bg-surface-container-lowest/50 border-b border-[#F1F5F9]`
- **Header Cell (`<th>`):** `py-4–5 px-6–8 font-label-md text-[13px–14px] text-text-muted uppercase tracking-wider font-medium`

### 9.2 Body Rows & Cells
- **Row Separation:** `divide-y divide-[#F1F5F9]` or `divide-outline-variant/20`
- **Hover State:** `hover:bg-[#F8FAFC] transition-colors group cursor-pointer`
- **Data Cell (`<td>`):** `py-4–5 px-6–8 font-body-sm text-text-main`
- **Row Actions:** Container `opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-end gap-2`

---

## 10. Sidebar & Navigation Styles

### 10.1 Desktop Sidebar
- **Dimensions:** Fixed `h-screen`, width `w-64` (256px) or `w-72` (288px), `left-0 top-0 z-40`
- **Surface:** `bg-surface border-r border-outline-variant/20 shadow-sm py-8 px-6 flex flex-col`
- **Logo Block:** `w-12 h-12 rounded-full bg-primary text-on-primary flex items-center justify-center shadow-md` + Department title
- **Navigation Cluster:** Stack of router links (`flex flex-col gap-2 mt-4`)
- **Quick Action CTA:** Full-width "New Lab Session" button (`w-full bg-primary text-on-primary py-3.5 rounded-full font-label-md`)
- **Footer Block:** `mt-auto pt-6 border-t border-outline-variant/20 flex flex-col gap-2` (Support, Logout with `text-error`)

### 10.2 Mobile Navigation
- **Top App Bar:** `sticky top-0 z-50 flex justify-between items-center px-6 h-20 bg-surface/90 backdrop-blur-xl border-b border-outline-variant/30`
- **Menu Trigger:** Hamburger icon `material-symbols-outlined` with slide-over drawer

---

## 11. Topbar Styles

- **Height:** `h-24` (96px) to `h-28` (112px) sticky top, `z-30`
- **Background:** `bg-[#F7F9FC]/90 backdrop-blur-md`
- **Left Region:** Page title (`font-headline-xl text-primary tracking-tight font-bold`) + context subtitle (`font-body-sm text-on-surface-variant`)
- **Right Region:**
  - Action buttons (e.g. "Export", "Add User")
  - Vertical divider (`h-10 w-px bg-outline-variant/30`)
  - Notification icon button with red badge indicator (`w-2.5 h-2.5 bg-error rounded-full border-2 border-background`)
  - User profile pill: Circular avatar (`w-11 h-11 rounded-full object-cover`), User name (`Alex Mercer`), role tag (`CS-302`), and dropdown chevron (`expand_more`)

---

## 12. Status Badge Styles

| Type | Visual Spec | Class Pattern |
| :--- | :--- | :--- |
| **Dot Badge (Table)** | Pulsing/solid 2px colored circle + Label | `flex items-center gap-2` with `w-2 h-2 rounded-full` |
| **Pill Badge (General)**| Rounded-full chip with border | `inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[12px] font-medium` |
| **Code Tag** | High-contrast monospace badge | `px-2 py-0.5 rounded text-[11px] font-mono border font-semibold` |
| **Numeric Score** | Rounded rectangle with grade | `px-2.5 py-1 rounded-lg border font-bold text-[14px]` |

---

## 13. Online IDE Layout & Visual Structure

The Online IDE ("Problem Workspace") is a three-pane, zero-scroll master container:

```
+-------------------------------------------------------------------------------+
| SIDEBAR (Fixed w-64, hidden on mobile)                                        |
| +---------------------------------------------------------------------------+ |
| | MAIN WORKSPACE (p-gutter gap-gutter h-screen overflow-hidden flex flex-col)| |
| | +------------------------------------+----------------------------------+ | |
| | | LEFT PANE: PROBLEM DESCRIPTION     | RIGHT PANE: CODE EDITOR          | | |
| | | - Tab: "Description" (active)      | - Glass Action Bar:              | | |
| | | - Problem Title: "2. Two Sum"      |   * Language select (C++/Py/Java)| | |
| | | - Statement text & HTML <code>     |   * Auto-save status             | | |
| | | - Example Cards (bg-surface-bright)|   * [Run] (outline)              | | |
| | | - Constraints List (JetBrains Mono)|   * [Submit] (#F79D2A)           | | |
| | |                                    | - Line Number Gutter (w-12)      | | |
| | |                                    | - Code Canvas (JetBrains Mono)   | | |
| | +------------------------------------+----------------------------------+ | |
| | +-----------------------------------------------------------------------+ | |
| | | BOTTOM SECTION: FULL-WIDTH CHARCOAL TERMINAL (#27272a, h-72 md:h-80)   | | |
| | | - Tab Bar (#33363d): [Test Results (Failed pulse)] [Console Output]    | | |
| | | - Status Banner: "Wrong Answer — Test Case 3 of 3 failed"             | | |
| | | - 3-Column Test Grid (#33363d cards):                                 | | |
| | |   1. Input Card: Target, nums array preview                           | | |
| | |   2. Student Output Card: Red diff box with actual returned output    | | |
| | |   3. Expected Output & Diff Card: Green/Red inline highlight tags     | | |
| | +-----------------------------------------------------------------------+ | |
| +---------------------------------------------------------------------------+ |
+-------------------------------------------------------------------------------+
```

---

## 14. Responsive Layout Rules

1. **Breakpoints:**
   - `sm`: 640px
   - `md`: 768px (Sidebar switches from hidden drawer to fixed left bar)
   - `lg`: 1024px (IDE switches from stacked column to side-by-side split; Bento switches to 3-column)
   - `xl`: 1280px / 1440px (Max canvas container boundary)

2. **Mobile (< 768px) Adaptations:**
   - Left sidebar is hidden; top mobile header bar (`h-20`) appears with logo and hamburger toggle.
   - Page gutters reduce from `px-10` / `p-gutter` to `px-4` / `p-4`.
   - Tables scroll horizontally via `overflow-x-auto min-w-[800px]`.
   - IDE panes stack vertically or toggle via segmented control.

3. **Desktop (>= 768px):**
   - Fixed sidebar offset (`ml-64` or `ml-72`).
   - Sticky top bar with glassmorphic backdrop blur.
   - Screen height locked (`h-screen overflow-hidden`) for IDE, natural scrolling for dashboards.

---

## 15. Reusable Visual Patterns

1. **Circular Progress Metric:**
   Dual-circle SVG chart (`r=15.9155`) with segmented dash arrays (`stroke-dasharray="73, 27"`) for fast visual percentage breakdown.
2. **Glass Card Inset Borders:**
   `border-t border-l border-glass-stroke` to simulate physical light reflection on glass cards.
3. **Hover Micro-interactions:**
   - Table row actions reveal smoothly on hover (`opacity-0 group-hover:opacity-100 transition-opacity`).
   - Nav items translate horizontally (`group-hover:translate-x-1 duration-200`).
   - Primary buttons scale slightly on click (`active:scale-95 duration-150`).
4. **Execution Time Chip:**
   Compact dark pill chip (`px-2.5 py-0.5 bg-[#27272a] rounded border border-zinc-600 text-xs font-mono`) with clock icon.
