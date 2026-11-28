import crypto from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'

const ROOT = path.resolve(import.meta.dirname, '..')
const CATALOG_PATH = path.join(ROOT, 'catalog', 'catalog.json')
const PACKAGES_DIR = path.join(ROOT, 'packages')

const EXT_BY_KIND = {
  course: '.syntaxcourse',
  plugin: '.syntaxplugin',
  'embedded-plugin': '.syntaxembeddedplugin',
}

const ID_RE = /^[a-z0-9][a-z0-9-]{1,62}$/
const SEMVER_RE = /^\d+\.\d+\.\d+(?:-[a-z0-9.-]+)?$/i
const NATIVE_ID_RE = /^[a-z][a-z0-9-]+(?:\.[a-z][a-z0-9-]+)+$/
const NATIVE_VERSION_RE = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/
const NATIVE_API_RE = /^\^?(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/
const OFFICIAL_IDS = new Set([
  'mpm2d-analytic-geometry',
  'thinking-in-code',
  'math-graph-engine',
  'grid-coding-engine',
  'pen-studio',
  'walkthrough-player',
  'checkmark-gate',
  'floating-windows',
  'work-history',
  'formula-playbook',
])
const FORBIDDEN_SVG_PATTERNS = [
  /<script\b/i,
  /<foreignObject\b/i,
  /javascript:/i,
  /\bon[a-z]+\s*=/i,
]
const FORBIDDEN_SANDBOX_PATTERNS = [
  /<meta\b/i,
  /<script[^>]+src\s*=/i,
  /\bwindow\.location\b/i,
  /\bdocument\.location\b/i,
  /\blocation\.(href|assign|replace)\b/i,
  /\b(window\.)?top\b/i,
  /\bparent\./i,
  /\bfetch\s*\(/i,
  /\bXMLHttpRequest\b/i,
  /\bWebSocket\b/i,
  /\bsendBeacon\b/i,
  /\bdocument\.cookie\b/i,
  /\beval\s*\(/i,
  /\bFunction\s*\(/,
  /\bimport\s*\(/i,
]

const errors = []

function fail(msg) {
  errors.push(msg)
}

function isPublicHttps(value) {
  if (typeof value !== 'string') return false
  try {
    const url = new URL(value)
    return url.protocol === 'https:' && !url.username && !url.password && !url.hash
  } catch {
    return false
  }
}

function validateNativeListing(pkg, label) {
  if (!['course', 'extension'].includes(pkg.kind)) fail(`[${label}] invalid native listing kind`)
  if (typeof pkg.name !== 'string' || !pkg.name.trim() || pkg.name.length > 80) fail(`[${label}] invalid native listing name`)
  if (typeof pkg.version !== 'string' || !NATIVE_VERSION_RE.test(pkg.version)) fail(`[${label}] invalid native release version`)
  if (typeof pkg.syntaxApi !== 'string' || !NATIVE_API_RE.test(pkg.syntaxApi)) fail(`[${label}] invalid native API range`)
  if (typeof pkg.sha256 !== 'string' || !/^[a-f0-9]{64}$/.test(pkg.sha256)) fail(`[${label}] invalid native bundle digest`)
  if (!isPublicHttps(pkg.manifestUrl)) fail(`[${label}] manifestUrl must use HTTPS without credentials or a fragment`)
  if (pkg.previewImages !== undefined &&
      (!Array.isArray(pkg.previewImages) || pkg.previewImages.length > 6 || !pkg.previewImages.every(isPublicHttps))) {
    fail(`[${label}] previewImages must be a list of up to six public HTTPS URLs`)
  }
  if (pkg.author !== undefined && typeof pkg.author !== 'string') fail(`[${label}] author must be text`)
  if (pkg.description !== undefined && typeof pkg.description !== 'string') fail(`[${label}] description must be text`)
  if (pkg.tags !== undefined && (!Array.isArray(pkg.tags) || !pkg.tags.every(tag => typeof tag === 'string'))) {
    fail(`[${label}] tags must be a list of strings`)
  }
  if (pkg.builtIn || pkg.safety?.official) fail(`[${label}] native listings cannot declare official status`)
}

if (!fs.existsSync(CATALOG_PATH)) {
  console.error('ERROR: catalog/catalog.json does not exist.')
  process.exit(1)
}

const catalog = JSON.parse(fs.readFileSync(CATALOG_PATH, 'utf8'))
if (catalog.schemaVersion !== 1 || !Array.isArray(catalog.packages)) {
  fail('catalog.json must have schemaVersion 1 and a packages array.')
}

const seenIds = new Set()
for (const pkg of catalog.packages ?? []) {
  const label = pkg?.id || '(unknown)'
  if (!pkg || typeof pkg !== 'object') {
    fail('[unknown] catalog entries must be objects')
    continue
  }
  const native = pkg.manifestVersion === 2
  if (typeof pkg.id !== 'string' || pkg.id.length > 100 || !(native ? NATIVE_ID_RE : ID_RE).test(pkg.id)) {
    fail(`[${label}] invalid id format`)
  } else if (seenIds.has(pkg.id)) {
    fail(`[${label}] duplicate package id`)
  } else {
    seenIds.add(pkg.id)
  }

  if (native) {
    validateNativeListing(pkg, label)
    continue
  }

  if (pkg.schemaVersion !== 1) fail(`[${label}] schemaVersion must be 1`)
  const expectedExt = EXT_BY_KIND[pkg.kind]
  if (!expectedExt) {
    fail(`[${label}] invalid kind "${pkg.kind}"`)
  } else if (pkg.extension !== expectedExt) {
    fail(`[${label}] extension must be "${expectedExt}" for kind "${pkg.kind}"`)
  }

  if (typeof pkg.name !== 'string' || pkg.name.trim().length < 2) fail(`[${label}] missing name`)
  if (typeof pkg.tagline !== 'string' || pkg.tagline.trim().length < 4) fail(`[${label}] missing tagline`)
  if (typeof pkg.description !== 'string' || pkg.description.trim().length < 8) fail(`[${label}] missing description`)
  if (typeof pkg.version !== 'string' || !SEMVER_RE.test(pkg.version)) fail(`[${label}] invalid SemVer version`)
  if (
    typeof pkg.iconSvg !== 'string' ||
    !pkg.iconSvg.trim().startsWith('<svg') ||
    !pkg.iconSvg.includes('</svg>') ||
    pkg.iconSvg.length > 16000 ||
    FORBIDDEN_SVG_PATTERNS.some(re => re.test(pkg.iconSvg))
  ) {
    fail(`[${label}] every package must include a safe inline SVG icon`)
  }
  if (!pkg.author || typeof pkg.author.handle !== 'string' || typeof pkg.author.displayName !== 'string') {
    fail(`[${label}] missing author.handle or author.displayName`)
  } else if (!OFFICIAL_IDS.has(pkg.id)) {
    if (pkg.author.official === true || pkg.author.handle.toLowerCase() === 'syntax' || pkg.builtIn === true || pkg.safety?.official === true) {
      fail(`[${label}] non-allowlisted community package cannot claim official/builtIn status or @syntax handle`)
    }
  }
  if (pkg.packageUrl !== undefined && (typeof pkg.packageUrl !== 'string' || !pkg.packageUrl.startsWith('https://'))) {
    fail(`[${label}] packageUrl must use https://`)
  }
  if (typeof pkg.touchesCore !== 'boolean') {
    fail(`[${label}] touchesCore must be boolean`)
  } else if (pkg.touchesCore && (typeof pkg.coreTouchReason !== 'string' || pkg.coreTouchReason.trim().length < 8)) {
    fail(`[${label}] touchesCore plugins must provide a plain-English coreTouchReason`)
  }
  if (pkg.kind === 'embedded-plugin') {
    if (!pkg.aiUsage || typeof pkg.aiUsage.summary !== 'string' || !Array.isArray(pkg.aiUsage.blocks) || pkg.aiUsage.blocks.length === 0 || typeof pkg.aiUsage.example !== 'string') {
      fail(`[${label}] embedded plugins (.syntaxembeddedplugin) must include a complete aiUsage card`)
    }
  }
  if (!pkg.safety || typeof pkg.safety.sandboxed !== 'boolean') {
    fail(`[${label}] missing safety scorecard`)
  }
  if (typeof pkg.sandboxHtml === 'string') {
    for (const pattern of FORBIDDEN_SANDBOX_PATTERNS) {
      if (pattern.test(pkg.sandboxHtml)) {
        fail(`[${label}] sandboxHtml matched forbidden security pattern ${pattern}`)
      }
    }
  }

  const pkgFile = path.join(PACKAGES_DIR, `${pkg.id}${pkg.extension}`)
  if (!fs.existsSync(pkgFile)) {
    fail(`[${label}] missing package file packages/${pkg.id}${pkg.extension}`)
  } else {
    const raw = fs.readFileSync(pkgFile, 'utf8')
    const hash = crypto.createHash('sha256').update(raw).digest('hex')
    if (catalog.checksums?.[pkg.id] !== hash) {
      fail(`[${label}] SHA-256 mismatch between catalog.json checksums and packages/${pkg.id}${pkg.extension}`)
    }
    const parsedFile = JSON.parse(raw)
    if (parsedFile.id !== pkg.id || parsedFile.version !== pkg.version) {
      fail(`[${label}] package file metadata does not match catalog.json entry`)
    }
  }
}

for (const pkg of catalog.packages ?? []) {
  if (!pkg || pkg.manifestVersion === 2) continue
  for (const dep of pkg.requires ?? []) {
    if (!seenIds.has(dep.id)) {
      fail(`[${pkg.id}] required dependency "${dep.id}" does not exist in catalog.json`)
    }
  }
}

if (errors.length > 0) {
  console.error('Catalog validation failed:')
  for (const err of errors) console.error(' -', err)
  process.exit(1)
}

console.log(`Validated ${catalog.packages.length} Syntax packages and checksums cleanly.`)
