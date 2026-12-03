import { useEffect, useMemo, useState } from 'react'
import { api } from '../shared/api.js'
import type {
  AssignmentView,
  CausalityLinkView,
  ClassRoomView,
  HistoryEvent,
  Period,
  SafeUser,
  SubmissionView,
  TimelineView,
} from '../shared/api.js'
import { useApiQuery, toMessage } from './lib/data'
import { useAuth } from './lib/auth'
import { paths, navigateTo, type TeacherTab } from './lib/router'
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

const tabs: { id: TeacherTab; label: string; icon: string }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: '▦' },
  { id: 'events', label: 'Quản lý sự kiện', icon: '▤' },
  { id: 'timeline', label: 'Dựng trục thời gian', icon: '↔' },
  { id: 'causality', label: 'Dựng sơ đồ nhân quả', icon: '⑂' },
  { id: 'assignments', label: 'Giao & chấm bài', icon: '✓' },
]

function toLocalInput(value: string | number | Date): string {
  const date = new Date(value)
  const pad = (part: number) => String(part).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`
}

function defaultDeadline(): string {
  return toLocalInput(Date.now() + 7 * 86400000)
}

const relationOptions = [
  { value: 'nguyen-nhan', label: 'Nguyên nhân' },
  { value: 'anh-huong', label: 'Ảnh hưởng' },
  { value: 'ke-tiep', label: 'Kế tiếp' },
  { value: 'lan-truyen', label: 'Lan truyền' },
  { value: 'boi-canh', label: 'Bối cảnh' },
]

/* ------------------------------- Dashboard ------------------------------- */

function TeacherDashboard({ user }: { user: SafeUser }) {
  const classes = useApiQuery(() => api.classes.list(), [user.id])
  const students = useApiQuery(() => api.users.list({ role: 'student' }), [user.id])
  const results = useApiQuery(() => api.quiz.results(), [user.id])
  const submissions = useApiQuery(() => api.submissions.list(), [user.id])
  const assignments = useApiQuery(() => api.assignments.list(), [user.id])
  const [classFilter, setClassFilter] = useState('all')

  const classRooms = (classes.data ?? []) as ClassRoomView[]
  const visibleStudents = (students.data ?? []).filter((student) => classFilter === 'all' || student.classId === classFilter)
  const list = assignments.data ?? []
  const submissionList = submissions.data ?? []
  const resultList = results.data ?? []

  const rows = visibleStudents.map((student) => {
    const studentSubs = submissionList.filter((item) => item.studentId === student.id)
    const graded = studentSubs.filter((item) => item.status === 'graded')
    const progress = list.length ? Math.round((studentSubs.length / list.length) * 100) : 0
    const quizScores = resultList.filter((item) => item.userId === student.id)
    const avgQuiz = quizScores.length ? quizScores.reduce((sum, item) => sum + item.score, 0) / quizScores.length : 0
    return { student, progress, avgQuiz, submissionCount: studentSubs.length, gradedCount: graded.length }
  })

  const averageProgress = rows.length ? Math.round(rows.reduce((sum, row) => sum + row.progress, 0) / rows.length) : 0
  const averageQuiz = rows.filter((row) => row.avgQuiz > 0).length
    ? (rows.filter((row) => row.avgQuiz > 0).reduce((sum, row) => sum + row.avgQuiz, 0) / rows.filter((row) => row.avgQuiz > 0).length).toFixed(1)
    : '—'
  const needHelp = rows.filter((row) => row.progress < 60).length
  const pending = submissionList.filter((item) => item.status === 'submitted').length

  return (
    <>
      <div className="mb-6 flex flex-wrap gap-2">
        <button onClick={() => setClassFilter('all')} className={classFilter === 'all' ? primary : btn}>Tất cả lớp</button>
        {classRooms.map((clazz) => (
          <button key={clazz.id} onClick={() => setClassFilter(clazz.id)} className={classFilter === clazz.id ? primary : btn}>Lớp {clazz.name}</button>
        ))}
      </div>
      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          [String(visibleStudents.length), 'Học sinh đang theo dõi'],
          [`${averageProgress}%`, 'Tiến độ nộp bài trung bình'],
          [String(averageQuiz), 'Điểm quiz trung bình'],
          [String(needHelp), 'Học sinh cần hỗ trợ'],
        ].map(([value, label]) => (
          <Card key={label}><p className="text-[#686d75]">{label}</p><strong className="mt-4 block font-serif text-4xl">{value}</strong><div className="mt-4 h-1 w-12 rounded-full bg-[#8f1f24]" /></Card>
        ))}
      </div>
      <div className="grid gap-6 xl:grid-cols-[1fr_320px]">
        <Card>
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-serif text-2xl">Tiến trình {classFilter === 'all' ? 'tất cả học sinh' : `lớp ${classRooms.find((item) => item.id === classFilter)?.name ?? ''}`}</h2>
            <span className="text-[#686d75]">{pending} bài chờ chấm</span>
          </div>
          {students.loading && <Loading />}
          {(students.error || submissions.error) && <ErrorState message={students.error ?? submissions.error ?? ''} onRetry={students.reload} />}
          {!students.loading && !students.error && (
            <div className="overflow-x-auto">
              {rows.length ? (
                <table className="w-full min-w-[700px] text-left">
                  <thead className="border-b border-[#ddd4c7] text-[#686d75]"><tr>{['Học sinh', 'Lớp', 'Tiến trình', 'Quiz', 'Bài nộp'].map((head) => <th key={head} className="pb-4 pr-5 font-medium">{head}</th>)}</tr></thead>
                  <tbody>
                    {rows.map((row) => (
                      <tr className="border-b border-[#e8e2d8] last:border-0" key={row.student.id}>
                        <td className="py-5 pr-5 font-semibold">{row.student.fullName}<span className="mt-1 block font-normal text-[#686d75]">{row.progress < 60 ? 'Cần được hỗ trợ' : 'Đang theo đúng lộ trình'}</span></td>
                        <td className="pr-5">{classRooms.find((item) => item.id === row.student.classId)?.name ?? '—'}</td>
                        <td className="pr-5"><div className="flex items-center gap-3"><div className="h-2 w-24 rounded-full bg-[#f2efe8]"><div className="h-full rounded-full bg-[#8f1f24]" style={{ width: `${row.progress}%` }} /></div>{row.progress}%</div></td>
                        <td className="pr-5 font-semibold">{row.avgQuiz ? `${row.avgQuiz.toFixed(1)}/10` : '—'}</td>
                        <td>{row.submissionCount} bài · {row.gradedCount} đã chấm</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : <EmptyState title="Chưa có học sinh" description="Lớp chưa có học sinh hoặc bộ lọc không khớp." />}
            </div>
          )}
        </Card>
        <Card>
          <h2 className="font-serif text-2xl">So sánh các lớp</h2>
          <p className="mt-2 text-[#686d75]">Tiến độ nộp bài trung bình</p>
          <div className="mt-7 space-y-7">
            {classRooms.map((clazz) => {
              const classStudents = (students.data ?? []).filter((student) => student.classId === clazz.id)
              const classIds = new Set(classStudents.map((student) => student.id))
              const classSubs = submissionList.filter((item) => classIds.has(item.studentId))
              const value = classStudents.length && list.length ? Math.round((classSubs.length / (classStudents.length * list.length)) * 100) : 0
              return (
                <button onClick={() => setClassFilter(clazz.id)} className="block min-h-11 w-full text-left" key={clazz.id}>
                  <span className="flex justify-between font-semibold"><span>Lớp {clazz.name}</span><span>{value}%</span></span>
                  <span className="mt-3 block h-3 rounded-full bg-[#f2efe8]"><span className="block h-full rounded-full bg-[#192a40]" style={{ width: `${value}%` }} /></span>
                </button>
              )
            })}
            {!classRooms.length && <p className="text-sm text-[#8c877e]">Chưa được phân công lớp.</p>}
          </div>
          <div className="mt-8 rounded-xl bg-[#f2efe8] p-4 leading-6 text-[#686d75]">Chọn một lớp để xem dashboard riêng và phát hiện sớm học sinh cần hỗ trợ.</div>
        </Card>
      </div>
    </>
  )
}

/* ------------------------------- Events ------------------------------- */

interface EventForm {
  id: string | null
  title: string
  year: number
  periodId: string
  tag: string
  location: string
  date: string
  summary: string
  description: string
}

function emptyEvent(periodId: string): EventForm {
  return { id: null, title: '', year: new Date().getFullYear(), periodId, tag: 'Việt Nam', location: '', date: '', summary: '', description: '' }
}

function TeacherEvents({ user }: { user: SafeUser }) {
  const toast = useToast()
  const events = useApiQuery(() => api.events.list(), [user.id])
  const periods = useApiQuery(() => api.periods.list(), [user.id])
  const [search, setSearch] = useState('')
  const [form, setForm] = useState<EventForm | null>(null)
  const [saving, setSaving] = useState(false)

  const list = events.data ?? []
  const filtered = list.filter((item) => item.title.toLowerCase().includes(search.toLowerCase()))

  const pick = (event: HistoryEvent) => {
    setForm({
      id: event.id,
      title: event.title,
      year: event.year,
      periodId: event.periodId,
      tag: event.tag,
      location: event.location,
      date: event.date,
      summary: event.summary,
      description: event.description,
    })
  }

  const createNew = () => {
    const periodId = periods.data?.[0]?.id ?? ''
    setForm(emptyEvent(periodId))
  }

  const save = async () => {
    if (!form) return
    if (form.title.trim().length < 3 || form.summary.trim().length < 10) return toast.push('Vui lòng nhập tên và tóm tắt sự kiện tối thiểu 10 ký tự.', 'error')
    if (!form.periodId) return toast.push('Hãy chọn giai đoạn lịch sử.', 'error')
    setSaving(true)
    try {
      if (form.id) {
        await api.events.update(form.id, {
          title: form.title,
          year: form.year,
          periodId: form.periodId,
          tag: form.tag,
          location: form.location,
          date: form.date,
          summary: form.summary,
          description: form.description,
        })
        toast.push('Đã cập nhật sự kiện.', 'success')
      } else {
        await api.events.create({
          title: form.title,
          year: form.year,
          periodId: form.periodId,
          tag: form.tag,
          location: form.location,
          date: form.date,
          summary: form.summary,
          description: form.description,
        })
        toast.push('Đã thêm sự kiện mới.', 'success')
      }
      events.reload()
      setForm(null)
    } catch (err) {
      toast.push(toMessage(err), 'error')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[300px_1fr]">
      <Card>
        <h2 className="font-serif text-2xl">Thư viện sự kiện</h2>
        <input aria-label="Tìm sự kiện" className={`${field} my-4`} placeholder="Tìm tên sự kiện..." value={search} onChange={(e) => setSearch(e.target.value)} />
        <button className={`${primary} mb-4 w-full`} onClick={createNew}>+ Thêm sự kiện</button>
        {events.loading && <Loading label="Đang tải sự kiện..." />}
        {events.error && <ErrorState message={events.error} onRetry={events.reload} />}
        <div className="space-y-2">
          {filtered.map((event) => (
            <button key={event.id} onClick={() => pick(event)} className={`min-h-11 w-full rounded-xl border p-3 text-left ${form?.id === event.id ? 'border-[#8f1f24] bg-[#f2efe8]' : 'border-transparent hover:border-[#ddd4c7]'}`}>
              <span className="mb-1 block font-semibold text-[#8f1f24]">{event.year} · {event.tag}</span>{event.title}
            </button>
          ))}
          {!events.loading && !filtered.length && <p className="py-3 text-sm text-[#8c877e]">Không tìm thấy sự kiện phù hợp.</p>}
        </div>
      </Card>
      <div className="space-y-5">
        {form ? (
          <Card>
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-serif text-2xl">{form.id ? 'Biên tập sự kiện' : 'Sự kiện mới'}</h2>
              <div className="flex gap-2">
                <button className={btn} onClick={() => setForm(null)}>Hủy</button>
                <button className={primary} onClick={save} disabled={saving}>{saving ? 'Đang lưu...' : 'Lưu thay đổi'}</button>
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Tên sự kiện"><input className={field} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></Field>
              <Field label="Năm diễn ra"><input type="number" className={field} value={form.year} onChange={(e) => setForm({ ...form, year: Number(e.target.value) })} /></Field>
              <Field label="Giai đoạn"><select className={field} value={form.periodId} onChange={(e) => setForm({ ...form, periodId: e.target.value })}>{(periods.data ?? []).map((period: Period) => <option key={period.id} value={period.id}>{period.name}</option>)}</select></Field>
              <Field label="Mạch kiến thức"><select className={field} value={form.tag} onChange={(e) => setForm({ ...form, tag: e.target.value })}><option>Việt Nam</option><option>Thế giới</option></select></Field>
              <Field label="Ngày cụ thể"><input type="date" className={field} value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} /></Field>
              <Field label="Địa điểm"><input className={field} value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} /></Field>
            </div>
            <div className="mt-4 space-y-4">
              <Field label="Tóm tắt"><textarea rows={2} className={field} value={form.summary} onChange={(e) => setForm({ ...form, summary: e.target.value })} /></Field>
              <Field label="Nội dung chi tiết"><textarea rows={6} className={field} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></Field>
            </div>
            <p className="mt-4 rounded-xl bg-[#f2efe8] p-4 text-xs leading-6 text-[#686d75]">Giáo viên có thể thêm và chỉnh sửa sự kiện. Thao tác xóa thuộc quyền quản trị viên.</p>
          </Card>
        ) : (
          <Card>
            <EmptyState title="Chọn hoặc thêm một sự kiện" description="Biên tập nội dung sự kiện dùng chung cho trục thời gian và sơ đồ nhân quả." action={<button className={primary} onClick={createNew}>+ Thêm sự kiện</button>} />
          </Card>
        )}
      </div>
    </div>
  )
}

/* ------------------------------- Timeline builder ------------------------------- */

function TeacherTimeline({ user }: { user: SafeUser }) {
  const toast = useToast()
  const events = useApiQuery(() => api.events.list(), [user.id])
  const timelines = useApiQuery(() => api.timelines.list({ mine: true }), [user.id])
  const [editingId, setEditingId] = useState<string | null>(null)
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [isPublic, setIsPublic] = useState(false)
  const [picked, setPicked] = useState('')
  const [selectedIds, setSelectedIds] = useState<string[]>([])
  const [saving, setSaving] = useState(false)

  const list = events.data ?? []
  const chosen = list.filter((event) => selectedIds.includes(event.id)).sort((a, b) => a.year - b.year)
  const mine = timelines.data ?? []

  const add = () => {
    if (!picked) return
    if (selectedIds.includes(picked)) return toast.push('Sự kiện đã có trong trục thời gian.', 'info')
    setSelectedIds([...selectedIds, picked])
  }

  const edit = (timeline: TimelineView) => {
    setEditingId(timeline.id)
    setTitle(timeline.title)
    setDescription(timeline.description)
    setIsPublic(timeline.isPublic)
    setSelectedIds(timeline.eventIds)
  }

  const reset = () => {
    setEditingId(null)
    setTitle('')
    setDescription('')
    setIsPublic(false)
    setSelectedIds([])
    setPicked('')
  }

  const save = async () => {
    if (title.trim().length < 3) return toast.push('Nhập tiêu đề trục thời gian tối thiểu 3 ký tự.', 'error')
    if (!selectedIds.length) return toast.push('Chọn ít nhất một sự kiện.', 'error')
    setSaving(true)
    try {
      await api.timelines.save({ id: editingId ?? undefined, title, description, eventIds: selectedIds, status: 'published', isPublic })
      toast.push(editingId ? 'Đã cập nhật trục thời gian.' : 'Đã tạo trục thời gian mới.', 'success')
      timelines.reload()
      reset()
    } catch (err) {
      toast.push(toMessage(err), 'error')
    } finally {
      setSaving(false)
    }
  }

  const remove = async (id: string) => {
    if (!window.confirm('Xóa trục thời gian này?')) return
    try {
      await api.timelines.remove(id)
      toast.push('Đã xóa trục thời gian.', 'success')
      timelines.reload()
      if (editingId === id) reset()
    } catch (err) {
      toast.push(toMessage(err), 'error')
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-serif text-2xl">{editingId ? 'Chỉnh sửa trục thời gian' : 'Tạo trục thời gian mới'}</h2>
          {editingId && <button className={btn} onClick={reset}>Tạo mới</button>}
        </div>
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          <Field label="Tiêu đề"><input className={field} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Ví dụ: Việt Nam 1858 - 1954" /></Field>
          <Field label="Mô tả"><input className={field} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Mô tả ngắn cho học sinh" /></Field>
        </div>
        <div className="mt-4 grid items-end gap-4 md:grid-cols-[1fr_auto]">
          <Field label="Gắn sự kiện"><select className={field} value={picked} onChange={(e) => setPicked(e.target.value)}><option value="">Chọn sự kiện...</option>{list.map((event) => <option key={event.id} value={event.id}>{event.year} · {event.title}</option>)}</select></Field>
          <button className={primary} onClick={add} disabled={!picked}>+ Gắn sự kiện</button>
        </div>
        <label className="mt-4 flex min-h-11 items-center gap-3 text-sm font-semibold text-[#384454]"><input type="checkbox" checked={isPublic} onChange={(e) => setIsPublic(e.target.checked)} />Công khai cho học sinh xem</label>
        <div className="mt-5 overflow-x-auto pb-2">
          <div className="flex min-w-max gap-4">
            {chosen.map((event) => (
              <div key={event.id} className="w-60 border-t-2 border-[#8f1f24] pt-4">
                <span className="font-serif text-3xl text-[#8f1f24]">{event.year}</span>
                <div className="mt-3 rounded-xl border border-[#ddd4c7] bg-[#fbfaf6] p-4">
                  <p className="text-xs text-[#686d75]">{event.tag} · {event.location || 'Đang cập nhật'}</p>
                  <h3 className="my-2 min-h-12 font-serif text-lg text-[#18283d]">{event.title}</h3>
                  <button className={btn} onClick={() => setSelectedIds(selectedIds.filter((id) => id !== event.id))}>Gỡ</button>
                </div>
              </div>
            ))}
            {!chosen.length && <p className="py-4 text-sm text-[#8c877e]">Chưa có sự kiện. Chọn một sự kiện ở trên để bắt đầu.</p>}
          </div>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <button className={primary} onClick={save} disabled={saving}>{saving ? 'Đang lưu...' : editingId ? 'Cập nhật trục thời gian' : 'Lưu trục thời gian'}</button>
          <button className={btn} onClick={reset}>Xóa lựa chọn</button>
        </div>
      </Card>
      <Card>
        <div className="mb-5 flex items-center justify-between gap-3"><h2 className="font-serif text-2xl">Trục thời gian của tôi</h2><span className="text-sm text-[#686d75]">{mine.length} bản</span></div>
        {timelines.loading && <Loading />}
        {timelines.error && <ErrorState message={timelines.error} onRetry={timelines.reload} />}
        {!timelines.loading && !timelines.error && (
          <div className="space-y-3">
            {mine.map((timeline) => (
              <div key={timeline.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#ddd4c7] p-4">
                <div>
                  <strong className="block text-[#18283d]">{timeline.title}</strong>
                  <span className="text-xs text-[#686d75]">{timeline.eventIds.length} sự kiện · cập nhật {formatDate(timeline.updatedAt)}</span>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge tone={timeline.isPublic ? 'success' : 'neutral'}>{timeline.isPublic ? 'Công khai' : 'Riêng tư'}</Badge>
                  <button className={btn} onClick={() => edit(timeline)}>Sửa</button>
                  <button className={btn} onClick={() => remove(timeline.id)}>Xóa</button>
                </div>
              </div>
            ))}
            {!mine.length && <EmptyState title="Chưa có trục thời gian" description="Tạo trục thời gian đầu tiên và công khai cho học sinh." />}
          </div>
        )}
      </Card>
    </div>
  )
}

/* ------------------------------- Causality builder ------------------------------- */

function TeacherCausality({ user }: { user: SafeUser }) {
  const toast = useToast()
  const events = useApiQuery(() => api.events.list(), [user.id])
  const links = useApiQuery(() => api.causality.list(), [user.id])
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [relation, setRelation] = useState('nguyen-nhan')
  const [explanation, setExplanation] = useState('')
  const [saving, setSaving] = useState(false)

  const list = events.data ?? []

  const add = async () => {
    if (!from || !to || from === to) return toast.push('Chọn hai sự kiện khác nhau.', 'error')
    if (explanation.trim().length < 10) return toast.push('Giải thích cần tối thiểu 10 ký tự.', 'error')
    setSaving(true)
    try {
      await api.causality.create({ fromEventId: from, toEventId: to, relation, explanation, strength: 3 })
      toast.push('Đã thêm liên kết nhân quả.', 'success')
      setExplanation('')
      links.reload()
    } catch (err) {
      toast.push(toMessage(err), 'error')
    } finally {
      setSaving(false)
    }
  }

  const remove = async (id: string) => {
    if (!window.confirm('Xóa liên kết nhân quả này?')) return
    try {
      await api.causality.remove(id)
      toast.push('Đã xóa liên kết.', 'success')
      links.reload()
    } catch (err) {
      toast.push(toMessage(err), 'error')
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <h2 className="font-serif text-2xl">Thêm liên kết nhân quả</h2>
        <div className="mt-5 grid items-end gap-4 lg:grid-cols-[1fr_1fr_1fr_auto]">
          <Field label="Nguyên nhân"><select className={field} value={from} onChange={(e) => setFrom(e.target.value)}><option value="">Chọn sự kiện...</option>{list.map((event) => <option key={event.id} value={event.id}>{event.year} · {event.title}</option>)}</select></Field>
          <Field label="Kết quả"><select className={field} value={to} onChange={(e) => setTo(e.target.value)}><option value="">Chọn sự kiện...</option>{list.map((event) => <option key={event.id} value={event.id}>{event.year} · {event.title}</option>)}</select></Field>
          <Field label="Quan hệ"><select className={field} value={relation} onChange={(e) => setRelation(e.target.value)}>{relationOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}</select></Field>
          <button className={primary} onClick={add} disabled={saving}>{saving ? 'Đang lưu...' : '+ Nối sự kiện'}</button>
        </div>
        <div className="mt-4">
          <Field label="Giải thích mối liên hệ"><textarea rows={2} className={field} value={explanation} onChange={(e) => setExplanation(e.target.value)} placeholder="Vì sao sự kiện thứ nhất dẫn tới sự kiện thứ hai?" /></Field>
        </div>
      </Card>
      <Card>
        <h2 className="mb-5 font-serif text-2xl">Không gian liên kết</h2>
        {links.loading && <Loading />}
        {links.error && <ErrorState message={links.error} onRetry={links.reload} />}
        {!links.loading && !links.error && (
          <div className="space-y-4">
            {(links.data ?? []).map((link: CausalityLinkView) => (
              <div key={link.id} className="grid items-center gap-4 rounded-xl border border-[#ddd4c7] p-4 lg:grid-cols-[1fr_auto_1fr_auto]">
                <div className="rounded-xl bg-[#fbfaf6] p-4"><span className="font-serif text-2xl text-[#8f1f24]">{link.from?.year}</span><h3 className="mt-1 font-semibold text-[#18283d]">{link.from?.title}</h3></div>
                <div className="text-center"><span aria-hidden="true" className="block text-3xl text-[#8f1f24]">⟶</span><Badge tone="info">{relationOptions.find((option) => option.value === link.relation)?.label ?? link.relation}</Badge></div>
                <div className="rounded-xl bg-[#fbfaf6] p-4"><span className="font-serif text-2xl text-[#8f1f24]">{link.to?.year}</span><h3 className="mt-1 font-semibold text-[#18283d]">{link.to?.title}</h3></div>
                <button className={btn} onClick={() => remove(link.id)}>Xóa</button>
                <p className="text-xs leading-6 text-[#686d75] lg:col-span-4">{link.explanation}</p>
              </div>
            ))}
            {!(links.data ?? []).length && <EmptyState title="Chưa có liên kết" description="Thêm chuỗi nguyên nhân - kết quả đầu tiên ở phía trên." />}
          </div>
        )}
      </Card>
    </div>
  )
}

/* ------------------------------- Assignments ------------------------------- */

function TeacherAssignments({ user }: { user: SafeUser }) {
  const toast = useToast()
  const classes = useApiQuery(() => api.classes.list(), [user.id])
  const assignments = useApiQuery(() => api.assignments.list(), [user.id])
  const submissions = useApiQuery(() => api.submissions.list(), [user.id])
  const [classId, setClassId] = useState('')
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [deadline, setDeadline] = useState(defaultDeadline)
  const [maxScore, setMaxScore] = useState(10)
  const [creating, setCreating] = useState(false)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [gradingId, setGradingId] = useState<string | null>(null)
  const [score, setScore] = useState('')
  const [feedback, setFeedback] = useState('')
  const [grading, setGrading] = useState(false)

  const classRooms = classes.data ?? []
  const list: AssignmentView[] = assignments.data ?? []
  const selected = list.find((item) => item.id === selectedId) ?? list[0]
  const selectedSubs = (submissions.data ?? []).filter((item) => selected && item.assignmentId === selected.id)
  const gradingSubmission = selectedSubs.find((item) => item.id === gradingId) ?? selectedSubs[0]

  useEffect(() => {
    if (!classId && classRooms.length) setClassId(classRooms[0].id)
  }, [classRooms, classId])

  useEffect(() => {
    if (gradingSubmission) {
      setScore(gradingSubmission.score != null ? String(gradingSubmission.score) : '')
      setFeedback(gradingSubmission.feedback ?? '')
    } else {
      setScore('')
      setFeedback('')
    }
  }, [gradingSubmission?.id, gradingSubmission?.score, gradingSubmission?.feedback])

  const create = async () => {
    if (!classId) return toast.push('Chọn lớp nhận bài.', 'error')
    if (title.trim().length < 5 || description.trim().length < 10) return toast.push('Tiêu đề và mô tả bài tập quá ngắn.', 'error')
    setCreating(true)
    try {
      await api.assignments.create({ classId, title, description, dueAt: new Date(deadline).toISOString(), maxScore })
      toast.push('Đã giao bài cho lớp.', 'success')
      setTitle('')
      setDescription('')
      setDeadline(defaultDeadline())
      assignments.reload()
    } catch (err) {
      toast.push(toMessage(err), 'error')
    } finally {
      setCreating(false)
    }
  }

  const toggleStatus = async (assignment: AssignmentView) => {
    try {
      await api.assignments.update(assignment.id, { status: assignment.status === 'open' ? 'closed' : 'open' })
      toast.push(assignment.status === 'open' ? 'Đã đóng nhận bài.' : 'Đã mở lại nhận bài.', 'success')
      assignments.reload()
    } catch (err) {
      toast.push(toMessage(err), 'error')
    }
  }

  const grade = async () => {
    if (!gradingSubmission) return
    if (score === '') return toast.push('Nhập điểm trước khi lưu.', 'error')
    setGrading(true)
    try {
      await api.submissions.grade(gradingSubmission.id, { score: Number(score), feedback, status: 'graded' })
      toast.push('Đã lưu điểm và phản hồi.', 'success')
      submissions.reload()
      assignments.reload()
    } catch (err) {
      toast.push(toMessage(err), 'error')
    } finally {
      setGrading(false)
    }
  }

  return (
    <div className="grid items-start gap-6 xl:grid-cols-[.9fr_1.1fr]">
      <Card>
        <h2 className="mb-5 font-serif text-2xl">Thiết lập bài tự luận</h2>
        <div className="space-y-4">
          <Field label="Đề bài"><textarea className={field} rows={3} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Ví dụ: Phân tích ý nghĩa lịch sử của Chiến thắng Điện Biên Phủ" /></Field>
          <Field label="Mô tả / yêu cầu"><textarea className={field} rows={4} value={description} onChange={(e) => setDescription(e.target.value)} /></Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Lớp nhận bài"><select className={field} value={classId} onChange={(e) => setClassId(e.target.value)}>{classRooms.map((clazz) => <option key={clazz.id} value={clazz.id}>{clazz.name}</option>)}</select></Field>
            <Field label="Hạn nộp"><input type="datetime-local" className={field} value={deadline} onChange={(e) => setDeadline(e.target.value)} /></Field>
          </div>
          <Field label="Điểm tối đa"><input type="number" min={1} max={100} className={field} value={maxScore} onChange={(e) => setMaxScore(Number(e.target.value))} /></Field>
          <button className={`${primary} w-full`} onClick={create} disabled={creating || !classRooms.length}>{creating ? 'Đang giao bài...' : 'Giao bài cho lớp'}</button>
        </div>
      </Card>
      <div className="space-y-5">
        <Card>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3"><h2 className="font-serif text-2xl">Bài đã giao</h2><span className="text-sm text-[#686d75]">{list.length} bài</span></div>
          {assignments.loading && <Loading />}
          {assignments.error && <ErrorState message={assignments.error} onRetry={assignments.reload} />}
          <div className="space-y-2">
            {list.map((assignment) => (
              <button key={assignment.id} onClick={() => setSelectedId(assignment.id)} className={`w-full rounded-xl border p-3 text-left ${selected?.id === assignment.id ? 'border-[#8f1f24] bg-[#f2efe8]' : 'border-[#ddd4c7]'}`}>
                <span className="flex flex-wrap items-center justify-between gap-2"><strong className="text-sm text-[#18283d]">{assignment.title}</strong><Badge tone={assignment.status === 'open' ? 'success' : 'neutral'}>{assignment.status === 'open' ? 'Đang mở' : 'Đã đóng'}</Badge></span>
                <span className="mt-1 block text-xs text-[#686d75]">{assignment.className} · hạn {formatDateTime(assignment.dueAt)} · {assignment.submissionCount} bài nộp</span>
              </button>
            ))}
            {!assignments.loading && !list.length && <EmptyState title="Chưa giao bài" description="Tạo bài tự luận đầu tiên cho lớp." />}
          </div>
        </Card>
        {selected && (
          <Card>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div><h2 className="font-serif text-2xl">Chấm bài · {selected.className}</h2><p className="mt-1 text-xs text-[#686d75]">{selected.title}</p></div>
              <button className={btn} onClick={() => toggleStatus(selected)}>{selected.status === 'open' ? 'Đóng nhận bài' : 'Mở lại nhận bài'}</button>
            </div>
            {submissions.loading && <Loading />}
            {submissions.error && <ErrorState message={submissions.error} onRetry={submissions.reload} />}
            <div className="grid gap-5 lg:grid-cols-[1fr_1fr]">
              <div className="space-y-2">
                {selectedSubs.map((submission: SubmissionView) => (
                  <button key={submission.id} onClick={() => setGradingId(submission.id)} className={`w-full rounded-xl border p-3 text-left ${gradingSubmission?.id === submission.id ? 'border-[#8f1f24] bg-[#f2efe8]' : 'border-[#ddd4c7]'}`}>
                    <span className="flex items-center justify-between gap-2"><strong className="text-sm text-[#18283d]">{submission.studentName}</strong><Badge tone={submission.status === 'graded' ? 'success' : submission.status === 'returned' ? 'danger' : 'warning'}>{statusLabels[submission.status]}</Badge></span>
                    <span className="mt-1 block text-xs text-[#686d75]">{formatDateTime(submission.submittedAt)}{submission.late ? ' · nộp muộn' : ''}{submission.score != null ? ` · ${submission.score}/${submission.maxScore}` : ''}</span>
                  </button>
                ))}
                {!selectedSubs.length && <p className="rounded-xl border border-dashed border-[#d7d0c4] p-5 text-sm text-[#8c877e]">Chưa có bài nộp cho bài tập này.</p>}
              </div>
              {gradingSubmission ? (
                <div className="space-y-4">
                  <div className="rounded-xl bg-[#f2efe8] p-4 text-xs leading-6 text-[#686d75]"><strong className="mb-1 block text-[#18283d]">Bài làm của {gradingSubmission.studentName}</strong>{gradingSubmission.content}</div>
                  <Field label={`Điểm (0–${selected.maxScore})`}><input type="number" min={0} max={selected.maxScore} step={0.1} className={field} value={score} onChange={(e) => setScore(e.target.value)} /></Field>
                  <Field label="Phản hồi cho học sinh"><textarea rows={3} className={field} value={feedback} onChange={(e) => setFeedback(e.target.value)} placeholder="Nhận xét lập luận, dẫn chứng và hướng cải thiện..." /></Field>
                  <button className={primary} onClick={grade} disabled={grading}>{grading ? 'Đang lưu...' : 'Lưu điểm & phản hồi'}</button>
                </div>
              ) : (
                <p className="rounded-xl border border-dashed border-[#d7d0c4] p-5 text-sm text-[#8c877e]">Chọn một bài nộp để chấm điểm.</p>
              )}
            </div>
          </Card>
        )}
      </div>
    </div>
  )
}

/* ------------------------------- Shell ------------------------------- */

const descriptions: Record<TeacherTab, string> = {
  dashboard: 'Nhìn rõ tiến trình từng lớp, đồng hành cùng từng học sinh.',
  events: 'Biên tập kiến thức Việt Nam & thế giới trong cùng một không gian.',
  timeline: 'Sắp xếp sự kiện theo niên đại và công khai cho học sinh.',
  causality: 'Xây dựng chuỗi nguyên nhân - kết quả giữa các sự kiện.',
  assignments: 'Giao bài tự luận, theo dõi bài nộp và chấm điểm.',
}

const titles: Record<TeacherTab, string> = {
  dashboard: 'Tổng quan giảng dạy',
  events: 'Quản lý sự kiện',
  timeline: 'Dựng trục thời gian',
  causality: 'Dựng sơ đồ nhân quả',
  assignments: 'Giao & chấm bài',
}

export default function TeacherArea({ user, tab, dark, toggleTheme }: { user: SafeUser; tab: TeacherTab; dark: boolean; toggleTheme: () => void }) {
  const { logout } = useAuth()
  return (
    <div className="min-h-screen bg-[#f2efe8] text-sm text-[#18283d]">
      <header className="sticky top-0 z-40 border-b border-[#ddd4c7] bg-[#fbfaf6]">
        <div className="mx-auto flex max-w-[1520px] flex-wrap items-center justify-between gap-3 px-5 py-4 sm:px-8">
          <button onClick={() => navigateTo(paths.teacher('dashboard'))} className="flex min-h-11 items-center gap-3 text-left">
            <span className="grid h-11 w-11 place-items-center rounded-xl bg-[#8f1f24] font-serif text-xl font-bold text-white">S</span>
            <span><strong className="block font-serif text-xl">Lịch Sử</strong><span className="text-sm text-[#686d75]">Không gian giáo viên</span></span>
          </button>
          <div className="flex items-center gap-2">
            <span className="mr-2 hidden text-right sm:block"><strong className="block">{user.fullName}</strong><span className="text-[#686d75]">Giáo viên Lịch sử</span></span>
            <span className="grid h-10 w-10 place-items-center rounded-full bg-[#192a40] text-xs font-bold text-white">{initials(user.fullName)}</span>
            <button className={btn} onClick={toggleTheme} aria-label="Chuyển giao diện sáng tối">{dark ? '☀ Sáng' : '☾ Tối'}</button>
            <button className={btn} onClick={() => navigateTo(paths.home)}>Trang khách ↗</button>
            <button className={btn} onClick={async () => { await logout(); navigateTo(paths.home) }}>Đăng xuất</button>
          </div>
        </div>
        <nav aria-label="Màn hình giáo viên" className="mx-auto flex max-w-[1520px] gap-2 overflow-x-auto px-5 sm:px-8">
          {tabs.map((item) => (
            <button key={item.id} aria-current={tab === item.id ? 'page' : undefined} onClick={() => navigateTo(paths.teacher(item.id))} className={`flex min-h-12 shrink-0 items-center gap-2 border-b-2 px-4 font-semibold ${tab === item.id ? 'border-[#8f1f24] text-[#8f1f24]' : 'border-transparent text-[#686d75]'}`}>
              <span aria-hidden="true">{item.icon}</span>{item.label}
            </button>
          ))}
        </nav>
      </header>
      <main className="mx-auto max-w-[1520px] px-5 py-9 sm:px-8">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="mb-2 text-sm font-bold uppercase tracking-widest text-[#8f1f24]">Giảng dạy · Lịch sử THPT</p>
            <h1 className="font-serif text-4xl font-semibold sm:text-5xl">{titles[tab]}</h1>
            <p className="mt-3 text-[#686d75]">{descriptions[tab]}</p>
          </div>
          <span className="rounded-full border border-[#ddd4c7] bg-[#fbfaf6] px-4 py-2 text-[#686d75]">Dữ liệu lưu trên trình duyệt</span>
        </div>
        {tab === 'dashboard' && <TeacherDashboard user={user} />}
        {tab === 'events' && <TeacherEvents user={user} />}
        {tab === 'timeline' && <TeacherTimeline user={user} />}
        {tab === 'causality' && <TeacherCausality user={user} />}
        {tab === 'assignments' && <TeacherAssignments user={user} />}
      </main>
    </div>
  )
}
