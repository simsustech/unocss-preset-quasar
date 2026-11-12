import { createApp } from 'vue'
import App from './App.vue'
import * as QuasarNs from 'quasar'
import { Quasar, Dialog, Notify, Loading, Ripple } from 'quasar'
import { quasarIconSet } from '../../../packages/preset/dist/index.js'
import mdi from '@iconify-json/mdi/icons.json'
import { toMdi } from './icon-map.mjs'
import 'virtual:uno.css'

const iconSet = quasarIconSet('mdi-v7')

// The examples carry Material ligature names (icon="eco"); MDI has no `eco`, so
// the mapper alone renders empty boxes. Translate first, then resolve.
const mapIcon = (name) => {
  const resolved = toMdi(name, mdi)
  return { icon: resolved === null ? 'none' : `i-mdi-${resolved}` }
}

const app = createApp(App)

// `use(Quasar)` registers the plugin, but the docs examples are compiled with
// `resolveComponent('q-btn')`, so the components must be globally registered for
// the markup to render at all.
for (const [name, value] of Object.entries(QuasarNs)) {
  if (!/^Q[A-Z]/.test(name) || name === 'Quasar') continue
  if (value == null || typeof value !== 'object') continue
  app.component(name, value)
}

app.use(Quasar, {
  plugins: { Dialog, Notify, Loading },
  directives: { Ripple },
  iconSet: iconSet.iconSet,
  // 'map', 'flight_takeoff' … are bare names, so they need the mapper. Quasar
  // reads it from config, not from the plugin options.
  config: { iconMapFn: mapIcon }
})

app.mount('#app')
