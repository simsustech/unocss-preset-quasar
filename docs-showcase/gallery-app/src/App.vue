<template>
  <q-layout view="hHh lpR fFf" class="raster-gallery">
    <q-header class="rg-header">
      <div class="rg-bar">
        <div class="rg-brand">
          <span class="rg-mark">R</span>
          <span class="rg-title">Raster gallery</span>
          <span class="rg-ver">unocss-preset-quasar</span>
        </div>
        <div class="rg-sp"></div>
        <div class="rg-search">
          <q-icon name="search" size="13px" />
          <input
            ref="searchInput"
            v-model="query"
            placeholder="Filter components…"
            aria-label="Filter components"
          />
          <kbd>/</kbd>
        </div>
        <div class="rg-seg">
          <button
            v-for="t in themes"
            :key="t"
            :class="{ on: theme === t }"
            @click="setTheme(t)"
          >
            {{ t }}
          </button>
        </div>
      </div>
      <div class="rg-crumbs">
        <span class="rg-sec">Reference</span>
        <span class="rg-crumbs-sep">/</span>
        <span>Component variations</span>
        <span class="rg-count"
          >{{ shown.length }} of {{ sections.length }} components ·
          {{ totalExamples }} examples</span
        >
      </div>
    </q-header>

    <q-page-container>
      <q-page class="rg-page">
        <nav class="rg-side" aria-label="Components">
          <a
            v-for="sec in shown"
            :key="sec.component"
            :href="'#' + sec.component"
            :class="{ on: sec.component === active }"
          >
            <span class="rg-side-name">{{
              sec.component.replace(/^Q/, '')
            }}</span>
            <span class="rg-n">{{ sec.examples.length }}</span>
          </a>
        </nav>

        <main class="rg-main" id="main">
          <div v-if="shown.length === 0" class="rg-empty">
            <p>No component matches “{{ query.trim() }}”.</p>
            <button type="button" class="rg-clear" @click="query = ''">
              Clear filter
            </button>
          </div>
          <section
            v-for="sec in shown"
            :key="sec.component"
            :id="sec.component"
            class="rg-section"
          >
            <header class="rg-sh">
              <h2>{{ sec.component }}</h2>
              <p class="rg-blurb">{{ blurb(sec.component) }}</p>
              <span class="rg-shn">{{ sec.examples.length }} examples</span>
            </header>

            <div v-for="ex in sec.examples" :key="ex.name" class="rg-row">
              <div class="rg-rowname">
                <span>{{ spaced(ex.name) }}</span>
                <span class="rg-exf">{{ ex.file }}</span>
              </div>
              <div class="rg-demo"><component :is="ex.comp" /></div>
            </div>
          </section>
        </main>
      </q-page>
    </q-page-container>
  </q-layout>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { Dark } from 'quasar'

// every docs example, picked up as a component. This is Quasar's own markup.
const mods = import.meta.glob('./examples/*/*.vue', { eager: true })

// One line per component: what it is for, in the docs' own terms. A catalogue
// that only lists names is a dump; a reader scanning 41 sections needs to know
// why this one exists.
const BLURBS = {
  QBtn: 'Filled, flat, outline, push, glossy, round, square — one element, many paints.',
  QInput:
    'Text entry in every field design: filled, outlined, standout, borderless.',
  QSelect: 'A dropdown over a list, with filtering, chips and clearable state.',
  QField:
    'The shared field frame that inputs, selects and pickers are built on.',
  QCheckbox: 'An 18dp box, three states, with a real 48dp target.',
  QToggle: 'A switch: track, handle and the state layer between them.',
  QItem: 'One row of a list — avatar, label, caption, side slot.',
  QCard: 'A surface with padding, sections and actions.',
  QMenu: 'A floating panel anchored to a trigger, with its own layering.',
  QDialog: 'A modal above a scrim, with focus trapped inside.',
  QTabs: 'A horizontal row of views, with an indicator that follows selection.',
  QTable: 'Rows, headers, pagination, selection and expansion.',
  QToolbar: 'The bar above content: title, actions, breadcrumbs.',
  QExpansionItem: 'A disclosure row that grows to reveal its own content.',
  QBadge: 'A small count or label pinned to another element.',
  QChip: 'A compact token: removable, clickable, iconed.',
  QAvatar: 'A fixed square with an image, icon or initials inside.',
  QIcon: 'The glyph primitive every other component draws from.',
  QSeparator: 'A hairline that divides, horizontal or vertical.',
  QBanner: 'A persistent inline message with its own actions.',
  QPagination: 'Page navigation for a table or a list.',
  QRating: 'Star, heart or icon ratings at half and full steps.',
  QSlider: 'A continuous value between two bounds.',
  QRange: 'Two thumbs on one track, for a span rather than a value.',
  QLinearProgress: 'Determinate and indeterminate horizontal progress.',
  QCircularProgress: 'The same progress on a ring.',
  QSkeleton: 'A placeholder that holds the shape of loading content.',
  QBreadcrumbs: 'The path a reader took, with the last step current.',
  QTooltip: 'A hint that appears on hover or focus, anchored to its trigger.',
  QSpinner: 'The indeterminate glyph for an unknown wait.',
  QStepper: 'A task split into numbered steps, horizontal or vertical.',
  QTimeline: 'Events in time order, on a rail.',
  QTree: 'Nested nodes that expand in place.',
  QCarousel: 'Paged content with arrows, dots or swipes.',
  QKnob: 'A rotary control: a slider bent into a circle.',
  QImg: 'An image frame with ratios, captions and an error state.',
  QVideo: 'A video in a responsive frame.',
  QHeader: 'The top region of a layout.',
  QDrawer: 'A side panel, persistent or mini.',
  QParallax: 'Depth on scroll, for a single hero region.',
  QUploader: 'File selection, with a queue and per-file progress.'
}

const blurb = (component) => BLURBS[component] ?? ''

/** CamelCase example name -> reading case: ButtonAlignment -> Button alignment. */
const spaced = (name) =>
  name
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/^([A-Z])/, (m) => m)
    .replace(/Q([A-Z])/g, 'Q$1')
    .toLowerCase()
    .replace(/^\w/, (m) => m.toUpperCase())
    .replace(/\bq(?=[a-z])/g, 'Q')

const query = ref('')
const theme = ref('light')
const themes = ['light', 'dark']
const active = ref('')

// The curation: what a style must prove before it can be called a style.
const SLICE = {
  QBtn: 8,
  QInput: 8,
  QSelect: 7,
  QField: 7,
  QCheckbox: 5,
  QToggle: 5,
  QItem: 5,
  QCard: 6,
  QMenu: 6,
  QDialog: 6,
  QTabs: 6,
  QTable: 6,
  QToolbar: 5,
  QExpansionItem: 5,
  QBadge: 6,
  QChip: 6,
  QAvatar: 6,
  QIcon: 3,
  QSeparator: 4,
  QBanner: 5,
  QPagination: 6,
  QRating: 6,
  QSlider: 6,
  QRange: 6,
  QLinearProgress: 6,
  QCircularProgress: 6,
  QSkeleton: 6,
  QBreadcrumbs: 6,
  QTooltip: 6,
  QSpinner: 5,
  QStepper: 6,
  QTimeline: 6,
  QTree: 6,
  QCarousel: 6,
  QKnob: 6,
  QImg: 6,
  QVideo: 3,
  QHeader: 4,
  QDrawer: 4,
  QParallax: 4,
  QUploader: 5
}

const sections = Object.keys(SLICE)
  .filter((c) =>
    Object.keys(mods).some((p) => p.startsWith(`./examples/${c}/`))
  )
  .map((c) => {
    const entries = Object.entries(mods)
      .filter(([p]) => p.startsWith(`./examples/${c}/`))
      .map(([p, comp]) => ({
        file: p.replace(`./examples/${c}/`, ''),
        name: p.split('/').pop().replace('.vue', ''),
        comp: comp.default ?? comp
      }))
      .sort((a, b) => a.name.localeCompare(b.name))
    return {
      component: c,
      examples: entries.slice(0, SLICE[c] ?? 6),
      all: entries.length
    }
  })

const shown = computed(() =>
  sections.filter((s) =>
    query.value.trim() === ''
      ? true
      : s.component.toLowerCase().includes(query.value.toLowerCase().trim())
  )
)
const totalExamples = computed(() => sections.reduce((n, s) => n + s.all, 0))

const setTheme = (t) => {
  theme.value = t
  Dark.set(t === 'dark')
}

// `/` focuses the filter unless the reader is already typing somewhere. The
// keycap in the toolbar promises this, so it has to work.
const searchInput = ref(null)
const onKey = (e) => {
  if (e.key !== '/' || e.metaKey || e.ctrlKey || e.altKey) return
  const t = e.target
  if (
    t &&
    (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)
  )
    return
  e.preventDefault()
  searchInput.value?.focus()
}

onMounted(() => {
  setTheme('dark')
  window.addEventListener('keydown', onKey)
  const io = new IntersectionObserver(
    (rows) => {
      const hit = rows.find((r) => r.isIntersecting)
      if (hit) active.value = hit.target.id
    },
    { rootMargin: '-10% 0px -80% 0px' }
  )
  for (const s of sections) {
    const el = document.getElementById(s.component)
    if (el) io.observe(el)
  }
})

onUnmounted(() => window.removeEventListener('keydown', onKey))
</script>
<style>
/* A specimen sheet. The page holds 41 components and 230 examples, so its job is
   wayfinding and legibility, not decoration: a margin column of names, a
   continuous sheet of demonstrations divided by hairlines, and a type system
   that steps down as you go in. No boxes around boxes. */
:root {
  color-scheme: light dark;
  /* A four-step ladder, and nothing between the steps. The sheet used to carry
     26 distinct sizes with six of them inside three pixels; that reads as
     accident, not scale. Emphasis is weight, not another size. */
  --rg-t-read: 0.8125rem; /* 13px — copy a reader actually reads */
  --rg-t-ui: 0.75rem; /* 12px — controls and the margin column */
  --rg-t-meta: 0.65625rem; /* 10.5px — mono numerals and file names */
}

body {
  margin: 0;
  background: var(--q-surface);
  color: var(--q-on-surface);
  font-family: var(--q-font-family);
  line-height: 1.5;
  text-rendering: optimizeLegibility;
  -webkit-font-smoothing: antialiased;
  caret-color: var(--q-primary);
}

::selection {
  background: var(--q-primary);
  color: var(--q-on-primary);
}

* {
  scrollbar-width: thin;
  scrollbar-color: var(--q-outline-variant) transparent;
}

/* ── masthead: brand line, then one wayfinding line ──────────────────────── */
.rg-header {
  background: var(--q-surface);
  border-block-end: 1px solid var(--q-outline-variant);
  color: var(--q-on-surface);
}

.rg-bar {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding-inline: 1.25rem;
  block-size: 2.75rem;
}

/* The second row is a breadcrumb, so it is styled as one: small, quiet, one
   separator, count pushed to the far end. It was in the template and invisible
   in the stylesheet, which is why it rendered as run-together words. */
.rg-crumbs {
  display: flex;
  align-items: baseline;
  gap: 0.5rem;
  padding-inline: 1.25rem 1rem;
  padding-block-end: 0.5rem;
  font-size: var(--rg-t-meta);
  color: var(--q-on-surface-variant);
}

.rg-sec {
  color: var(--q-on-surface);
  font-weight: 500;
}

.rg-crumbs-sep {
  color: var(--q-on-surface-variant);
}

.rg-count {
  margin-inline-start: auto;
  font-variant-numeric: tabular-nums;
  color: var(--q-on-surface-variant);
}

.rg-brand {
  display: flex;
  align-items: baseline;
  gap: 0.5rem;
}

.rg-mark {
  inline-size: 1.125rem;
  block-size: 1.125rem;
  border-radius: 0.125rem;
  background: var(--q-primary);
  color: var(--q-on-primary);
  display: grid;
  place-items: center;
  font: 600 var(--rg-t-meta)/1 var(--q-font-mono, ui-monospace);
  align-self: center;
}

.rg-title {
  font-weight: 600;
  font-size: var(--rg-t-read);
  letter-spacing: -0.01em;
}

.rg-ver {
  font: 400 var(--rg-t-meta)/1 var(--q-font-mono, ui-monospace);
  color: var(--q-on-surface-variant);
}

.rg-sp {
  flex: 1;
}

.rg-search {
  display: flex;
  align-items: center;
  gap: 0.375rem;
  block-size: 1.625rem;
  padding-inline: 0.5rem;
  border: 1px solid var(--q-outline-variant);
  border-radius: 0.1875rem;
  background: var(--q-surface);
}

.rg-search input {
  border: 0;
  background: transparent;
  outline: none;
  font: inherit;
  font-size: var(--rg-t-ui);
  inline-size: 9rem;
  color: inherit;
}

/* The keycap is a promise: `/` focuses the field (see `onKey`). */
.rg-search kbd {
  font: 500 var(--rg-t-meta)/1 var(--q-font-mono, ui-monospace);
  color: var(--q-on-surface-variant);
  border: 1px solid var(--q-outline-variant);
  border-radius: 0.125rem;
  padding-inline: 0.25rem;
  padding-block: 0.0625rem;
}

.rg-seg {
  display: flex;
  gap: 0.75rem;
  border: 0;
}

/* Longhands, not the `font` shorthand: `font: 500 0.75rem/1 inherit` is invalid
   (a family may not be `inherit`), so the whole declaration was dropped and the
   switcher silently fell back to the browser default 13.33px Arial. */
.rg-seg button {
  border: 0;
  background: transparent;
  color: var(--q-on-surface-variant);
  font: inherit;
  font-family: var(--q-font-family);
  font-size: var(--rg-t-ui);
  font-weight: 500;
  line-height: 1;
  padding: 0.25rem 0;
  cursor: pointer;
  border-block-end: 2px solid transparent;
}

.rg-seg button.on {
  color: var(--q-on-surface);
  border-block-end-color: var(--q-primary);
}

/* ── the catalogue: margin column + sheet ───────────────────────────────── */
.rg-page {
  display: grid;
  grid-template-columns: 12.5rem minmax(0, 1fr);
  align-items: start;
}

.rg-side {
  position: sticky;
  /* the masthead is the brand row plus the breadcrumb row */
  inset-block-start: 4.125rem;
  block-size: calc(100dvh - 4.125rem);
  overflow: auto;
  padding-block: 1rem 3rem;
  padding-inline: 1.25rem 1rem;
  border-inline-end: 1px solid var(--q-outline-variant);
}

.rg-side a {
  display: flex;
  align-items: baseline;
  gap: 0.5rem;
  padding-block: 0.1875rem;
  font-size: var(--rg-t-ui);
  color: var(--q-on-surface-variant);
  text-decoration: none;
  border-radius: 0;
}

.rg-side a:hover {
  color: var(--q-on-surface);
}

.rg-side a.on {
  color: var(--q-on-surface);
  font-weight: 500;
  box-shadow: inset 2px 0 0 var(--q-primary);
  padding-inline-start: 0.5rem;
  margin-inline-start: -0.5rem;
}

.rg-side-name {
  min-inline-size: 0;
  overflow: hidden;
  text-overflow: ellipsis;
}

.rg-n {
  margin-inline-start: auto;
  font: 400 var(--rg-t-meta)/1 var(--q-font-mono, ui-monospace);
  /* `--q-outline-variant` measured 1.85:1 on the surface at 10px. This is the
     quiet rung that still clears 4.5:1. */
  color: var(--q-on-surface-variant);
}

.rg-main {
  padding-inline: clamp(1rem, 3vw, 2.5rem);
  padding-block-end: 6rem;
}

/* A section opens with its name at display size, one factual line under it, and
   a hairline. No label above the name, no box around the block. */
.rg-section {
  padding-block-start: clamp(1.75rem, 3vw, 2.75rem);
}

.rg-section + .rg-section {
  border-block-start: 1px solid var(--q-outline-variant);
}

.rg-sh {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  gap: 0 1rem;
  align-items: baseline;
}

.rg-sh h2 {
  font-size: clamp(1.125rem, 1rem + 0.9vw, 1.4375rem);
  font-weight: 600;
  letter-spacing: -0.02em;
  line-height: 1.15;
  margin: 0;
  text-wrap: balance;
}

.rg-blurb {
  grid-column: 1;
  margin: 0.25rem 0 0;
  max-inline-size: 56ch;
  color: var(--q-on-surface-variant);
  font-size: var(--rg-t-read);
}

.rg-shn {
  grid-column: 2;
  grid-row: 1;
  font: 400 var(--rg-t-meta)/1 var(--q-font-mono, ui-monospace);
  color: var(--q-on-surface-variant);
  font-variant-numeric: tabular-nums;
}

/* ── one example: a name in the margin, the demonstration beside it ─────── */
.rg-row {
  display: grid;
  grid-template-columns: 10.5rem minmax(0, 1fr);
  gap: 0 clamp(1rem, 2vw, 2rem);
  padding-block: 0.875rem;
  border-block-start: 1px solid
    color-mix(in oklab, var(--q-outline-variant) 55%, transparent);
  align-items: start;
}

.rg-sh {
  padding-block-end: clamp(0.75rem, 1.4vw, 1.25rem);
}

.rg-rowname {
  display: flex;
  flex-direction: column;
  gap: 0.125rem;
  padding-block-start: 0.125rem;
}

.rg-rowname span:first-child {
  font-size: var(--rg-t-ui);
  font-weight: 500;
  line-height: 1.3;
}

.rg-exf {
  font: 400 var(--rg-t-meta)/1.3 var(--q-font-mono, ui-monospace);
  color: var(--q-on-surface-variant);
}

.rg-demo {
  min-inline-size: 0;
  padding-block-start: 0.0625rem;
  /* The gallery hosts markup it does not own. A 390px viewport overflows by
     150px inside Quasar's own examples, so the sheet clips and scrolls them
     instead of letting them widen the page. */
  overflow-x: auto;
  overscroll-behavior-x: contain;
}

/* ── empty state ─────────────────────────────────────────────────────────── */
/* A filter that matches nothing used to leave a 96px blank strip and no words
   at all. */
.rg-empty {
  padding-block: clamp(2rem, 5vw, 4rem);
  display: flex;
  align-items: baseline;
  gap: 0.75rem;
  color: var(--q-on-surface-variant);
  font-size: var(--rg-t-read);
}

.rg-empty p {
  margin: 0;
}

.rg-clear {
  font: inherit;
  font-family: var(--q-font-family);
  font-size: var(--rg-t-read);
  font-weight: 500;
  color: var(--q-primary);
  background: transparent;
  border: 0;
  border-block-end: 1px solid currentColor;
  padding: 0;
  cursor: pointer;
}

/* ── focus ───────────────────────────────────────────────────────────────── */
/* The examples keep Quasar's own `.q-focus-helper` tint (0.1 currentColor on
   ~830 focusables, which is nearly invisible). The gallery's own chrome gets a
   stated ring instead, and the examples inherit the same ring so the page is
   consistent with itself. */
/* `!important` because the preset states `outline-width: 0px` on the focusable
   hosts (parity with the reference, which relies on its 10%-opacity
   `.q-focus-helper` instead). Measured: a focused `.q-btn` reported
   `outline: 0px none` and only 119 of 955 focusables drew a ring. A gallery that
   hosts the components has to be able to show focus, so the ring wins here. */
:is(a, button, input, textarea, [tabindex]):focus-visible {
  outline: 2px solid var(--q-primary) !important;
  outline-offset: 2px;
  border-radius: 0.125rem;
}

/* One hairline between examples, and one under the header — the sheet's only
   dividing device. A card around each example would be a box around a box. */

/* Narrow: the margin column becomes a horizontal index, and each example
   stacks — the name above its own demonstration. */
@media (max-width: 56rem) {
  .rg-page {
    display: block;
  }

  .rg-crumbs {
    padding-block-end: 0.375rem;
  }

  .rg-side {
    position: static;
    block-size: auto;
    display: flex;
    flex-wrap: wrap;
    gap: 0.25rem 0.75rem;
    padding: 0.75rem 1rem;
    border-inline-end: 0;
    border-block-end: 1px solid var(--q-outline-variant);
  }

  .rg-side a {
    padding-block: 0.125rem;
  }
  .rg-side a.on {
    box-shadow: none;
    background: var(--q-secondary-container);
    padding-inline: 0.375rem;
    margin-inline-start: 0;
    color: var(--q-on-secondary-container);
  }
  .rg-n {
    display: none;
  }
  .rg-row {
    grid-template-columns: minmax(0, 1fr);
    gap: 0.5rem;
  }
  .rg-search input {
    inline-size: 6rem;
  }
}

@media (prefers-reduced-motion: reduce) {
  * {
    transition: none !important;
  }
}
</style>
