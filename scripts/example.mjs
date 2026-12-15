// Generate a self-contained bilingual teaching project in a fresh directory.
import { existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { init, getBoard, update } from '../engine/storage.js'
import { propose, choose, makeTemplate, addBoard, stage } from '../engine/workflow.js'
import { layout, publish } from '../engine/render.js'

const destination = resolve(process.argv[2] || 'capillary-transport')
if (existsSync(destination)) throw Error('Choose a new directory for the worked example.')
const dir = init(destination)
const drafts = await propose(dir, {
  brief: 'Capillary transport across length scales',
  journal: 'nature',
  drafts: ['graphical-abstract', 'apparatus-section', 'microstructure'].map((key) => makeTemplate(dir, key)),
})
const english = choose(dir, drafts[0].id, {
  by: 'example',
  rationale: 'Link the chamber and pore geometry to a fixed field and a time-dependent response.',
})
const chinese = addBoard(
  dir,
  layout({ ...makeTemplate(dir, 'graphical-abstract', 'zh'), id: 'example-zh' }, 'nature'),
)
const outputs = []
for (const b of [english, chinese]) {
  for (const type of ['preview', 'svg', 'pdf', 'png', 'tiff']) {
    const result = await publish(dir, getBoard(dir, b.id), {
      preview: type === 'preview',
      format: type === 'preview' ? 'png' : type,
      gray: b === chinese,
    })
    if (!result.path) throw Error(JSON.stringify(result.issues))
    outputs.push({ file: result.path, issues: result.issues.map((i) => i.code) })
  }
}
stage(dir, 'delivered', { chosen: english.id })
update(dir, 'canvas.json', (c) => {
  c.selection = { board: english.id, layers: [] }
})
const archive = await publish(dir, english, { format: 'zip' })
console.log(JSON.stringify({ outputs, archive: archive.path }, null, 2))
