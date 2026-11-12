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
/* The gallery's own chrome. It uses the Raster tokens, so the frames around the
   examples are drawn by the same style the examples are. */
body {
  background: var(--q-surface);
  color: var(--q-on-surface);
  font-family: var(--q-font-family);
  margin: 0;
}
.rg-header {
  background: var(--q-surface-container-lowest);
  border-bottom: 1px solid var(--q-outline-variant);
  color: var(--q-on-surface);
}
.rg-bar {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 0 20px;
  height: 48px;
}
.rg-brand {
  display: flex;
  align-items: center;
  gap: 8px;
}
.rg-mark {
  width: 20px;
  height: 20px;
  border-radius: 3px;
  background: var(--q-primary);
  color: var(--q-on-primary);
  display: grid;
  place-items: center;
  font: 600 11px/1 var(--q-font-mono, monospace);
}
.rg-title {
  font-weight: 600;
  font-size: 13.5px;
  letter-spacing: -0.01em;
}
.rg-ver {
  font: 400 10.5px/1 var(--q-font-mono, monospace);
  color: var(--q-outline);
  border: 1px solid var(--q-outline-variant);
  border-radius: 2px;
  padding: 2px 4px;
}
.rg-sp {
  flex: 1;
}
.rg-search {
  display: flex;
  align-items: center;
  gap: 6px;
  height: 28px;
  padding: 0 8px;
  border: 1px solid var(--q-outline-variant);
  border-radius: 3px;
  background: var(--q-surface);
}
.rg-search input {
  border: 0;
  background: transparent;
  outline: none;
  font: inherit;
  font-size: 12px;
  width: 160px;
  color: inherit;
}
.rg-seg {
  display: flex;
  border: 1px solid var(--q-outline-variant);
  border-radius: 3px;
  overflow: hidden;
}
.rg-seg button {
  border: 0;
  background: transparent;
  color: var(--q-on-surface-variant);
  height: 28px;
  padding: 0 10px;
  font: 500 12px/1 inherit;
  cursor: pointer;
}
.rg-seg button.on {
  background: var(--q-on-surface);
  color: var(--q-surface);
}
.rg-crumbs {
  display: flex;
  align-items: center;
  gap: 8px;
  height: 32px;
  padding: 0 20px;
  border-top: 1px solid var(--q-outline-variant);
  font: 400 10.5px/1 var(--q-font-mono, monospace);
  letter-spacing: 0.05em;
  text-transform: uppercase;
  color: var(--q-outline);
}
.rg-crumbs .rg-sec {
  color: var(--q-on-surface-variant);
}
.rg-count {
  margin-left: auto;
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
  top: 80px;
  width: 190px;
  flex: none;
  padding: 16px 10px 40px 16px;
  border-right: 1px solid var(--q-outline-variant);
  height: calc(100vh - 80px);
  overflow: auto;
}
.rg-side a {
  display: flex;
  align-items: center;
  gap: 8px;
  height: 26px;
  font-size: 12.5px;
  color: var(--q-on-surface-variant);
  text-decoration: none;
  border-radius: 2px;
  padding-right: 8px;
}
.rg-side a.on {
  color: var(--q-on-surface);
  font-weight: 500;
  box-shadow: inset 2px 0 0 var(--q-primary);
  padding-left: 8px;
  margin-left: -8px;
}
.rg-dot {
  width: 4px;
  height: 4px;
  border-radius: 1px;
  background: var(--q-outline-variant);
  flex: none;
}
.rg-n {
  margin-left: auto;
  font: 400 10px/1 var(--q-font-mono, monospace);
  color: var(--q-outline);
}
.rg-main {
  flex: 1;
  min-width: 0;
  padding: 0 24px 80px;
}
.rg-section {
  padding: 26px 0 8px;
  border-top: 1px solid var(--q-outline-variant);
}
.rg-section:first-of-type {
  border-top: 0;
}
.rg-sh {
  display: flex;
  align-items: baseline;
  gap: 10px;
  margin: 0 0 6px;
}
.rg-sh h2 {
  font-size: 17px;
  font-weight: 600;
  letter-spacing: -0.012em;
  margin: 0;
}
.rg-shn {
  font: 400 10.5px/1 var(--q-font-mono, monospace);
  color: var(--q-outline);
}
.rg-anchor {
  margin-left: auto;
  font: 400 12px/1 var(--q-font-mono, monospace);
  color: var(--q-outline-variant);
  text-decoration: none;
}
.rg-ex {
  margin: 14px 0 0;
  border: 1px solid var(--q-outline-variant);
  border-radius: 3px;
  overflow: hidden;
  background: var(--q-surface);
}
.rg-exh {
  display: flex;
  align-items: baseline;
  gap: 8px;
  padding: 6px 10px;
  border-bottom: 1px solid var(--q-outline-variant);
  background: var(--q-surface-container-low);
}
.rg-ext {
  font-size: 12px;
  font-weight: 500;
  color: var(--q-on-surface);
}
.rg-exf {
  margin-left: auto;
  font: 400 10.5px/1 var(--q-font-mono, monospace);
  color: var(--q-outline);
}
</style>
