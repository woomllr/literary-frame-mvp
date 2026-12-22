import { useEffect, useMemo, useState } from 'react'
import { Aperture, Archive, BookOpen, Clapperboard, Compass, Film, FolderHeart, FlaskConical, Plus, Search, Settings2, Sparkles, Trash2, X, ExternalLink, Link2, Quote, Clock3, Tag, Download, Upload, WandSparkles, Menu } from 'lucide-react'

type Novel = { id:string; title:string; author:string; year:string; description:string; tags:string[] }
type Movie = { id:string; title:string; director:string; year:string; description:string; source:string; rights:string; tags:string[] }
type Excerpt = { id:string; novelId:string; text:string; chapter:string; context:string; tags:string[] }
type Scene = { id:string; movieId:string; title:string; timecode:string; description:string; mood:string; source:string; rights:string; tags:string[] }
type Link = { id:string; excerptId:string; sceneId:string; reason:string; relation:string }
type Project = { id:string; title:string; theme:string; concept:string; narration:string; shots:string; updated:string }
type DB = { novels:Novel[]; movies:Movie[]; excerpts:Excerpt[]; scenes:Scene[]; links:Link[]; projects:Project[] }
const uid=()=>Math.random().toString(36).slice(2,10)
const starter:DB={
 novels:[
  {id:'n1',title:'霍乱时期的爱情',author:'加西亚·马尔克斯',year:'1985',description:'关于等待、时间、欲望与漫长爱情的小说。',tags:['等待','时间','爱情','记忆']},
  {id:'n2',title:'克林索尔的最后夏天',author:'赫尔曼·黑塞',year:'1919',description:'艺术、生命、夏日与消逝。',tags:['艺术','夏天','生命']},
  {id:'n3',title:'局外人',author:'阿尔贝·加缪',year:'1942',description:'荒诞、感知与人与世界之间的距离。',tags:['孤独','荒诞','阳光']}
 ],
 movies:[
  {id:'m1',title:'花样年华',director:'王家卫',year:'2000',description:'克制的情感、重复的日常与未完成的关系。',source:'人工录入 / 待补充来源',rights:'待核实',tags:['等待','遗憾','雨','时间']},
  {id:'m2',title:'东京物语',director:'小津安二郎',year:'1953',description:'家庭、离别与日常生活中的时间。',source:'人工录入 / 待补充来源',rights:'待核实',tags:['家庭','离别','时间']},
  {id:'m3',title:'潜行者',director:'安德烈·塔可夫斯基',year:'1979',description:'空间、信念与精神世界的视觉化。',source:'人工录入 / 待补充来源',rights:'待核实',tags:['信念','空间','记忆']}
 ],
 excerpts:[
  {id:'e1',novelId:'n1',text:'人这一生最重要的事情，或许不是抵达，而是在漫长的时间里学会等待。',chapter:'示例摘录 · 请替换为核对后的原文',context:'演示用创作占位文字，并非原著引文。正式使用时请录入准确版本、章节和上下文。',tags:['等待','时间','爱情']},
  {id:'e2',novelId:'n2',text:'夏天像一场燃烧得过于明亮的梦，醒来时只剩下颜色。',chapter:'示例摘录 · 请替换为核对后的原文',context:'演示用创作占位文字，并非原著引文。',tags:['夏天','艺术','记忆']},
  {id:'e3',novelId:'n3',text:'世界的光线有时过于直接，以至于人无法躲进自己的解释里。',chapter:'示例摘录 · 请替换为核对后的原文',context:'演示用创作占位文字，并非原著引文。',tags:['阳光','荒诞','孤独']}
 ],
 scenes:[
  {id:'s1',movieId:'m1',title:'雨中的街道',timecode:'00:34:20',description:'狭窄街巷、潮湿路面、人物擦肩而过，镜头保持距离。',mood:'克制 / 遗憾',source:'待添加合法来源链接',rights:'待核实',tags:['雨','等待','遗憾']},
  {id:'s2',movieId:'m2',title:'空荡的房间',timecode:'01:42:10',description:'人物离开后，静止空间继续留在画面中。',mood:'离别 / 平静',source:'待添加合法来源链接',rights:'待核实',tags:['空房间','离别','时间']},
  {id:'s3',movieId:'m3',title:'水中的倒影',timecode:'00:51:05',description:'水面、倒影与缓慢移动的镜头形成不稳定的空间感。',mood:'梦境 / 不确定',source:'待添加合法来源链接',rights:'待核实',tags:['水','记忆','空间']}
 ],
 links:[
  {id:'l1',excerptId:'e1',sceneId:'s1',reason:'文字中的等待并没有被一个正面的人物动作表现，而是被转译成擦肩而过、无法相遇的空间关系。',relation:'反差关联'},
  {id:'l2',excerptId:'e2',sceneId:'s2',reason:'夏日的消逝可以通过人物离开后仍然存在的空间来表达，让缺席成为画面的主体。',relation:'意象关联'}
 ],
 projects:[{id:'p1',title:'等待的人，离开的人',theme:'等待 / 错过',concept:'把等待从人物行为转译成空间：一个人始终没有出现，街道却不断有人经过。',narration:'有些等待没有终点。它只是让时间经过，让街道变得潮湿，让每一次擦肩而过都像一次回答。',shots:'1. 小说文字淡入；2. 雨中街道空镜；3. 人物擦肩；4. 留白与环境声；5. 片名落版。',updated:new Date().toISOString()}]
}
const KEY='literary-frame-db-v1'
const readDB=():DB=>{try{const x=localStorage.getItem(KEY);return x?JSON.parse(x):starter}catch{return starter}}
const tags=(s:string)=>s.split(/[,，、]/).map(x=>x.trim()).filter(Boolean)
const download=(name:string,content:string,type='application/json')=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([content],{type}));a.download=name;a.click();URL.revokeObjectURL(a.href)}
function App(){
 const [db,setDb]=useState<DB>(readDB),[page,setPage]=useState('home'),[query,setQuery]=useState(''),[modal,setModal]=useState(''),[editing,setEditing]=useState<any>(null),[mobile,setMobile]=useState(false),[notice,setNotice]=useState('')
 useEffect(()=>{localStorage.setItem(KEY,JSON.stringify(db))},[db])
 const notify=(s:string)=>{setNotice(s);setTimeout(()=>setNotice(''),2600)}
 const nav=[['home','灵感首页',Compass],['novels','小说资料库',BookOpen],['movies','电影资料库',Film],['links','素材关联',Link2],['lab','创意实验室',FlaskConical],['archive','创作档案',FolderHeart]] as const
 const open=(kind:string,item:any=null)=>{setEditing(item);setModal(kind)}
 const filtered=(items:any[])=>items.filter(x=>JSON.stringify(x).toLowerCase().includes(query.toLowerCase()))
 const novelName=(id:string)=>db.novels.find(x=>x.id===id)?.title||'未关联小说'
 const movieName=(id:string)=>db.movies.find(x=>x.id===id)?.title||'未关联电影'
 const excerpt=(id:string)=>db.excerpts.find(x=>x.id===id)
 const scene=(id:string)=>db.scenes.find(x=>x.id===id)
 const currentNovel=editing?.novelId||db.novels[0]?.id||''
 const currentMovie=editing?.movieId||db.movies[0]?.id||''
 const save=(kind:string,data:any)=>{
  const id=data.id||uid()
  if(kind==='novel')setDb(d=>({...d,novels:data.id?d.novels.map(x=>x.id===id?{...data,id}:x):[{...data,id},...d.novels]}))
  if(kind==='movie')setDb(d=>({...d,movies:data.id?d.movies.map(x=>x.id===id?{...data,id}:x):[{...data,id},...d.movies]}))
  if(kind==='excerpt')setDb(d=>({...d,excerpts:data.id?d.excerpts.map(x=>x.id===id?{...data,id}:x):[{...data,id},...d.excerpts]}))
  if(kind==='scene')setDb(d=>({...d,scenes:data.id?d.scenes.map(x=>x.id===id?{...data,id}:x):[{...data,id},...d.scenes]}))
  if(kind==='link')setDb(d=>({...d,links:data.id?d.links.map(x=>x.id===id?{...data,id}:x):[{...data,id},...d.links]}))
  if(kind==='project')setDb(d=>({...d,projects:data.id?d.projects.map(x=>x.id===id?{...data,id,updated:new Date().toISOString()}:x):[{...data,id,updated:new Date().toISOString()},...d.projects]}))
  setModal('');setEditing(null);notify('已保存到本地资料库')
 }
 const remove=(kind:string,id:string)=>{if(!confirm('确定删除这条记录？相关关联可能需要重新整理。'))return;setDb(d=>({...d,[kind]:((d as any)[kind] as any[]).filter(x=>x.id!==id)}));notify('记录已删除')}
 const exportDB=()=>download('literary-frame-backup.json',JSON.stringify(db,null,2))
 const importDB=(file:File)=>{const r=new FileReader();r.onload=()=>{try{setDb(JSON.parse(String(r.result)));notify('备份导入成功')}catch{notify('文件格式不正确')}};r.readAsText(file)}
 const counts=[db.novels.length,db.movies.length,db.excerpts.length,db.scenes.length,db.links.length,db.projects.length]
 return <div className="app">
  <aside className={`sidebar ${mobile?'show':''}`}>
   <div className="brand"><div className="brand-mark"><Aperture size={21}/></div><div><div className="brand-name">LITERARY FRAME</div><div className="brand-sub">文学与影像之间</div></div></div>
   <div className="side-label">WORKSPACE</div>
   <nav>{nav.map(([id,label,Icon])=><button key={id} className={`nav-item ${page===id?'active':''}`} onClick={()=>{setPage(id);setMobile(false);setQuery('')}}><Icon size={17}/><span>{label}</span>{id==='lab'&&<span className="nav-dot"/>}</button>)}</nav>
   <div className="side-bottom"><div className="side-label">COLLECTION</div><div className="collection-row"><span className="collection-dot amber"/>私人素材库 <span className="collection-count">{counts.reduce((a,b)=>a+b,0)}</span></div><div className="sidebar-note">一个持续生长的<br/>文学与影像档案。</div><div className="version">PROJECT 001 · VERSION 0.1</div></div>
  </aside>
  <main className="main">
   <header className="topbar"><button className="mobile-menu icon-btn" onClick={()=>setMobile(!mobile)}><Menu size={18}/></button><div className="crumb">WORKSPACE <span>/</span> {nav.find(x=>x[0]===page)?.[1].toUpperCase()}</div><div className="top-actions"><div className="searchbox"><Search size={15}/><input placeholder="搜索作品、片段、标签…" value={query} onChange={e=>setQuery(e.target.value)}/><kbd>⌘ K</kbd></div><button className="icon-btn" title="导出备份" onClick={exportDB}><Download size={17}/></button><label className="icon-btn upload-btn" title="导入备份"><Upload size={17}/><input type="file" accept="application/json" onChange={e=>e.target.files?.[0]&&importDB(e.target.files[0])}/></label></div></header>
   <div className="content">
    {page==='home'&&<><section className="hero"><div className="eyebrow"><span className="eyebrow-line"/> AN INTERDISCIPLINARY CREATIVE ARCHIVE</div><h1>让文字与画面，<br/><em>彼此照亮。</em></h1><p className="hero-desc">在小说与电影之间寻找尚未被发现的联系。<br/>收集片段，建立关联，再把灵感变成新的叙事。</p><div className="hero-actions"><button className="primary-btn" onClick={()=>setPage('lab')}><Sparkles size={16}/> 开始一次创意实验</button><button className="text-btn" onClick={()=>setPage('novels')}>浏览资料库 <span>↗</span></button></div><div className="hero-index">FIELD NOTES <span>001 — 006</span></div></section>
    <section className="stats">{[['小说作品',db.novels.length,'BOOK OPEN'],['电影作品',db.movies.length,'FILM REEL'],['文学片段',db.excerpts.length,'QUOTES'],['电影场景',db.scenes.length,'FRAMES'],['跨媒介关联',db.links.length,'CONNECTIONS']].map(([a,b,c])=><div className="stat" key={String(a)}><div className="stat-label">{a}</div><div className="stat-num">{b}</div><div className="stat-foot">{c}</div></div>)}</section>
    <section className="section"><div className="section-head"><div><div className="eyebrow">DISCOVER</div><h2>从一个主题开始</h2></div><span className="section-aside">A THOUGHT CAN BE A BEGINNING</span></div><div className="theme-grid">{[['等待','WAITING','有些人一生都在等待'],['孤独','SOLITUDE','人与世界之间的距离'],['记忆','MEMORY','那些无法被保存的瞬间'],['时间','TIME','时间如何改变一切']].map(([a,b,c])=><button className="theme-card" key={a} onClick={()=>{setPage('lab');setEditing({theme:a});setModal('idea')}}><span>{b}</span><strong>{a}</strong><small>{c}</small><i>↗</i></button>)}</div></section>
    <section className="section"><div className="section-head"><div><div className="eyebrow">RECENT CONNECTIONS</div><h2>最近建立的关联</h2></div><button className="subtle-btn" onClick={()=>setPage('links')}>查看全部 ↗</button></div><div className="connection-list">{db.links.slice(0,3).map(l=><div className="connection-row" key={l.id}><div className="connection-type">{l.relation}</div><div className="connection-main"><b>{excerpt(l.excerptId)?.text||'片段已删除'}</b><span>{novelName(excerpt(l.excerptId)?.novelId||'')}</span></div><div className="connection-arrow">↔</div><div className="connection-main scene-main"><b>{scene(l.sceneId)?.title||'场景已删除'}</b><span>{movieName(scene(l.sceneId)?.movieId||'')}</span></div><button className="row-open" onClick={()=>setPage('links')}>↗</button></div>)}</div></section>
    </>}
    {page==='novels'&&<><PageHead eyebrow="THE LITERARY ARCHIVE" title="小说资料库" desc="收集文字、人物、主题与那些值得反复阅读的段落。" action="添加小说" onAction={()=>open('novel')}/><div className="cards-grid">{filtered(db.novels).map(n=><article className="work-card novel-card" key={n.id}><div className="card-top"><span className="card-kind">LITERATURE / {n.year||'—'}</span><button className="more-btn" onClick={()=>open('novel',n)}>编辑</button></div><div className="book-glyph"><BookOpen size={27}/></div><h3>{n.title}</h3><div className="work-byline">{n.author}</div><p>{n.description}</p><div className="tag-row">{n.tags.map((t:string)=><span className="tag" key={t}>{t}</span>)}</div><div className="card-bottom"><span>{db.excerpts.filter(e=>e.novelId===n.id).length} 条文学片段</span><button onClick={()=>open('excerpt',{novelId:n.id})}>＋ 添加片段</button></div><button className="delete-corner" onClick={()=>remove('novels',n.id)} title="删除"><Trash2 size={14}/></button></article>)}</div><div className="subsection"><div className="section-head"><div><div className="eyebrow">TEXT FRAGMENTS</div><h2>文学片段</h2></div><button className="primary-btn small" onClick={()=>open('excerpt')}>＋ 添加片段</button></div><div className="quote-grid">{filtered(db.excerpts).map(e=><div className="quote-card" key={e.id}><Quote size={17}/><p>{e.text}</p><div className="quote-meta">{novelName(e.novelId)} · {e.chapter}</div><div className="tag-row">{e.tags.map((t:string)=><span className="tag" key={t}>{t}</span>)}</div><button className="edit-link" onClick={()=>open('excerpt',e)}>编辑片段 ↗</button></div>)}</div></div></>}
    {page==='movies'&&<><PageHead eyebrow="THE CINEMATIC ARCHIVE" title="电影资料库" desc="记录镜头、场景、构图与电影中的视觉意象。" action="添加电影" onAction={()=>open('movie')}/><div className="notice"><Clapperboard size={17}/><span>素材原则：第一版记录场景描述、时间码、来源与版权状态；不默认下载或托管电影文件。</span><a href="https://www.pansou1.com/" target="_blank" rel="noreferrer">打开盘搜检索 <ExternalLink size={13}/></a></div><div className="cards-grid">{filtered(db.movies).map(m=><article className="work-card movie-card" key={m.id}><div className="card-top"><span className="card-kind">CINEMA / {m.year||'—'}</span><button className="more-btn" onClick={()=>open('movie',m)}>编辑</button></div><div className="film-glyph"><Film size={28}/></div><h3>{m.title}</h3><div className="work-byline">{m.director}</div><p>{m.description}</p><div className="tag-row">{m.tags.map((t:string)=><span className="tag" key={t}>{t}</span>)}</div><div className="rights-line"><span className={`rights-dot ${m.rights==='已授权'?'ok':''}`}/>{m.rights}</div><div className="card-bottom"><span>{db.scenes.filter(s=>s.movieId===m.id).length} 个场景记录</span><button onClick={()=>open('scene',{movieId:m.id})}>＋ 添加场景</button></div><button className="delete-corner" onClick={()=>remove('movies',m.id)} title="删除"><Trash2 size={14}/></button></article>)}</div><div className="subsection"><div className="section-head"><div><div className="eyebrow">SCENE NOTES</div><h2>场景与镜头</h2></div><button className="primary-btn small" onClick={()=>open('scene')}>＋ 添加场景</button></div><div className="scene-list">{filtered(db.scenes).map(s=><div className="scene-row" key={s.id}><div className="scene-time"><Clock3 size={13}/>{s.timecode}</div><div className="scene-info"><b>{s.title}</b><span>{movieName(s.movieId)} · {s.description}</span></div><span className="scene-mood">{s.mood}</span><button className="more-btn" onClick={()=>open('scene',s)}>编辑</button><button className="icon-btn" onClick={()=>remove('scenes',s.id)}><Trash2 size={14}/></button></div>)}</div></div></>}
    {page==='links'&&<><PageHead eyebrow="CROSS-MEDIA CONNECTIONS" title="素材关联" desc="相似并非唯一的答案。反差、隐喻与意外的联系，同样值得记录。" action="建立关联" onAction={()=>open('link')}/><div className="link-stack">{filtered(db.links).map(l=><article className="link-card" key={l.id}><div className="link-card-head"><span className="eyebrow">CONNECTION / {l.id.toUpperCase()}</span><span className="relation-pill">{l.relation}</span></div><div className="link-pair"><div className="link-side"><span className="link-label"><BookOpen size={14}/> 文学片段</span><blockquote>{excerpt(l.excerptId)?.text||'片段已删除'}</blockquote><small>{novelName(excerpt(l.excerptId)?.novelId||'')}</small></div><div className="link-symbol">↔</div><div className="link-side"><span className="link-label"><Film size={14}/> 电影场景</span><h3>{scene(l.sceneId)?.title||'场景已删除'}</h3><p>{scene(l.sceneId)?.description||'场景已删除'}</p><small>{movieName(scene(l.sceneId)?.movieId||'')} · {scene(l.sceneId)?.timecode}</small></div></div><div className="reason"><b>关联理由</b><p>{l.reason}</p></div><div className="link-foot"><span>人工判断 / 创作者笔记</span><button className="edit-link" onClick={()=>open('link',l)}>编辑关联 ↗</button><button className="edit-link danger" onClick={()=>remove('links',l.id)}>删除</button></div></article>)}</div></>}
    {page==='lab'&&<><PageHead eyebrow="THE CREATIVE LABORATORY" title="创意实验室" desc="输入一个主题，从你的私人资料库中寻找新的叙事可能。" /><div className="lab-panel"><div className="lab-title"><WandSparkles size={19}/><span>一个主题，可以通向许多作品。</span></div><div className="lab-input"><input id="theme-input" placeholder="例如：有些人一生都在等待 / 雨夜中的空房间 / 人为什么怀念过去" defaultValue={editing?.theme||''}/><button className="primary-btn" onClick={()=>{const v=(document.getElementById('theme-input') as HTMLInputElement).value.trim();if(!v){notify('先写下一个主题');return}setEditing({theme:v});setModal('idea')}}><Sparkles size={15}/> 探索关联</button></div><div className="quick-themes"><span>试试：</span>{['孤独','等待','记忆','离别','时间','欲望'].map(t=><button key={t} onClick={()=>{(document.getElementById('theme-input') as HTMLInputElement).value=t}}>{t}</button>)}</div></div><div className="section-head lab-results-head"><div><div className="eyebrow">YOUR CREATIVE MATERIALS</div><h2>资料库中的素材</h2></div><span className="section-aside">基于标签与描述的本地检索</span></div><div className="lab-materials"><div><h3><BookOpen size={15}/> 文学片段</h3>{db.excerpts.map(e=><div className="material-item"><p>{e.text}</p><span>{novelName(e.novelId)} · {e.tags.join(' / ')}</span></div>)}</div><div><h3><Film size={15}/> 电影场景</h3>{db.scenes.map(s=><div className="material-item"><p>{s.title} — {s.description}</p><span>{movieName(s.movieId)} · {s.mood} · {s.tags.join(' / ')}</span></div>)}</div></div><div className="lab-footnote"><Sparkles size={15}/> 当前为本地素材检索与人工创作工作流。AI 语义关联将在后续版本接入；系统不会把推测伪装成原著观点。</div></>}
    {page==='archive'&&<><PageHead eyebrow="YOUR CREATIVE JOURNAL" title="创作档案" desc="保存每一次尝试：从主题、素材组合，到旁白与分镜。" action="新建创作项目" onAction={()=>open('project')}/><div className="project-grid">{filtered(db.projects).map(p=><article className="project-card" key={p.id}><div className="project-top"><span className="card-kind">PROJECT NOTE</span><span className="project-date">{new Date(p.updated).toLocaleDateString('zh-CN')}</span></div><h3>{p.title}</h3><div className="project-theme">{p.theme}</div><p>{p.concept}</p><div className="project-preview"><span>旁白片段</span>{p.narration}</div><div className="project-bottom"><button className="edit-link" onClick={()=>open('project',p)}>打开档案 ↗</button><button className="edit-link danger" onClick={()=>remove('projects',p.id)}>删除</button></div></article>)}</div></>}
   </div>
   <footer className="footer"><span>LITERARY FRAME © 2026</span><span>文学与影像之间 · PROJECT 001</span><span>MADE FOR THE LOVE OF STORIES.</span></footer>
  </main>
  {modal&&<Modal kind={modal} item={editing} db={db} onClose={()=>{setModal('');setEditing(null)}} onSave={save} onIdea={(theme:string)=>{setModal('project');setEditing({title:`关于「${theme}」的影像实验`,theme,concept:`围绕「${theme}」寻找文学与电影之间的联系。`})}}/>}
  {notice&&<div className="toast">{notice}</div>}
 </div>
}
function PageHead({eyebrow,title,desc,action,onAction}:any){return <div className="page-head"><div><div className="eyebrow">{eyebrow}</div><h1>{title}</h1><p>{desc}</p></div>{action&&<button className="primary-btn" onClick={onAction}><Plus size={16}/>{action}</button>}</div>}
function Modal({kind,item,db,onClose,onSave,onIdea}:any){
 const [v,setV]=useState<any>({...item, tags:Array.isArray(item?.tags)?item.tags.join(', '):(item?.tags||'')})
 const set=(k:string,x:any)=>setV((p:any)=>({...p,[k]:x}))
 const field=(label:string,key:string,placeholder='',multi=false)=><label className="form-field"><span>{label}</span>{multi?<textarea value={v[key]||''} placeholder={placeholder} onChange={e=>set(key,e.target.value)} rows={3}/>:<input value={v[key]||''} placeholder={placeholder} onChange={e=>set(key,e.target.value)}/>}</label>
 const select=(label:string,key:string,options:any[])=> <label className="form-field"><span>{label}</span><select value={v[key]||''} onChange={e=>set(key,e.target.value)}>{options.map(o=><option value={o.value} key={o.value}>{o.label}</option>)}</select></label>
 const opts=(items:any[],empty:string)=>[{value:'',label:empty},...items.map(x=>({value:x.id,label:x.title||x.text?.slice(0,28)}))]
 const kindMap:any={novel:['添加小说','编辑小说'],movie:['添加电影','编辑电影'],excerpt:['添加文学片段','编辑文学片段'],scene:['添加电影场景','编辑电影场景'],link:['建立素材关联','编辑素材关联'],project:['新建创作档案','编辑创作档案'],idea:['主题探索','把灵感变成创作档案']}
 const title=(kindMap[kind]||['编辑','编辑'])[item?.id?1:0]
 const submit=()=>{if(kind==='idea'){onIdea(v.theme||'未命名主题');return}const data={...v};if(kind==='novel'||kind==='movie')data.tags=tags(v.tags||'');if(kind==='excerpt'||kind==='scene')data.tags=tags(v.tags||'');if(kind==='link'&&!data.relation)data.relation='主题关联';onSave(kind,data)}
 return <div className="modal-backdrop" onMouseDown={e=>e.target===e.currentTarget&&onClose()}><div className="modal"><div className="modal-head"><div><div className="eyebrow">LITERARY FRAME / EDITOR</div><h2>{title}</h2></div><button className="icon-btn" onClick={onClose}><X size={18}/></button></div><div className="modal-body">
 {kind==='novel'&&<>{field('作品名称','title','例如：百年孤独')}{field('作者','author','作者姓名')}<div className="form-row">{field('出版年份','year','年份')}{field('标签','tags','用逗号分隔')}</div>{field('作品简介','description','主题、背景与阅读笔记',true)}</>}
 {kind==='movie'&&<>{field('电影名称','title','例如：东京物语')}{field('导演','director','导演姓名')}<div className="form-row">{field('上映年份','year','年份')}{select('版权状态','rights',['待核实','公版 / 版权已过期','已授权','仅供研究记录','不可使用'].map(x=>({value:x,label:x})))}</div>{field('电影来源 / 资料链接','source','填写官方页面、数据库或合法来源')}{field('标签','tags','用逗号分隔')}{field('电影简介','description','视觉风格、主题与观影笔记',true)}</>}
 {kind==='excerpt'&&<>{select('所属小说','novelId',opts(db.novels,'选择小说'))}{field('文学片段（原文）','text','请核对版本后录入原文',true)}{field('章节 / 页码','chapter','版本、章节、页码')}{field('上下文与出处','context','记录前后文，避免断章取义',true)}{field('标签','tags','用逗号分隔')}</>}
 {kind==='scene'&&<>{select('所属电影','movieId',opts(db.movies,'选择电影'))}{field('场景名称','title','例如：雨中的街道')}{field('时间码','timecode','00:34:20')}{field('场景描述','description','人物、动作、构图、光线、色彩',true)}<div className="form-row">{field('情绪 / 氛围','mood','例如：克制 / 遗憾')}{select('版权状态','rights',['待核实','公版 / 版权已过期','已授权','仅供研究记录','不可使用'].map(x=>({value:x,label:x})))}</div>{field('来源链接','source','合法来源链接或检索记录')}{field('标签','tags','用逗号分隔')}</>}
 {kind==='link'&&<>{select('文学片段','excerptId',opts(db.excerpts,'选择文学片段'))}{select('电影场景','sceneId',opts(db.scenes,'选择电影场景'))}{select('关联类型','relation',['主题关联','情绪关联','意象关联','思想碰撞','反差关联','叙事关联'].map(x=>({value:x,label:x})))}{field('为什么这两者有关联？','reason','写出你的判断依据，而不只是关键词相似。',true)}</>}
 {kind==='project'&&<>{field('项目名称','title','例如：等待的人，离开的人')}{field('核心主题','theme','等待 / 时间 / 孤独')}{field('创意概念','concept','你想通过这支视频表达什么？',true)}{field('旁白 / 文学文字','narration','记录旁白草稿与引用出处',true)}{field('分镜与剪辑计划','shots','镜头顺序、画面、声音、节奏',true)}</>}
 {kind==='idea'&&<>{field('创作主题','theme','输入一个主题') }<div className="idea-tip">下一步会创建一份创作档案。你可以把资料库中的片段和场景加入其中，并记录关联理由、旁白与分镜。</div></>}
 </div><div className="modal-foot"><button className="text-btn" onClick={onClose}>取消</button><button className="primary-btn" onClick={submit}><Sparkles size={15}/>{kind==='idea'?'创建创作档案':'保存记录'}</button></div></div></div>
}
export default App
