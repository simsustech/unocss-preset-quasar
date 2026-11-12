import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import UnoCSS from 'unocss/vite'
import * as preset from '../../packages/preset/dist/index.js'
import * as presetStyles from '../../packages/preset/dist/styles/index.js'

const here = (p) => new URL(p, import.meta.url).pathname

const { QuasarPreset, quasarIconSet } = preset
const { Raster } = presetStyles

const iconSet = quasarIconSet('mdi-v7')

// Every icon name the examples mention — bare (icon="map") or as a value
// (icon-right="chevron_right") — becomes an iconify class the preset safelists.
// Without this scan a bare name renders as its own text.
import { iconClasses as buildIconClasses } from './src/icons.node.mjs'
import mdi from '@iconify-json/mdi/icons.json'

const iconClasses = buildIconClasses(here('./src/examples'), mdi)

// The docs examples use Quasar's Sass variables (`$grey-5`, `$primary`). They
// are only presentation in those files, so this config supplies the same map
// quasar.variables.sass does — enough for the examples to compile unchanged.
const QUASAR_SASS_VARS = {
  $primary: '#1976d2',
  $secondary: '#26A69A',
  $accent: '#9C27B0',
  $positive: '#21BA45',
  $negative: '#C10015',
  $info: '#31CCEC',
  $warning: '#F2C037',
  '$grey-5': '#9e9e9e',
  '$separator-color': 'rgba(0,0,0,.12)'
}

const sassVars = (source) =>
  Object.entries(QUASAR_SASS_VARS).reduce(
    (text, [name, value]) => text.split(name).join(value),
    source
  )

const sassVarsPlugin = {
  name: 'quasar-sass-vars',
  enforce: 'pre',
  transform(code, id) {
    if (!id.endsWith('.vue') || !/lang="(sass|scss)"/.test(code)) return null
    return { code: sassVars(code), map: null }
  }
}

// Exact keys, not a regex: rolldown's alias binding takes the object form, and
// an exact key still lets 'quasar/lang/*' resolve inside the package.
const alias = {
  quasar: here('./node_modules/quasar/dist/quasar.client.js'),
  vue: here('./node_modules/vue/dist/vue.runtime.esm-bundler.js')
}

export default defineConfig({
  resolve: { alias },
  logLevel: 'warn',

  plugins: [
    sassVarsPlugin,
    vue(),
    UnoCSS({
      presets: [
        QuasarPreset({ styles: [Raster], sourceColor: '#00696d', iconSet })
      ],
      // a bare `icon="eco"` never appears as a class in the markup, so the classes
      // the mapper will emit have to be listed up front
      safelist: iconClasses
    })
  ]
})
