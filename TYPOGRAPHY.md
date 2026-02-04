# MindAtlas Typography System

A trauma-informed typography pairing designed for calm, grounded readability.

## Philosophy

The MindAtlas typography system combines warmth with professionalism, creating a gentle reading experience that never overwhelms. Every typographic choice prioritizes accessibility, spaciousness, and emotional safety.

---

## Font Families

### Primary Serif: Crimson Pro
**Purpose:** Headlines, section titles, brand elements
**Characteristics:** Warm, elegant, classic with contemporary clarity
**Why it works:** The subtle serifs provide traditional authority while remaining approachable. Its generous x-height ensures readability even at smaller sizes.

**Weights Used:**
- Light (300) - Subtle emphasis, pull quotes
- Regular (400) - Standard headings
- SemiBold (600) - Important headings
- Bold (700) - Major titles, emphasis

**Usage:**
```css
font-family: 'Crimson Pro', Georgia, serif;
```

**Tailwind Classes:**
- `font-serif` - Apply Crimson Pro
- `font-light` - 300 weight
- `font-normal` - 400 weight
- `font-semibold` - 600 weight
- `font-bold` - 700 weight

---

### Body Sans-Serif: Inter
**Purpose:** Body text, UI elements, navigation, buttons
**Characteristics:** Clean, modern, highly legible, excellent screen rendering
**Why it works:** Inter was designed specifically for computer screens with excellent letter distinction. Its neutral appearance keeps focus on content without distraction.

**Weights Used:**
- Light (300) - Subtle text, captions
- Regular (400) - Body text
- Medium (500) - Emphasized body text
- SemiBold (600) - UI labels, buttons
- Bold (700) - Strong emphasis

**Usage:**
```css
font-family: 'Inter', system-ui, -apple-system, sans-serif;
```

**Tailwind Classes:**
- `font-sans` - Apply Inter (default)
- `font-light` - 300 weight
- `font-normal` - 400 weight
- `font-medium` - 500 weight
- `font-semibold` - 600 weight
- `font-bold` - 700 weight

---

## Type Scale

### Heading Hierarchy

| Element | Size (Mobile) | Size (Desktop) | Weight | Line Height | Letter Spacing | Usage |
|---------|---------------|----------------|--------|-------------|----------------|-------|
| **H1** | 2.25rem (36px) | 3rem (48px) | 600 | Tight (1.1) | -0.02em | Page titles, hero headlines |
| **H2** | 1.875rem (30px) | 2.25rem (36px) | 600 | Snug (1.25) | -0.01em | Major section headings |
| **H3** | 1.5rem (24px) | 1.875rem (30px) | 600 | Snug (1.25) | Normal | Subsection headings |
| **H4** | 1.25rem (20px) | 1.5rem (24px) | 600 | Normal (1.4) | Normal | Card titles, minor headings |
| **H5** | 1.125rem (18px) | 1.25rem (20px) | 600 | Normal (1.4) | Normal | Small headings |
| **H6** | 1rem (16px) | 1.125rem (18px) | 600 | Normal (1.4) | 0.01em | Labels, tiny headings |

### Body Text Scale

| Element | Size | Weight | Line Height | Usage |
|---------|------|--------|-------------|-------|
| **Large** | 1.125rem (18px) | 400 | 1.75 (Relaxed) | Introductions, important body text |
| **Base** | 1rem (16px) | 400 | 1.75 (Relaxed) | Standard body text |
| **Small** | 0.875rem (14px) | 400 | 1.6 | Captions, secondary information |
| **Tiny** | 0.75rem (12px) | 500 | 1.5 | Labels, meta information |

---

## Implementation Examples

### Page Hero
```tsx
<h1 className="font-serif text-4xl md:text-5xl font-semibold text-forest-900 leading-tight tracking-tight">
  Your Journey to Meaningful Integration
</h1>
```

### Section Heading
```tsx
<h2 className="font-serif text-3xl md:text-4xl font-semibold text-forest-900 mb-6">
  About This Platform
</h2>
```

### Card Title
```tsx
<h3 className="font-serif text-xl font-semibold text-forest-900 mb-3">
  Evidence-Based Education
</h3>
```

### Body Text
```tsx
<p className="text-base text-mist-700 leading-relaxed">
  This space was created for those who feel the call to grow...
</p>
```

### Emphasized Body Text
```tsx
<p className="text-lg text-mist-700 font-light leading-relaxed">
  A place to land. A place to breathe.
</p>
```

### Button Text
```tsx
<button className="font-sans font-medium text-base">
  Begin Your Journey
</button>
```

### Navigation Links
```tsx
<a className="font-sans font-medium text-mist-700 hover:text-eucalyptus-600">
  Resources
</a>
```

### Small Label
```tsx
<span className="text-sm font-medium text-mist-600">
  Last updated: January 2025
</span>
```

---

## Line Height Guidelines

| Context | Line Height | Tailwind Class | Usage |
|---------|-------------|----------------|-------|
| Tight | 1.1 | `leading-tight` | Large display headlines |
| Snug | 1.25 | `leading-snug` | Multi-line headings |
| Normal | 1.4-1.5 | `leading-normal` | Short text blocks, UI labels |
| Relaxed | 1.75 | `leading-relaxed` | Body text, paragraphs |
| Loose | 2.0 | `leading-loose` | Poetry, spaced content |

**Default for body text:** Use `leading-relaxed` (1.75) for comfortable reading.

---

## Letter Spacing (Tracking)

| Size | Letter Spacing | Tailwind Class | Usage |
|------|----------------|----------------|-------|
| Tight | -0.02em | `tracking-tight` | Large headlines (H1) |
| Tighter | -0.01em | `tracking-tighter` | Medium headlines (H2) |
| Normal | 0 | `tracking-normal` | Most text |
| Wide | 0.01em | `tracking-wide` | Small caps, labels |
| Wider | 0.02em | `tracking-wider` | Subtle emphasis |

---

## Spacing Between Elements

### Vertical Rhythm
Maintain consistent spacing to create visual harmony:

```css
/* Between heading and following paragraph */
mb-4 (1rem / 16px)

/* Between paragraph and next heading */
mb-6 (1.5rem / 24px)

/* Between major sections */
mb-8 (2rem / 32px) to mb-16 (4rem / 64px)

/* After hero heading */
mb-8 (2rem / 32px)
```

### Reading Width
Optimal line length for comfortable reading:

```tsx
/* Standard content container */
<div className="max-w-3xl mx-auto">
  <p>Body text here...</p>
</div>

/* Wide content (cards, features) */
<div className="max-w-7xl mx-auto">
  {/* Grid content */}
</div>
```

**Ideal line length:** 50-75 characters (approximately 600-800px)

---

## Accessibility Guidelines

### Minimum Sizes
- **Body text:** Never smaller than 16px (1rem)
- **Small text:** Never smaller than 14px (0.875rem) for primary content
- **Minimum touch targets:** 44px × 44px for interactive elements

### Contrast Requirements
All text must meet WCAG AA standards:

- **Normal text (< 18px):** 4.5:1 contrast ratio
- **Large text (≥ 18px):** 3:1 contrast ratio
- **Current palette meets requirements:**
  - `text-forest-900` on `bg-sand-50` ✓
  - `text-mist-700` on `bg-white` ✓
  - `text-mist-700` on `bg-sand-100` ✓

### Font Smoothing
Applied globally for crisp rendering:
```css
-webkit-font-smoothing: antialiased;
-moz-osx-font-smoothing: grayscale;
```

---

## Best Practices

### 1. Hierarchy Through Size, Not Just Weight
Use size changes as the primary differentiator, with weight as secondary emphasis.

### 2. Consistent Spacing
Maintain consistent vertical rhythm using multiples of 4px (0.25rem).

### 3. Generous Line Height for Body Text
Always use `leading-relaxed` (1.75) for paragraph text to reduce cognitive load.

### 4. Limited Font Weights
Use only 3-4 weights maximum to maintain consistency:
- Light (300) - Subtle content
- Regular/Medium (400-500) - Body text
- SemiBold (600) - Headings, emphasis
- Bold (700) - Strong emphasis (use sparingly)

### 5. Appropriate Font for Context
- **Headings, titles, important labels:** Crimson Pro (serif)
- **Body text, navigation, UI elements:** Inter (sans-serif)

### 6. Don't Mix Too Many Styles
Each page should have a clear typographic hierarchy with consistent patterns.

### 7. Mobile Responsiveness
Always provide smaller text sizes on mobile using responsive utilities:
```tsx
className="text-3xl md:text-4xl"
```

---

## Common Patterns

### Article/Blog Post
```tsx
<article className="max-w-3xl mx-auto px-4">
  <h1 className="font-serif text-4xl md:text-5xl font-semibold text-forest-900 mb-4">
    Article Title
  </h1>
  <p className="text-sm text-mist-600 mb-8">
    Published January 2025
  </p>
  <p className="text-lg text-mist-700 leading-relaxed mb-6">
    Introduction paragraph with slightly larger text...
  </p>
  <h2 className="font-serif text-2xl font-semibold text-forest-900 mb-4 mt-12">
    Section Heading
  </h2>
  <p className="text-base text-mist-700 leading-relaxed mb-4">
    Body paragraph text...
  </p>
</article>
```

### Feature Card
```tsx
<div className="bg-white p-8 rounded-lg">
  <h3 className="font-serif text-xl font-semibold text-forest-900 mb-3">
    Card Title
  </h3>
  <p className="text-mist-700 leading-relaxed">
    Card description text...
  </p>
</div>
```

### Call-to-Action Button
```tsx
<button className="bg-amber-600 text-white px-8 py-3 rounded-md text-lg font-medium hover:bg-amber-700 transition-colors">
  Begin Your Journey
</button>
```

---

## Quick Reference

### Default Body Styles (Global)
```css
body {
  font-family: 'Inter', system-ui, sans-serif;
  font-size: 1rem; /* 16px */
  line-height: 1.75;
  color: text-mist-800;
  -webkit-font-smoothing: antialiased;
}
```

### Default Heading Styles (Global)
```css
h1, h2, h3, h4, h5, h6 {
  font-family: 'Crimson Pro', Georgia, serif;
  font-weight: 600;
  color: text-forest-900;
}
```

---

## Loading Strategy

Fonts are loaded via Google Fonts with display=swap for optimal performance:

```html
@import url('https://fonts.googleapis.com/css2?family=Crimson+Pro:wght@300;400;600;700&family=Inter:wght@300;400;500;600;700&display=swap');
```

**Display Strategy:** `swap` ensures text remains visible during font loading, preventing invisible text and improving perceived performance.

---

## Testing Your Typography

Before publishing, verify:

1. Text is readable on all background colors
2. Hierarchy is clear at a glance
3. Line lengths don't exceed comfortable reading width
4. All text meets WCAG AA contrast requirements
5. Typography scales appropriately on mobile devices
6. Headings use serif, body uses sans-serif
7. Consistent spacing between elements

Use browser dev tools or online contrast checkers to validate accessibility.
