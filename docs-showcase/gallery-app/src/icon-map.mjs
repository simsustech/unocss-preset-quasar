// Material ligature name -> MDI name. Pure: no node builtins, so the browser
// bundle can import it. The build's safelist scanner lives in icons.node.mjs.
const ALIAS = {
  eco: 'leaf',
  flight_takeoff: 'airplane-takeoff',
  card_giftcard: 'wallet-giftcard',
  local_florist: 'flower',
  local_activity: 'ticket',
  camera_front: 'camera-flip',
  camera_enhance: 'image-auto-adjust',
  cloud_upload: 'cloud-upload',
  layers_clear: 'layers-off',
  edit_location: 'map-marker-edit',
  lightbulb_outline: 'lightbulb-outline',
  build: 'wrench',
  my_location: 'crosshairs-gps',
  navigation: 'navigation-variant',
  widgets: 'view-grid',
  signal_wifi_off: 'wifi-off',
  notifications: 'bell',
  shopping_cart: 'cart',
  add_a_photo: 'camera-plus',
  chevron_right: 'chevron-right',
  chevron_left: 'chevron-left',
  search: 'magnify',
  close: 'close',
  check: 'check',
  menu: 'menu',
  star: 'star',
  info: 'information',
  warning: 'alert',
  remove: 'minus',
  arrow_upward: 'arrow-up',
  arrow_downward: 'arrow-down',
  more_vert: 'dots-vertical',
  more_horiz: 'dots-horizontal',
  visibility: 'eye',
  person: 'account',
  settings: 'cog',
  refresh: 'refresh',
  check_circle: 'check-circle',
  cancel: 'close-circle',
  error: 'alert-circle',
  expand_more: 'chevron-down',
  expand_less: 'chevron-up',
  swipe_left: 'gesture-swipe-left',
  swipe_right: 'gesture-swipe-right',
  task_alt: 'check-circle-outline',
  assessment: 'chart-box',
  replay_10: 'replay',
  forward_10: 'forward',
  icons: 'apps',
  add_comment: 'comment-plus',
  photo: 'image',
  slow_motion_video: 'slow-motion-video',
  delete: 'delete',
  add: 'plus',
  edit: 'pencil',
  download: 'download',
  upload: 'upload',
  home: 'home',
  email: 'email',
  directions: 'directions',
  map: 'map',
  camera: 'camera'
}

/** Material name (or plain name) -> MDI name, or null when MDI has nothing. */
export function toMdi(name, mdi) {
  const kebab = name.replace(/_/g, '-')
  for (const candidate of [ALIAS[name], name, kebab]) {
    if (!candidate) continue
    if (candidate in mdi.icons || candidate in (mdi.aliases ?? {}))
      return candidate
  }
  return null
}
