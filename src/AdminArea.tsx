import { useEffect, useState } from 'react'
import { api } from '../shared/api.js'
import type {
  ActivityLogView,
  AdminStats,
  ClassRoomView,
  Period,
  Role,
  SafeUser,
  Setting,
} from '../shared/api.js'
import { curriculumBooks, curriculumLessonCount } from './curriculum'
import { useApiQuery, toMessage } from './lib/data'
import { useAuth } from './lib/auth'
import { navigateTo, paths, type AdminTab } from './lib/router'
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
  roleLabels,
  useToast,
} from './lib/ui'

const tabs: { id: AdminTab; label: string; icon: string }[] = [
  { id: 'dashboard', label: 'Tổng quan hệ thống', icon: '▦' },
  { id: 'users', label: 'Quản lý tài khoản', icon: '♙' },
  { id: 'config', label: 'Cấu hình nội dung', icon: '⚙' },
]

const descriptions: Record<AdminTab, string> = {
  dashboard: 'Người dùng, nội dung và hoạt động trong một góc nhìn.',
  users: 'Quản lý thành viên, phân quyền và tổ chức lớp học.',
  config: 'Tổ chức giai đoạn lịch sử, chương trình và thiết lập hệ thống.',
}

/* ------------------------------- Dashboard ------------------------------- */

function AdminDashboard() {
  const stats = useApiQuery(() => api.stats.overview(), [])
  const users = useApiQuery(() => api.users.list(), [])
  const activity = useApiQuery(() => api.activity.list({ limit: 8 }), [])
  const classes = useApiQuery(() => api.classes.list(), [])

  const data: AdminStats | undefined = stats.data ?? undefined
  const userList = users.data ?? []
  const roleCounts = (['student', 'teacher', 'admin'] as Role[]).map((role) => ({ role, count: userList.filter((item) => item.role === role).length }))

  const tiles = data
    ? [
        { value: data.users, label: 'Tổng tài khoản', note: `${data.activeStudents} học sinh đang hoạt động`, target: 'users' as AdminTab },
        { value: data.classes, label: 'Lớp học', note: `${data.teachers} giáo viên phụ trách`, target: 'users' as AdminTab },
        { value: data.events, label: 'Sự kiện lịch sử', note: `${data.timelines} trục thời gian`, target: 'config' as AdminTab },
        { value: data.pendingSubmissions, label: 'Bài chờ chấm', note: `${data.openAssignments} bài tập đang mở`, target: 'dashboard' as AdminTab },
      ]
    : []

  return (
    <>
      {stats.loading && <Loading />}
      {stats.error && <ErrorState message={stats.error} onRetry={stats.reload} />}
      {data && (
        <>
          <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {tiles.map((tile) => (
              <button key={tile.label} onClick={() => navigateTo(paths.admin(tile.target))} className="rounded-2xl border border-[#ddd4c7] bg-white p-6 text-left shadow-[0_8px_28px_rgba(24,40,61,.04)] transition hover:border-[#8f1f24]">
                <span className="text-[#686d75]">{tile.label}</span>
                <strong className="my-4 block font-serif text-4xl">{tile.value}</strong>
                <span className="text-[#686d75]">{tile.note}</span>
              </button>
            ))}
          </div>
          <div className="grid gap-6 xl:grid-cols-[1fr_360px]">
            <Card>
              <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-serif text-2xl">Phân bổ người dùng</h2>
                <button className={btn} onClick={() => navigateTo(paths.admin('users'))}>Quản lý tài khoản →</button>
              </div>
              <div className="space-y-7">
                {roleCounts.map(({ role, count }) => (
                  <div key={role}>
                    <div className="mb-3 flex justify-between font-semibold"><span>{roleLabels[role]}</span><span>{count} tài khoản · {userList.length ? Math.round((count / userList.length) * 100) : 0}%</span></div>
                    <div className="h-4 overflow-hidden rounded-full bg-[#f2efe8]">
                      <div className={`h-full rounded-full ${role === 'student' ? 'bg-[#192a40]' : role === 'teacher' ? 'bg-[#8f1f24]' : 'bg-[#967346]'}`} style={{ width: `${userList.length ? (count / userList.length) * 100 : 0}%` }} />
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-8 grid gap-4 sm:grid-cols-2">
                <div className="rounded-xl bg-[#f2efe8] p-4"><strong className="block">Điểm quiz trung bình</strong><p className="mt-2 font-serif text-3xl">{data.avgQuiz}/10</p><span className="text-xs text-[#686d75]">{data.quizAttempts} lượt làm bài</span></div>
                <div className="rounded-xl bg-[#f2efe8] p-4"><strong className="block">Bài nộp chờ xử lý</strong><p className="mt-2 font-serif text-3xl">{data.pendingSubmissions}</p><span className="text-xs text-[#686d75]">{data.assignments} bài tập đã giao</span></div>
              </div>
              <div className="mt-6">
                <div className="mb-3 flex items-center justify-between"><h3 className="font-serif text-xl">Lớp học</h3><span className="text-sm text-[#686d75]">{classes.data?.length ?? 0} lớp</span></div>
                <div className="flex flex-wrap gap-2">
                  {(classes.data ?? []).map((clazz: ClassRoomView) => <span key={clazz.id} className="rounded-xl border border-[#ddd4c7] bg-[#fbfaf6] px-3 py-2 text-xs"><strong>{clazz.name}</strong> · {clazz.studentCount} HS</span>)}
                </div>
              </div>
            </Card>
            <Card>
              <h2 className="font-serif text-2xl">Hoạt động gần đây</h2>
              <p className="mt-2 text-[#686d75]">Nhật ký thao tác trên hệ thống.</p>
              {activity.loading && <div className="mt-5"><Loading label="Đang tải nhật ký..." /></div>}
              {activity.error && <div className="mt-5"><ErrorState message={activity.error} onRetry={activity.reload} /></div>}
              <ol className="mt-6 space-y-5">
                {(activity.data ?? []).map((log: ActivityLogView) => (
                  <li key={log.id} className="border-l-2 border-[#ddd4c7] pl-4">
                    <p className="leading-6">{log.detail}</p>
                    <time className="mt-1 block text-[#686d75]">{formatDateTime(log.createdAt)} · {log.actorName}</time>
                  </li>
                ))}
              </ol>
              {!activity.loading && !(activity.data ?? []).length && <p className="mt-5 text-sm text-[#8c877e]">Chưa có hoạt động nào.</p>}
              <p className="mt-6 rounded-xl bg-[#f2efe8] p-4 leading-6 text-[#686d75]">Toàn bộ thao tác được ghi nhận trong nhật ký cục bộ và không gửi ra ngoài trình duyệt.</p>
            </Card>
          </div>
        </>
      )}
    </>
  )
}

/* ------------------------------- Users ------------------------------- */

interface AccountForm {
  id: string | null
  fullName: string
  email: string
  role: Role
  classId: string
  status: 'active' | 'inactive'
  password: string
}

function AdminUsers({ me }: { me: SafeUser }) {
  const toast = useToast()
  const users = useApiQuery(() => api.users.list(), [])
  const classes = useApiQuery(() => api.classes.list(), [])
  const [query, setQuery] = useState('')
  const [roleFilter, setRoleFilter] = useState<'all' | Role>('all')
  const [classFilter, setClassFilter] = useState('all')
  const [form, setForm] = useState<AccountForm | null>(null)
  const [saving, setSaving] = useState(false)
  const [className, setClassName] = useState('')
  const [classTeacher, setClassTeacher] = useState('')
  const [classYear, setClassYear] = useState('2024-2025')
  const [creatingClass, setCreatingClass] = useState(false)

  const classRooms = classes.data ?? []
  const teachers = (users.data ?? []).filter((item) => item.role === 'teacher')

  const visible = (users.data ?? []).filter((item) => {
    const matchQuery = `${item.fullName} ${item.email}`.toLowerCase().includes(query.toLowerCase())
    const matchRole = roleFilter === 'all' || item.role === roleFilter
    const matchClass = classFilter === 'all' || item.classId === classFilter
    return matchQuery && matchRole && matchClass
  })

  const openNew = () => setForm({ id: null, fullName: '', email: '', role: 'student', classId: classRooms[0]?.id ?? '', status: 'active', password: '' })

  const startEdit = (user: SafeUser) => setForm({ id: user.id, fullName: user.fullName, email: user.email, role: user.role, classId: user.classId ?? '', status: user.status, password: '' })

  const save = async () => {
    if (!form) return
    if (form.fullName.trim().length < 3) return toast.push('Họ tên cần tối thiểu 3 ký tự.', 'error')
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) return toast.push('Email chưa hợp lệ.', 'error')
    if (form.role === 'student' && !form.classId) return toast.push('Học sinh cần được xếp lớp.', 'error')
    if (!form.id && form.password && form.password.length < 6) return toast.push('Mật khẩu tối thiểu 6 ký tự.', 'error')
    setSaving(true)
    try {
      if (form.id) {
        await api.users.update(form.id, { fullName: form.fullName, email: form.email, role: form.role, classId: form.role === 'student' ? form.classId : null, status: form.status })
        toast.push('Đã cập nhật tài khoản.', 'success')
      } else {
        await api.users.create({ fullName: form.fullName, email: form.email, role: form.role, classId: form.role === 'student' ? form.classId : null, status: form.status, password: form.password || undefined })
        toast.push('Đã tạo tài khoản mới (mật khẩu mặc định 123456 nếu để trống).', 'success')
      }
      users.reload()
      setForm(null)
    } catch (err) {
      toast.push(toMessage(err), 'error')
    } finally {
      setSaving(false)
    }
  }

  const toggleStatus = async (user: SafeUser) => {
    try {
      await api.users.setStatus(user.id, user.status === 'active' ? 'inactive' : 'active')
      toast.push(user.status === 'active' ? 'Đã khóa tài khoản.' : 'Đã mở khóa tài khoản.', 'success')
      users.reload()
    } catch (err) {
      toast.push(toMessage(err), 'error')
    }
  }

  const resetPassword = async (user: SafeUser) => {
    if (!window.confirm(`Đặt lại mật khẩu của ${user.fullName} về 123456?`)) return
    try {
      const result = await api.users.resetPassword(user.id)
      toast.push(`Đã đặt lại mật khẩu ${result.email} thành ${result.password}.`, 'success')
    } catch (err) {
      toast.push(toMessage(err), 'error')
    }
  }

  const remove = async (user: SafeUser) => {
    if (!window.confirm(`Xóa tài khoản ${user.fullName}? Hành động này không thể hoàn tác.`)) return
    try {
      await api.users.remove(user.id)
      toast.push('Đã xóa tài khoản.', 'success')
      users.reload()
      if (form?.id === user.id) setForm(null)
    } catch (err) {
      toast.push(toMessage(err), 'error')
    }
  }

  const createClass = async () => {
    if (className.trim().length < 2) return toast.push('Tên lớp cần tối thiểu 2 ký tự.', 'error')
    setCreatingClass(true)
    try {
      await api.classes.create({ name: className, schoolYear: classYear, teacherId: classTeacher || null })
      toast.push('Đã tạo lớp học.', 'success')
      setClassName('')
      classes.reload()
      users.reload()
    } catch (err) {
      toast.push(toMessage(err), 'error')
    } finally {
      setCreatingClass(false)
    }
  }

  const removeClass = async (clazz: ClassRoomView) => {
    if (!window.confirm(`Xóa lớp ${clazz.name}?`)) return
    try {
      await api.classes.remove(clazz.id)
      toast.push('Đã xóa lớp.', 'success')
      classes.reload()
    } catch (err) {
      toast.push(toMessage(err), 'error')
    }
  }

  return (
    <div className="space-y-6">
      <div className="grid items-end gap-4 lg:grid-cols-[1fr_200px_180px_auto]">
        <Field label="Tìm tài khoản"><input className={field} placeholder="Họ tên hoặc email..." value={query} onChange={(e) => setQuery(e.target.value)} /></Field>
        <Field label="Vai trò"><select className={field} value={roleFilter} onChange={(e) => setRoleFilter(e.target.value as 'all' | Role)}><option value="all">Tất cả vai trò</option>{(['student', 'teacher', 'admin'] as Role[]).map((role) => <option key={role} value={role}>{roleLabels[role]}</option>)}</select></Field>
        <Field label="Lớp học"><select className={field} value={classFilter} onChange={(e) => setClassFilter(e.target.value)}><option value="all">Tất cả lớp</option>{classRooms.map((clazz) => <option key={clazz.id} value={clazz.id}>{clazz.name}</option>)}</select></Field>
        <button className={primary} onClick={openNew}>+ Thêm tài khoản</button>
      </div>
      <div className="grid items-start gap-6 xl:grid-cols-[1fr_350px]">
        <Card>
          <div className="mb-5 flex justify-between gap-3"><h2 className="font-serif text-2xl">Danh sách thành viên</h2><span className="text-[#686d75]">{visible.length} tài khoản</span></div>
          {users.loading && <Loading />}
          {users.error && <ErrorState message={users.error} onRetry={users.reload} />}
          {!users.loading && !users.error && (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[860px] text-left">
                <thead className="border-b border-[#ddd4c7] text-[#686d75]"><tr>{['Thành viên', 'Vai trò', 'Lớp', 'Trạng thái', 'Thao tác'].map((head) => <th key={head} className="pb-4 pr-4 font-medium">{head}</th>)}</tr></thead>
                <tbody>
                  {visible.map((user) => (
                    <tr key={user.id} className="border-b border-[#e8e2d8] last:border-0">
                      <td className="py-4 pr-4"><strong className="block">{user.fullName}{user.id === me.id ? ' (bạn)' : ''}</strong><span className="text-[#686d75]">{user.email}</span></td>
                      <td className="pr-4">{roleLabels[user.role]}</td>
                      <td className="pr-4">{classRooms.find((clazz) => clazz.id === user.classId)?.name ?? '—'}</td>
                      <td className="pr-4"><Badge tone={user.status === 'active' ? 'success' : 'warning'}>{user.status === 'active' ? 'Hoạt động' : 'Tạm khóa'}</Badge></td>
                      <td>
                        <div className="flex flex-wrap gap-1">
                          <button className={btn} onClick={() => startEdit(user)}>Sửa</button>
                          <button className={btn} onClick={() => toggleStatus(user)} disabled={user.id === me.id}>{user.status === 'active' ? 'Khóa' : 'Mở'}</button>
                          <button className={btn} onClick={() => resetPassword(user)}>Mật khẩu</button>
                          <button className={btn} onClick={() => remove(user)} disabled={user.id === me.id}>Xóa</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {!visible.length && <p className="py-8 text-center text-[#686d75]">Không có tài khoản phù hợp với bộ lọc.</p>}
            </div>
          )}
        </Card>
        <div className="space-y-5">
          {form && (
            <Card>
              <h2 className="mb-5 font-serif text-2xl">{form.id ? 'Chỉnh sửa tài khoản' : 'Tài khoản mới'}</h2>
              <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); save() }}>
                <Field label="Họ và tên"><input required className={field} value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} /></Field>
                <Field label="Email"><input required type="email" className={field} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></Field>
                <Field label="Vai trò"><select className={field} value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value as Role, classId: e.target.value === 'student' ? form.classId : '' })}>{(['student', 'teacher', 'admin'] as Role[]).map((role) => <option key={role} value={role}>{roleLabels[role]}</option>)}</select></Field>
                {form.role === 'student' && (
                  <Field label="Lớp học" hint="Học sinh bắt buộc thuộc một lớp."><select className={field} value={form.classId} onChange={(e) => setForm({ ...form, classId: e.target.value })}><option value="">Chọn lớp...</option>{classRooms.map((clazz) => <option key={clazz.id} value={clazz.id}>{clazz.name}</option>)}</select></Field>
                )}
                <Field label="Trạng thái"><select className={field} value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as 'active' | 'inactive' })}><option value="active">Hoạt động</option><option value="inactive">Tạm khóa</option></select></Field>
                {!form.id && <Field label="Mật khẩu ban đầu" hint="Để trống sẽ dùng mật khẩu mặc định 123456."><input type="password" className={field} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} /></Field>}
                <div className="flex gap-2"><button className={primary} disabled={saving}>{saving ? 'Đang lưu...' : 'Lưu tài khoản'}</button><button type="button" className={btn} onClick={() => setForm(null)}>Hủy</button></div>
              </form>
            </Card>
          )}
          <Card>
            <h2 className="font-serif text-2xl">Tổ chức lớp học</h2>
            <div className="my-4 flex flex-wrap gap-2">
              {classRooms.map((clazz) => (
                <span key={clazz.id} className="inline-flex items-center gap-2 rounded-xl border border-[#ddd4c7] px-3 py-2 text-xs"><strong>{clazz.name}</strong> · {clazz.studentCount} HS<button className="text-[#8f1f24]" onClick={() => removeClass(clazz)} aria-label={`Xóa lớp ${clazz.name}`}>×</button></span>
              ))}
              {!classRooms.length && <p className="text-sm text-[#8c877e]">Chưa có lớp học.</p>}
            </div>
            <form className="space-y-3" onSubmit={(e) => { e.preventDefault(); createClass() }}>
              <Field label="Tên lớp mới"><input className={field} placeholder="Ví dụ: 10A1" value={className} onChange={(e) => setClassName(e.target.value)} /></Field>
              <Field label="Giáo viên phụ trách"><select className={field} value={classTeacher} onChange={(e) => setClassTeacher(e.target.value)}><option value="">Chưa phân công</option>{teachers.map((teacher) => <option key={teacher.id} value={teacher.id}>{teacher.fullName}</option>)}</select></Field>
              <Field label="Năm học"><input className={field} value={classYear} onChange={(e) => setClassYear(e.target.value)} /></Field>
              <button className={btn} disabled={creatingClass}>{creatingClass ? 'Đang tạo...' : '+ Thêm lớp'}</button>
            </form>
          </Card>
        </div>
      </div>
    </div>
  )
}

/* ------------------------------- Config ------------------------------- */

interface PeriodForm {
  id: string | null
  name: string
  startYear: number
  endYear: number
  theme: string
  description: string
}

function AdminConfig() {
  const toast = useToast()
  const periods = useApiQuery(() => api.periods.list(), [])
  const settings = useApiQuery(() => api.settings.get(), [])
  const [periodForm, setPeriodForm] = useState<PeriodForm | null>(null)
  const [savingPeriod, setSavingPeriod] = useState(false)
  const [drafts, setDrafts] = useState<Record<string, string>>({})
  const [savingKey, setSavingKey] = useState('')
  const [bookId, setBookId] = useState('history-10')
  const [hiddenLessons, setHiddenLessons] = useState<string[]>([])
  const [resetting, setResetting] = useState(false)

  useEffect(() => {
    if (settings.data) {
      setDrafts(Object.fromEntries(settings.data.map((item: Setting) => [item.key, String(item.value)])))
    }
  }, [settings.data])

  const book = curriculumBooks.find((item) => item.id === bookId) ?? curriculumBooks[0]

  const savePeriod = async () => {
    if (!periodForm) return
    if (periodForm.name.trim().length < 3 || periodForm.theme.trim().length < 3) return toast.push('Tên và chủ đề cần tối thiểu 3 ký tự.', 'error')
    setSavingPeriod(true)
    try {
      if (periodForm.id) {
        await api.periods.update(periodForm.id, { name: periodForm.name, startYear: periodForm.startYear, endYear: periodForm.endYear, theme: periodForm.theme, description: periodForm.description })
        toast.push('Đã cập nhật giai đoạn.', 'success')
      } else {
        await api.periods.create({ name: periodForm.name, startYear: periodForm.startYear, endYear: periodForm.endYear, theme: periodForm.theme, description: periodForm.description })
        toast.push('Đã thêm giai đoạn.', 'success')
      }
      periods.reload()
      setPeriodForm(null)
    } catch (err) {
      toast.push(toMessage(err), 'error')
    } finally {
      setSavingPeriod(false)
    }
  }

  const removePeriod = async (period: Period) => {
    if (!window.confirm(`Xóa giai đoạn ${period.name}?`)) return
    try {
      await api.periods.remove(period.id)
      toast.push('Đã xóa giai đoạn.', 'success')
      periods.reload()
    } catch (err) {
      toast.push(toMessage(err), 'error')
    }
  }

  const saveSetting = async (setting: Setting) => {
    const draft = drafts[setting.key]
    let value: string | number | boolean = draft
    if (typeof setting.value === 'number') value = Number(draft)
    if (typeof setting.value === 'boolean') value = draft === 'true'
    setSavingKey(setting.key)
    try {
      await api.settings.update(setting.key, value)
      toast.push(`Đã lưu ${setting.label}.`, 'success')
      settings.reload()
    } catch (err) {
      toast.push(toMessage(err), 'error')
    } finally {
      setSavingKey('')
    }
  }

  const resetData = async () => {
    if (!window.confirm('Đặt lại toàn bộ dữ liệu mẫu? Mọi thay đổi sẽ mất và bạn sẽ được đăng xuất.')) return
    setResetting(true)
    try {
      await api.reset()
      window.location.hash = '/'
      window.location.reload()
    } catch (err) {
      toast.push(toMessage(err), 'error')
      setResetting(false)
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <div className="flex flex-col justify-between gap-5 border-b border-[#e8e2d8] pb-5 lg:flex-row lg:items-end">
          <div>
            <span className="section-kicker">Cấu trúc giáo trình THPT</span>
            <h2 className="font-serif text-3xl">3 quyển · {curriculumLessonCount} bài học</h2>
            <p className="mt-2 text-[#686d75]">Kiểm soát chương, bài và trạng thái hiển thị trong toàn hệ thống.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {curriculumBooks.map((item) => <button key={item.id} onClick={() => setBookId(item.id)} className={bookId === item.id ? primary : btn}>Lịch sử {item.grade}</button>)}
          </div>
        </div>
        <div className="mt-6 grid gap-5 lg:grid-cols-3">
          {book.chapters.map((chapter) => (
            <article key={chapter.id} className="rounded-xl border border-[#ddd4c7] bg-[#fbfaf6] p-4">
              <div className="mb-3 flex items-start justify-between gap-3">
                <div><h3 className="font-serif text-xl">{chapter.title}</h3><p className="mt-1 text-xs leading-5 text-[#686d75]">{chapter.theme}</p></div>
                <button className={btn} onClick={() => toast.push(`Đã chọn ${chapter.title} để cấu hình.`, 'info')}>Sửa</button>
              </div>
              <ul className="space-y-2">
                {chapter.lessons.map((lesson) => {
                  const hidden = hiddenLessons.includes(lesson.id)
                  return (
                    <li key={lesson.id} className={`rounded-xl border p-3 ${hidden ? 'border-dashed border-[#b9ad9e] opacity-60' : 'border-[#ddd4c7] bg-white'}`}>
                      <div className="flex items-center justify-between gap-3">
                        <span className="text-xs font-semibold leading-5">Bài {lesson.number}. {lesson.title}</span>
                        <button className={btn} onClick={() => { setHiddenLessons(hidden ? hiddenLessons.filter((id) => id !== lesson.id) : [...hiddenLessons, lesson.id]); toast.push(hidden ? 'Đã hiển thị bài học.' : 'Đã ẩn bài học (chỉ trong phiên).', 'info') }}>{hidden ? 'Hiện' : 'Ẩn'}</button>
                      </div>
                    </li>
                  )
                })}
              </ul>
            </article>
          ))}
        </div>
      </Card>

      <div className="grid items-start gap-6 xl:grid-cols-[1fr_380px]">
        <div>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-serif text-2xl">Giai đoạn lịch sử</h2>
            <button className={primary} onClick={() => setPeriodForm({ id: null, name: '', startYear: 1800, endYear: 1900, theme: '', description: '' })}>+ Thêm giai đoạn</button>
          </div>
          {periods.loading && <Loading />}
          {periods.error && <ErrorState message={periods.error} onRetry={periods.reload} />}
          <div className="grid gap-5 md:grid-cols-2">
            {(periods.data ?? []).map((period: Period, index) => (
              <Card key={period.id}>
                <div className="flex items-start justify-between gap-3"><span className="grid h-11 w-11 place-items-center rounded-xl bg-[#192a40] font-serif text-lg text-white">{String(index + 1).padStart(2, '0')}</span><Badge tone="neutral">{period.startYear} – {period.endYear}</Badge></div>
                <h2 className="mt-5 font-serif text-2xl">{period.name}</h2>
                <p className="mt-2 text-[#686d75]">{period.theme}</p>
                <p className="mt-1 line-clamp-2 text-xs leading-5 text-[#8c877e]">{period.description}</p>
                <div className="mt-6 flex gap-2">
                  <button className={btn} onClick={() => setPeriodForm({ id: period.id, name: period.name, startYear: period.startYear, endYear: period.endYear, theme: period.theme, description: period.description })}>Chỉnh sửa</button>
                  <button className={btn} onClick={() => removePeriod(period)}>Xóa</button>
                </div>
              </Card>
            ))}
          </div>
        </div>
        <div className="space-y-5">
          {periodForm && (
            <Card>
              <h2 className="mb-5 font-serif text-2xl">{periodForm.id ? 'Biên tập giai đoạn' : 'Giai đoạn mới'}</h2>
              <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); savePeriod() }}>
                <Field label="Tên giai đoạn"><input required className={field} value={periodForm.name} onChange={(e) => setPeriodForm({ ...periodForm, name: e.target.value })} /></Field>
                <div className="grid grid-cols-2 gap-4">
                  <Field label="Từ năm"><input type="number" className={field} value={periodForm.startYear} onChange={(e) => setPeriodForm({ ...periodForm, startYear: Number(e.target.value) })} /></Field>
                  <Field label="Đến năm"><input type="number" className={field} value={periodForm.endYear} onChange={(e) => setPeriodForm({ ...periodForm, endYear: Number(e.target.value) })} /></Field>
                </div>
                <Field label="Chủ đề"><input required className={field} value={periodForm.theme} onChange={(e) => setPeriodForm({ ...periodForm, theme: e.target.value })} /></Field>
                <Field label="Mô tả"><textarea rows={3} className={field} value={periodForm.description} onChange={(e) => setPeriodForm({ ...periodForm, description: e.target.value })} /></Field>
                <div className="flex gap-2"><button className={primary} disabled={savingPeriod}>{savingPeriod ? 'Đang lưu...' : 'Lưu giai đoạn'}</button><button type="button" className={btn} onClick={() => setPeriodForm(null)}>Hủy</button></div>
              </form>
            </Card>
          )}
          <Card>
            <h2 className="font-serif text-2xl">Thiết lập hệ thống</h2>
            <p className="mt-2 text-[#686d75]">Áp dụng ngay cho toàn bộ người dùng.</p>
            {settings.loading && <div className="mt-4"><Loading /></div>}
            {settings.error && <div className="mt-4"><ErrorState message={settings.error} onRetry={settings.reload} /></div>}
            <div className="mt-5 space-y-4">
              {(settings.data ?? []).map((setting: Setting) => (
                <div key={setting.key} className="rounded-xl border border-[#ddd4c7] p-4">
                  <span className="mb-2 block text-xs font-bold text-[#384454]">{setting.label}</span>
                  <div className="flex gap-2">
                    {typeof setting.value === 'boolean' ? (
                      <select className={field} value={drafts[setting.key] ?? 'false'} onChange={(e) => setDrafts({ ...drafts, [setting.key]: e.target.value })}><option value="true">Bật</option><option value="false">Tắt</option></select>
                    ) : (
                      <input type={typeof setting.value === 'number' ? 'number' : 'text'} className={field} value={drafts[setting.key] ?? ''} onChange={(e) => setDrafts({ ...drafts, [setting.key]: e.target.value })} />
                    )}
                    <button className={btn} onClick={() => saveSetting(setting)} disabled={savingKey === setting.key}>{savingKey === setting.key ? '...' : 'Lưu'}</button>
                  </div>
                  <span className="mt-2 block text-[10px] text-[#8c877e]">Cập nhật {formatDate(setting.updatedAt)}</span>
                </div>
              ))}
            </div>
          </Card>
          <Card>
            <h2 className="font-serif text-2xl">Dữ liệu mẫu</h2>
            <p className="mt-3 text-sm leading-6 text-[#686d75]">Khôi phục toàn bộ dữ liệu về trạng thái ban đầu trong db.json. Tài khoản demo dùng mật khẩu 123456.</p>
            <button className={`${btn} mt-4 w-full`} onClick={resetData} disabled={resetting}>{resetting ? 'Đang đặt lại...' : 'Đặt lại dữ liệu mẫu'}</button>
          </Card>
        </div>
      </div>
    </div>
  )
}

/* ------------------------------- Shell ------------------------------- */

const titles: Record<AdminTab, string> = {
  dashboard: 'Tổng quan hệ thống',
  users: 'Quản lý tài khoản',
  config: 'Cấu hình nội dung',
}

export default function AdminArea({ user, tab, dark, toggleTheme }: { user: SafeUser; tab: AdminTab; dark: boolean; toggleTheme: () => void }) {
  const { logout } = useAuth()
  return (
    <div className="min-h-screen bg-[#f2efe8] text-sm text-[#18283d]">
      <header className="sticky top-0 z-40 border-b border-[#ddd4c7] bg-[#fbfaf6]">
        <div className="mx-auto flex max-w-[1520px] flex-wrap items-center justify-between gap-3 px-5 py-4 sm:px-8">
          <button onClick={() => navigateTo(paths.admin('dashboard'))} className="flex min-h-11 items-center gap-3 text-left">
            <span className="grid h-11 w-11 place-items-center rounded-xl bg-[#8f1f24] font-serif text-xl font-bold text-white">S</span>
            <span><strong className="block font-serif text-xl">Lịch Sử</strong><span className="text-[#686d75]">Không gian quản trị</span></span>
          </button>
          <div className="flex items-center gap-2">
            <span className="mr-2 hidden text-right sm:block"><strong className="block">{user.fullName}</strong><span className="text-[#686d75]">Quản trị viên</span></span>
            <span className="grid h-10 w-10 place-items-center rounded-full bg-[#192a40] text-xs font-bold text-white">{initials(user.fullName)}</span>
            <button className={btn} onClick={toggleTheme} aria-label="Chuyển giao diện sáng tối">{dark ? '☀ Sáng' : '☾ Tối'}</button>
            <button className={btn} onClick={() => navigateTo(paths.home)}>Trang khách ↗</button>
            <button className={btn} onClick={async () => { await logout(); navigateTo(paths.home) }}>Đăng xuất</button>
          </div>
        </div>
        <nav aria-label="Màn hình quản trị viên" className="mx-auto flex max-w-[1520px] gap-2 overflow-x-auto px-5 sm:px-8">
          {tabs.map((item) => (
            <button key={item.id} aria-current={tab === item.id ? 'page' : undefined} onClick={() => navigateTo(paths.admin(item.id))} className={`flex min-h-12 shrink-0 items-center gap-2 border-b-2 px-4 font-semibold ${tab === item.id ? 'border-[#8f1f24] text-[#8f1f24]' : 'border-transparent text-[#686d75]'}`}>
              <span aria-hidden="true">{item.icon}</span>{item.label}
            </button>
          ))}
        </nav>
      </header>
      <main className="mx-auto max-w-[1520px] px-5 py-9 sm:px-8">
        <PageHeader eyebrow="Quản trị · Lịch sử THPT" title={titles[tab]} description={descriptions[tab]}>
          <span className="rounded-full border border-[#ddd4c7] bg-[#fbfaf6] px-4 py-2 text-[#686d75]">Dữ liệu cục bộ · db.json</span>
        </PageHeader>
        {tab === 'dashboard' && <AdminDashboard />}
        {tab === 'users' && <AdminUsers me={user} />}
        {tab === 'config' && <AdminConfig />}
      </main>
    </div>
  )
}
