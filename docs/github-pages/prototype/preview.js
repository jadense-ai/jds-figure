const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)]
let lang=location.search.includes('zh')?'zh':'en'
const t=(a,b)=>lang==='zh'?b:a
const icons={
  arrow:'M4 12h16m-6-6 6 6-6 6', external:'M5 19 19 5M6 5h13v13',moon:'M20.5 14.5A9 9 0 0 1 9.5 3.5 9 9 0 1 0 20.5 14.5Z',
  sun:'M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0ZM12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19m0-14-1.5 1.5m-11 11L5 19',
  pause:'M6 4h4v16H6zM14 4h4v16h-4z',play:'M6 3 21 12 6 21Z',replay:'M3 4v6h6M3.5 10A9 9 0 1 1 5 18',
  minus:'M5 12h14',plus:'M5 12h14M12 5v14',menu:'M3 6h18M3 12h18M3 18h18',close:'M5 5l14 14M19 5 5 19',
  download:'M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5',undo:'M4 5v7h7M4 12q14-12 16 6',
  redo:'M20 5v7h-7M20 12Q6 0 4 18',expand:'M9 3H3v6M15 3h6v6M3 15v6h6m6 0h6v-6',
  left:'M20 12H4m6 6-6-6 6-6',up:'M12 20V4m-6 6 6-6 6 6',edit:'m5 14 11-11 5 5-11 11-6 1zM13 6l5 5'
}
const icon=name=>`<svg aria-hidden="true" class="icon icon-${name}" viewBox="0 0 24 24"><path d="${icons[name]}"/></svg>`
const tool=(id,name,title)=>`<button id="${id}" title="${title}" aria-label="${title}">${icon(name)}</button>`
const org='https://github.com/jadense-ai'
const repo=org+'/jds-figure'
const opticsTitle=()=>t('Aligning a silicon nitride microring to an optical frequency comb','氮化硅微环谐振器与光频梳的热光对准')
const draftTitles=()=>[t('Device & data','器件与数据'),t('Ring design','微环设计'),t('Optical response','光谱响应')]
const fields=[...new Map(assets.figures.map(f=>[f.discipline.id,f.discipline])).values()]
const featured=['valley-relief','pollination','fourier-bench','intercalation','forest','mobility']
const figureURL=f=>assets.templates+f.id+'/'+lang+'.svg'
const sampleTitles=f=>f.title[lang]
const fieldLabels=()=>[t('All','全部'),...fields.map(f=>f[lang])]
const draftPics=id=>draftTitles().map((title,i)=>`<figure><figcaption>${'ABC'[i]} / ${title}</figcaption><div class="thumb">${plate(id+i,lang,i)}</div></figure>`).join('')
const axes=()=>['north','south','west','east'].map((pos,i)=>`<div aria-hidden="true" class="axis ${pos}">${[...(i<2?'12345678':'ABCD')].map(a=>`<i>${a}</i>`).join('')}</div>`).join('')
const tabs=(id,labels)=>`<div id="${id}" class="tabs">${labels.map((s,i)=>`<button aria-pressed="${!i}">${s}</button>`).join('')}</div>`
const mark=(selector,i)=>all(selector+' button').forEach((b,j)=>b.setAttribute('aria-pressed',i===j))
const connect=(id,f)=>all('#'+id+' button').forEach((b,i)=>b.onclick=()=>{mark('#'+id,i);f(i)})
const info=t=>`<p class="hint">${t}</p>`
const head=(id,title,lead)=>`<section id="${id}"><div class="heading"><h2>${title}</h2><p>${lead}</p></div>`
let state={},past=[],future=[],chosen=5,zoom=1,figureLang=lang
let profileId='nature',profileStage='',inspecting=false
let category=0,expanded=false
let galleryMode=0
const galleryState={}
const updateMotion=runMotion()
function render(){
  const old=new Map(timelines)
  const rotate=$('#orbit')?.hidden===false ? +$('#angle').value:null
  timelines.clear()
  document.documentElement.lang=lang
  const logo=`<img alt="" src="${assets.logo}">`
  $('#preview').innerHTML=`
  <header><div class="wrap">
    <a class="brand" href="#home">${logo}JDS Figure</a>
    <nav>${[['gallery',t('Gallery','作品展厅')],['playground',t('Playground','在线体验')],['features',t('Features','功能特性')],['publication',t('Publication','论文发表')],['install',t('Get started','开始使用')]].map(([id,s])=>`<a href="#${id}">${s}</a>`).join('')}</nav>
    <div class="row"><button id="lang">${t('中文','EN')}</button>${tool('theme',document.body.classList.contains('dark')?'sun':'moon',t('Switch theme','切换主题'))}
    <a class="btn" href="${repo}">GitHub ${icon('external')}</a>${tool('menu','menu',t('Navigation','导航'))}</div>
  </div></header>
  <main class="wrap">
    <section class="sheet" id="home">${axes()}
      <div class="opening">
        <h1>${t('AI draws like a scientist.<br>You edit the figure.','让<span>AI</span>像科学家一样<br>绘制可编辑插图')}</h1>
        <div><p>${t('An open-source agent skill for planning, drawing and refining figures with your data and 3D models.','一款开源科研绘图技能。与你一起规划组图，用研究数据和三维模型绘制可编辑的论文插图。')}</p>
        <div class="row"><a href="#playground" class="btn strong">${t('Try the playground','在线体验')} ${icon('arrow')}</a><a class="btn" href="#install">${t('Get started','开始使用')}</a></div></div>
      </div>
      <div id="workflow" class="box">
        <div class="steps">${stages().map((s,i)=>`<button data-step="${i}"><b>0${i+1}</b>${s}</button>`).join('')}${tool('play','pause',t('Pause','暂停'))}</div>
        <div class="track"><div id="meter"></div></div>
        <div class="work">
          <aside><div class="sim">${t('Simulated workflow','模拟演示')}</div><div id="story"></div>
          <a href="#playground">${icon('edit')} ${t('Edit this figure','编辑此图')}</a></aside>
          <div class="canvas">
            ${plate('hero',lang)}
            <svg id="plan" viewBox="0 0 1120 784" aria-hidden="true">${grid.map(([x,y,w,h],i)=>`<g>
            <rect x="${x+4}" y="${y+4}" width="${w-8}" height="${h-8}" fill="none" pathLength="1000" stroke="#1d5fbf" stroke-width="2" stroke-dasharray="1000"/>
            ${txt(x+w/2,y+h/2,letters[i]+'  /  '+panels()[i],20,'middle')}</g>`).join('')}</svg>
            <div id="choices" class="triptych">${draftPics('draft')}</div>
            ${tool('enlarge','expand',t('Enlarge figure','放大组图'))}
          </div>
        </div>
        <div class="caption"><span>${opticsTitle()} · ${t('Illustration & synthetic data','示意图与合成数据')}</span><button id="finish">${t('View final figure','查看成稿')} ${icon('arrow')}</button></div>
      </div>
    </section>
    ${head('gallery',t('Figure gallery','图片样例库'),t('Explore published figures with their sources, or try an editable template with simulated data.','查阅论文整图、署名和出处，或使用模拟数据模板练习绘图。'))}
    ${tabs('gallery-mode',[t('Journal figures','期刊样例')+' · '+assets.galleryRows.length,t('Editable templates','可编辑模板')+' · '+assets.figures.length])}
    <div id="journal-gallery"></div>
    <div id="template-gallery" hidden>
    <div class="disciplines" role="group" aria-label="${t('Filter by discipline','按学科筛选')}">
      ${tool('fields-back','left',t('Scroll disciplines left','向左翻动学科'))}
      ${tabs('filters',fieldLabels())}
      ${tool('fields-forward','arrow',t('Scroll disciplines right','向右翻动学科'))}
    </div>
    <div id="gallery-list"></div><button class="center" id="all"></button>
    </div>
    </section>
    ${head('playground',t('Edit the figure','亲手修改一张组图'),t('Select any panel to edit a label, adjust its styling or drag it into place. Your edits stay in this tab.','点选任意子图，修改标注、调整样式，或拖动子图排版。修改仅保留在此标签页。'))}
    ${tabs('guides',[t('Change a label','修改标注'),t('Recolor a curve','调整曲线颜色'),t('Move a panel','移动面板')])}
    <div class="box" id="editor"><div class="toolbar">
      <div class="row">${tool('undo','undo',t('Undo','撤销'))}${tool('redo','redo',t('Redo','重做'))}<button id="reset">${t('Reset','恢复原稿')}</button></div>
      <div class="row">${tool('less','minus',t('Zoom out','缩小'))}<button id="fit">100%</button>${tool('more','plus',t('Zoom in','放大'))}<button id="flang">${figureLang==='en'?'中文':'EN'}</button></div>
      <button id="export" class="strong">${icon('download')} ${t('Download SVG','下载 SVG')}</button>
    </div>
    <div class="editgrid">
      <div class="layers"><strong>${t('Layers','图层')}</strong>${tabs('layers',panels().map((s,i)=>letters[i]+'　'+s))}</div>
      <div class="viewport"><div id="drawing">${plate('edit',figureLang)}</div></div>
      <div class="props"><strong id="selected"></strong>
      <label><span id="label-name"></span><input id="label" maxlength="32"></label>
      <label>${t('Text size','文字大小')}<span class="control-value" aria-hidden="true"></span><input type="range" min="12" max="22" id="size"></label>
      <label><span id="line-name"></span><span class="control-value" aria-hidden="true"></span><input type="range" id="line"></label>
      <label><span id="tone-name"></span><span class="control-value" aria-hidden="true"></span><input type="color" id="tone"></label>
      </div>
    </div></div>
    ${info(t('Download the SVG to keep your edits. Text and vector paths remain editable.','下载 SVG 即可保存修改，文字与矢量路径仍可继续编辑。'))}
    </section>
    ${head('features',t('You and your agent','和智能体一起改图'),t('Watch a draft take shape from a single comment on panel f. Your agent reads saved comments on its next project check.','从选定构图到调整 f 的曲线和轴标，看看一条批注如何改变图稿。宿主智能体下次读取工程时会看到已保存的反馈。'))}
    ${collaborationDemo()}
    ${info(t('Run autonomously, ask for approval at a checkpoint, or make the edit yourself. Earlier drafts remain in the project.','自主推进、指定节点等待确认，或直接手动编辑。原先的草稿仍保存在工程里。'))}</section>
    ${head('engine',t('Inside a figure','拆解一张科研图'),t('Isolate the parts of the same plate. The model, images and plotted data share a canvas with editable labels.','分离同一张图中的不同内容。三维模型、图像和数据曲线与可编辑的标注共用一块画布。'))}
    <div class="box split" id="breakdown"><div class="white">${plate('engine',lang)}
        <div id="orbit" hidden><svg viewBox="0 0 600 400" aria-hidden="true"></svg></div></div>
      <aside><h3>${t('Drawing engine','混合绘图引擎')}</h3>${tabs('types',[t('All layers','所有图层'),t('3D scene','三维场景'),t('Image','图像'),t('Vector graphics','矢量示意'),t('Data plots','数据绘图'),t('Text & labels','文字标注')])}
        <button class="center" id="inspect">${t('Inspect 3D chip','查看三维芯片')} ${icon('arrow')}</button>
        <label hidden id="rotation">${t('Rotate chip','旋转芯片')}<input type="range" id="angle" min="-180" max="180" value="-25"></label>
        <p class="hint" id="fallback" hidden>${t('WebGL unavailable. Showing the rendered view.','WebGL 不可用，保留静态渲染图。')}</p></aside>
    </div></section>
    ${head('publication',t('At publication size','按印刷尺寸检查'),t('Compare single and double columns. Check the journal or conference guidelines before submission.','对比单栏和双栏的实际编排。内置参数仅供参考，投稿前请核对期刊或会议指南。'))}
    <div class="box split" id="print">
      <div class="proof">${plate('print',lang)}</div>
      <aside><h3>${t('Page layout','版式')}</h3>
        ${tabs('widths',[t('Single','单栏'),t('Double','双栏')])}
        <p class="hint" id="page-width"></p>
        <label>${t('Journal or conference','期刊或会议')}<span class="select-wrap"><select id="profile">${[false,true].map(conf=>`<optgroup label="${conf?t('Conferences','会议'):t('Journals','期刊')}">${assets.profiles.map((p,i)=>!!p.series===conf?`<option value="${i}" ${p.id===profileId?'selected':''}>${p.name}</option>`:'').join('')}</optgroup>`).join('')}</select></span></label>
        <div id="profile-info"><a id="guide" target="_blank" rel="noreferrer">${t('Author guide','投稿指南')}</a>
          <select id="profile-stage" aria-label="${t('Submission stage','投稿阶段')}"></select></div>
        <div id="rules"></div>
        <button id="check" aria-pressed="false"><span class="sample" aria-hidden="true"></span><span></span>${icon('expand')}</button>
        <p class="hint">${t('Delivery formats','交付格式')}</p>
        <code>SVG · PDF · PNG · TIFF<br>Project.zip</code>
      </aside></div></section>
    ${head('install',t('Get started','开始使用'),t('Use your existing agent. Open the full workspace locally in your desktop browser.','沿用现有智能体会话，在桌面浏览器里打开完整的本地工作台。'))}
    ${tabs('methods',[t('Agent','智能体'),t('Release archive','发行包'),t('From source','源码')])}
    <div class="snippet"><pre></pre><button id="copy">${t('Copy','复制')}</button></div><p class="hint" id="requirements"></p>
    </section>
    ${head('faq',t('Open source & FAQ','开源与常见问题'),t('JDS Figure is an independent skill, CLI and local workspace released under AGPL-3.0-only.','JDS Figure 包含独立技能、命令行和本地工作台，以 AGPL-3.0-only 开源。'))}
    ${[
      [t('Do I need DSH?','需要 DSH 吗？'),t('No. Use your own agent host or the standalone CLI.','可以独立于 DSH 使用。沿用现有的宿主智能体，或直接调用命令行。')],
      [t('Do I need another account?', '需要额外注册吗？'),t('The local workspace has no sign-in. Your agent host may require its own account.','本地工作台无需登录。宿主智能体可能要求使用自己的账号。')],
      [t('Can I edit an SVG?', '可以编辑已有 SVG 吗？'),t('Open the SVG in the local workspace and inspect the layer tree. A bitmap inside an SVG remains a bitmap.','在本地工作台里打开 SVG 后检查图层。嵌入的位图仍然是位图。')],
      [t('Can I change just one panel?', '可以只修改一个面板吗？'),t('Select its objects and edit them directly, or save a comment for the next agent review.','选中相关对象直接编辑，也可以保存批注，交给智能体下次读取工程时处理。')],
      [t('Is image generation required?', '必须使用 AI 生图吗？'),t('No. Draw from data, SVG paths and 3D scenes. Review provider settings and permissions before using an optional image service.','可以只用数据、矢量路径和三维场景。启用可选生图服务前，请核实提供方配置与授权范围。')],
      [t('Can I extend the examples?', '如何扩展示例？'),t('Start from a template source file and its guide. Record your inputs, units and assumptions with the figure.','从模板源码与配套指南入手，把输入来源、单位和假设与图件一起保存。')],
      [t('Where does my data go?','研究数据存在哪里？'),t('The workspace saves files locally. Your agent host and optional providers have their own data policies.','工作台在本地保存工程。宿主智能体和可选外部服务各有自己的数据处理规则。')],
      [t('Can I work offline?','可以离线使用吗？'),t('Local drawing and export can run with an installed or offline browser. Model access depends on your host.','安装浏览器或离线渲染包后，可以在本地绘图和导出。模型能否离线使用取决于宿主。')],
      [t('Can I reopen the project?','可以继续修改吗？'),t('Keep the project ZIP for the source material and history. Review its contents before sharing.','请保留包含原始素材和历史版本的工程 ZIP。分享前先检查其中的内容。')],
      [t('How can I contribute?','如何参与贡献？'),t('Share an example with documented sources or help check a journal profile with the Jadense community.','欢迎参与攻玉学术社区，贡献来源清楚的图例，或帮助核对期刊配置。')],
    ].map(([q,a])=>`<details><summary>${q}</summary><p>${a}</p></details>`).join('')}
    </section>
    <footer><div class="heading"><div><h2>${logo}Jadense 攻玉学术</h2>
    <p>${t('JDS Figure is an open-source project by the Jadense team. We build research software with scientists and share practical AI skills.','JDS Figure 由攻玉学术团队开源。我们与研究者和开发者共同打造开源科研工具，分享可复用的 AI 科研技能。')}</p></div>
    <div class="row"><a class="btn strong" href="https://jadense.cn/">${t('Visit jadense.cn','访问官网 jadense.cn')} ${icon('external')}</a><a class="btn" href="${org}">GitHub · jadense-ai</a></div></div>
    <div class="credits">JDS Figure · AGPL-3.0-only <a href="#home">${t('Back to top','回到顶部')} ${icon('up')}</a></div></footer>
  </main>
  <dialog><div class="toolbar"><strong></strong><div class="row">${tool('prev','left',t('Previous','上一张'))}${tool('next','arrow',t('Next','下一张'))}${tool('magnify','expand',t('Zoom','缩放'))}${tool('close','close',t('Close','关闭'))}</div></div><div class="viewer" tabindex="0"></div><p></p><div class="sources"></div></dialog>`
  mountImages($('#preview'))
  bind()
  for(const [id,c] of old)timelines.get(id)?.seek(c.time,c.held)
  if(rotate!==null){$('#angle').value=rotate;$('#inspect').click()}
  updateMotion()
}
