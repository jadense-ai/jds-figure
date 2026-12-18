/* Offline review links to the repository. --site also stages a portable static homepage. */
import { build } from 'esbuild'
import { cpSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { journals, conferences, publication } from '../../../engine/profiles.js'
import { columnLabel } from '../../../engine/profile-width.js'
const project = new URL('../../../', import.meta.url)
const portable = process.argv.includes('--site')
const templates = portable ? './templates/' : '../../templates/'
const out = new URL(portable?'site/':'.cache/homepage-review/',project)
mkdirSync(new URL('offline/',out),{recursive:true})
const read = path => readFileSync(new URL(path, project), 'utf8')
const source = name => read('docs/github-pages/prototype/' + name)
const dataURL = (path, type) => 'data:' + type + ';base64,' + readFileSync(new URL(path, project)).toString('base64')
const logo = dataURL('studio/jadense-logo.svg', 'image/svg+xml')
const images = Object.fromEntries(['chip','mode','sweep'].map(id=>[id,dataURL('docs/github-pages/visuals/'+id+'.png','image/png')]))
const figures = JSON.parse(read('templates/index.json')).map(item => {
  const guide = JSON.parse(read('templates/'+item.guide))
  for (const lang of ['zh','en']) {
    const svg=read('templates/'+item.id+'/'+lang+'.svg')
    if (!guide.captions[lang] || !svg.includes('<svg'))
      throw Error('Incomplete figure '+item.id+' '+lang)
    // Local files have opaque origins. Only load this copy on an offline download click.
    writeFileSync(new URL('offline/'+item.id+'-'+lang+'.js',out),'document.currentScript.svgText='+JSON.stringify(svg))
  }
  return { id:item.id, code:item.code, captions:guide.captions, discipline:item.discipline,
    title:{en:item.title,zh:item.name}, panels:guide.panels.length }
})
function printSettings(profile){
  const {columnWidthsMm,typography,linePt,panelLabels}=profile
  const labels=panelLabels??{}
  const pattern=labels.pattern??labels.recommended?.[0]??''
  const panel={
    upper:labels.case==='upper'||pattern.includes('(A)'),
    parentheses:pattern.includes('('),
    weight:labels.bold?700:400,italic:!!labels.italic,
    pt:labels.fontPt??typography.panelLabelPt,
    sameSize:!!labels.sameSizeAsOtherText,
    specified:!!(labels.case||pattern||typography.panelLabelPt),
    family:labels.fontFamily??typography.fontFamilies?.[0]??'Arial'
  }
  return {...columnWidthsMm,font:typography.fontPt,stroke:linePt,panel,
    singleLabel:columnLabel(profile,'single'),doubleLabel:columnLabel(profile,'double')}
}
const profiles = [...journals,...conferences].map(({id,name,series,track})=>{
  const target=series?{conference:id}:{journal:id}
  const p=publication(target)
  const modes=p.stages?.map(stage=>({stage,...printSettings(publication({...target,publicationStage:stage}))}))
  return {id,name,series,track,modes,url:p.sources[0].url,...printSettings(p)}
})
const galleryPath = (portable ? './' : '../../') + 'assets/gallery/'
const galleryRows = JSON.parse(read('assets/gallery/index.json')).map(({sha256, width, height, ...row}) => row)
const input = JSON.stringify({logo,images,figures,profiles,templates,galleryPath,galleryRows}).replaceAll('<','\\u003c')
const viewer = await build({
  entryPoints:[fileURLToPath(new URL('orbit.js',import.meta.url))],
  write:false,bundle:true,minify:true,format:'iife',globalName:'chipViewer'
})
const html = `<!doctype html>
<html lang="en">
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>JDS Figure · Editable scientific figures</title>
<link rel="icon" href="${logo}">
<style>${source('preview.css')}${read('studio/gallery.css')}</style>
<body><div id="preview"></div>
<noscript>Enable JavaScript to use the figure gallery and interactive editor. 请启用 JavaScript 使用图例展厅和交互编辑器。</noscript>
<script>
${viewer.outputFiles[0].text}
${source('optics.js').replaceAll('export const','const')}
const assets=${input}
${read('studio/gallery.js')}
${['experiment.js','plate.js','motion.js','collaboration.js','publication.js','preview.js','interactions.js'].map(source).join('\n')}
</script>
</body></html>`
if (portable) {
  for (const path of ['templates/', 'assets/gallery/', 'assets/illustration.csv','assets/porous.png',
    'engine/plotfig-typography.js','engine/plotfig-geometry.js','LICENSE']) {
    cpSync(new URL(path,project),new URL(path,out),{recursive:true})
  }
}
writeFileSync(new URL('index.html',out), html)
console.log(fileURLToPath(new URL('index.html',out)))
