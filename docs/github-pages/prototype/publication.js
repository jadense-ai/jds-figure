// Keep the selected journal independent of the autoplay clock and the page language.
function publication(){
  const sheet=$('#print .drawing'),select=$('#profile'),check=$('#check')
  const sample=check.querySelector('.sample'),widthText=$('#page-width')
  const groups=all('#print [data-panel]').map(node=>({
    node,label:node.querySelector('.panel-label'),contents:node.querySelector('.contents')
  }))
  // The test bench needs a full row. Pair the ring with its spectrum in the narrow layout.
  const narrow=[[0,0,.96],[445,0,1],[0,306,.87],[0,588,1.28],[318,338,.85],[0,895,1],[381,895,1],[164,1128,1.16]]
  const mix=(a,b,k)=>a+(b-a)*k
  // Open space beneath b and g, move c and h through it, then lift e before d expands.
  // Each waypoint keeps the eight rectangles separate, in both directions.
  const frames=[
    [0,grid.map(([x,y])=>[x,y,1])],
    [.44,[[0,0,.84],[395,0,.84],[659,270,.78],[0,519,.8],[484,520,.82],[0,720,.76],[327,720,.76],[651,892,.73]]],
    [.63,[[0,0,.92],[428,0,.93],[0,300,.78],[0,554,.77],[464,554,.79],[0,755,.89],[359,755,.89],[316,964,.93]]],
    [.79,[[0,0,.94],[438,0,.97],[0,305,.82],[0,575,.77],[459,337,.71],[0,801,.96],[375,801,.96],[220,1030,1.05]]],
    [1,narrow]
  ]
  function position(i,k){
    const next=frames.findIndex(([time],j)=>j&&time>=k)
    const [start,from]=frames[next-1],[end,to]=frames[next]
    const u=(k-start)/(end-start)
    return from[i].map((v,j)=>mix(v,to[i][j],u))
  }
  const format=(letter,p)=>{
    const value=p.upper?letter.toUpperCase():letter
    return p.parentheses?'('+value+')':value
  }
  const pt=({min,max,default:value})=>value?value+' pt':min==null&&max==null?'—':(max==null?'≥ '+min:min==null?'≤ '+max:min+'–'+max)+' pt'
  const mm=n=>n==null||n==='—'?'—':n+' mm'
  let profile,progress=0,animation,previous
  const stage=$('#profile-stage')
  function applyProfile(){
    const item=assets.profiles[select.value]
    const mode=item.modes?.find(m=>m.stage===profileStage)??item.modes?.[0]
    profileId=item.id
    profileStage=mode?.stage||''
    profile=mode||item
    stage.hidden=!mode
    stage.replaceChildren(...(item.modes||[]).map(({stage:s})=>new Option(
      s==='review'?t('Review','送审'):t('Final','终稿'),s,false,s===profileStage)))
    $('#guide').href=item.url
    $('#guide').title=item.track||item.name
    const {panel,font,stroke,singleLabel,doubleLabel}=profile
    const family=panel.family+', Arial, sans-serif'
    sheet.style.fontFamily=family
    const style={fontFamily:family,fontWeight:panel.weight,fontStyle:panel.italic?'italic':'normal'}
    groups.forEach(({label},i)=>{
      label.textContent=format(letters[i],panel)
      Object.assign(label.style,style)
    })
    const f=format('f',panel)
    Object.assign(sample.style,style)
    sample.textContent=f
    sample.nextElementSibling.textContent=t('Inspect label '+f,'定位标注 '+f)
    const example=t('Example','示例')
    const labelSize=panel.sameSize?t('Match text','同正文字号'):panel.pt?panel.pt+' pt':''
    $('#rules').innerHTML=[
      [t('Single','单栏'),mm(singleLabel)],[t('Double','双栏'),mm(doubleLabel)],
      [t('Type','字号'),pt(font)],[t('Stroke','线宽'),pt(stroke)],
      [t('Panel label','子图序号'),[f,labelSize||(!panel.specified?example:'')].filter(Boolean).join(' · ')]
    ].map(([key,value])=>`<div>${key}<b>${value}</b></div>`).join('')
    previous=null
  }
  function layout(k,selected=k>.5){
    progress=k
    const {panel,font,single,double,stroke}=profile
    if(previous!==selected){
      mark('#widths',selected?0:1)
      const value=selected?single:double
      widthText.textContent=(value==null?t('Example width','示例栏宽'):t('Column width','栏宽'))+' · '+mm(value??(selected?89:183))
      previous=selected
    }
    const w=mix(1120,760,k),h=mix(784,1390,k),width=mix(double??183,single??89,k)
    sheet.setAttribute('viewBox',`0 0 ${w} ${h}`)
    sheet.style.setProperty('--paper-width',width/190.5)
    sheet.style.setProperty('--ratio',w/h)
    // Convert print points into plate units, compensating for local panel scales.
    const unit=w*25.4/(width*72)
    const textPt=font.default??Math.max(font.min??0,Math.min(font.max??Infinity,16/unit))
    const labelSize=(panel.pt??(panel.specified?textPt:8))*unit
    groups.forEach(({node,label,contents},i)=>{
      const [,,pw,ph]=grid[i]
      const [x,y,scale]=position(i,k)
      node.setAttribute('transform',`translate(${x} ${y}) scale(${scale})`)
      const size=labelSize/scale
      label.setAttribute('font-size',size)
      label.setAttribute('y',size*1.05)
      // Leave a dedicated strip for wide parenthesized letters and larger type.
      const inset=(size*1.25+2)*(panel.parentheses?1:clamp((size-22)/5))
      const fit=(ph-inset)/ph
      contents.setAttribute('transform',`translate(${pw*(1-fit)/2} ${inset}) scale(${fit})`)
      const local=unit/(scale*fit)
      node.style.setProperty('--plot-type',Math.min(20,textPt*local)+'px')
      node.style.setProperty('--plot-stroke',Math.max((stroke.min??0)*local,Math.min((stroke.max??Infinity)*local,2.6)))
    })
    sample.style.fontSize=Math.max(16,Math.min(30,labelSize))+'px'
  }
  function highlight(on){
    groups[5].node.classList.toggle('check',on)
    check.setAttribute('aria-pressed',on)
  }
  applyProfile()
  const ease=t=>{const u=clamp(t);return u*u*(3-2*u)}
  const pub=track('print',4.65,(s,c)=>{
    layout(ease((s-.6)/.75)-ease((s-2.5)/.75))
    highlight(c.held?inspecting:s>3.4&&s<4.5)
  })
  function choose(single){
    cancelAnimationFrame(animation)
    const start=progress,end=Number(single)
    // Save the destination for a language rerender. Interruption always starts at the painted frame.
    pub.held=true
    pub.time=single?2:pub.seconds
    highlight(inspecting)
    if(reduce.matches||start===end){layout(end);return}
    const began=performance.now()
    function move(now){
      if(!sheet.isConnected)return
      const u=reduce.matches?1:clamp((now-began)/650)
      layout(mix(start,end,ease(u)),single)
      if(u<1)animation=requestAnimationFrame(move)
    }
    layout(start,single)
    animation=requestAnimationFrame(move)
  }
  connect('widths',i=>choose(i===0))
  function takeOver(){
    if(!pub.held)choose(progress>.5)
  }
  select.onfocus=takeOver
  select.onchange=()=>{
    takeOver()
    profileStage=''
    applyProfile()
    layout(progress,pub.time===2)
  }
  stage.onchange=()=>{
    takeOver()
    profileStage=stage.value
    applyProfile()
    layout(progress,pub.time===2)
  }
  check.onclick=()=>{
    takeOver()
    inspecting=!inspecting
    highlight(inspecting)
  }
}
