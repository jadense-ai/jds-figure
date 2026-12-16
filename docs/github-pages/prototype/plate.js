
/* All eight panels describe one fictional thermo-optic microring. Units and model in optics.js. */
const letters=[...'abcdefgh']
const range=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
const panels=()=>[
  t('Chip overview','芯片全貌'),t('Layer stack','波导层叠'),t('Ring coupling','微环耦合'),
  t('Test bench','测试系统'),t('Comb alignment','频梳对准'),t('Tuning slope','调谐斜率'),
  t('Spectral map','透射谱图'),t('Step response','阶跃响应'),
]
const grid=[[0,0,444,307],[454,0,288,307],[754,0,362,307],[0,321,582,229],[600,321,516,229],
  [0,565,364,212],[376,565,364,212],[752,565,365,212]]
const blue='#155caa', palette=[blue,'#008477','#d75b23','#803e94']
const inks=['#101e41','#28428f','#973482','#e95540','#ffb337','#fffacb']
const aqua=['#0f193b','#164b8a','#149aad','#78ccb2','#ffeeb1']
function txt(x,y,str,size=16,anchor='start',more='') {
  return `<text x="${x}" y="${y}" font-size="${size}" text-anchor="${anchor}" ${more}>${str}</text>`
}
const label=(x,y,str,more='')=>txt(x,y,str,16,'middle',more)
const path=(d,stroke='#2b4151',w=1.4,more='')=>`<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${w}" ${more}/>`
function heat(uid,l) {
  const w=227,h=136,id=uid+'-sweep'
  const xs=['1549.8','1550.2','1550.6'],ys=['0','6','12']
  return `<g transform="translate(60 27)">
    <defs><linearGradient id="${id}" x2="0" y1="1" y2="0">
    ${aqua.map((c,j)=>`<stop offset="${j/(aqua.length-1)}" stop-color="${c}"/>`).join('')}</linearGradient></defs>
    ${label(w*.5,-9,l('Transmission','归一化透射率'))}
    <image data-image="sweep" width="${w}" height="${h}" preserveAspectRatio="none"/>
    <rect x="${w+15}" class="color-bar" width="13" height="${h}" fill="url(#${id})" stroke="#8999a5"/>
    ${range(3,j=>txt(w*j/2,h+18,xs[j],14,'middle')+txt(-7,h+4-h*j/2,ys[j],14,'end')+txt(w+34,h+4-h*j/2,j/2,13))}
    ${label(w/2,h+39,l('Wavelength (nm)','波长 (nm)'),'class="axis-label"')}<g transform="translate(-29 68) rotate(-90)">${label(0,0,l('Power (mW)','功率 (mW)'))}</g></g>`
}
function graph(i,l=t) {
  const linear=i===5,w=267,h=133
  const xs=linear?[12]:[4,8,12]
  const key=j=>linear?0:j+1
  const dash=j=>['none','12 4','4 3','16 5 3 5'][key(j)]
  const curve=(p,j)=>{
    const d=range(97,n=>{
      const u=n/96,y=linear?shift(12*u):response(24*u,p)
      return `${n?'L':'M'}${(w*u).toFixed(2)} ${(h*(1-y/360)).toFixed(2)}`
    })
    return `<g class="series">${path(d,palette[key(j)],2.6,`class="trace" stroke-dasharray="${dash(j)}"`)}
    ${linear?range(7,n=>`<circle cx="${w*n/6}" cy="${h*(1-n/6)}" r="4.5" fill="white" stroke="${blue}" stroke-width="2"/>`):''}</g>`
  }
  return `<g transform="translate(73 28)">
    ${range(4,j=>{
      const y=h*(1-j/3)
      return (j?path(`M0 ${y}H${w}`,'#d2dce3',1):'')+txt(-9,y+4,120*j,14,'end')
    })}
    ${path(`M0 -3V${h}H${w+2}`)}
    ${range(5,j=>txt(w*j/4,h+20,j*(linear?3:6),14,'middle'))}
    ${txt(w/2,h+42,linear?l('Power (mW)','功率 (mW)'):l('Time (µs)','时间 (µs)'),16,'middle','class="axis-label"')}
    <g transform="translate(-45 67) rotate(-90)">${label(0,0,l('Shift (pm)','漂移 (pm)'))}</g>
    ${xs.map(curve).join('')}
    ${linear?txt(8,19,'30 pm/mW',16):xs.map((p,j)=>{
      const x=2+j*92
      return path(`M${x} -12h26`,palette[key(j)],3,`class="series-key" stroke-dasharray="${dash(j)}"`)+txt(x+30,-7,p+' mW',14)
    }).join('')}</g>`
}
function plate(uid,lang,variant=0) {
  const l=(en,zh)=>lang==='zh'?zh:en
  const layouts=[
    grid,
    [[0,10,1.44],[687,10,1.42],[2,435,1.15],[416,461,1.18]],
    [null,null,null,null,[54,18,2],[0,504,.99],[377,504,.99],[754,504,.99]]
  ]
  const groups=letters.map((letter,i)=>{
    const pos=layouts[variant][i]
    if(!pos)return ''
    const [x,y]=pos,[,,w,h]=grid[i]
    const main=i<5?[device,crossSection,principle,setup,spectra][i](l,uid):i===6?heat(uid,l):graph(i,l)
    return `<g data-panel="${letter}" id="${uid}-${letter}" transform="translate(${x} ${y}) scale(${variant?pos[2]:1})">
      <rect class="hit" width="${w}" height="${h}" fill="transparent"/>
      <g class="art">${uid==='print'?`<g class="contents">${main}</g>`:main}
      ${txt(4,20,letter,22,'start','class="panel-label" font-weight="bold"')}</g></g>`
  }).join('')
  return `<svg class="drawing" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1120 784"
    font-family="Arial, sans-serif" fill="#192937" role="img" aria-label="${l('Aligning a silicon nitride microring to an optical frequency comb','氮化硅微环谐振器与光频梳的热光对准')}">
    <title>${l('Microring tuning · teaching model','微环调谐 · 教学模型')}</title>
    <desc>Optical comb alignment with a heated Si3N4 microring. Original schematic, not to scale. Synthetic data only. Gaussian mode illustration. Assumed resonance 1550 nm, slope 30 pm/mW, linewidth 70 pm, time constant 6 µs.</desc>
    <rect width="100%" height="100%" fill="white"/>${groups}</svg>`
}
function mountImages(el) {
  el.querySelectorAll('image[data-image]').forEach(n=>n.setAttribute('href',assets.images[n.dataset.image]))
}

