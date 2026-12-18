function saveSvg(svg,filename){
  const url=URL.createObjectURL(new Blob([svg],{type:'image/svg+xml'}))
  const a=document.createElement('a')
  a.href=url;a.download=filename;a.click()
  setTimeout(()=>URL.revokeObjectURL(url),5000)
}
function offlineDownload(event){
  event.preventDefault()
  const link=event.currentTarget
  const script=document.createElement('script')
  script.src='./offline/'+link.download.replace(/\.svg$/,'.js')
  script.onload=()=>{saveSvg(script.svgText,link.download);script.remove()}
  script.onerror=()=>{
    script.remove()
    link.onclick=null
    link.target='_blank'
    link.textContent=t('Open SVG to save','打开 SVG 另存')
  }
  document.head.append(script)
}
let fieldResize,galleryObserver
function gallery(){
  const dialog=$('#preview > dialog'), viewer=$('.viewer'),list=$('#gallery-list')
  const filters=$('#filters'), back=$('#fields-back'), forward=$('#fields-forward')
  const buttons=all('#filters button')
  function edges(){
    back.disabled=filters.scrollLeft<1
    forward.disabled=filters.scrollLeft+filters.clientWidth>=filters.scrollWidth-1
  }
  function scrollFields(left,animate){
    filters.scrollBy({left,behavior:animate&&!reduce.matches?'smooth':'instant'})
    edges()
  }
  function revealField(i){
    const box=filters.getBoundingClientRect(), item=buttons[i].getBoundingClientRect()
    if(item.left<box.left)scrollFields(item.left-box.left,false)
    else if(item.right>box.right)scrollFields(item.right-box.right,false)
    else edges()
  }
  filters.onscroll=edges
  back.onclick=()=>scrollFields(-filters.clientWidth*.8,true)
  forward.onclick=()=>scrollFields(filters.clientWidth*.8,true)
  filters.onkeydown=e=>{
    const index=buttons.indexOf(e.target)
    const next={ArrowRight:index+1,ArrowLeft:index-1,Home:0,End:buttons.length-1}[e.key]
    if(!buttons[next])return
    e.preventDefault()
    buttons[next].focus({preventScroll:true})
    revealField(next)
  }
  fieldResize?.disconnect()
  fieldResize=new ResizeObserver(()=>revealField(category))
  fieldResize.observe(filters)
  let selected,rows=[]
  function show(i){
    selected=i
    const item=rows[i]
    $('#prev').hidden=$('#next').hidden=!item
    dialog.querySelector('strong').textContent=item?sampleTitles(item):opticsTitle()
    viewer.classList.remove('large')
    viewer.innerHTML=item?`<img src="${figureURL(item)}" alt="${sampleTitles(item)}">`:plate('viewer',lang)
    mountImages(viewer)
    dialog.querySelector('p').textContent=item?item.captions[lang]:t('a–c  Chip, waveguide stack, approximate mode and coupling. d  Optical test bench. e  At 8 mW, every fourth comb tooth aligns with a resonance. f–h  Thermal tuning over power and time. Synthetic data, schematics not to scale.','a–c  芯片、膜层、近似模场与耦合原理。d  实验光路。e  加热功率为 8 mW 时，每隔四个齿距就有一条梳齿对准谐振。f–h  热调谐与瞬态响应。均为合成数据，示意图未按比例绘制。')
    const links=$('dialog .sources')
    links.replaceChildren()
    if(item){
      const {id,code}=item
      links.innerHTML=`<a href="${figureURL(item)}" download="${id}-${lang}.svg">${t('Download SVG','下载 SVG')}</a>
        <a href="${assets.templates}${code}" target="_blank" rel="noopener">${t('Source','源码')}</a>
        <a href="${assets.templates}${id}/guide.json" target="_blank" rel="noopener">${t('Figure guide','图例来源')}</a>`
      if(location.protocol==='file:') links.querySelector('[download]').onclick=offlineDownload
    }
    viewer.scrollTo(0,0)
    dialog.showModal()
    updateMotion()
  }
  $('#prev').onclick=()=>show((selected+rows.length-1)%rows.length)
  $('#next').onclick=()=>show((selected+1)%rows.length)
  dialog.onkeydown=e=>{
    if(selected<0||viewer.classList.contains('large'))return
    if(e.key==='ArrowLeft')$('#prev').click()
    if(e.key==='ArrowRight')$('#next').click()
  }
  $('#close').onclick=()=>dialog.close()
  dialog.onclose=()=>{updateMotion()}
  $('#magnify').onclick=()=>viewer.classList.toggle('large')
  $('#enlarge').onclick=()=>show(-1)
  galleryObserver?.disconnect()
  // Stagger only this visible batch. A later row never waits for the entire catalog.
  const observer=new IntersectionObserver(async entries=>{
    const batch=entries.filter(e=>e.isIntersecting&&list.contains(e.target)).map(e=>e.target)
    if(!batch.length)return
    batch.forEach(img=>observer.unobserve(img))
    // Give the SVGs a chance to decode together without blocking on a slow file.
    await Promise.race([
      Promise.allSettled(batch.map(img=>img.decode())),
      new Promise(resolve=>setTimeout(resolve,150))
    ])
    const step=Math.min(115,460/Math.max(1,batch.length-1))
    batch.forEach((img,i)=>{
      if(!img.isConnected||!img.classList.contains('pending'))return
      img.classList.remove('pending')
      if(reduce.matches)return
      img.style.animationDelay=Math.round(i*step)+'ms'
      img.classList.add('revealing')
      img.onanimationend=img.onanimationcancel=()=>img.classList.remove('revealing')
    })
  })
  galleryObserver=observer
  function display(){
    observer.disconnect()
    const data=assets.figures
    rows=category?data.filter(row=>row.discipline.id===fields[category-1].id):
      expanded?data:featured.map(id=>data.find(f=>f.id===id))
    mark('#filters',category)
    revealField(category)
    $('#all').hidden=category>0
    $('#all').textContent=expanded?t('Show fewer','收起'):t(`Show all ${data.length} figures`,`查看全部 ${data.length} 组`)
    list.innerHTML=rows.map(f=>`<button class="example" data-id="${f.id}">
      <picture><img loading="lazy" decoding="async" src="${figureURL(f)}" alt=""></picture>
      <span><strong>${sampleTitles(f)}</strong><small>${f.discipline[lang]} · ${t(f.panels+' panels',f.panels+' 张子图')}</small>${icon('expand')}</span></button>`).join('')
    all('.example').forEach((b,i)=>{
      b.onclick=()=>show(i)
      if(reduce.matches)return
      const img=b.querySelector('img')
      img.classList.add('pending')
      observer.observe(img)
      b.onfocus=()=>{
        observer.unobserve(img)
        img.classList.remove('pending','revealing')
      }
    })
  }
  connect('filters',i=>{if(i!==category){category=i;display()}})
  $('#all').onclick=()=>{expanded=!expanded;display();if(!expanded)$('#gallery').scrollIntoView()}
  function switchGallery(mode){
    galleryMode=mode
    mark('#gallery-mode',mode)
    const host=$('#journal-gallery')
    host.hidden=mode!==0
    $('#template-gallery').hidden=mode!==1
    if(mode===0&&!host.children.length)mountJournalGallery(host,assets.galleryRows,assets.galleryPath,lang,galleryState,updateMotion)
    if(mode===1&&!list.children.length)display()
  }
  connect('gallery-mode',switchGallery)
  switchGallery(galleryMode)
}
function editor(){
  const holder=$('#drawing')
  // Bind to the source artwork again when its language changes. Keep only user overrides in history.
  const axis=t('Horizontal axis','横轴文字')
  const weight=t('Line weight','线宽'),color=t('Series color','曲线颜色')
  const fields=[
    ['.heater-label',t('Heater label','加热器标注'),126,'.leaders',t('Leader weight','引线粗细'),t('Leader color','引线颜色')],
    ['.stack-label',t('Stack title','截面标题'),220,'.stack',t('Outline weight','轮廓粗细'),t('Outline color','轮廓颜色')],
    ['.ring-label',t('Ring label','环内文字'),120,'.waveguide',t('Guide width','波导宽度'),t('Guide color','波导颜色'),[6,18,1]],
    ['.bench-label',t('Bench title','实验系统标题'),274,'.wire[stroke="#ed891b"], .optical-link',t('Optical path weight','光路线宽'),t('Optical path color','光路颜色')],
    ['.axis-label',axis,380,'.series path',weight,color],
    ['.axis-label',axis,295,'.series > *',weight,color],
    ['.axis-label',axis,220,'.color-bar',t('Scale width','色标宽度'),t('Axis text color','轴标颜色'),[6,23,1]],
    ['.axis-label',axis,295,'.series:last-of-type path, .series-key:last-of-type',t('12 mW weight','12 mW 线宽'),t('12 mW color','12 mW 颜色')],
  ]
  function mappings(){
    return fields.map(([selector,name,limit,lines,lineName,toneName,bounds=[.5,6,.1]],i)=>{
      const panel=$('#edit-'+letters[i]),label=panel.querySelector(selector)
      const targets=[...panel.querySelectorAll(lines)]
      const lineAttr=i===6?'width':'stroke-width'
      const tones=i===6?[label]:targets,toneAttr=i===6?'fill':'stroke'
      const source={label:label.textContent,size:label.getAttribute('font-size'),
        line:targets.map(n=>n.getAttribute(lineAttr)),tone:tones.map(n=>n.getAttribute(toneAttr))}
      return {panel,label,name,limit,targets,lineName,toneName,bounds,lineAttr,tones,toneAttr,source}
    })
  }
  let bindings=mappings()
  function sync(){
    bindings.forEach(({panel,label,limit,targets,lineAttr,tones,toneAttr,source},i)=>{
      const p=state[letters[i]]||{}
      panel.setAttribute('transform',`translate(${grid[i][0]+(p.x||0)} ${grid[i][1]+(p.y||0)})`)
      panel.classList.toggle('selected',chosen===i)
      const text=p.label||source.label,size=p.size??source.size
      if(label.textContent!==text||label.getAttribute('font-size')!==size){
        label.textContent=text
        label.setAttribute('font-size',size)
        label.removeAttribute('textLength')
        if(label.getComputedTextLength()>limit){
          label.setAttribute('textLength',limit)
          label.setAttribute('lengthAdjust','spacingAndGlyphs')
        }
      }
      targets.forEach((node,j)=>node.setAttribute(lineAttr,p.line??source.line[j]))
      tones.forEach((node,j)=>{
        const tone=p.tone??source.tone[j]
        if(tone)node.setAttribute(toneAttr,tone)
        else node.removeAttribute(toneAttr)
      })
    })
    const {label,name,lineName,toneName,bounds,source}=bindings[chosen]
    const p=state[letters[chosen]]||{}
    mark('#layers',chosen)
    $('#selected').textContent=letters[chosen]+' / '+panels()[chosen]
    $('#label-name').textContent=name
    $('#line-name').textContent=lineName
    $('#tone-name').textContent=toneName
    const [min,max,step]=bounds
    Object.assign($('#line'),{min,max,step})
    const values={label:label.textContent,size:p.size??source.size,line:p.line??source.line[0],tone:p.tone??source.tone[0]??'#192937'}
    for(const [id,value] of Object.entries(values)){
      const control=$('#'+id)
      if(id!=='label'||document.activeElement!==control)control.value=value
      if(id!=='label')control.previousElementSibling.textContent=value
    }
    $('#undo').disabled=!past.length
    $('#redo').disabled=!future.length
    holder.style.width=zoom*100+'%'
    $('#fit').textContent=Math.round(zoom*100)+'%'
  }
  function save(){past.push(structuredClone(state));if(past.length>50)past.shift();future=[]}
  function focus(i){chosen=i;timelines.get('editor').seek(3);sync()}
  connect('layers',focus)
  connect('guides',i=>{
    focus(i===1&&![4,5,7].includes(chosen)?5:chosen)
    if(i===0){$('#label').focus();$('#label').select()}
    if(i===1)$('#tone').focus()
    if(i===2){
      bindings[chosen].panel.scrollIntoView({block:'nearest',inline:'nearest'})
      if(!reduce.matches)bindings[chosen].panel.querySelector('.hit').animate([{fillOpacity:.2},{fillOpacity:.04}],{duration:650})
    }
  })
  holder.onpointerdown=e=>{
    const n=e.target.closest('[data-panel]')
    if(!n||e.button!==0)return
    const key=n.dataset.panel
    focus(letters.indexOf(key))
    const base=state[key]||{}, scale=1120/holder.clientWidth
    let recorded=false
    holder.setPointerCapture(e.pointerId)
    holder.onpointermove=m=>{
      const dx=m.clientX-e.clientX,dy=m.clientY-e.clientY
      if(!recorded&&Math.hypot(dx,dy)<3)return
      if(!recorded){save();recorded=true}
      const [x,y,w,h]=grid[letters.indexOf(key)]
      state[key]={...base,x:Math.max(-x,Math.min(1120-w-x,(base.x||0)+dx*scale)),y:Math.max(-y,Math.min(784-h-y,(base.y||0)+dy*scale))}
      sync()
    }
    holder.onlostpointercapture=()=>{holder.onpointermove=null}
  }
  for(const id of ['label','size','line','tone']){
    const el=$('#'+id)
    let editing=false
    el.oninput=()=>{
      if(!editing)save()
      editing=true
      const key=letters[chosen]
      state[key]={...state[key],[id]:el.value}
      sync()
    }
    el.onchange=el.onblur=()=>{editing=false;if(id==='label'&&!el.value)el.value=bindings[chosen].label.textContent}
  }
  $('#reset').onclick=()=>{save();state={};zoom=1;focus(5)}
  $('#undo').onclick=()=>{future.push(state);state=past.pop();sync()}
  $('#redo').onclick=()=>{past.push(state);state=future.pop();sync()}
  $('#more').onclick=()=>{zoom=Math.min(2.5,zoom+.25);sync()}
  $('#less').onclick=()=>{zoom=Math.max(.75,zoom-.25);sync()}
  $('#fit').onclick=()=>{zoom=1;sync()}
  $('#flang').onclick=()=>{
    figureLang=figureLang==='en'?'zh':'en'
    holder.innerHTML=plate('edit',figureLang);mountImages(holder)
    bindings=mappings()
    $('#flang').textContent=figureLang==='en'?'中文':'EN';sync()
  }
  $('#export').onclick=()=>{
    const svg=$('#drawing .drawing').cloneNode(true)
    svg.querySelectorAll('.hit').forEach(n=>n.remove())
    svg.querySelectorAll('.selected').forEach(n=>n.classList.remove('selected'))
    svg.setAttribute('width','183mm');svg.setAttribute('height','128.1mm')
    saveSvg(new XMLSerializer().serializeToString(svg),'jds-teaching-model.svg')
  }
  sync()
  const c=track('editor',3,s=>{
    $('#edit-f .axis-label').style.fill=s>.5&&s<2.4?'#175ec4':''
    $('#edit-f .series').style.opacity=s>1&&s<2.6?1-.35*Math.sin(Math.PI*(s-1)/1.6):1
  })
  $('#editor').addEventListener('pointerdown',()=>c.seek(3),true)
  $('#editor').addEventListener('focusin',()=>c.seek(3))
}
function secondary(){
  collaborationMotion()
  const art=all('#breakdown .art')
  let last=-1
  function isolate(i){
    if(i===last)return
    last=i;mark('#types',i)
    art.forEach((g,n)=>{
      const show=!i||i===5||[[0],[1,6],[0,1,2,3],[4,5,6,7]][i-1].includes(n)
      g.style.opacity=show?1:.09
      g.querySelectorAll('image,svg,path,rect,polygon,circle,use').forEach(el=>el.style.opacity=i===5?'.09':'')
    })
  }
  const engine=track('breakdown',4.8,s=>isolate([0,1,2,3,4,5,0][Math.min(6,Math.floor(s/.75))]))
  const orbit=$('#orbit'),full=$('#breakdown .drawing')
  const showChip=show=>{
    if(show){
      const ok=chipViewer.inspect(orbit,[t('TiN heater','TiN 加热器'),t('Bus waveguide','总线波导'),t('Au pad','金焊盘')],+$('#angle').value)
      $('#fallback').hidden=ok
      if(!ok)return
    }
    orbit.hidden=$('#rotation').hidden=!show
    full.hidden=show
    full.style.display=show?'none':''
    $('#inspect').innerHTML=show?icon('left')+t('Back to plate','返回组图'):t('Inspect 3D chip','查看三维芯片')+icon('arrow')
  }
  $('#inspect').onclick=()=>{
    const show=orbit.hidden
    engine.seek(show?.75:4.8)
    showChip(show)
  }
  connect('types',i=>{showChip(false);engine.seek(i?i*.75:4.8)})
  publication()
}
function bind(){
  $('#theme').onclick=()=>{$('#theme').innerHTML=icon(document.body.classList.toggle('dark')?'sun':'moon')}
  $('#lang').onclick=()=>{
    const anchor=all('section,footer').find(el=>el.getBoundingClientRect().bottom>70)
    const before=anchor?.getBoundingClientRect().top
    lang=lang==='en'?'zh':'en'
    figureLang=lang
    const index=all('section,footer').indexOf(anchor)
    render()
    if(anchor)scrollBy(0,all('section,footer')[index].getBoundingClientRect().top-before)
  }
  $('#menu').onclick=()=>{$('nav').classList.toggle('open');updateMotion()}
  $('nav').onclick=()=>{$('nav').classList.remove('open');updateMotion()}
  heroMotion()
  gallery()
  editor()
  secondary()
  const instructions=[
    [t('Use jds-figure to plan a multi-panel figure from my project files. Show me three compositions and wait for my choice.','请用 jds-figure 读取工程资料，规划一张多面板组图。先展示三种构图，等我选好再继续。'),t('After installation, send this request to the host agent in your research folder.','安装技能后，在研究项目中把这段请求发给宿主智能体。')],
    ['scripts/jds-figure serve --project ../my-research --open',t('From the extracted package, specify your research folder with --project. On Windows use scripts\\jds-figure.cmd.','在解压目录中通过 --project 指定研究工程。Windows 使用 scripts\\jds-figure.cmd。')],
    ['npm ci\nnpm run build\nnode scripts/jds-figure.mjs serve --project ../my-research --open',t('From the source directory, with Node.js 22.12+ and a local browser. Replace ../my-research with your project path.','在源码目录执行，准备 Node.js 22.12+ 与本地浏览器。将 ../my-research 替换为项目路径。')],
  ]
  const method=i=>{$('pre').textContent=instructions[i][0];$('#requirements').textContent=instructions[i][1]}
  connect('methods',method);method(0)
  $('#copy').onclick=async()=>{
    try{await navigator.clipboard.writeText($('pre').textContent);$('#copy').textContent=t('Copied','已复制')}
    catch{getSelection().selectAllChildren($('pre'));$('#copy').textContent=t('Select & copy','请手动复制')}
    setTimeout(()=>$('#copy').textContent=t('Copy','复制'),1600)
  }
}
render()
