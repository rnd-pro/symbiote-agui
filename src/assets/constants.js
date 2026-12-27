export let ASSET_PATH = '_assets';

/** Files that the operating system or an interrupted import leaves behind; never published or copied. */
export let ASSET_LEFTOVER = /^(?:\.DS_Store|\.agui-[a-f0-9-]{36}\.tmp)$/;

export let ASSET_LIMITS = Object.freeze({
  fileBytes: 16 * 1024 * 1024,
  totalBytes: 128 * 1024 * 1024,
  files: 512,
  entries: 2048,
  depth: 32,
  pathLength: 1024,
  segmentLength: 255,
  pageSize: 20,
  maxPageSize: 100,
  concurrentRequests: 8,
  waitingRequests: 64,
  timeoutMs: 30_000,
  manifestBytes: 4 * 1024 * 1024,
});

/** @type {Readonly<Record<string, string>>} */
export let ASSET_TYPES = Object.freeze({
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.bmp': 'image/bmp',
  '.ico': 'image/vnd.microsoft.icon',
  '.svg': 'image/svg+xml',
  '.mp3': 'audio/mpeg',
  '.m4a': 'audio/mp4',
  '.ogg': 'audio/ogg',
  '.wav': 'audio/wav',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.vtt': 'text/vtt; charset=utf-8',
  '.glb': 'model/gltf-binary',
  '.gltf': 'model/gltf+json',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.otf': 'font/otf',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8',
  '.markdown': 'text/markdown; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.htm': 'text/html; charset=utf-8',
});
