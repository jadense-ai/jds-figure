/* Only the explicit Inspect action creates a WebGL context. Nothing spins in the background. */
import * as T from 'three'
import chip from './chip.js'

let renderer, scene, cam
export function inspect(container, words, initial) {
  if(!renderer){
    const canvas=document.createElement('canvas')
    const gl=canvas.getContext('webgl2',{antialias:true,alpha:true})
    if(!gl)return false
    renderer=new T.WebGLRenderer({canvas,context:gl,antialias:true,alpha:true})
    renderer.setSize(1440,960,false)
    scene=new T.Scene()
    chip({THREE:T,scene})
    cam=new T.OrthographicCamera(-5,5,10/3,-10/3,.1,90)
  }
  const canvas=renderer.domElement
  const input=document.querySelector('#angle')
  const labels=[[0,.43,1.38],[0,.14,1.75],[2.55,.46,-1.77]]
  const overlay=container.querySelector('svg')
  container.prepend(canvas)
  function draw(deg){
    const theta=Math.PI*deg/180
    cam.position.set(12*Math.sin(theta),8,12*Math.cos(theta))
    cam.lookAt(0,0,0)
    renderer.render(scene,cam)
    input.value=deg
    const pos=labels.map(a=>new T.Vector3(...a).project(cam))
    const order=[0,1,2].sort((i,j)=>pos[i].x-pos[j].x)
    overlay.innerHTML=order.map((index,i)=>{
      const {x,y}=pos[index]
      const tx=[74,300,522][i],ty=index===1?376:29
      const ax=300*(x+1),ay=200*(1-y)
      return `<g stroke="#203a50" stroke-width="1.2" fill="none">
        <path d="M${ax} ${ay}L${tx} ${ty+(ty<200?8:-20)}"/>
        <circle cx="${ax}" cy="${ay}" r="3.5" fill="#fff"/>
        <text x="${tx}" y="${ty}" text-anchor="middle" stroke="none" fill="#102634" font-size="15">${words[index]}</text></g>`
    }).join('')
  }
  input.oninput=()=>draw(+input.value)
  canvas.onpointerdown=e=>{
    const start=+input.value
    canvas.setPointerCapture(e.pointerId)
    canvas.onpointermove=m=>draw(Math.round(((start+(m.clientX-e.clientX)*270/canvas.clientWidth+540)%360)-180))
    canvas.onlostpointercapture=()=>{canvas.onpointermove=null}
  }
  draw(initial)
  return true
}
