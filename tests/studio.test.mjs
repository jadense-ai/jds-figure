import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { chromium } from '../dist/playwright/index.mjs'
import { executable } from '../engine/browser.js'
import { init, getBoard, patch, project, canvas } from '../engine/storage.js'
import { serve } from '../engine/server.js'
import { addBoard } from '../engine/workflow.js'
import draw from '../templates/charts.mjs'

test('Studio overview, narrow focus, choose, edit, SSE, undo and session continuity', async (t) => {
  const cwd = mkdtempSync(join(tmpdir(), 'jds-studio-')),
    dir = init(cwd)
  t.after(() => rmSync(cwd, { recursive: true, force: true, maxRetries: 3 }))
  for (const variant of [0, 1, 2]) {
    const rows = [
      ['Time (s)', 'Height (mm)'],
      ['0', '0'],
      ['1', '1'],
      ['2', '3'],
      ['3', '5'],
    ]
    addBoard(dir, {
      ...draw({ rows, variant, brief: 'Imbibition kinetics' }),
      title: ['Time course', 'Distribution', 'Reference level'][variant],
      id: 'draft' + variant,
      proposal: 'test',
    })
  }
  const server = await serve(dir)
  t.after(server.close)
  assert.equal((await fetch(new URL('/state', server.url))).status, 403)
  assert.equal((await fetch(server.url + 'state', { headers: { Origin: 'https://example.org' } })).status, 403)
  const browser = await chromium.launch({ executablePath: executable() })
  t.after(() => browser.close())
  const page = await browser.newPage({ viewport: { width: 1280, height: 790 }, locale: 'en-US' })
  page.setDefaultTimeout(7000)
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.goto(server.url)
  await page.locator('.board').first().waitFor()
  const shot = async (label) => {
    if (process.env.JDS_SHOTS) await page.screenshot({ path: join(process.env.JDS_SHOTS, label + '.png') })
  }
  await shot('overview')
  await page.setViewportSize({ width: 390, height: 690 })
  await page.reload()
  await page.locator('.board').first().waitFor()
  await page.waitForFunction(() =>
    [...document.querySelectorAll('.board')].every((o) => o.getBoundingClientRect().right < 390),
  )
  await shot('narrow')
  await page.locator('.board img').first().click()
  await page.waitForFunction(() => document.querySelector('.board').clientWidth > 260)
  await page.locator('.board.current .choose').click()
  await page.waitForFunction(() => document.querySelectorAll('.board').length === 4)
  const key = project(dir).chosen
  assert.ok(key)
  await page.setViewportSize({ width: 1320, height: 820 })
  await page.reload()
  await page.getByRole('button', { name: 'Inspector', exact: true }).click()
  await page.locator('.layer').filter({ hasText: 'Time (s)' }).click()
  const field = page.getByLabel('Label', { exact: true })
  await field.fill('Wetting front')
  await field.press('Enter')
  await page.waitForFunction(
    () =>
      document.querySelector('.layer') && document.querySelector('.inspector').innerText.includes('Wetting front'),
  )
  const old = getBoard(dir, key)
  assert.equal(old.layers.find((o) => o.id === 'x-label').text, 'Wetting front')
  patch(dir, key, old.version, [{ id: 'x-label', set: { text: 'Agent update' } }], false)
  await page.getByText('Agent update', { exact: true }).waitFor()
  await shot('inspector')
  await page.getByRole('button', { name: 'Undo', exact: true }).click()
  await page.getByText('Wetting front', { exact: true }).waitFor()
  await page.reload()
  await page.locator('.board.current').waitFor()
  assert.equal(canvas(dir).selection.board, key)
  assert.equal(getBoard(dir, key).layers.find((o) => o.id === 'x-label').text, 'Wetting front')
  await page.getByRole('button', { name: 'Undo', exact: true }).click()
  await page.getByRole('button', { name: 'Inspector', exact: true }).click()
  await page.getByText('Time (s)', { exact: true }).waitFor()
  assert.equal(getBoard(dir, key).undoCursor, 1)
  assert.deepEqual(errors, [])
})
