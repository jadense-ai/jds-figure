/* One visibility clock per demonstration. No timer advances while the document is hidden. */
const reduce = matchMedia('(prefers-reduced-motion: reduce)')
const timelines = new Map()
const clamp = v => Math.max(0,Math.min(1,v))
const rise = v => 1-(1-clamp(v))**3
function track(id,seconds,paint) {
  const box=document.getElementById(id)
  const clock={box,seconds,time:reduce.matches?seconds:0,paint,active:false,held:false,seen:false,
    seek(s,hold=true) {
      this.time=Math.max(0,Math.min(seconds,s))
      this.held=hold
      this.draw()
    },
    draw() {paint(this.time,this)}
  }
  timelines.set(id,clock)
  clock.draw()
  return clock
}
function runMotion(){
  let frame, last, timer
  function visible(){
    clearTimeout(timer)
    const now=performance.now()
    const top=document.querySelector('header').getBoundingClientRect().bottom
    const current=all('main section').filter(el=>el.getBoundingClientRect().top<=top+innerHeight*.2).at(-1)?.id
    for(const link of all('nav a')){
      const here=link.hash==='#'+(current==='engine'?'features':current)
      link.classList.toggle('active',here)
      if(here)link.setAttribute('aria-current','location')
      else link.removeAttribute('aria-current')
    }
    let pending=false
    for (const c of timelines.values()){
      const r=c.box.getBoundingClientRect()
      const fraction=(Math.min(innerHeight,r.bottom)-Math.max(top,r.top))/Math.min(r.height,innerHeight-top)
      const suspended=document.hidden||!!document.querySelector('dialog[open],nav.open')
      if(suspended||fraction<.25||!r.height){
        c.active=false
        c.entry=null
      } else if(!c.active){
        if(fraction>=.58){
          c.entry??=now
          if(now-c.entry>=220) c.active=true
          else pending=true
        } else c.entry=null
      }
    }
    if(pending)timer=setTimeout(visible,225)
    if(!frame){last=now;frame=requestAnimationFrame(tick)}
  }
  function tick(now){
    frame=0
    const dt=Math.min((now-last)/1000,.08)
    last=now
    let running=false
    for(const c of timelines.values()){
      if(c.active&&!c.held&&c.time<c.seconds&&!reduce.matches){
        c.time=Math.min(c.seconds,c.time+dt)
        c.draw()
        running=true
      }
    }
    if(running)frame=requestAnimationFrame(tick)
  }
  document.addEventListener('visibilitychange',visible)
  window.addEventListener('scroll',visible,{passive:true})
  window.addEventListener('resize',visible)
  reduce.addEventListener('change',()=>{
    if(reduce.matches)for(const c of timelines.values())if(!c.held||c.box.id==='collab')c.seek(c.seconds)
    visible()
  })
  return visible
}
function setPlayback(button,clock,replayAtEnd=true){
  const ended=clock.time===clock.seconds
  const action=ended&&replayAtEnd?'replay':clock.held&&!ended?'play':'pause'
  if(button.dataset.action===action)return
  button.dataset.action=action
  button.innerHTML=icon(action)
  button.title=action==='replay'?t('Replay','重播'):action==='play'?t('Play','播放'):t('Pause','暂停')
  button.setAttribute('aria-label',button.title)
}
const stages=()=>[t('Research brief','资料整理'),t('Figure plan','绘图规划'),t('Drafts','初稿方案'),t('Canvas','正式绘制'),t('Quality','质量检查'),t('Delivery','最终成稿')]
const cuts=[2,5,9,13,20,24,29]
const question=()=>t('How can heat align a microring’s resonances with an optical frequency comb?','如何通过加热，让微环谐振频率对准光频梳的梳齿？')
const families=()=>[t('Chip & layers','芯片与膜层'),t('Optical coupling','光路耦合'),t('Test bench','测试光路'),t('Tuning curves','调谐曲线')]
function note(i) {
  return [
    [t('Research question','研究问题'),question(),['chip.js','optics.js','sweep.png']],
    [t('Figure plan','图件规划'),t('Connect the chip to the test bench, then compare the two spectra.','将器件接入实验光路，再对照两组光谱。'),[t('a–c  Ring design','a–c  器件与原理'),t('d  Test bench','d  实验系统'),t('e–h  Response','e–h  光谱与响应')]],
    [t('Compare three drafts','比较三稿'),t('Choose the layout that links the chip to its spectral response.','选择一张能串联芯片结构与光谱响应的组图。'),draftTitles()],
    [t('Build the figure','逐层绘制'),t('Trace the optical path and line up the comb with the ring spectrum.','画出光路，对齐输入频梳与微环透射谱。'),families()],
    [t('Check at print size','核对印刷版式'),t('Center the power label in f and verify the layer order in b.','居中 f 的功率轴标注，复核 b 的膜层顺序。'),[t('Width · 183 mm','栏宽 · 183 mm'),t('Power axis · f','功率轴 · f'),t('Layer stack · b','膜层顺序 · b')]],
    [t('Ready for review','成稿待复核'),t('Keep the editable figure and its source project together.','保留可编辑图件与原始工程。'),['Figure_1.svg','Figure_1.pdf','Figure_1.tiff','Project.zip']],
  ][i]
}
function heroMotion(){
  const hero=$('#workflow'),side=$('#story'),paper=$('#workflow .canvas > .drawing')
  const items=[...paper.querySelectorAll('[data-panel]')],buttons=all('[data-step]')
  const plans=$('#plan'), drafts=$('#choices'),play=$('#play')
  let previous=-2
  const clock=track('workflow',29,(sec,c)=>{
    const intro=sec<2
    const i=intro?-1:sec>=29?5:cuts.findLastIndex(cut=>cut<=sec)
    const u=intro?0:sec-cuts[i]
    const changed=previous!==i
    if(changed){
      const [headline,summary,list]=intro?[t('Microring tuning','微环热光调谐'),question(),families()]:note(i)
      side.innerHTML=`<h3>${headline}</h3><p>${summary}</p><ul>${list.map(label=>`<li>${label}</li>`).join('')}</ul>`
      buttons.forEach((b,j)=>{b.classList.toggle('done',j<i);b.setAttribute('aria-pressed',j===i)})
      plans.toggleAttribute('hidden',!(i===1||i===3))
      drafts.hidden=i!==2
      previous=i
    }
    setPlayback(play,c)
    hero.dataset.stage=i
    $('#meter').style.transform=`scaleX(${clamp((sec-2)/27)})`
    side.querySelectorAll('li').forEach((li,j)=>{
      const k=intro?1:rise((u-.12-(i===3?[0,1.4,2.8,4.6][j]:j*.6))/.42)
      li.style.opacity=.18+.82*k
      li.style.transform=`translateX(${(k-1)*7}px)`
    })
    if(changed||i===1||i===3||i===0)items.forEach((node,j)=>{
      const start=[0,1,1.65,2.55,3.65,4.4,5,5.55][j]
      const k=i===3?rise((u-start)/.86):1
      const art=node.querySelector('.art')
      art.style.opacity= i===2?0:i===1?.115:i===0?1-.885*rise((u-2.36)/.64):k
      if(i===3 && k<1)art.style.clipPath=`inset(-2% ${100-100*k}% -2% -2%)`
      else art.style.clipPath=''
      if(i===1||i===3){
        const rect=plans.children[j]
        rect.style.opacity=i===1?rise((u-.27*j)/.65)*(1-rise((u-3.55)/.45)):.32*(1-k)
        rect.firstElementChild.style.strokeDashoffset=i===1?1000*(1-rise((u-.31*j)/.9)):0
      }
      if(j===1) [...node.querySelectorAll('.stack rect')].forEach((n,l)=>{
        const r=i===3?rise((u-start-l*.12)/.43):1
        n.style.opacity=r
        n.style.transform=`translateY(${(r-1)*10}px)`
      })
      if(j===2)node.querySelector('.ray').style.strokeDashoffset=i===3?1000*(1-rise((u-start-.19)/1.35)):0
      if(j===0||j===4)node.querySelectorAll('.tooth').forEach((n,l)=>{
        n.style.transformOrigin='center bottom'
        n.style.transformBox='fill-box'
        n.style.transform=`scaleY(${i===3?rise((u-start-.04*l)/.54):1})`
      })
      if(j===2)node.querySelectorAll('.resonance').forEach(n=>n.setAttribute('transform',`translate(${i===3?22*(1-rise((u-start-.38)/1.3)):0} 0)`))
      if(j===3)node.querySelectorAll('.wire').forEach((n,l)=>n.style.strokeDashoffset=i===3?1000*(1-rise((u-start-.14*l)/1.04)):0)
      if([4,5,7].includes(j)){
        node.querySelectorAll('.series').forEach((n,l)=>{
          const p=clamp((u-start-.25*l)/(j===7?.82:1.34))
          n.style.clipPath=i===3&&p<1?`inset(-6% ${106-112*(p*p*(3-2*p))}% -6% -6%)`:''
        })
      }
    })
    if(i===2)Array.from(drafts.children).forEach((el,j)=>{
      const f=rise((u-j*.49)/.64)
      el.style.opacity=f*(1-rise((u-3.72)/.28))
      el.style.transform=`translateY(${12*(1-f)}px)`
      el.classList.toggle('chosen',j===0&&u>=2.1)
    })
    const label=items[5].querySelector('.axis-label')
    label.setAttribute('x',i===4?133.5+62*rise(u/.28)*(1-rise((u-1.25)/.6)):133.5)
    items[5].classList.toggle('check',i===4&&u<2)
    items[1].classList.toggle('check',i===4&&u>=2)
  })
  const seek=i=>{
    clock.seek([4.1,8.45,12.6,19.99,21,29][i])
    if(reduce.matches && i===4)clock.seek(23)
  }
  buttons.forEach((btn,i)=>btn.onclick=()=>seek(i))
  play.hidden=reduce.matches
  reduce.onchange=()=>{play.hidden=reduce.matches}
  play.onclick=()=>{clock.seek(clock.time===29?2:clock.time,clock.time===29?false:!clock.held);updateMotion()}
  $('#finish').onclick=()=>seek(5)
}
