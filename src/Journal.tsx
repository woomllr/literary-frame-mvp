import { dismissLayer, useCoverDrag, useMarker, zoomWork } from './motion'
import { useEffect, useRef, useState, type Dispatch, type ReactNode, type SetStateAction } from 'react'
import { ArrowLeft, ArrowRight, ArrowUpRight, Bookmark, Download, Search, Upload, X } from 'lucide-react'
import type { DB } from './App'

const sections = [
  ['home', 'Journal'], ['novels', 'Literature'], ['movies', 'Cinema'],
  ['links', 'Reading Room'], ['lab', 'Studio'], ['archive', 'Projects'],
] as const

export type Page = typeof sections[number][0]
export type Navigate = (page: Page, id?: string) => void

// Editorial images are original illustrations, independent of the user's archive.
const works = {
  longing: ['movies', '花样年华', 'In the Mood for Love'],
  zone: ['movies', '潜行者', 'Stalker'],
  summer: ['novels', '克林索尔的最后夏天', 'Klingsor’s Last Summer'],
  texas: ['movies', '巴黎，德州', 'Paris, Texas'],
  letter: ['novels', '霍乱时期的爱情', 'Love in the Time of Cholera'],
  tokyo: ['movies', '东京物语', 'Tokyo Story'],
  city: ['movies', '重庆森林', 'Chungking Express'],
  shore: ['novels', '局外人', 'The Stranger'],
  river: ['novels', '百年孤独', 'One Hundred Years of Solitude'],
} as const
type Art = keyof typeof works
const artKeys = Object.keys(works) as Art[]
const image = (art: Art) => './stills/' + art + '.webp'
const number = (n: number) => String(n).padStart(2, '0')

const stories = [
  {
    art: 'shore', companion: 'zone', headline: 'The', italic: 'Stranger',
    credit: 'Albert Camus', year: '1942', place: 'Algiers',
    title: '当法庭开始审判眼泪',
    paragraphs: [
      '讲《局外人》，我想先把镜头停在守灵室里。默尔索接过一杯咖啡。这个小动作，后来会在法庭上被重新讲述，像一件证物。',
      '把画面切回海滩。此时最该被记住的，是那个倒下的人。可越往后读，大家谈论默尔索母亲的时间越长，留给死者的位置越小。',
      '如果由你来剪最后一分钟，会让谁留在画面中央？',
    ],
  },
  {
    art: 'longing', companion: 'letter', headline: 'In the Mood', italic: 'for Love',
    credit: 'Wong Kar-wai', year: '2000', place: 'Hong Kong',
    title: '一段楼梯，走了多少年',
    paragraphs: [
      '第一次看《花样年华》，我一直在等他们把话说完。第二次看，我开始留意那只装面的小饭壶。',
      '下楼，买面，回来。苏丽珍每次都像是只出去了十分钟。可她再从同一面墙前走过，旗袍的花色就换了。我们认得那段楼梯，便以为时间也还停在那里。',
      '马尔克斯在《霍乱时期的爱情》里把等待数到了天。王家卫把日历收起来，让布料替他记日子。一个人要把同一段台阶走上多少遍，才能确定，今天也只是去买面？',
    ],
  },
  {
    art: 'zone', companion: 'shore', headline: 'Stalker', italic: '',
    credit: 'Andrei Tarkovsky', year: '1979', place: 'Soviet Union',
    title: '在愿望兑现之前',
    paragraphs: [
      '假如一个房间能满足你最深处的愿望，你会在门口站多久？',
      '《潜行者》里，向导把绑着布条的螺母扔向远处。那条路看起来很直，三个人却走得迂回。越靠近房间，我越庆幸他们走得慢。还有一点时间可以想，嘴上说的愿望，跟心里藏着的，会差得多远。',
      '把这个门口和《局外人》的法庭剪在一起。一个地方要人交出内心，另一个地方已经替人解释完了内心。两处都让人很想退后一步。',
    ],
  },
  {
    art: 'summer', companion: 'tokyo', headline: 'Klingsor’s', italic: 'Last Summer',
    credit: 'Hermann Hesse', year: '1919', place: 'Novella',
    title: '夏天留在谁的眼睛里',
    paragraphs: [
      '读《克林索尔的最后夏天》，最想替画家做的事，是把窗帘拉上，让他好好睡一觉。可光还在往山下走，他舍不得。',
      '黑塞写颜色，常常让人感到时间紧迫。太阳落下一点，眼前那块红就再也调不出来了。画家把它留在画布上，明天醒来，窗外已经是另一座山。',
      '想到《东京物语》里那些安静的房间。如果给这个夏天拍最后一个镜头，我想把机位留在屋内，等画家走远。窗帘被风吹起来，光又落在他空着的椅子上。',
    ],
  },
] as const
export type Story = typeof stories[number]

type ReaderProps = {
  saved: string[]
  toggle: (story: Story) => void
}
type JournalProps = {
  db: DB
  go: Navigate
  read: (story: Story) => void
}

function lookup(db: DB, art: Art) {
  const [page, title] = works[art]
  return db[page].find(work => work.title === title)
}

function BookmarkButton({ story, saved, toggle }: ReaderProps & { story: Story }) {
  const active = saved.includes(story.art)
  return <button className="round-action" aria-pressed={active} onClick={() => toggle(story)}
    title={active ? 'Remove from saved stories' : 'Save story'} aria-label="Save story">
    <Bookmark size={19} strokeWidth={1.6} fill={active ? 'currentColor' : 'none'} />
  </button>
}

function Overlay({ label, close, children }: {label: string, close: () => void, children: ReactNode}) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = ref.current!
    dialog.showModal()
    dialog.querySelector<HTMLInputElement>('input[type=search]')?.focus()
    return () => dialog.close()
  }, [])
  const dismiss = () => dismissLayer(ref.current, close)
  return <dialog ref={ref} className="sheet" aria-label={label} onCancel={e => { e.preventDefault(); dismiss() }}
    onClick={e => { if (e.target === ref.current) dismiss() }}>
    <div className="sheet-inner">
      <button className="round-action dismiss" aria-label="Close" onClick={dismiss}><X size={19}/></button>
      {children}
    </div>
  </dialog>
}

export function StoryReader({ story, db, go, close, ...props }: ReaderProps & {
  story: Story, db: DB, go: Navigate, close: () => void
}) {
  return <Overlay label={works[story.art][2]} close={close}>
    <article className="story-reader">
      <img src={image(story.art)} alt=""/>
      <div className="reader-body">
        <div className="reader-line"><span className="issue-label">{works[story.art][2]}</span>
          <BookmarkButton story={story} {...props}/>
        </div>
        <div lang="zh-CN"><h2>{story.title}</h2>
          {story.paragraphs.map(p => <p key={p}>{p}</p>)}
        </div>
        <div className="reader-works">
          {[story.art, story.companion].map(art => {
            const work = lookup(db, art)
            const [page, , title] = works[art]
            return work && <button className="index-row" key={art} onClick={() => go(page, work.id)}>
              <img src={image(art)} alt=""/><span><small>{page === 'movies' ? 'Cinema' : 'Literature'}</small>{title}</span>
              <ArrowUpRight size={18}/>
            </button>
          })}
        </div>
        <small>Original editorial artwork · AI-generated</small>
      </div>
    </article>
  </Overlay>
}

type HeaderProps = JournalProps & {
  page: Page
  onImport: (file: File) => void
  onExport: () => void
}

export function Masthead({ page, db, go, read, onExport, onImport }: HeaderProps) {
  const [panel, setPanel] = useState<'menu' | 'search' | 'saved' | null>(null)
  const [term, setTerm] = useState('')
  const [scrolled, setScrolled] = useState(false)
  const upload = useRef<HTMLInputElement>(null)
  const saved = stories.filter(story => db.savedStories?.includes(story.art))
  const close = () => { setPanel(null); setTerm('') }
  const visit: Navigate = (section, id) => { close(); go(section, id) }

  useEffect(() => {
    const scroll = () => setScrolled(window.scrollY > 32)
    const shortcut = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k'
          && !document.querySelector('dialog[open], .modal-backdrop')) {
        event.preventDefault()
        setPanel('search')
      }
    }
    scroll()
    window.addEventListener('scroll', scroll, {passive: true})
    window.addEventListener('keydown', shortcut)
    return () => {
      window.removeEventListener('scroll', scroll)
      window.removeEventListener('keydown', shortcut)
    }
  }, [])

  const marker = useMarker(page)
  const nav = (tracked = false) => <nav aria-label="Main">{sections.map(([key, name]) =>
    <button key={key} onClick={() => visit(key)} aria-current={page === key ? 'page' : undefined}>{name}</button>
  )}{tracked && <i className="active-mark" ref={marker}/>}</nav>
  return <>
    <header className={'masthead' + (page === 'home' && !scrolled ? ' over-cover' : '') + (scrolled ? ' compact' : '')}>
      <button className="mast-logo" onClick={() => visit('home')} aria-label="Literary Frame home">
        Literary Frame<span>.</span>
      </button>
      {nav(true)}
      <i className="reading-progress" aria-hidden="true"/>
      <div className="mast-actions">
        <button aria-label="Search" title="Search (Ctrl / ⌘ K)" onClick={() => setPanel('search')}><Search/></button>
        <button aria-label="Saved stories" title="Saved stories" onClick={() => setPanel('saved')}><Bookmark/></button>
        <button aria-label="Menu" className="mast-menu" onClick={() => setPanel('menu')}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true"><path d="M1 8h22M1 16h22"/></svg>
        </button>
      </div>
    </header>
    <input hidden type="file" accept=".json,application/json" ref={upload} onChange={e => {
      const file = e.target.files?.[0]
      if (file) { close(); onImport(file) }
      e.target.value = ''
    }}/>
    {panel && <Overlay label={panel} close={close}>
      <div className="index-panel" key={panel}>
        {panel === 'menu' && <>
          <h2>Index</h2>{nav()}
          <button className="index-row" onClick={() => setPanel('saved')}><Bookmark/>Saved stories ({saved.length})</button>
          <button className="index-row" onClick={onExport}><Download/>Export backup</button>
          <button className="index-row" onClick={() => upload.current?.click()}><Upload/>Import backup</button>
        </>}
        {panel === 'saved' && <>
          <h2>Saved stories</h2>
          {!saved.length && <p>Use the bookmark on a cover story to keep it here.</p>}
          {saved.map(story => <button key={story.art} className="index-row" onClick={() => {close(); read(story)}}>
            <img src={image(story.art)} alt=""/>{works[story.art][2]}<ArrowUpRight size={18}/>
          </button>)}
        </>}
        {panel === 'search' && <>
          <h2>Search</h2>
          <input type="search" aria-label="Search the archive" placeholder="Titles, names, passages, themes…"
            value={term} onChange={e => setTerm(e.target.value)}/>
          <SearchResults db={db} term={term} go={visit} />
        </>}
      </div>
    </Overlay>}
  </>
}

function SearchResults({ db, term, go }: {db: DB, term: string, go: Navigate}) {
  const q = term.trim().toLowerCase()
  const rows: {key:string, title:string, label:string, action:() => void}[] = []
  for (const [page, label] of [['movies', 'Cinema'], ['novels', 'Literature'], ['projects', 'Projects']] as const) {
    for (const work of db[page]) {
      const art = artKeys.find(a => works[a][0] === page && works[a][1] === work.title)
      const title = art ? works[art][2] + ' · ' + work.title : work.title
      const details = 'director' in work ? [work.director, work.year, work.tags, work.description]
        : 'author' in work ? [work.author, work.year, work.tags, work.description]
        : [work.theme, work.concept, work.narration, work.shots]
      if ([title, ...details].join(' ').toLowerCase().includes(q) && (q || art)) {
        rows.push({key: page+work.id, title, label, action: () => go(page === 'projects' ? 'archive' : page, work.id)})
      }
    }
  }
  if (q) {
    for (const item of [...db.excerpts, ...db.scenes]) {
      const book = 'novelId' in item
      const title = book ? item.text : item.title
      const id = book ? item.novelId : item.movieId
      const section = book ? 'novels' : 'movies'
      const content = book ? [item.text, item.chapter, item.context] : [item.title, item.description, item.timecode, item.mood]
      if (db[section].some(w => w.id === id) && [...content, item.tags].join(' ').toLowerCase().includes(q)) {
        rows.push({key: section + '-note-' + item.id, title, label: book ? 'Passage' : 'Scene', action: () => go(section, id)})
      }
    }
  }
  return <div>
    <small>{q ? rows.length + ' results' : 'In this issue'}</small>
    {rows.map(row => <button key={row.key} className="index-row" onClick={row.action}>
      <span><small>{row.label}</small>{row.title}</span><ArrowUpRight size={18}/>
    </button>)}
    {!rows.length && <p>Try another title, author or theme.</p>}
  </div>
}

export function Journal({ db, go, read, index, setIndex, ...props }: JournalProps & ReaderProps & {
  index: number, setIndex: Dispatch<SetStateAction<number>>
}) {
  const [filter, setFilter] = useState('All')
  const switched = useRef(false)
  const marker = useMarker(filter)
  const story = stories[index]
  const step = (dir: number) => setIndex(i => (i + dir + stories.length) % stories.length)
  const drag = useCoverDrag(index, stories.length, step)
  const picks = (['texas', 'letter', 'tokyo', 'shore', 'city', 'river'] as const).filter(art =>
    (filter === 'All' || works[art][0] === (filter === 'Cinema' ? 'movies' : 'novels')) && lookup(db, art)
  ).slice(0, 3)

  return <>
    <section className="issue" aria-label="Cover stories" aria-roledescription="carousel"
      onKeyDown={e => {
        if (e.key === 'ArrowRight') step(1)
        if (e.key === 'ArrowLeft') step(-1)
      }}
      {...drag}>
      <div className={'issue-art issue-' + story.art}>
        {stories.map(s => <img key={s.art} src={image(s.art)} alt="" className={'art-' + s.art + (story === s ? ' is-current' : '')}/>)}
      </div>
      {story.art === 'shore' && !matchMedia('(prefers-reduced-motion: reduce)').matches && <video className="cover-film" src="./prologues/shore.mp4" muted loop autoPlay playsInline aria-hidden="true"/>}
      <div className="cover-mast" aria-hidden="true">LITERARY FRAME</div>
      <div className="issue-body">
        <div aria-live="polite" aria-atomic="true">
          <div key={story.art} className="issue-copy">
            <div className="issue-label">Cover Story <span>/</span> {story.credit}</div>
            <h1>{story.headline}{story.italic && <em> {story.italic}</em>}</h1>
            <div className="issue-credit">{story.title}<i/>{story.year}</div>
          </div>
        </div>
        <div className="issue-actions">
          <button className="read-story" onClick={() => {const book=story.art==="shore" && lookup(db,"shore");if(book)go("novels",book.id);else read(story)}}>进入本期专题 <ArrowUpRight strokeWidth={1.7} size={19}/></button>
          <BookmarkButton story={story} {...props}/>
        </div>
      </div>
      <div className="issue-foot">
        <div className="issue-controls">
          <button className="round-action" aria-label="Previous cover" onClick={() => step(-1)}><ArrowLeft size={20}/></button>
          <button className="round-action" aria-label="Next cover" onClick={() => step(1)}><ArrowRight size={20}/></button>
          <span>{number(index + 1)}</span><div className="issue-track">
            <i style={{width: (index + 1) / stories.length * 100 + '%'}}/>
          </div><span>{number(stories.length)}</span>
        </div>
        <div className="issue-strip">
          {stories.map((s, i) => <button key={s.art} aria-label={works[s.art][2]} aria-pressed={s === story}
            onClick={() => setIndex(i)}><img alt="" src={image(s.art)}/></button>)}
        </div>
      </div>
    </section>

    <section className="picks">
      <div className="picks-heading">
        <h2>Editor’s <em>Picks</em></h2>
        <div>{['All', 'Cinema', 'Literature'].map(name =>
          <button key={name} aria-pressed={name === filter} onClick={() => { switched.current = true; setFilter(name) }}>{name}</button>
        )}<i className="active-mark" ref={marker}/></div>
      </div>
      <div className="picks-grid" key={filter} data-switch={switched.current || undefined}>
        {picks.map(art => {
          const work = lookup(db, art)!
          const [page, , title] = works[art]
          return <button key={art} className="pick" onClick={e =>
            zoomWork(e.currentTarget.querySelector('.pick-photo'), () => document.querySelector('.detail-art'), () => go(page, work.id))
          }>
            <span className="pick-photo"><img src={image(art)} alt=""/></span>
            <small>{page === 'movies' ? 'Cinema' : 'Literature'} &nbsp; / &nbsp; {work.year}</small>
            <span className="pick-name">{title}<ArrowUpRight size={22} strokeWidth={1.5}/></span>
          </button>
        })}
      </div>
      {!picks.length && <button className="text-btn" onClick={() => go(filter === 'Literature' ? 'novels' : 'movies')}>Open collection ↗</button>}
    </section>
  </>
}

// Stick to the same illustration when a work moves in a filtered collection.
export function WorkArt({ title, kind, coverId }: {title:string, kind:'movies'|'novels', coverId?:number}) {
  const [failed, setFailed] = useState<number>()
  const art = artKeys.find(a => works[a][0] === kind && works[a][1] === title)
  if (coverId && failed !== coverId) return <img className="edition-cover" alt={title} loading="lazy"
    src={'https://covers.openlibrary.org/b/id/' + coverId + '-L.jpg?default=false'} onError={() => setFailed(coverId)}/>
  if (art) return <img className={'work-art art-' + art} src={image(art)} loading="lazy" alt={title + ' · editorial artwork'}/>
  const code = Array.from(title).reduce((sum, c) => sum + c.charCodeAt(0), 0)
  return <div className={'type-poster palette-' + code % 6} aria-hidden="true">
    <small>Literary Frame</small><strong>{title}</strong>
    <span>{kind === 'movies' ? 'Cinema' : 'Literature'}</span>
  </div>
}
