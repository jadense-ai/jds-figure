/* Exploded schematic, dimensions exaggerated for legibility. Bus along X, heater above the ring. */
export default function chip({THREE:T,scene}){
  const rad=1.38, TAU=2*Math.PI
  const material=(color,metalness=.04,roughness=.5)=>new T.MeshStandardMaterial({color,metalness,roughness})
  const gold=material(0xe4ae50,.46,.28)
  const heater=material(0xe2a13a,.38,.27)
  const nitride=material(0x007f91,.18,.25)
  const backing=material(0x344a61,.27,.48)
  const oxide=material(0x719bbd,.05,.44)
  const clad=material(0xb6e1ef)
  clad.transparent=true;clad.opacity=.15;clad.depthWrite=false
  function add(geo,mat,x,y,z,edge=false){
    const mesh=new T.Mesh(geo,mat)
    mesh.position.set(x,y,z)
    if(edge)mesh.add(new T.LineSegments(new T.EdgesGeometry(geo),new T.LineBasicMaterial({color:0x526782,transparent:true,opacity:.44})))
    scene.add(mesh)
    return mesh
  }
  function slab(w,h,d,mat,x,y,z,edge){
    return add(new T.BoxGeometry(w,h,d),mat,x,y,z,edge)
  }
  function ring(start,end,width,h,mat,y){
    const shape=new T.Shape()
    shape.absarc(0,0,rad+width/2,start,end,false)
    shape.absarc(0,0,rad-width/2,end,start,true)
    shape.closePath()
    const geo=new T.ExtrudeGeometry(shape,{depth:h,curveSegments:120,bevelEnabled:false})
    geo.rotateX(-Math.PI/2)
    return add(geo,mat,0,y,0)
  }
  slab(6.8,.41,4.8,backing,0,-.55,0,true)
  slab(6.8,.35,4.8,oxide,0,-.17,0,true)
  ring(0,TAU,.24,.14,nitride,.008)
  slab(6.8,.14,.24,nitride,0,.078,1.75,true)
  slab(6.8,.35,4.8,clad,0,.182,0,true)
  const lightPath=new T.MeshBasicMaterial({color:0x9efff5})
  slab(6.8,.012,.055,lightPath,0,.157,1.75)
  const beam=new T.TorusGeometry(rad,.024,12,192)
  beam.rotateX(-Math.PI/2)
  add(beam,lightPath,0,.166,0)
  const gap=.24
  ring(Math.PI/2+gap,Math.PI*2.5-gap,.15,.07,heater,.36)
  for(const sign of [-1,1]){
    slab(.16,.085,.54,gold,.336*sign,.405,-1.58,true)
    slab(1.92,.085,.2,gold,1.22*sign,.405,-1.84,true)
    slab(1.12,.096,.89,gold,2.55*sign,.41,-1.77,true)
    slab(.96,.012,.74,material(0xffd584,.34,.35),2.55*sign,.464,-1.77)
  }
  scene.add(new T.HemisphereLight(0xffffff,0x92a5bf,1.7))
  for(const [x,y,z,color,intensity] of [[-5,9,2,0xfff5e5,2.1],[4,3,-6,0xf6ffff,1.8],[-5,4,-4,0xe5f1ff,.7]]){
    const light=new T.DirectionalLight(color,intensity)
    light.position.set(x,y,z);scene.add(light)
  }
}
