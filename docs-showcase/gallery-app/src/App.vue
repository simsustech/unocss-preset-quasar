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
          <input v-model="query" placeholder="Filter components…" />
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
        <q-icon name="chevron_right" size="10px" />
        <span>Component variations</span>
        <span class="rg-count"
          >{{ shown.length }} components · {{ totalExamples }} examples</span
        >
      </div>
    </q-header>

    <q-page-container>
      <q-page class="rg-page">
        <div class="rg-side">
          <a
            v-for="s in shown"
            :key="s.component"
            :href="'#' + s.component"
            :class="{ on: s.component === active }"
          >
            <span class="rg-dot" />
            {{ s.component.replace(/^Q/, '') }}
            <span class="rg-n">{{ s.examples.length }}</span>
          </a>
        </div>

        <div class="rg-main" id="main">
          <section
            v-for="s in shown"
            :key="s.component"
            :id="s.component"
            class="rg-section"
          >
            <header class="rg-sh">
              <h2>{{ s.component }}</h2>
              <span class="rg-shn">{{ s.examples.length }} examples</span>
              <a class="rg-anchor" :href="'#' + s.component">#</a>
            </header>
            <div v-for="ex in s.examples" :key="ex.name" class="rg-ex">
              <div class="rg-exh">
                <span class="rg-ext">{{ ex.name }}</span>
                <span class="rg-exf">{{ ex.file }}</span>
              </div>
              <component :is="ex.comp" />
            </div>
          </section>
        </div>
      </q-page>
    </q-page-container>
  </q-layout>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { Dark } from 'quasar'

// every docs example, picked up as a component. This is Quasar's own markup.
const mods = import.meta.glob('./examples/*/*.vue', { eager: true })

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

onMounted(() => {
  setTheme('dark')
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
</script>
<style>
/* The gallery's own chrome, drawn with the Raster tokens — and with CSS that a
   2026 browser does not need workarounds for: logical properties, `color-mix`,
   `clamp()`, `inset`, `gap`, a real scrollbar declaration for both engines. */
:root {
  color-scheme: light dark;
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

/* One scrollbar declaration for both engines; the WebKit pair is the fallback. */
* {
  scrollbar-width: thin;
  scrollbar-color: var(--q-outline-variant) transparent;
}

.rg-header {
  background: var(--q-surface-container-lowest);
  border-block-end: 1px solid var(--q-outline-variant);
  color: var(--q-on-surface);
}

.rg-bar {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding-inline: 1.25rem;
  block-size: 3rem;
}

.rg-brand {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.rg-mark {
  inline-size: 1.25rem;
  block-size: 1.25rem;
  border-radius: 0.1875rem;
  background: var(--q-primary);
  color: var(--q-on-primary);
  display: grid;
  place-items: center;
  font: 600 0.6875rem/1 var(--q-font-mono, ui-monospace);
}

.rg-title {
  font-weight: 600;
  font-size: 0.84375rem;
  letter-spacing: -0.01em;
}

.rg-ver {
  font: 400 0.65625rem/1 var(--q-font-mono, ui-monospace);
  color: var(--q-outline);
  border: 1px solid var(--q-outline-variant);
  border-radius: 0.125rem;
  padding: 0.125rem 0.25rem;
}

.rg-sp {
  flex: 1;
}

.rg-search {
  display: flex;
  align-items: center;
  gap: 0.375rem;
  block-size: 1.75rem;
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
  font-size: 0.75rem;
  inline-size: 10rem;
  color: inherit;
}

.rg-seg {
  display: flex;
  border: 1px solid var(--q-outline-variant);
  border-radius: 0.1875rem;
  overflow: clip;
}

.rg-seg button {
  border: 0;
  background: transparent;
  color: var(--q-on-surface-variant);
  block-size: 1.75rem;
  padding-inline: 0.625rem;
  font: 500 0.75rem/1 inherit;
  cursor: pointer;
}

.rg-seg button.on {
  background: var(--q-on-surface);
  color: var(--q-surface);
}

.rg-crumbs {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  block-size: 2rem;
  padding-inline: 1.25rem;
  border-block-start: 1px solid var(--q-outline-variant);
  font: 400 0.65625rem/1 var(--q-font-mono, ui-monospace);
  letter-spacing: 0.05em;
  text-transform: uppercase;
  color: var(--q-outline);
}

.rg-crumbs .rg-sec {
  color: var(--q-on-surface-variant);
}

.rg-count {
  margin-inline-start: auto;
  color: var(--q-on-surface-variant);
  text-transform: none;
  letter-spacing: 0;
}

.rg-page {
  display: flex;
  align-items: flex-start;
}

.rg-side {
  position: sticky;
  inset-block-start: 5rem;
  inline-size: 11.875rem;
  flex: none;
  padding: 1rem 0.625rem 2.5rem 1rem;
  border-inline-end: 1px solid var(--q-outline-variant);
  block-size: calc(100dvh - 5rem);
  overflow: auto;
}

.rg-side a {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  block-size: 1.625rem;
  font-size: 0.78125rem;
  color: var(--q-on-surface-variant);
  text-decoration: none;
  border-radius: 0.125rem;
  padding-inline-end: 0.5rem;
}

.rg-side a.on {
  color: var(--q-on-surface);
  font-weight: 500;
  box-shadow: inset 2px 0 0 var(--q-primary);
  padding-inline-start: 0.5rem;
  margin-inline-start: -0.5rem;
}

.rg-dot {
  inline-size: 0.25rem;
  block-size: 0.25rem;
  border-radius: 0.0625rem;
  background: var(--q-outline-variant);
  flex: none;
}

.rg-n {
  margin-inline-start: auto;
  font: 400 0.625rem/1 var(--q-font-mono, ui-monospace);
  color: var(--q-outline);
}

.rg-main {
  flex: 1;
  min-inline-size: 0;
  padding-inline: 1.5rem;
  padding-block-end: 5rem;
}

/* Section headers: the measure scales with the viewport instead of three breakpoints. */
.rg-section {
  padding-block: clamp(1.25rem, 2vw, 1.75rem) 0.5rem;
  border-block-start: 1px solid var(--q-outline-variant);
}
.rg-section:first-of-type {
  border-block-start: 0;
}

.rg-sh {
  display: flex;
  align-items: baseline;
  gap: 0.625rem;
  margin-block: 0 0.375rem;
}

.rg-sh h2 {
  font-size: clamp(1rem, 0.9rem + 0.5vw, 1.0625rem);
  font-weight: 600;
  letter-spacing: -0.012em;
  margin: 0;
  text-wrap: balance;
}

.rg-shn {
  font: 400 0.65625rem/1 var(--q-font-mono, ui-monospace);
  color: var(--q-outline);
}

.rg-anchor {
  margin-inline-start: auto;
  font: 400 0.75rem/1 var(--q-font-mono, ui-monospace);
  color: var(--q-outline-variant);
  text-decoration: none;
  opacity: 0;
  transition: opacity 120ms var(--q-easing-standard);
}

.rg-section:hover .rg-anchor,
.rg-anchor:focus-visible {
  opacity: 1;
}

.rg-ex {
  margin-block-start: 0.875rem;
  border: 1px solid var(--q-outline-variant);
  border-radius: 0.1875rem;
  overflow: clip;
  background: var(--q-surface);
  container-type: inline-size;
}

.rg-exh {
  display: flex;
  align-items: baseline;
  gap: 0.5rem;
  padding: 0.375rem 0.625rem;
  border-block-end: 1px solid var(--q-outline-variant);
  background: var(--q-surface-container-low);
}

.rg-ext {
  font-size: 0.75rem;
  font-weight: 500;
  color: var(--q-on-surface);
}

.rg-exf {
  margin-inline-start: auto;
  font: 400 0.65625rem/1 var(--q-font-mono, ui-monospace);
  color: var(--q-outline);
}

/* Narrow: the side menu becomes a horizontal chip row, which is what a phone
   actually needs, and the section headers stop being uppercase labels. */
@container (max-width: 34rem) {
  .rg-exh {
    flex-wrap: wrap;
  }
}

@media (max-width: 60rem) {
  .rg-side {
    position: static;
    inline-size: 100%;
    block-size: auto;
    display: flex;
    flex-wrap: wrap;
    gap: 0.375rem;
    padding: 0.75rem;
    border-inline-end: 0;
    border-block-end: 1px solid var(--q-outline-variant);
  }
  .rg-side a {
    block-size: auto;
    padding: 0.25rem 0.5rem;
    border: 1px solid var(--q-outline-variant);
  }
  .rg-side a.on {
    box-shadow: none;
    background: var(--q-secondary-container);
    color: var(--q-on-secondary-container);
  }
  .rg-page {
    display: block;
  }
  .rg-main {
    padding-inline: 0.75rem;
  }
  .rg-search input,
  .rg-ver {
    display: none;
  }
}

@media (prefers-reduced-motion: reduce) {
  * {
    transition: none !important;
  }
}
</style>
