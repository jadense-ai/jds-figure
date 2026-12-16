// Generate a self-contained bilingual teaching project in a fresh directory.
import { existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { init, getBoard, update, root, json } from '../engine/storage.js'
import { propose, choose, makeTemplate, addBoard, stage, check } from '../engine/workflow.js'
import { savePlan, review } from '../engine/planning.js'
import { layout, publish } from '../engine/render.js'

const destination = resolve(process.argv[2] || 'capillary-transport')
if (existsSync(destination)) throw Error('Choose a new directory for the worked example.')
const dir = init(destination)
savePlan(dir, {
  brief: {
    question: '毛细浸润如何从孔隙尺度的液面运动，形成宏观的高度变化？',
    scope: '一张组图 · 中英文版本',
    types: '装置剖面、机理示意与模型曲线',
    journal: 'nature',
    column: 'double',
    comparison: '固定孔隙几何，比较不同时刻的前沿位置。横轴为时间（s），纵轴为高度（mm）。',
    limits: '教学示例。高度由模型计算，孔隙示意不能作为实测显微证据。',
  },
  sources: [
    {
      id: 'model',
      name: '浸润高度序列',
      kind: '计算模型',
      location: 'illustration.csv',
      detail: '整秒采样，h = 2√t，高度保留两位小数。',
    },
    {
      id: 'cell',
      name: '样品池与界面',
      kind: '几何示意',
      location: 'section.mjs · hybrid.mjs',
      detail: '样品池剖面、理想圆柱孔和固定颗粒场。',
    },
    {
      id: 'pore',
      name: '孔隙局部',
      kind: 'AI 概念示意',
      location: 'porous.png',
      limits: '无物理标定，不添加显微比例尺。',
    },
  ],
  reason: '资料与模型假设',
})
savePlan(
  dir,
  {
    story: '从装置定位局部界面，再用前沿序列解释高度曲线。',
    figures: [
      {
        id: 'transport',
        title: '多尺度毛细浸润',
        claim: '同一模型如何同时解释前沿推进与高度随时间的变化？',
        layout: '上排建立空间关系，下排并列过程与定量响应。',
        rows: '3+2',
        panels: [
          {
            id: 'cell',
            intent: '定位样品池内的前沿',
            sources: ['cell'],
            view: '三维剖面',
            size: '左上',
            check: '剖面与液位方向一致',
          },
          {
            id: 'pore',
            intent: '放大液体与颗粒的接触区域',
            sources: ['pore'],
            view: '局部示意',
            size: '上排中部',
            check: '图注声明 AI 来源',
          },
          {
            id: 'meniscus',
            intent: '解释弯月面几何',
            sources: ['cell'],
            view: '理想圆柱孔',
            size: '右上',
            check: '核对接触角方向',
          },
          {
            id: 'front',
            intent: '比较前沿位置',
            sources: ['model', 'cell'],
            view: '三帧同尺度截面',
            size: '左下',
            check: '固定颗粒位置与视野',
          },
          {
            id: 'height',
            intent: '展示时间和高度的关系',
            sources: ['model'],
            view: '离散点与模型曲线',
            size: '右下',
            check: '区分模型点与实测点',
          },
        ],
      },
    ],
    reason: '核心组图与面板分工',
  },
  1,
)
const captions = json(resolve(root, 'templates/graphical-abstract/guide.json')).captions
const drafts = await propose(dir, {
  brief: 'Capillary transport across length scales',
  journal: 'nature',
  drafts: ['graphical-abstract', 'apparatus-section', 'microstructure'].map((key) => {
    const guide = json(resolve(root, 'templates', key, 'guide.json'))
    return { ...makeTemplate(dir, key), rationale: guide.composition, tradeoff: guide.avoid }
  }),
})
const english = choose(dir, drafts[0].id, {
  by: 'example',
  rationale: 'Link the chamber and pore geometry to a fixed field and a time-dependent response.',
})
const chinese = addBoard(
  dir,
  layout(
    { ...makeTemplate(dir, 'graphical-abstract', 'zh'), id: 'example-zh', figureId: 'transport' },
    'nature',
  ),
)
const outputs = []
for (const b of [english, chinese]) {
  await check(dir, b)
  review(dir, b.id, getBoard(dir, b.id).version, {
    caption: captions[b === chinese ? 'zh' : 'en'],
    remaining: '教学示例，需替换为实际研究材料，并按目标期刊重新核对图像政策。',
  })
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
