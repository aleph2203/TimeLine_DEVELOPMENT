import { useEffect, useMemo, useState } from 'react'
import heroImage from './assets/dien-bien-phu.png'
import eventsAtlas from './assets/history-events-atlas.png'
import { api } from '../shared/api.js'
import type {
  AssignmentView,
  CausalityLinkView,
  HistoryEvent,
  QuizAnswerDetail,
  SafeUser,
  Submission,
} from '../shared/api.js'
import { useApiQuery, toMessage } from './lib/data'
import { useAuth } from './lib/auth'
import { paths, navigateTo, type StudentTab } from './lib/router'
import { curriculumBooks, curriculumLessonCount } from './curriculum'
import {
  Badge,
  Card,
  EmptyState,
  ErrorState,
  Field,
  Loading,
  PageHeader,
  btn,
  field,
  formatDate,
  formatDateTime,
  initials,
  primary,
  statusLabels,
  useToast,
} from './lib/ui'

const navItems: { id: StudentTab; label: string; icon: string }[] = [
  { id: 'dashboard', label: 'Tổng quan', icon: '▦' },
  { id: 'timeline', label: 'Trục thời gian', icon: '⌁' },
  { id: 'causality', label: 'Sơ đồ nhân quả', icon: '⌘' },
  { id: 'quiz', label: 'Quiz ôn tập', icon: '✓' },
  { id: 'assignment', label: 'Bài tự luận', icon: '▤' },
]

function AtlasImage({ position, title, className = '' }: { position: { x: number; y: number } | null; title: string; className?: string }) {
  if (!position) return <img src={heroImage} alt={title} className={`h-full w-full object-cover ${className}`} />
  return (
    <div
      role="img"
      aria-label={title}
      className={`bg-cover bg-no-repeat ${className}`}
      style={{ backgroundImage: `url(${eventsAtlas})`, backgroundSize: '300% 200%', backgroundPosition: `${position.x}% ${position.y}%` }}
    />
  )
}

function scopeOf(event: HistoryEvent) {
  return event.tag === 'Việt Nam' ? 'Lịch sử Việt Nam' : 'Lịch sử thế giới'
}

function greeting(name: string) {
  const hour = new Date().getHours()
  const part = hour < 11 ? 'Chào buổi sáng' : hour < 18 ? 'Chào buổi chiều' : 'Chào buổi tối'
  return `${part}, ${name.split(/\s+/).slice(-1)[0]}`
}

function statusTone(status: Submission['status'] | 'missing') {
  if (status === 'graded') return 'success' as const
  if (status === 'returned') return 'danger' as const
  if (status === 'submitted') return 'warning' as const
  return 'neutral' as const
}

/* ------------------------------- Dashboard ------------------------------- */

function Dashboard({ user }: { user: SafeUser }) {
  const assignments = useApiQuery(() => api.assignments.list(), [user.id])
  const quizResults = useApiQuery(() => api.quiz.results(), [user.id])
  const timelines = useApiQuery(() => api.timelines.list({ mine: true }), [user.id])
  const [bookId, setBookId] = useState('history-12')
  const book = curriculumBooks.find((item) => item.id === bookId) ?? curriculumBooks[2]

  const list = assignments.data ?? []
  const graded = list.filter((item) => item.mySubmission?.status === 'graded')
  const percent = list.length ? Math.round((graded.length / list.length) * 100) : 0
  const results = quizResults.data ?? []
  const bestScore = results.length ? Math.max(...results.map((item) => item.score)) : 0
  const current = list.find((item) => item.status === 'open' && (!item.mySubmission || item.mySubmission.status === 'returned'))
  const today = new Intl.DateTimeFormat('vi-VN', { weekday: 'long', day: '2-digit', month: 'long' }).format(new Date())

  const rows = list.map((item) => {
    const submission = item.mySubmission
    const progress = submission ? (submission.status === 'graded' ? 100 : 55) : 0
    return {
      id: item.id,
      title: item.title,
      group: `${item.className} · Hạn nộp ${formatDate(item.dueAt)}`,
      progress,
      time: `${item.daysLeft >= 0 ? `Còn ${item.daysLeft} ngày` : 'Đã quá hạn'}`,
      status: submission ? statusLabels[submission.status] : 'Chưa nộp',
      statusKind: submission ? submission.status : ('missing' as const),
      score: submission?.score != null ? `${submission.score}/${item.maxScore}` : '—',
    }
  })

  return (
    <>
      <PageHeader
        eyebrow={today}
        title={greeting(user.fullName)}
        description={`Tiếp tục hành trình khám phá lịch sử. Bạn đã hoàn thành ${percent}% bài tập của lớp.`}
      />
      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          [String(list.length), 'Bài tập được giao', 'Trong lớp hiện tại'],
          [results.length ? `${bestScore}/${results[0]?.total ?? 10}` : '—', 'Điểm quiz cao nhất', `${results.length} lượt làm bài`],
          [String(graded.length), 'Bài đã chấm', `Trên ${list.length} bài tập`],
          [String((timelines.data ?? []).length), 'Dòng thời gian của tôi', 'Bản nháp và đã công bố'],
        ].map(([value, label, meta], index) => (
          <Card key={label} className="p-5">
            <div className="flex items-start justify-between">
              <span className="font-serif text-3xl font-semibold text-[#18283d]">{value}</span>
              <span className={`h-2.5 w-2.5 rounded-full ${index === 2 ? 'bg-[#8f1f24]' : 'bg-[#c9a66b]'}`} />
            </div>
            <strong className="mt-3 block text-sm text-[#384454]">{label}</strong>
            <small className="mt-1 block text-[#8c877e]">{meta}</small>
          </Card>
        ))}
      </div>
      <div className="grid gap-6 xl:grid-cols-[1fr_320px]">
        <Card className="overflow-hidden p-0">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e8e2d8] p-6">
            <div><h2 className="font-serif text-2xl text-[#18283d]">Tiến trình học tập</h2><p className="mt-1 text-xs text-[#77736d]">Bài tập của lớp · Học kỳ II</p></div>
            <button onClick={() => navigateTo(paths.student('assignment'))} className="text-xs font-bold text-[#8f1f24]">Mở bài tập →</button>
          </div>
          {assignments.loading && <div className="p-6"><Loading /></div>}
          {assignments.error && <div className="p-6"><ErrorState message={assignments.error} onRetry={assignments.reload} /></div>}
          {!assignments.loading && !assignments.error && (
            <div className="overflow-x-auto">
              {rows.length ? (
                <table className="w-full min-w-[760px] text-left">
                  <thead className="bg-[#f2efe8] text-[10px] uppercase tracking-[.1em] text-[#77736d]">
                    <tr><th className="px-6 py-3">Nội dung bài học</th><th className="px-4 py-3">Tiến độ</th><th className="px-4 py-3">Hạn nộp</th><th className="px-4 py-3">Trạng thái</th><th className="px-4 py-3">Điểm</th></tr>
                  </thead>
                  <tbody className="divide-y divide-[#e8e2d8]">
                    {rows.map((row) => (
                      <tr key={row.id} className="text-sm">
                        <td className="px-6 py-5"><strong className="block text-[#384454]">{row.title}</strong><small className="mt-1 block text-[#8c877e]">{row.group}</small></td>
                        <td className="px-4 py-5"><div className="flex items-center gap-2"><div className="h-1.5 w-20 rounded-full bg-[#e8e2d8]"><div className="h-full rounded-full bg-[#8f1f24]" style={{ width: `${row.progress}%` }} /></div><span className="text-xs font-bold">{row.progress}%</span></div></td>
                        <td className="px-4 py-5 text-xs text-[#686d75]">{row.time}</td>
                        <td className="px-4 py-5"><Badge tone={statusTone(row.statusKind)}>{row.status}</Badge></td>
                        <td className="px-4 py-5 font-serif text-lg font-bold text-[#18283d]">{row.score}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <div className="p-6"><EmptyState title="Lớp chưa có bài tập" description="Khi giáo viên giao bài, danh sách sẽ xuất hiện tại đây." /></div>
              )}
            </div>
          )}
        </Card>
        <div className="space-y-6">
          <Card className="overflow-hidden p-0">
            <div className="relative h-40">
              <img src={heroImage} alt="" className="h-full w-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#192a40] to-transparent" />
              <span className="absolute bottom-4 left-4 text-xs font-bold text-white">{current ? 'Bài tập đang mở' : 'Bài học đang tiếp tục'}</span>
            </div>
            <div className="p-5">
              <span className="text-[10px] font-bold uppercase tracking-[.12em] text-[#8f1f24]">{current ? current.className : 'Lịch sử Việt Nam'}</span>
              <h3 className="mt-2 font-serif text-xl text-[#18283d]">{current ? current.title : 'Chiến thắng Điện Biên Phủ'}</h3>
              <button onClick={() => navigateTo(current ? paths.student('assignment') : paths.student('timeline'))} className="mt-4 w-full rounded-xl bg-[#8f1f24] py-3 text-xs font-bold text-white">
                {current ? 'Làm bài ngay' : 'Tiếp tục học'}
              </button>
            </div>
          </Card>
          <Card className="p-5">
            <h3 className="font-serif text-xl text-[#18283d]">Mục tiêu tuần</h3>
            <div className="mt-4 flex items-center gap-4">
              <div className="grid h-16 w-16 place-items-center rounded-full border-[5px] border-[#8f1f24] font-serif text-lg font-bold">{percent}%</div>
              <p className="text-xs leading-5 text-[#686d75]">Đã hoàn thành {graded.length}/{list.length} bài tập<br />được chấm trong tuần.</p>
            </div>
          </Card>
        </div>
      </div>
      <Card className="mt-6 overflow-hidden p-0">
        <div className="flex flex-col justify-between gap-5 border-b border-[#e8e2d8] p-6 md:flex-row md:items-end">
          <div><span className="section-kicker">Giáo trình Lịch sử THPT</span><h2 className="font-serif text-3xl text-[#18283d]">3 quyển · {curriculumLessonCount} bài học trọng tâm</h2><p className="mt-2 text-sm text-[#686d75]">Học theo cấu trúc từng quyển, chương và bài của chương trình lớp 10–12.</p></div>
          <div className="flex flex-wrap gap-2">{curriculumBooks.map((item) => <button key={item.id} onClick={() => setBookId(item.id)} className={`rounded-xl border px-4 py-2 text-xs font-bold ${bookId === item.id ? 'border-[#8f1f24] bg-[#8f1f24] text-white' : 'border-[#ddd4c7] bg-white text-[#384454]'}`}>Quyển {item.grade - 9} · Lớp {item.grade}</button>)}</div>
        </div>
        <div className="grid gap-5 p-6 lg:grid-cols-3">
          {book.chapters.map((chapter, chapterIndex) => (
            <article key={chapter.id} className="rounded-2xl border border-[#ddd4c7] bg-[#fbfaf6] p-5">
              <div className="flex items-start justify-between gap-3"><span className="grid h-9 w-9 place-items-center rounded-lg bg-[#192a40] font-serif text-white">{chapterIndex + 1}</span><span className="rounded-full bg-[#f2efe8] px-3 py-1 text-[10px] font-bold text-[#8f1f24]">{chapter.lessons.length} bài</span></div>
              <h3 className="mt-4 font-serif text-xl text-[#18283d]">{chapter.title}</h3>
              <p className="mt-2 min-h-10 text-xs leading-5 text-[#686d75]">{chapter.theme}</p>
              <ol className="mt-4 space-y-2">
                {chapter.lessons.map((lesson, lessonIndex) => (
                  <li key={lesson.id}>
                    <button onClick={() => navigateTo(paths.student(lessonIndex === 0 ? 'timeline' : 'quiz'))} className="flex min-h-12 w-full items-center gap-3 rounded-xl border border-transparent px-2 text-left hover:border-[#ddd4c7] hover:bg-white">
                      <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-full text-[10px] font-bold ${book.grade === 12 && lesson.number <= 5 ? 'bg-[#8f1f24] text-white' : 'bg-[#e8e2d8] text-[#686d75]'}`}>{lesson.number}</span>
                      <span className="text-xs font-semibold leading-5 text-[#384454]">{lesson.title}</span>
                    </button>
                  </li>
                ))}
              </ol>
            </article>
          ))}
        </div>
      </Card>
    </>
  )
}

/* ------------------------------- Timeline ------------------------------- */

function Timeline() {
  const events = useApiQuery(() => api.events.list(), [])
  const [tag, setTag] = useState<'all' | 'Việt Nam' | 'Thế giới'>('all')
  const [activeId, setActiveId] = useState('e-06')
  const list = (events.data ?? []).filter((item) => tag === 'all' || item.tag === tag)
  const event = list.find((item) => item.id === activeId) ?? list[0]

  return (
    <>
      <PageHeader eyebrow="Học theo dòng chảy thời gian" title="Trục thời gian lịch sử" description="Di chuyển qua các mốc để nhận ra tính tuần tự, khoảng cách và bước chuyển giữa lịch sử Việt Nam với thế giới.">
        <div className="flex rounded-xl border border-[#ddd4c7] bg-white p-1 text-xs font-bold">
          {(['all', 'Việt Nam', 'Thế giới'] as const).map((item) => (
            <button key={item} onClick={() => setTag(item)} className={`rounded-lg px-4 py-2 ${tag === item ? 'bg-[#192a40] text-white' : 'text-[#686d75]'}`}>{item === 'all' ? 'Tất cả' : item}</button>
          ))}
        </div>
      </PageHeader>
      <Card className="overflow-hidden p-5 sm:p-8">
        {events.loading && <Loading />}
        {events.error && <ErrorState message={events.error} onRetry={events.reload} />}
        {!events.loading && !events.error && event && (
          <>
            <div className="mb-8 flex gap-2 overflow-x-auto pb-4">
              {list.map((item) => (
                <button key={item.id} onMouseEnter={() => setActiveId(item.id)} onFocus={() => setActiveId(item.id)} onClick={() => setActiveId(item.id)} className="group min-w-[150px] flex-1">
                  <div className={`mb-3 h-1 rounded-full ${event.id === item.id ? 'bg-[#8f1f24]' : 'bg-[#d9d1c5]'}`} />
                  <strong className={`font-serif text-xl ${event.id === item.id ? 'text-[#8f1f24]' : 'text-[#18283d]'}`}>{item.year}</strong>
                  <span className="mt-1 block text-[10px] leading-4 text-[#77736d]">{item.title}</span>
                </button>
              ))}
            </div>
            <div className="grid overflow-hidden rounded-2xl bg-[#192a40] md:grid-cols-[1.1fr_.9fr]">
              <div className="relative min-h-[390px]">
                <AtlasImage position={event.atlasPosition} title={event.title} className="absolute inset-0 h-full w-full" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#111c2d]/70 to-transparent" />
                <span className="absolute left-6 top-6 rounded-full bg-white/90 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-[#8f1f24]">{scopeOf(event)} · {event.year}</span>
              </div>
              <div className="flex flex-col justify-center p-8 text-white sm:p-10">
                <span className="text-xs font-bold uppercase tracking-[.15em] text-[#d8b590]">Mốc đang khám phá</span>
                <h2 className="mt-3 font-serif text-4xl leading-tight">{event.title}</h2>
                <div className="my-6 h-px bg-white/15" />
                <p className="text-sm leading-7 text-white/70">{event.summary}</p>
                <button onClick={() => navigateTo(paths.event(event.id))} className="mt-7 flex w-fit items-center gap-3 rounded-xl bg-[#8f1f24] px-5 py-3 text-xs font-bold">Xem chi tiết sự kiện <span aria-hidden="true">→</span></button>
              </div>
            </div>
          </>
        )}
        {!events.loading && !events.error && !event && <EmptyState title="Chưa có sự kiện" description="Bộ lọc hiện tại không có dữ liệu. Hãy chọn mạch kiến thức khác." />}
        <div className="mt-5 flex items-center justify-between text-[10px] text-[#8c877e]"><span>← Cận đại</span><span className="font-bold uppercase tracking-[.15em]">Chọn mốc để khám phá</span><span>Hiện đại →</span></div>
      </Card>
    </>
  )
}

/* ------------------------------- Causality ------------------------------- */

const relationLabels: Record<string, string> = {
  'lan-truyen': 'Lan truyền',
  'anh-huong': 'Ảnh hưởng',
  'nguyen-nhan': 'Nguyên nhân',
  'ke-tiep': 'Kế tiếp',
  'boi-canh': 'Bối cảnh',
}

function Causality() {
  const links = useApiQuery(() => api.causality.list(), [])
  const [zoom, setZoom] = useState(1)
  const [tracing, setTracing] = useState(false)
  const nodes = useMemo(() => {
    const map = new Map<string, HistoryEvent>()
    for (const link of links.data ?? []) {
      if (link.from) map.set(link.from.id, link.from)
      if (link.to) map.set(link.to.id, link.to)
    }
    return [...map.values()].sort((a, b) => a.year - b.year).slice(0, 8)
  }, [links.data])

  return (
    <>
      <PageHeader eyebrow="Hiểu bản chất, không học thuộc" title="Sơ đồ nhân quả" description="Theo dõi chuỗi nguyên nhân → diễn biến → kết quả để hiểu vì sao các sự kiện lịch sử liên kết với nhau.">
        <div className="flex gap-2">
          <button onClick={() => setTracing(!tracing)} className={`rounded-xl px-4 py-2.5 text-xs font-bold ${tracing ? 'bg-[#8f1f24] text-white' : 'border border-[#ddd4c7] bg-white text-[#18283d]'}`}>{tracing ? 'Đang truy vết chuỗi' : 'Truy vết chuỗi'}</button>
          <div className="flex overflow-hidden rounded-xl border border-[#ddd4c7] bg-white">
            <button onClick={() => setZoom(Math.max(0.8, Math.round((zoom - 0.1) * 10) / 10))} className="min-h-11 px-3 text-lg" aria-label="Thu nhỏ">−</button>
            <span className="grid min-w-14 place-items-center border-x border-[#ddd4c7] text-[10px] font-bold">{Math.round(zoom * 100)}%</span>
            <button onClick={() => setZoom(Math.min(1.2, Math.round((zoom + 0.1) * 10) / 10))} className="min-h-11 px-3 text-lg" aria-label="Phóng to">+</button>
          </div>
        </div>
      </PageHeader>
      {links.loading && <Loading />}
      {links.error && <ErrorState message={links.error} onRetry={links.reload} />}
      {!links.loading && !links.error && (
        <>
          <Card className="overflow-auto bg-[#f2efe8] p-4">
            <div className="origin-top-left transition-transform" style={{ transform: `scale(${zoom})` }}>
              {nodes.length ? (
                <div className="grid gap-4 md:grid-cols-3">
                  {nodes.map((node, index) => (
                    <div key={node.id} className={`rounded-2xl border bg-white p-5 shadow-[0_12px_28px_rgba(43,47,48,.08)] ${tracing ? 'border-[#8f1f24]' : 'border-[#ddd4c7]'}`}>
                      <div className="flex items-center justify-between">
                        <span className="grid h-8 w-8 place-items-center rounded-lg bg-[#192a40] text-[10px] font-bold text-white">{String(index + 1).padStart(2, '0')}</span>
                        <span className="rounded-full bg-[#f2efe8] px-2 py-1 text-[9px] font-bold uppercase text-[#8f1f24]">{node.year}</span>
                      </div>
                      <h3 className="mt-4 font-serif text-xl text-[#18283d]">{node.title}</h3>
                      <p className="mt-2 text-xs leading-5 text-[#686d75]">{node.summary}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <EmptyState title="Chưa có liên kết nhân quả" description="Giáo viên sẽ bổ sung các chuỗi liên kết giữa sự kiện." />
              )}
            </div>
          </Card>
          <Card className="mt-6">
            <h2 className="font-serif text-2xl text-[#18283d]">Giải thích các mối liên hệ</h2>
            <div className="mt-4 space-y-3">
              {(links.data ?? []).map((link: CausalityLinkView) => (
                <div key={link.id} className="rounded-xl border border-[#ddd4c7] p-4">
                  <div className="flex flex-wrap items-center gap-2 text-sm font-semibold text-[#384454]">
                    <span className="font-serif font-bold text-[#8f1f24]">{link.from?.year}</span>
                    <span>{link.from?.title}</span>
                    <span aria-hidden="true" className="text-[#8f1f24]">⟶</span>
                    <span className="font-serif font-bold text-[#8f1f24]">{link.to?.year}</span>
                    <span>{link.to?.title}</span>
                    <Badge tone="info">{relationLabels[link.relation] ?? link.relation}</Badge>
                  </div>
                  <p className="mt-2 text-xs leading-6 text-[#686d75]">{link.explanation}</p>
                </div>
              ))}
            </div>
          </Card>
        </>
      )}
      <p className="mt-4 text-center text-xs text-[#8c877e]">Dùng nút +/− để phóng to, thu nhỏ sơ đồ.</p>
    </>
  )
}

/* ------------------------------- Quiz ------------------------------- */

interface QuizQuestionView {
  id: string
  question: string
  options: string[]
  explanation?: string
}

interface QuizOutcome {
  score: number
  total: number
  passed: boolean
  passScore: number
  details: QuizAnswerDetail[]
}

function Quiz({ user }: { user: SafeUser }) {
  const toast = useToast()
  const questions = useApiQuery(() => api.quiz.getQuestions() as Promise<QuizQuestionView[]>, [user.id])
  const history = useApiQuery(() => api.quiz.results(), [user.id])
  const [index, setIndex] = useState(0)
  const [answers, setAnswers] = useState<Record<number, number>>({})
  const [startedAt] = useState(() => Date.now())
  const [submitting, setSubmitting] = useState(false)
  const [outcome, setOutcome] = useState<QuizOutcome | null>(null)

  const list = questions.data ?? []
  const attempts = history.data ?? []
  const maxAttempts = 3
  const remaining = Math.max(0, maxAttempts - attempts.length)
  const answeredCount = Object.keys(answers).length
  const current = list[index]
  const locked = remaining === 0 && !outcome

  const choose = (option: number) => {
    if (outcome) return
    setAnswers((current) => ({ ...current, [index]: option }))
  }

  const submit = async () => {
    if (answeredCount < list.length) {
      toast.push(`Bạn còn ${list.length - answeredCount} câu chưa trả lời.`, 'error')
      return
    }
    setSubmitting(true)
    try {
      const payload = list.map((_, position) => answers[position] ?? -1)
      const result = await api.quiz.submit({ answers: payload, durationSec: Math.round((Date.now() - startedAt) / 1000) })
      setOutcome({ score: result.result.score, total: result.result.total, passed: result.passed, passScore: result.passScore, details: result.details })
      history.reload()
      toast.push(`Đã nộp bài: ${result.result.score}/${result.result.total} điểm.`, result.passed ? 'success' : 'info')
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } catch (err) {
      toast.push(toMessage(err), 'error')
    } finally {
      setSubmitting(false)
    }
  }

  const restart = () => {
    setAnswers({})
    setIndex(0)
    setOutcome(null)
  }

  return (
    <>
      <PageHeader eyebrow="Ôn tập trắc nghiệm" title="Quiz ôn tập" description="Hoàn thành 10 câu hỏi và đạt tối thiểu 7/10 để mở khóa bài học tiếp theo.">
        <div className="rounded-xl border border-[#ddd4c7] bg-white px-4 py-3 text-xs"><span className="text-[#77736d]">Lượt làm</span><strong className="ml-3 text-[#8f1f24]">{attempts.length} / {maxAttempts}</strong></div>
      </PageHeader>
      {questions.loading && <Loading />}
      {questions.error && <ErrorState message={questions.error} onRetry={questions.reload} />}
      {!questions.loading && !questions.error && (
        <div className="grid gap-6 lg:grid-cols-[1fr_290px]">
          <Card className="p-6 sm:p-9">
            {outcome ? (
              <div>
                <span className="section-kicker">Kết quả bài làm</span>
                <h2 className="font-serif text-4xl text-[#18283d]">{outcome.score}/{outcome.total} điểm</h2>
                <p className={`mt-2 text-sm font-semibold ${outcome.passed ? 'text-emerald-700' : 'text-[#8f1f24]'}`}>
                  {outcome.passed ? `Đạt yêu cầu (tối thiểu ${outcome.passScore} điểm).` : `Chưa đạt yêu cầu ${outcome.passScore} điểm. Hãy ôn lại và thử lần tiếp theo.`}
                </p>
                <div className="mt-6 space-y-4">
                  {list.map((question, position) => {
                    const detail = outcome.details.find((item) => item.id === question.id)
                    return (
                      <div key={question.id} className={`rounded-xl border p-4 ${detail?.correct ? 'border-emerald-200 bg-emerald-50' : 'border-red-200 bg-red-50'}`}>
                        <div className="flex items-start justify-between gap-3">
                          <strong className="text-sm text-[#18283d]">Câu {position + 1}. {question.question}</strong>
                          <Badge tone={detail?.correct ? 'success' : 'danger'}>{detail?.correct ? 'Đúng' : 'Sai'}</Badge>
                        </div>
                        <p className="mt-2 text-xs text-[#686d75]">Đáp án đúng: <strong>{detail != null ? question.options[detail.correctIndex] : '—'}</strong></p>
                        {detail?.picked != null && detail.picked >= 0 && <p className="mt-1 text-xs text-[#8c877e]">Bạn chọn: {question.options[detail.picked]}</p>}
                        <p className="mt-2 text-xs leading-5 text-[#686d75]">{detail?.explanation}</p>
                      </div>
                    )
                  })}
                </div>
                <div className="mt-7 flex flex-wrap gap-2">
                  <button className={primary} onClick={restart} disabled={remaining === 0}>{remaining === 0 ? 'Đã hết lượt làm bài' : 'Làm lại từ đầu'}</button>
                  <button className={btn} onClick={() => navigateTo(paths.student('dashboard'))}>Về tổng quan</button>
                </div>
              </div>
            ) : locked ? (
              <EmptyState
                title="Bạn đã dùng hết lượt làm bài"
                description={`Số lượt tối đa là ${maxAttempts}. Kết quả cao nhất của bạn: ${attempts.length ? Math.max(...attempts.map((item) => item.score)) : 0}/${list.length}.`}
                action={<button className={primary} onClick={() => navigateTo(paths.student('assignment'))}>Làm bài tự luận</button>}
              />
            ) : current ? (
              <>
                <div className="flex items-center justify-between"><span className="text-xs font-bold uppercase tracking-[.14em] text-[#8f1f24]">Câu {index + 1} / {list.length}</span><span className="text-xs text-[#77736d]">1 điểm</span></div>
                <div className="mt-4 h-1.5 rounded-full bg-[#e8e2d8]"><div className="h-full rounded-full bg-[#8f1f24] transition-all" style={{ width: `${((index + 1) / list.length) * 100}%` }} /></div>
                <h2 className="mt-8 font-serif text-2xl leading-snug text-[#18283d] sm:text-3xl">{current.question}</h2>
                <div className="mt-7 space-y-3">
                  {current.options.map((option, optionIndex) => (
                    <button key={option} onClick={() => choose(optionIndex)} className={`flex w-full items-center gap-4 rounded-xl border p-4 text-left text-sm transition ${answers[index] === optionIndex ? 'border-[#8f1f24] bg-[#fff7f3] text-[#8f1f24]' : 'border-[#ddd4c7] bg-white text-[#384454] hover:border-[#8f1f24]'}`}>
                      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-current font-serif font-bold">{String.fromCharCode(65 + optionIndex)}</span>{option}
                    </button>
                  ))}
                </div>
                <div className="mt-8 flex justify-between gap-3">
                  <button disabled={index === 0} onClick={() => setIndex(index - 1)} className={`${btn} disabled:opacity-30`}>← Câu trước</button>
                  {index < list.length - 1 ? (
                    <button onClick={() => setIndex(index + 1)} className={primary}>Câu tiếp theo →</button>
                  ) : (
                    <button onClick={submit} disabled={submitting || answeredCount < list.length} className={primary}>{submitting ? 'Đang nộp...' : `Nộp bài (${answeredCount}/${list.length})`}</button>
                  )}
                </div>
              </>
            ) : (
              <EmptyState title="Chưa có câu hỏi" description="Ngân hàng câu hỏi đang được cập nhật." />
            )}
          </Card>
          <div className="space-y-5">
            <Card className="p-5">
              <h3 className="font-serif text-xl text-[#18283d]">Điều kiện hoàn thành</h3>
              <div className="mt-4 space-y-3 text-xs text-[#686d75]">
                <div className="flex justify-between"><span>Điểm yêu cầu</span><strong className="text-[#18283d]">7/{list.length || 10}</strong></div>
                <div className="flex justify-between"><span>Số lượt còn lại</span><strong className="text-[#18283d]">{remaining} lượt</strong></div>
                <div className="flex justify-between"><span>Thời gian</span><strong className="text-[#18283d]">Không giới hạn</strong></div>
                <div className="flex justify-between"><span>Đã trả lời</span><strong className="text-[#18283d]">{answeredCount}/{list.length}</strong></div>
              </div>
            </Card>
            <Card className="p-5">
              <h3 className="font-serif text-xl text-[#18283d]">Lịch sử làm bài</h3>
              <div className="mt-4 space-y-2">
                {attempts.map((item) => (
                  <div key={item.id} className="flex items-center justify-between rounded-lg bg-[#f2efe8] px-3 py-2 text-xs">
                    <span className="text-[#686d75]">{formatDateTime(item.submittedAt)}</span>
                    <strong className="text-[#18283d]">{item.score}/{item.total}</strong>
                  </div>
                ))}
                {!attempts.length && <p className="text-xs text-[#8c877e]">Chưa có lượt làm bài nào.</p>}
              </div>
            </Card>
            <Card className="border-amber-200 bg-amber-50 p-5">
              <span className="text-xs font-bold text-amber-800">Mẹo ôn tập</span>
              <p className="mt-2 text-xs leading-5 text-amber-700">Đọc lại sơ đồ nhân quả và trục thời gian trước khi làm bài để ghi nhớ mối liên hệ giữa các mốc.</p>
            </Card>
          </div>
        </div>
      )}
    </>
  )
}

/* ------------------------------- Assignment ------------------------------- */

function AssignmentPage({ user }: { user: SafeUser }) {
  const toast = useToast()
  const assignments = useApiQuery(() => api.assignments.list(), [user.id])
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [content, setContent] = useState('')
  const [fileName, setFileName] = useState('')
  const [saving, setSaving] = useState(false)

  const list: AssignmentView[] = assignments.data ?? []
  const selected = list.find((item) => item.id === selectedId) ?? list[0]
  const submission = selected?.mySubmission

  useEffect(() => {
    setContent(submission?.content ?? '')
    setFileName(submission?.fileName ?? '')
  }, [selected?.id, submission?.content, submission?.fileName])

  const submit = async () => {
    if (!selected) return
    if (content.trim().length < 20) return toast.push('Bài làm cần tối thiểu 20 ký tự.', 'error')
    setSaving(true)
    try {
      await api.submissions.create({ assignmentId: selected.id, content, fileName: fileName || null })
      toast.push('Đã nộp bài thành công.', 'success')
      assignments.reload()
    } catch (err) {
      toast.push(toMessage(err), 'error')
    } finally {
      setSaving(false)
    }
  }

  return (
    <>
      <PageHeader eyebrow="Bài tự luận" title="Bài tập của lớp" description="Chọn bài tập, đọc đề và nộp bài. Điểm cùng nhận xét của giáo viên sẽ hiển thị ngay tại đây.">
        {selected && (
          <div className="rounded-xl bg-[#8f1f24] px-5 py-3 text-white">
            <small className="block text-[9px] uppercase tracking-wider text-white/65">Hạn nộp</small>
            <strong className="text-sm">{formatDateTime(selected.dueAt)}</strong>
          </div>
        )}
      </PageHeader>
      {assignments.loading && <Loading />}
      {assignments.error && <ErrorState message={assignments.error} onRetry={assignments.reload} />}
      {!assignments.loading && !assignments.error && (
        list.length ? (
          <div className="grid gap-6 lg:grid-cols-[300px_1fr]">
            <Card className="h-fit p-4">
              <h2 className="px-2 font-serif text-xl text-[#18283d]">Danh sách bài tập</h2>
              <div className="mt-3 space-y-2">
                {list.map((item) => (
                  <button key={item.id} onClick={() => setSelectedId(item.id)} className={`w-full rounded-xl border p-3 text-left transition ${selected?.id === item.id ? 'border-[#8f1f24] bg-[#f2efe8]' : 'border-[#ddd4c7] bg-white hover:border-[#8f1f24]'}`}>
                    <span className="flex items-center justify-between gap-2 text-[10px] font-bold uppercase text-[#8f1f24]"><span>{item.className}</span><span>{item.status === 'open' ? `${Math.max(0, item.daysLeft)} ngày` : 'Đã đóng'}</span></span>
                    <strong className="mt-2 block text-sm text-[#18283d]">{item.title}</strong>
                    <span className="mt-2 block">{item.mySubmission ? <Badge tone={statusTone(item.mySubmission.status)}>{statusLabels[item.mySubmission.status]}</Badge> : <Badge>Chưa nộp</Badge>}</span>
                  </button>
                ))}
              </div>
            </Card>
            {selected && (
              <div className="grid gap-6 xl:grid-cols-[1fr_300px]">
                <div className="space-y-6">
                  <Card className="p-6 sm:p-8">
                    <span className="section-kicker">Đề bài · {selected.className}</span>
                    <h2 className="font-serif text-2xl leading-snug text-[#18283d]">{selected.title}</h2>
                    <p className="mt-4 whitespace-pre-line text-sm leading-7 text-[#686d75]">{selected.description}</p>
                    <div className="mt-5 flex flex-wrap gap-2">
                      <Badge tone={selected.status === 'open' ? 'success' : 'neutral'}>{selected.status === 'open' ? 'Đang nhận bài' : 'Đã đóng'}</Badge>
                      <Badge tone="info">Tối đa {selected.maxScore} điểm</Badge>
                      <Badge tone={selected.isPastDue ? 'danger' : 'warning'}>{selected.isPastDue ? 'Đã quá hạn' : `Còn ${selected.daysLeft} ngày`}</Badge>
                    </div>
                  </Card>
                  <Card className="p-6 sm:p-8">
                    <div className="flex items-center justify-between">
                      <label htmlFor="essay" className="text-sm font-bold text-[#18283d]">Bài làm của bạn</label>
                      <span className="text-[10px] text-[#8c877e]">{content.length} / 5.000 ký tự</span>
                    </div>
                    <textarea
                      id="essay"
                      rows={12}
                      className="mt-4 w-full resize-y rounded-xl border border-[#ddd4c7] bg-[#fbfaf6] p-5 text-sm leading-7 outline-none focus:border-[#8f1f24]"
                      placeholder="Bắt đầu viết bài tự luận tại đây..."
                      value={content}
                      onChange={(e) => setContent(e.target.value)}
                      disabled={selected.status !== 'open' || submission?.status === 'graded'}
                    />
                    <div className="mt-4">
                      <Field label="Tên tệp đính kèm (mô phỏng)"><input className={field} value={fileName} onChange={(e) => setFileName(e.target.value)} placeholder="Vi-du: bai-lam.pdf" disabled={selected.status !== 'open' || submission?.status === 'graded'} /></Field>
                    </div>
                    <div className="mt-5 flex flex-wrap items-center gap-3">
                      <button
                        className={primary}
                        onClick={submit}
                        disabled={saving || selected.status !== 'open' || submission?.status === 'graded'}
                      >
                        {saving ? 'Đang nộp...' : submission ? (submission.status === 'graded' ? 'Bài đã được chấm' : 'Cập nhật bài nộp') : 'Nộp bài ngay'}
                      </button>
                      {submission?.status === 'returned' && <span className="text-xs font-semibold text-[#8f1f24]">Giáo viên yêu cầu nộp lại bài.</span>}
                      {selected.status !== 'open' && <span className="text-xs font-semibold text-[#8c877e]">Bài tập đã đóng nhận bài.</span>}
                    </div>
                  </Card>
                </div>
                <aside className="space-y-5">
                  <Card className="p-6">
                    <h3 className="font-serif text-xl text-[#18283d]">Trạng thái bài nộp</h3>
                    <div className="mt-5 space-y-4 text-xs">
                      <div className="flex justify-between"><span className="text-[#77736d]">Trạng thái</span><strong className={submission ? 'text-[#18283d]' : 'text-amber-700'}>{submission ? statusLabels[submission.status] : 'Chưa nộp'}</strong></div>
                      <div className="flex justify-between"><span className="text-[#77736d]">Thời gian nộp</span><strong className="text-right text-[#18283d]">{formatDateTime(submission?.submittedAt ?? null)}</strong></div>
                      <div className="flex justify-between"><span className="text-[#77736d]">Tệp đính kèm</span><strong className="max-w-[150px] truncate text-right text-[#18283d]">{submission?.fileName ?? '—'}</strong></div>
                      <div className="flex justify-between"><span className="text-[#77736d]">Điểm</span><strong className="text-[#18283d]">{submission?.score != null ? `${submission.score}/${selected.maxScore}` : 'Chưa chấm'}</strong></div>
                    </div>
                  </Card>
                  <Card className="p-6">
                    <h3 className="font-serif text-xl text-[#18283d]">Điểm & phản hồi</h3>
                    {submission?.score != null ? (
                      <>
                        <div className="mt-5 rounded-xl bg-[#f2efe8] p-5 text-center"><span className="font-serif text-4xl text-[#8f1f24]">{submission.score}</span><span className="text-sm text-[#77736d]">/{selected.maxScore}</span></div>
                        <p className="mt-4 text-xs leading-5 text-[#686d75]">{submission.feedback || 'Giáo viên chưa để lại nhận xét.'}</p>
                        <p className="mt-3 text-[10px] text-[#8c877e]">Chấm lúc {formatDateTime(submission.gradedAt)}</p>
                      </>
                    ) : (
                      <div className="mt-5 rounded-xl bg-[#f2efe8] p-5 text-center"><span className="font-serif text-4xl text-[#a9a39a]">—</span><p className="mt-2 text-xs text-[#77736d]">Giáo viên chưa chấm bài</p></div>
                    )}
                  </Card>
                </aside>
              </div>
            )}
          </div>
        ) : (
          <EmptyState title="Chưa có bài tập" description="Lớp của bạn chưa được giao bài tập nào." />
        )
      )}
    </>
  )
}

/* ------------------------------- Shell ------------------------------- */

export default function StudentArea({ user, tab, dark, toggleTheme }: { user: SafeUser; tab: StudentTab; dark: boolean; toggleTheme: () => void }) {
  const { logout } = useAuth()
  return (
    <div className="min-h-screen bg-[#f2efe8]">
      <header className="sticky top-0 z-50 border-b border-[#e7e1d6] bg-[#fbfaf6]/95 backdrop-blur-md">
        <div className="mx-auto flex h-[74px] max-w-[1500px] items-center justify-between gap-3 px-5 sm:px-8">
          <button onClick={() => navigateTo(paths.student('dashboard'))} className="flex min-h-11 items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#8f1f24] font-serif text-lg font-bold text-white">S</span>
            <span className="text-left"><strong className="block font-serif text-lg leading-none text-[#18283d]">Lịch Sử</strong><small className="text-[9px] font-bold uppercase tracking-widest text-[#8b8275]">Không gian học sinh</small></span>
          </button>
          <div className="flex items-center gap-3">
            <div className="hidden text-right sm:block"><strong className="block text-xs text-[#18283d]">{user.fullName}</strong><small className="text-[9px] text-[#8c877e]">Học sinh</small></div>
            <span className="grid h-10 w-10 place-items-center rounded-full bg-[#192a40] text-xs font-bold text-white">{initials(user.fullName)}</span>
            <button onClick={toggleTheme} title={dark ? 'Giao diện sáng' : 'Giao diện tối'} aria-label="Chuyển giao diện" className="grid h-10 w-10 place-items-center rounded-xl border border-[#ddd4c7] bg-white text-[#18283d]">{dark ? '☀' : '☾'}</button>
            <button onClick={() => navigateTo(paths.home)} title="Trở về trang khách" aria-label="Trở về trang khách" className="grid h-10 w-10 place-items-center rounded-xl border border-[#ddd4c7] bg-white text-[#18283d]">↗</button>
            <button onClick={async () => { await logout(); navigateTo(paths.home) }} title="Đăng xuất" aria-label="Đăng xuất" className="grid h-10 w-10 place-items-center rounded-xl border border-[#ddd4c7] bg-white text-[#18283d]">⎋</button>
          </div>
        </div>
        <nav aria-label="Màn hình học sinh" className="mx-auto flex max-w-[1500px] gap-1 overflow-x-auto px-5 sm:px-8">
          {navItems.map((item) => (
            <button key={item.id} onClick={() => navigateTo(paths.student(item.id))} aria-current={tab === item.id ? 'page' : undefined} className={`flex min-h-12 min-w-fit items-center gap-2 border-b-2 px-4 text-xs font-bold transition ${tab === item.id ? 'border-[#8f1f24] text-[#8f1f24]' : 'border-transparent text-[#686d75] hover:text-[#18283d]'}`}>
              <span aria-hidden="true">{item.icon}</span>{item.label}
            </button>
          ))}
        </nav>
      </header>
      <main className="mx-auto max-w-[1500px] px-5 py-10 sm:px-8">
        {tab === 'dashboard' && <Dashboard user={user} />}
        {tab === 'timeline' && <Timeline />}
        {tab === 'causality' && <Causality />}
        {tab === 'quiz' && <Quiz user={user} />}
        {tab === 'assignment' && <AssignmentPage user={user} />}
      </main>
    </div>
  )
}
