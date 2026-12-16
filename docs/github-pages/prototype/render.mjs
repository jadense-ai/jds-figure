/* Optional regeneration of the three technical images. No external services. */
import { chromium } from 'playwright-core'
import { build } from 'esbuild'
import { PNG } from 'pngjs'
import { mkdirSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { mode, transmission } from './optics.js'
const out=new URL('../visuals/',import.meta.url)
mkdirSync(out,{recursive:true})
const bundle=await build({stdin:{contents:`import * as T from 'three'
import chip from './chip.js'
const scene=new T.Scene()
chip({THREE:T,scene})
const cam=new T.OrthographicCamera(-4.41,4.41,2.715,-2.715,.1,90)
cam.position.set(-5.7,8.65,12);cam.lookAt(0,0,0)
const renderer=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true})
renderer.setSize(1300,800);renderer.render(scene,cam)
window.chip=renderer.domElement.toDataURL()`,
resolveDir:fileURLToPath(new URL('.',import.meta.url))},bundle:true,write:false})
const browser=await chromium.launch({
  ...(process.env.JDS_BROWSER?{executablePath:process.env.JDS_BROWSER}:{channel:'chrome'}),
  args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']
})
try{
  const page=await browser.newPage()
  await page.addScriptTag({content:bundle.outputFiles[0].text})
  const url=await page.evaluate(()=>window.chip)
  writeFileSync(new URL('chip.png',out),Buffer.from(url.split(',')[1],'base64'))
}finally{await browser.close()}
const ramps={
 mode:[[16,30,65],[40,66,143],[151,52,130],[233,85,64],[255,179,55],[255,250,203]],
 sweep:[[15,25,59],[22,75,138],[20,154,173],[120,204,178],[255,238,177]]
}
for(const [name,ramp] of Object.entries(ramps)){
  const im=new PNG({width:640,height:360})
  for(let j=0;j<im.height;j++)for(let i=0;i<im.width;i++){
    const x=i/(im.width-1), y=1-j/(im.height-1)
    const t=name==='mode'?mode((x-.5)*4,(y-.5)*2.4):transmission(1549.8+.8*x,12*y)
    const v=t*(ramp.length-1),a=Math.min(ramp.length-2,Math.floor(v)),s=v-a
    const pos=4*(j*im.width+i)
    for(let k=0;k<3;k++)im.data[pos+k]=Math.round(ramp[a][k]*(1-s)+ramp[a+1][k]*s)
    im.data[pos+3]=255
  }
  writeFileSync(new URL(name+'.png',out),PNG.sync.write(im))
}
