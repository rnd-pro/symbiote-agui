export let IMS_RUNTIME_PREFIX = 'widgets/ims/runtime/';
export let IMS_VIEWER_PATH = `${IMS_RUNTIME_PREFIX}viewer.js`;
export let IMS_TYPES = Object.freeze([
  'gallery',
  'diff',
  'spinner',
  'pano',
  'model',
  'video',
  'audio',
  'map',
]);
export let IMS_RUNTIME_PATHS = Object.freeze([
  IMS_VIEWER_PATH,
  ...IMS_TYPES.map((type) => `${IMS_RUNTIME_PREFIX}${type}.js`),
]);
export let IMS_ATTRIBUTES = Object.freeze({
  src: 'src',
  hotspotsSrc: 'hotspots-src',
  label: 'label',
  description: 'description',
  loading: 'loading',
  error: 'error',
});
export let IMS_ACTION_TEXT_CHARS = 256;
