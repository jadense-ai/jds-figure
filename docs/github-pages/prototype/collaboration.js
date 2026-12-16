// One continuous shot. The enlarged graph starts at the exact location of f in draft A.
function collaborationDemo(){
  const drafts=draftTitles().map((title,i)=>`<g class="proposal">
    <rect class="paper" x="-10" y="-10" fill="white" stroke="var(--soft)"/>
    <g class="proposal-title" transform="translate(-10 -24)">
      <text fill="var(--ink)" font-weight="600">${'ABC'[i]} / ${title}</text>
      <path d="M-17 -7l5 5 11-12" fill="none" stroke="var(--blue)" stroke-width="2.5"/>
    </g>
    <g class="artwork">${plate('proposal'+i,lang,i)}</g>
  </g>`).join('')
  return `<div class="box" id="collab">
    <svg id="sequence" role="img" aria-label="${t('Draft A is selected. A comment on panel f changes the blue curve to red and enlarges the power label.','选定 A 稿。根据 f 的批注，将蓝色曲线改为红色，并放大功率轴文字。')}">
      ${drafts}
      <g id="callout" fill="none" stroke="var(--blue)" stroke-width="1.6">
        <rect pathLength="1" stroke-dasharray="1"/>
        <path pathLength="1" stroke-dasharray="1"/>
        <circle r="4" fill="var(--blue)"/>
      </g>
      <g id="detail" font-family="Arial,sans-serif" fill="#192937">
        <rect x="-10" y="-8" width="384" height="230" fill="white" stroke="#1658be" stroke-width="1" vector-effect="non-scaling-stroke"/>
        ${graph(5)}${txt(4,20,'f',22,'start','font-weight="bold"')}
        <rect class="type-box" x="135" y="184" width="143" height="27" stroke="#1658be" fill="none" stroke-dasharray="4 3"/>
      </g>
      <g id="annotation" fill="var(--ink)" font-weight="600">
        <g class="request">
          <path d="M0 -12h25v18H12l-7 6V6H0ZM5 -6h15M5 0h10" transform="translate(0 -6)" fill="none" stroke="var(--blue)" stroke-width="2"/>
          <text x="40">${t('“Change the curve to red and','“把曲线改成红色，')}</text>
          <text x="40" y="27">${t('enlarge the power label.”','再把功率轴的文字放大。”')}</text>
        </g>
        <g class="revision">
          <path d="M1 -7l7 7 15-17" fill="none" stroke="var(--jade)" stroke-width="3"/>
          <text x="36">${t('Curve','曲线')}</text>
          <path d="M100 -6h32" stroke="${blue}" stroke-width="3"/>
          <path d="M146 -6h17m-6-6 6 6-6 6" fill="none" stroke="currentColor" stroke-width="1.7"/>
          <path d="M177 -6h32" stroke="#bb3729" stroke-width="3"/>
          <text x="36" y="30">${t('Power label','功率轴字号')}</text>
          <text x="176" y="30" font-weight="400">16</text>
          <path d="M211 24h17m-6-6 6 6-6 6" fill="none" stroke="currentColor" stroke-width="1.7"/>
          <text x="243" y="30" font-size="1.2em">22</text>
        </g>
      </g>
      <g id="pointer">
        <circle fill="none" stroke="#1658be" stroke-width="2"/>
        <path d="M0 0l4 25 6-7 6 12 6-3-6-12 10-1Z" fill="#1658be" stroke="white" stroke-width="2" stroke-linejoin="round"/>
      </g>
    </svg>
    <div class="transport">
      <span id="action-note"></span>
      <div class="track"><div></div></div>
      ${tool('collab-replay','replay',t('Replay','重播'))}
      ${tool('collab-play','pause',t('Pause','暂停'))}
    </div>
  </div>`
}
let sceneResize
function collaborationMotion(){
  const stage=$('#sequence'),play=$('#collab-play'),replay=$('#collab-replay')
  const note=$('#action-note'),bar=$('.transport .track div')
  const pointer=$('#pointer'),pulse=pointer.querySelector('circle')
  const detail=$('#detail'),box=detail.querySelector('.type-box')
  const annotation=$('#annotation'),request=$('.request'),revision=$('.revision')
  const callout=$('#callout'),[outline,leader,dot]=callout.children
  const drafts=all('#sequence .proposal').map(node=>{
    const [paper,title,art]=node.children
    art.firstElementChild.setAttribute('width',1120)
    art.firstElementChild.setAttribute('height',784)
    return {node,paper,title,art}
  })
  const others=all('#sequence .proposal:first-child [data-panel]:not(#proposal0-f)')
  const labels=all('#proposal0-f .axis-label,#detail .axis-label')
  // Clip the red copy over the original series, including its sample markers.
  const traces=all('#proposal0-f .series,#detail .series').map(series=>{
    const red=series.cloneNode(true)
    red.classList.add('revision-line')
    for(const el of red.children)el.setAttribute('stroke','#bb3729')
    series.after(red)
    return red
  })
  const mix=(a,b,k)=>a+(b-a)*k
  const place=(node,x,y,z=1)=>node.setAttribute('transform',`translate(${x} ${y}) scale(${z})`)
  const shiftIn=(s,start,duration)=>{const v=clamp((s-start)/duration);return v*v*(3-2*v)}
  let small,start,end,target
  function arrange(){
    small=stage.clientWidth<660
    stage.setAttribute('viewBox',small?'0 0 390 620':'0 0 1160 478')
    start=small?[[42,100,306],[23,416,156],[211,416,156]]:[[36,140,338],[411,140,338],[786,140,338]]
    end=small?[27,57,336]:[42,70,518]
    target=small?[33,335,324]:[654,58,450]
    const [x,y,w]=end,scale=w/1120
    const fx=x-4,fy=y+565*scale-4,fw=364*scale+8,fh=212*scale+8
    outline.setAttribute('x',fx);outline.setAttribute('y',fy)
    outline.setAttribute('width',fw);outline.setAttribute('height',fh)
    const cx=fx+fw/2,cy=fy+fh
    const anchor=small?target[1]-8:target[1]+target[2]*.31
    leader.setAttribute('d',small?`M${cx} ${cy}V${anchor}`:`M${cx} ${cy}V456H601V${anchor}H${target[0]-12}`)
    dot.setAttribute('cx',cx);dot.setAttribute('cy',cy)
    annotation.setAttribute('font-size',small?17:21)
    drafts.forEach(({title},i)=>title.setAttribute('font-size',small?(i?14:17):20))
  }
  arrange()
  const captions=[
    t('Compare three compositions','对比三种构图'),t('Keep draft A','选定 A 稿'),
    t('Comment on panel f','批注子图 f'),t('Adjust the curve and label','微调曲线与标注'),
    t('Draft A revised · Only panel f changed','A 稿已修订 · 仅改动子图 f')
  ]
  const clock=track('collab',10,(s,c)=>{
    const pick=rise((s-1.55)/.25),expand=shiftIn(s,2.06,.87)
    const focus=rise((s-3.45)/.6),zoom=shiftIn(s,3.84,.95)
    const comment=rise((s-4.77)/.52),ink=shiftIn(s,6.45,1.08)
    const size=rise((s-7.81)/.84),finish=rise((s-8.98)/.6)
    const caption=captions[s<1.55?0:s<3.45?1:s<6.45?2:s<8.98?3:4]
    if(note.textContent!==caption)note.textContent=caption
    bar.style.transform=`scaleX(${s/c.seconds})`
    setPlayback(play,c,false)
    play.disabled=s===c.seconds
    const [x,y,w]=end
    drafts.forEach(({node,paper,title,art},i)=>{
      const [sx,sy,sw]=start[i],enter=rise((s-.1*i)/.65)
      const exit=i?shiftIn(s,1.93-.08*i,.42):0
      const width=i?sw:mix(sw,w,expand)
      const left=i?sx+(small?0:55)*exit:mix(sx,x,expand)
      const top=(i?sy+(small?40:0)*exit:mix(sy,y,expand))+18*(1-enter)
      place(node,left,top)
      node.style.opacity=(.48+.52*enter)*(1-exit)
      paper.setAttribute('width',width+20)
      paper.setAttribute('height',width*.7+20)
      paper.style.stroke=!i&&pick?'var(--blue)':'var(--soft)'
      paper.style.strokeWidth=!i?1+pick*(1-expand):1
      title.lastElementChild.style.opacity=i?0:pick
      title.lastElementChild.setAttribute('transform',`translate(${width+20} 0)`)
      place(art,0,0,width/1120)
    })
    others.forEach(n=>n.style.opacity=1-.64*focus*(1-finish))
    const sx=x+85*w/1120,sy=y+640*w/1120
    const slide=shiftIn(s,.55,.92),pin=shiftIn(s,2.68,.77)
    const tx=start[0][0]+start[0][2]*.73,ty=start[0][1]+start[0][2]*.38
    const click=rise((s-1.5)/.38)+rise((s-3.4)/.38)
    const px=mix(tx,x+w*.73,expand),py=mix(ty,y+w*.38,expand)
    place(pointer,mix(mix(small?325:525,px,slide),sx,pin),mix(mix(small?376:349,py,slide),sy,pin)-22*Math.sin(Math.PI*slide),small?.8:1)
    pointer.style.opacity=rise((s-.45)/.3)*(1-rise((s-3.7)/.36))
    pulse.setAttribute('r',24*(click%1))
    pulse.style.opacity=1-click%1
    callout.style.opacity=focus
    outline.style.strokeDashoffset=1-focus
    leader.style.strokeDashoffset=1-zoom
    dot.style.opacity=zoom
    const [dx,dy,dw]=target
    place(detail,mix(x,dx,zoom),mix(y+565*w/1120,dy,zoom),mix(w/1120,dw/364,zoom))
    detail.style.opacity=clamp(zoom*5)
    place(annotation,dx+6,small?568:388)
    const exitNote=shiftIn(s,8.83,.22),summary=rise((s-9.06)/.46)
    place(request,0,12*(1-comment)-8*exitNote)
    request.style.opacity=comment*(1-exitNote)
    place(revision,0,10*(1-summary))
    revision.style.opacity=summary
    traces.forEach(n=>n.style.clipPath=`inset(-10% ${105-110*ink}% -10% -10%)`)
    labels.forEach(n=>n.setAttribute('font-size',16+6*size))
    box.style.opacity=rise((s-7.52)/.25)*(1-rise((s-8.65)/.36))
  })
  sceneResize?.disconnect()
  sceneResize=new ResizeObserver(()=>{
    if(small!==(stage.clientWidth<660)){arrange();clock.draw()}
  })
  sceneResize.observe(stage)
  play.onclick=()=>{clock.seek(clock.time,!clock.held);updateMotion()}
  replay.onclick=()=>{clock.seek(0,false);updateMotion()}
}
