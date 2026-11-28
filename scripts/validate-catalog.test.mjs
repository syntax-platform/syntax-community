import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { copyFileSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'

test('native listings accept external assets and reject invalid metadata and duplicates', t => {
  const root = mkdtempSync(join(tmpdir(), 'syntax-native-catalog-'))
  t.after(() => rmSync(root, { recursive: true, force: true }))
  const script = join(root, 'scripts/validate-catalog.mjs')
  const catalog = join(root, 'catalog/catalog.json')
  mkdirSync(join(root, 'scripts'))
  mkdirSync(join(root, 'catalog'))
  copyFileSync(new URL('./validate-catalog.mjs', import.meta.url), script)

  const listing = {
    manifestVersion: 2, kind: 'course', id: 'example.course', name: 'A Course',
    version: '1.0.0', syntaxApi: '^2.0.0', sha256: 'a'.repeat(64),
    manifestUrl: 'https://example.com/releases/v1/manifest.json',
    previewImages: ['https://example.com/previews/course.png'],
  }
  const check = packages => {
    writeFileSync(catalog, JSON.stringify({ schemaVersion: 1, packages }))
    return spawnSync(process.execPath, [script], { encoding: 'utf8' })
  }
  assert.equal(check([listing]).status, 0)
  const duplicate = check([listing, listing])
  assert.equal(duplicate.status, 1)
  assert.match(duplicate.stderr, /duplicate package id/)
  const invalid = check([{
    ...listing, sha256: 'bad', manifestUrl: 'http://example.com/manifest.json',
    previewImages: ['javascript:void(0)'],
  }])
  assert.equal(invalid.status, 1)
  assert.match(invalid.stderr, /invalid native bundle digest/)
  assert.match(invalid.stderr, /manifestUrl must use HTTPS/)
  assert.match(invalid.stderr, /previewImages must be a list/)
})
