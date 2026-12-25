import {useEffect,useState,useRef} from 'react'
import catalog from './catalog.json'
export const records=catalog[0]
const byTitle=(title:string)=>records.find(r=>r[2]===title||(title==='1984'&&r[2]==='一九八四'))
const featured:Record<string,[string,string,string,string,string]>={
 '局外人':['shore','¿Para qué vivimos?','我们为什么而活？','默尔索接到母亲去世的电报，请假去养老院守灵。困意、咖啡和次日海水的凉意，在他的叙述里都有位置，唯独少了旁人期待的悲伤。后来，他在阿尔及尔附近的海滩上开枪杀死一名阿拉伯人。到了法庭，葬礼上的一支烟竟也成了证词。读这部小说，可以同时追问两件事：一个人该怎样为杀人负责？当所有人都在谈论他有没有哭，那位连名字都没有留下的死者，又一次从谁的叙述里消失了？','加缪于1913年出生在法属阿尔及利亚，做过记者，也写小说、戏剧和随笔，1957年获诺贝尔文学奖。把《局外人》与《西西弗神话》并读，可以比较他如何用故事和论证处理同一个疑问。'],
 '雪国':['summer','¿Quién puede marcharse?','谁有离开的自由？','列车穿过隧道，车窗上一张女人的脸与山野的暮色叠在一起。岛村来到雪乡，遇见以艺伎工作维生的驹子。他着迷于她说话的热度、练琴的专注，也随时可以搭车离开。驹子却得在客人散去后收拾房间，接着过第二天的生活。读《雪国》时，不妨数一数两个人各自等过几趟列车。岛村眼中那种注定会消失的美，落到驹子身上，是一段需要靠劳动和等待才能撑住的日子。','川端康成以小说捕捉感官经验，1968年获诺贝尔文学奖。读他的景物描写，可以留意是谁在看，又是谁被留在画框里。'],
 '霍乱时期的爱情':['river','¿Qué cambia mientras esperamos?','我们等待的时候，什么已经变了？','年轻的费尔明娜曾同弗洛伦蒂诺秘密通信，后来却选择了医生乌尔比诺。几十年过去，婚姻有过亲密、争吵和琐碎的照料，弗洛伦蒂诺也在人群里过完了另一种人生。直到医生去世，两位老人重新相对，年轻时写在信里的许诺才遇到最难的检验：眼前这个人，和当年想象中的爱人还有多少相同？从河船返航的方向切入，比从一段爱情持续了多少年讲起，更能看见结尾里自由与逃避并存的意味。','加西亚·马尔克斯是哥伦比亚小说家，也长期从事新闻写作。可以把他的时间叙事与《百年孤独》里的家族时间放在一起读。']
}
const questions:Record<string,[string,string]>={爱恋:['¿Quién puede marcharse?','谁有离开的自由？'],等待:['¿A quién esperamos?','我们在等谁？'],记忆:['¿Quién recuerda?','是谁在回忆？'],孤独:['¿Quién nos escucha?','谁在听我们说话？']}
export function opening(title:string):[string,string] {
 const lead=featured[title]; if(lead)return [lead[1],lead[2]]
 return questions[byTitle(title)?.[8]||'']||['¿Desde dónde miramos esta historia?','我们从谁的位置看这个故事？']
}
export function speakTitle(title:string){
 if(!('speechSynthesis' in window))return false
 window.speechSynthesis.cancel()
 const line=new SpeechSynthesisUtterance(opening(title)[0]);line.lang='es-ES';line.rate=.88
 const voice=window.speechSynthesis.getVoices().find(v=>v.lang.startsWith('es'));if(voice)line.voice=voice
 window.speechSynthesis.speak(line);return true
}
type Work={title:string;author:string;description:string;year:string;tags:string[]}
export function Folio({work,back,visit}:{work:Work;back:()=>void;visit:(s:string)=>void}){
 const {title,author}=work,r=byTitle(title),lead=featured[title],art=lead?.[0]||(r?.[4]==='拉丁美洲'?'river':'city')
 const [es,cn]=opening(title),key='lf-reading-note:'+title
 const [note,setNote]=useState(()=>localStorage.getItem(key)||''),[status,setStatus]=useState(''),[paused,setPaused]=useState(matchMedia('(prefers-reduced-motion:reduce)').matches)
 const video=useRef<HTMLVideoElement>(null)
 useEffect(()=>()=>window.speechSynthesis?.cancel(),[])
 const question=r?.[10]||'换一个人物来讲，最先改变的是哪一幕？'
 const portrait=title==='局外人'
 return <article className="folio"><button className="folio-back" onClick={back}>← Literature</button>
 <header className="folio-cover detail-art"><video ref={video} src={'./prologues/'+art+'.mp4'} poster={'./stills/'+art+'.webp'} autoPlay={!paused} loop muted playsInline/>
 <div className="folio-cover-copy"><small>▰　LITERARY FRAME　/　{r?.[4]||'文学'}</small><h1>{title}</h1><p>{author}　{work.year}</p></div>
 <button className="clip-toggle" aria-label="播放或暂停画面" onClick={()=>{if(paused)video.current?.play();else video.current?.pause();setPaused(!paused)}}>{paused?'▶':'Ⅱ'}</button></header>
 <div className="folio-opening"><button onClick={()=>{if(!speakTitle(title))setStatus('当前浏览器没有语音服务')}}>◖))　西语开场</button><span lang="es">{es}</span><small>{cn} · 原创旁白</small></div>
 <section className="folio-spread"><aside><small>01 / THE WORK</small><h2>读这部作品</h2></aside><div><p>{lead?.[3]||work.description}</p>{r&&<p className="folio-tags">{r.slice(4,9).join('　/　')}</p>}</div></section>
 {portrait&&<section className="folio-portrait"><img src="https://www.nobelprize.org/images/camus-13118-portrait-medium.jpg" alt="阿尔贝·加缪肖像，诺贝尔奖官网"/><div><small>原作摘句 · 第一部第一章</small><blockquote>“Aujourd’hui, maman est morte.”</blockquote><p>今天，妈妈去世了。<br/>也许是昨天，我不知道。<small>　开篇两句，本站试译</small></p><a href="https://www.cambridge.org/core/books/abs/camus-the-stranger/stranger/F9F1BF70A3B4F7B12C6BCB75EC78A65D">核对原文 ↗</a></div></section>}
 <section className="folio-spread"><aside><small>02 / VOICEOVER</small><h2>解说从这里开始</h2></aside><div>{r&&<p>镜头线索　{r[9]}</p>}<blockquote>{question}</blockquote><label>我的判断<textarea placeholder="你认同这个问题的前提吗？记下你想保留的镜头或一句旁白。" value={note} onChange={e=>{const v=e.target.value;setNote(v);try{localStorage.setItem(key,v);setStatus('观点已保存在此浏览器')}catch{setStatus('浏览器保存失败，请复制文字')}}}/></label><small role="status">{status}</small></div></section>
 {catalog[1].filter(p=>p[2]===title||p[3]===title).map(p=><section className="folio-pair" key={p[0]}><small>跨书对读 / {p[1]}</small><button onClick={()=>visit(p[2]===title?p[3]:p[2])}>{p[2]} × {p[3]} ↗</button><p>{p[4]}</p><small>分镜构想　{p[5]}</small></section>)}
 <footer className="folio-spread"><aside><small>03 / AUTHOR</small><h2>{author}</h2></aside><div>{lead&&<p>{lead[4]}</p>}{records.filter(x=>x[3]===r?.[3]&&x[2]!==title).map(x=><button key={x[1]} onClick={()=>visit(x[2])}>{x[2]} ↗</button>)}{catalog[3].filter(x=>x[1]===title).map(x=><p key={x[3]}><a href={x[3]}>{x[2]} ↗</a></p>)}</div></footer></article>
}
