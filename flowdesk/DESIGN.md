---
name: Kinetic Horizon
colors:
  surface: '#fcf8ff'
  surface-dim: '#dbd8e4'
  surface-bright: '#fcf8ff'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f5f2fe'
  surface-container: '#efecf8'
  surface-container-high: '#e9e6f3'
  surface-container-highest: '#e4e1ed'
  on-surface: '#1b1b23'
  on-surface-variant: '#464554'
  inverse-surface: '#303038'
  inverse-on-surface: '#f2effb'
  outline: '#767586'
  outline-variant: '#c7c4d7'
  surface-tint: '#494bd6'
  primary: '#4648d4'
  on-primary: '#ffffff'
  primary-container: '#6063ee'
  on-primary-container: '#fffbff'
  inverse-primary: '#c0c1ff'
  secondary: '#6b38d4'
  on-secondary: '#ffffff'
  secondary-container: '#8455ef'
  on-secondary-container: '#fffbff'
  tertiary: '#904900'
  on-tertiary: '#ffffff'
  tertiary-container: '#b55d00'
  on-tertiary-container: '#fffbff'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#e1e0ff'
  primary-fixed-dim: '#c0c1ff'
  on-primary-fixed: '#07006c'
  on-primary-fixed-variant: '#2f2ebe'
  secondary-fixed: '#e9ddff'
  secondary-fixed-dim: '#d0bcff'
  on-secondary-fixed: '#23005c'
  on-secondary-fixed-variant: '#5516be'
  tertiary-fixed: '#ffdcc5'
  tertiary-fixed-dim: '#ffb783'
  on-tertiary-fixed: '#301400'
  on-tertiary-fixed-variant: '#703700'
  background: '#fcf8ff'
  on-background: '#1b1b23'
  surface-variant: '#e4e1ed'
typography:
  display-lg:
    fontFamily: Inter
    fontSize: 48px
    fontWeight: '800'
    lineHeight: '1.1'
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Inter
    fontSize: 32px
    fontWeight: '700'
    lineHeight: '1.2'
    letterSpacing: -0.02em
  headline-md:
    fontFamily: Inter
    fontSize: 24px
    fontWeight: '600'
    lineHeight: '1.3'
    letterSpacing: -0.01em
  headline-sm:
    fontFamily: Inter
    fontSize: 20px
    fontWeight: '600'
    lineHeight: '1.4'
  body-lg:
    fontFamily: Inter
    fontSize: 18px
    fontWeight: '400'
    lineHeight: '1.6'
  body-md:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: '1.6'
  body-sm:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '400'
    lineHeight: '1.5'
  label-md:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '600'
    lineHeight: '1'
    letterSpacing: 0.01em
  label-sm:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '600'
    lineHeight: '1'
    letterSpacing: 0.03em
  headline-lg-mobile:
    fontFamily: Inter
    fontSize: 28px
    fontWeight: '700'
    lineHeight: '1.2'
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  unit: 4px
  container-margin: 32px
  gutter: 24px
  section-gap: 48px
  element-gap: 16px
  tight-gap: 8px
---

## Brand & Style

The design system is engineered for high-velocity decision-making within an Approval Management System (AMS). It draws inspiration from "Next-Gen SaaS" aesthetics—combining the precision of developer tools with the approachability of modern consumer apps. 

The brand personality is **efficient, transparent, and sophisticated**. It targets a Gen-Z and Millennial workforce that demands software feel as fluid as a social media feed but as powerful as a terminal. 

The visual style is **Modern Minimalist with Glassmorphic accents**. It prioritizes extreme clarity through generous whitespace, high-contrast typography, and subtle depth cues. The interface should feel "light as air," using translucency to maintain context while navigating complex approval workflows.

## Colors

This design system utilizes a vibrant "Indigo-Electric" palette. The primary Indigo (#6366F1) serves as the main action color, while the Secondary Purple (#8B5CF6) is reserved for highlighting AI-driven insights or special status transitions.

- **Semantic Logic:** Success, Warning, and Danger colors use the Tailwind-inspired scale to ensure immediate recognition of approval states (Approved, Pending, Rejected).
- **Neutral Scale:** We use a Slate-based neutral palette. Backgrounds are strictly `#F8FAFC` to provide a cool, professional canvas that allows white cards to pop.
- **Glassmorphism:** Use 60-80% opacity on surface colors when overlaying backgrounds, paired with a `20px` backdrop blur.

## Typography

The design system relies exclusively on **Inter** to achieve a systematic, utilitarian aesthetic. 

- **Weight Strategy:** Use `800` (ExtraBold) for large display numbers (e.g., "Total Pending Approvals") and `600` (SemiBold) for secondary headers to create a strong visual hierarchy without the bulk of `700`.
- **Readability:** Body text is set at `16px` for standard density, ensuring accessibility. 
- **Micro-copy:** Use `label-sm` with uppercase transformation and increased letter spacing for table headers and section eyebrow text to differentiate from interactive data.

## Layout & Spacing

The layout employs a **Fluid Grid** system with a focus on "Spaciousness as a Feature." 

- **Grid Model:** 12-column desktop grid with `24px` gutters. 
- **Sidebar:** A fixed `280px` navigation sidebar on the left, which collapses to an icon-only rail on smaller viewports.
- **Content Max-Width:** While the grid is fluid, the main content area should be capped at `1280px` for optimal line length and readability in data-heavy approval views.
- **Rhythm:** All spacing must be multiples of the `4px` base unit. Most components utilize `16px` (element-gap) for internal padding to maintain a relaxed, modern feel.

## Elevation & Depth

Depth in the design system is achieved through a combination of **Ambient Shadows** and **Glassmorphic layering**.

- **Level 0 (Floor):** Background color `#F8FAFC`. No shadow.
- **Level 1 (Cards):** Surface `#FFFFFF` with a very soft, diffused shadow: `0 4px 6px -1px rgb(0 0 0 / 0.05), 0 2px 4px -2px rgb(0 0 0 / 0.05)`.
- **Level 2 (Modals/Dropdowns):** Surface `#FFFFFF` or semi-transparent white (80% opacity) with a `20px` backdrop blur. Shadow: `0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)`.
- **Outlines:** Use a subtle `1px` border in `#E2E8F0` on all cards and containers to maintain definition against the light background.

## Shapes

The design system uses **Rounded** geometry to soften the technical nature of an approval system.

- **Base Radius:** `0.5rem (8px)` for buttons and inputs.
- **Container Radius:** `1rem (16px)` for standard cards.
- **Large Radius:** `1.5rem (24px)` for main dashboard sections and large modal containers.
- **Full Radius:** Used for status badges (chips) and user avatars to create a distinctive "pill" look that stands out from rectangular data cells.

## Components

### Buttons
- **Primary:** Solid Indigo gradient (from #6366F1 to #4F46E5) with white text. 
- **Secondary:** Transparent background with an Indigo border and text.
- **Ghost:** No border or background until hover; used for low-priority actions in tables.

### Inputs
- **Style:** Large padding (`12px 16px`), light slate border, and a subtle inner shadow. 
- **Focus State:** `2px` ring in Primary Indigo with 20% opacity.

### Cards
- Standard cards feature a white background, `16px` corner radius, and a 1px border. 
- **Hover State:** Lift the card by `4px` and increase shadow density to indicate interactivity.

### Badges (Chips)
- **Status Indicators:** Use light-tinted backgrounds (e.g., 10% opacity of Success Green) with 100% opacity text. Fully pill-shaped.

### Sidebar
- Semi-transparent (`#FFFFFF` at 80%) with a backdrop blur of `12px`. 
- Active states use a "Squircle" highlight in Primary Indigo with white text.

### Timeline
- A vertical line (2px wide, `#E2E8F0`) with circular nodes. 
- Completed steps use the Success color; pending steps use an empty ring. Use small "Avatar" bubbles within the timeline to show who approved at each stage.