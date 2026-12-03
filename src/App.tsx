import { useEffect, useState, type FormEvent, type ReactNode } from 'react'
import heroImage from './assets/dien-bien-phu.png'
import eventsAtlas from './assets/history-events-atlas.png'
import { api } from '../shared/api.js'
import type { ClassRoomView, HistoryEvent, SafeUser } from '../shared/api.js'
import { useApiQuery, toMessage } from './lib/data'
import { useAuth } from './lib/auth'
import { useRoute, paths, navigateTo, homePathForRole, routePath } from './lib/router'
import { Badge, Card, ErrorState, Field, Loading, btn, field, formatDate, formatDateTime, initials, primary, roleLabels, statusLabels, useToast } from './lib/ui'
import StudentArea from './StudentArea'
import TeacherArea from './TeacherArea'
import AdminArea from './AdminArea'

const toneGradients: Record<string, string> = {
  'tone-info': 'from-sky-950/90 via-sky-800/50',
  'tone-danger': 'from-red-950/90 via-red-800/50',
  'tone-gold': 'from-amber-950/90 via-red-900/50',
  'tone-dark': 'from-indigo-950/90 via-indigo-800/50',
}

function scopeOf(event: HistoryEvent) {
  return event.tag === 'Việt Nam' ? 'Lịch sử Việt Nam' : 'Lịch sử thế giới'
}

function atlasStyle(event: HistoryEvent) {
  if (!event.atlasPosition) return null
  return { backgroundImage: `url(${eventsAtlas})`, backgroundPosition: `${event.atlasPosition.x}% ${event.atlasPosition.y}%` }
}

function EventVisual({ event, className = '' }: { event: HistoryEvent; className?: string }) {
  const style = atlasStyle(event)
  if (!style) {
    return <img src={heroImage} alt={`Minh họa ${event.title}`} className={`absolute inset-0 h-full w-full object-cover transition duration-500 ${className}`} />
  }
  return (
    <div
      role="img"
      aria-label={`Minh họa ${event.title}`}
      className={`absolute inset-0 bg-cover bg-no-repeat transition duration-500 ${className}`}
      style={{ ...style, backgroundSize: '300% 200%' }}
    />
  )
}

/* ------------------------------- Header ------------------------------- */

function Header({ dark, toggleTheme }: { dark: boolean; toggleTheme: () => void }) {
  const { user, logout } = useAuth()
  const route = useRoute()
  const toast = useToast()
  const unread = useApiQuery(() => api.notifications.unreadCount(), [user?.id, route.kind], { enabled: !!user })

  const goHome = () => navigateTo(paths.home)
  const goTimeline = () => {
    navigateTo(paths.home, { keepScroll: true })
    window.setTimeout(() => document.getElementById('timeline')?.scrollIntoView({ behavior: 'smooth' }), 60)
  }

  const handleLogout = async () => {
    await logout()
    toast.push('Đã đăng xuất khỏi hệ thống.', 'success')
    navigateTo(paths.home)
  }

  return (
    <header className="sticky top-0 z-50 border-b border-[#e7e1d6] bg-[#fbfaf6]/95 backdrop-blur-md">
      <div className="mx-auto flex h-[78px] max-w-[1400px] items-center justify-between gap-4 px-5 sm:px-8">
        <button onClick={goHome} className="group flex min-h-11 items-center gap-3 text-left">
          <span className="grid h-11 w-11 place-items-center rounded-[13px] bg-[#8f1f24] text-lg font-bold text-white shadow-[0_6px_18px_rgba(143,31,36,.18)]">S</span>
          <span>
            <strong className="block font-serif text-[20px] leading-none text-[#18283d]">Lịch Sử</strong>
            <small className="mt-1 block text-[10px] font-bold uppercase tracking-[.16em] text-[#8b8275]">Lịch sử THPT</small>
          </span>
        </button>
        <nav className="hidden items-center gap-8 text-sm font-semibold text-[#5e6470] md:flex">
          <button className={route.kind === 'home' ? 'text-[#8f1f24]' : 'hover:text-[#18283d]'} onClick={goHome}>Trang chủ</button>
          <button className={route.kind === 'event' ? 'text-[#8f1f24]' : 'hover:text-[#18283d]'} onClick={goTimeline}>Dòng lịch sử</button>
          <button className="hover:text-[#18283d]" onClick={() => { goHome(); window.setTimeout(() => document.getElementById('about')?.scrollIntoView({ behavior: 'smooth' }), 60) }}>Về dự án</button>
        </nav>
        <div className="flex items-center gap-2">
          <button
            onClick={toggleTheme}
            aria-label={dark ? 'Chuyển sang giao diện sáng' : 'Chuyển sang giao diện tối'}
            title={dark ? 'Giao diện sáng' : 'Giao diện tối'}
            className="grid h-10 w-10 place-items-center rounded-xl border border-[#d7d0c4] bg-white text-[#18283d] shadow-sm transition hover:-translate-y-0.5 hover:border-[#8f1f24]"
          >
            {dark ? '☀' : '☾'}
          </button>
          {user ? (
            <>
              <button
                onClick={() => navigateTo(paths.notifications)}
                className="relative grid h-10 w-10 place-items-center rounded-xl border border-[#d7d0c4] bg-white text-[#18283d] shadow-sm transition hover:-translate-y-0.5 hover:border-[#8f1f24]"
                aria-label="Thông báo"
              >
                ♢
                {(unread.data ?? 0) > 0 && (
                  <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-[#8f1f24] px-1 text-[10px] font-bold text-white">{unread.data}</span>
                )}
              </button>
              <details className="relative">
                <summary className="flex h-10 cursor-pointer list-none items-center gap-2 rounded-xl border border-[#d7d0c4] bg-white px-2 text-sm font-bold text-[#18283d] shadow-sm">
                  <span className="grid h-7 w-7 place-items-center rounded-full bg-[#192a40] text-[10px] font-bold text-white">{initials(user.fullName)}</span>
                  <span className="hidden max-w-[130px] truncate sm:inline">{user.fullName}</span>
                  <span aria-hidden="true" className="text-xs text-[#8c877e]">▾</span>
                </summary>
                <div className="absolute right-0 mt-2 w-60 overflow-hidden rounded-xl border border-[#ddd4c7] bg-white p-2 shadow-xl">
                  <p className="px-3 py-2 text-xs text-[#77736d]">{roleLabels[user.role]}</p>
                  <button className="block w-full rounded-lg px-3 py-2 text-left text-sm font-semibold hover:bg-[#f2efe8]" onClick={() => navigateTo(homePathForRole(user.role))}>Không gian của tôi</button>
                  <button className="block w-full rounded-lg px-3 py-2 text-left text-sm font-semibold hover:bg-[#f2efe8]" onClick={() => navigateTo(paths.profile)}>Hồ sơ cá nhân</button>
                  <button className="block w-full rounded-lg px-3 py-2 text-left text-sm font-semibold hover:bg-[#f2efe8]" onClick={() => navigateTo(paths.settings)}>Cài đặt</button>
                  <button className="block w-full rounded-lg px-3 py-2 text-left text-sm font-semibold text-[#8f1f24] hover:bg-red-50" onClick={handleLogout}>Đăng xuất</button>
                </div>
              </details>
            </>
          ) : (
            <button onClick={() => navigateTo(paths.login)} className="flex min-h-11 items-center gap-2 rounded-xl border border-[#d7d0c4] bg-white px-3 py-2.5 text-sm font-bold text-[#18283d] shadow-sm transition hover:-translate-y-0.5 hover:border-[#8f1f24] sm:px-4">
              Đăng nhập
            </button>
          )}
        </div>
      </div>
    </header>
  )
}

/* ------------------------------- Home ------------------------------- */

function Home() {
  const toast = useToast()
  const overview = useApiQuery(() => api.public.overview(), [])
  const [selectedId, setSelectedId] = useState('e-06')
  const events = overview.data?.events ?? []
  const activeIndex = Math.max(0, events.findIndex((event) => event.id === selectedId))
  const event = events[activeIndex]

  return (
    <main>
      <section className="relative overflow-hidden border-b border-[#e7e1d6]">
        <div className="absolute inset-0 opacity-[.055] [background-image:radial-gradient(#203853_1px,transparent_1px)] [background-size:24px_24px]" />
        <div className="relative mx-auto grid max-w-[1400px] items-center gap-14 px-5 py-16 sm:px-8 lg:grid-cols-[.9fr_1.1fr] lg:py-24">
          <div>
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#d9d0c3] bg-white px-4 py-2 text-xs font-bold uppercase tracking-[.15em] text-[#8f1f24]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#8f1f24]" /> Kiến thức Lịch sử THPT
            </div>
            <h1 className="max-w-[650px] font-serif text-[40px] font-semibold leading-[.98] tracking-[-.04em] text-[#18283d]">
              Chạm vào quá khứ,<br /><span className="italic text-[#8f1f24]">hiểu thêm</span> hôm nay.
            </h1>
            <p className="mt-7 max-w-[610px] text-lg leading-8 text-[#686d75]">
              Hệ thống hóa kiến thức Lịch sử THPT từ Việt Nam đến thế giới qua những cột mốc, câu chuyện và tư liệu trực quan, dễ hiểu.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <button onClick={() => document.getElementById('timeline')?.scrollIntoView({ behavior: 'smooth' })} className="flex min-h-12 items-center gap-3 rounded-xl bg-[#8f1f24] px-6 py-3.5 text-sm font-bold text-white shadow-[0_10px_24px_rgba(143,31,36,.22)] transition hover:-translate-y-0.5">
                Khám phá dòng lịch sử <span aria-hidden="true">→</span>
              </button>
              <button onClick={() => navigateTo(paths.event('e-06'))} className="rounded-xl border border-[#d7d0c4] bg-white px-6 py-3.5 text-sm font-bold text-[#18283d] transition hover:border-[#18283d]">Sự kiện nổi bật</button>
            </div>
            <div className="mt-12 flex gap-10 border-t border-[#ded7cd] pt-6">
              <div><strong className="font-serif text-3xl text-[#18283d]">3</strong><span className="block text-xs text-[#7c7b79]">khối lớp 10–12</span></div>
              <div><strong className="font-serif text-3xl text-[#18283d]">{overview.data?.stats.events ?? '—'}</strong><span className="block text-xs text-[#7c7b79]">sự kiện tiêu biểu</span></div>
              <div><strong className="font-serif text-3xl text-[#18283d]">2</strong><span className="block text-xs text-[#7c7b79]">mạch kiến thức</span></div>
            </div>
          </div>
          <div className="relative">
            <div className="absolute -inset-5 rotate-2 rounded-[32px] border border-[#cfc5b5]" />
            <div className="relative overflow-hidden rounded-[26px] bg-[#18283d] shadow-[0_28px_70px_rgba(24,40,61,.22)]">
              <img src={heroImage} alt="Minh họa chiến dịch Điện Biên Phủ" className="h-[520px] w-full object-cover opacity-90" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#111c2d] via-transparent to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-8 text-white">
                <span className="text-xs font-bold uppercase tracking-[.18em] text-[#f0c7a0]">Sự kiện nổi bật · 1954</span>
                <h2 className="mt-2 font-serif text-3xl font-semibold">Chiến thắng Điện Biên Phủ</h2>
                <p className="mt-2 text-sm text-white/70">“Lừng lẫy năm châu, chấn động địa cầu”</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="timeline" className="bg-[#f2efe8] py-20">
        <div className="mx-auto max-w-[1400px] px-5 sm:px-8">
          <div className="mb-10 flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div><span className="section-kicker">Việt Nam & thế giới</span><h2 className="section-title">Lịch sử trong cùng một dòng chảy</h2></div>
            <p className="max-w-md text-sm leading-6 text-[#73716c]">Đối chiếu những dấu mốc quan trọng trong chương trình THPT để thấy mối liên hệ giữa lịch sử dân tộc và thế giới.</p>
          </div>
          <div className="rounded-[28px] border border-[#ddd4c7] bg-[#fbfaf6] p-5 shadow-[0_18px_50px_rgba(43,47,48,.07)] sm:p-8">
            {overview.loading && <Loading />}
            {overview.error && <ErrorState message={overview.error} onRetry={overview.reload} />}
            {!overview.loading && !overview.error && event && (
              <>
                <div className="relative flex justify-between gap-2 overflow-x-auto pb-8 pt-3">
                  <div className="absolute left-8 right-8 top-[29px] h-px bg-[#c9c0b3]" />
                  {events.map((item, index) => (
                    <button key={item.id} onMouseEnter={() => setSelectedId(item.id)} onFocus={() => setSelectedId(item.id)} onClick={() => setSelectedId(item.id)} className="group relative z-10 min-w-[100px] text-center">
                      <span className={`mx-auto block h-4 w-4 rounded-full border-4 transition-all ${activeIndex === index ? 'scale-125 border-[#8f1f24] bg-white shadow-[0_0_0_5px_rgba(143,31,36,.12)]' : 'border-[#b4aa9c] bg-[#fbfaf6] group-hover:border-[#8f1f24]'}`} />
                      <strong className={`mt-4 block font-serif text-lg ${activeIndex === index ? 'text-[#8f1f24]' : 'text-[#555b63]'}`}>{item.year}</strong>
                      <span className="mt-1 block text-[11px] text-[#8c877e]">{item.title}</span>
                    </button>
                  ))}
                </div>
                <div className="grid overflow-hidden rounded-2xl bg-[#192a40] text-white md:grid-cols-[1.05fr_.95fr]">
                  <div className="relative min-h-[290px]">
                    <EventVisual event={event} />
                    <div className={`absolute inset-0 bg-gradient-to-r ${toneGradients[event.tone] ?? toneGradients['tone-info']} to-transparent`} />
                    <span className="absolute left-6 top-6 rounded-full bg-white/90 px-3 py-1.5 text-xs font-bold text-[#8f1f24]">{scopeOf(event)} · {event.year}</span>
                  </div>
                  <div className="flex flex-col justify-center p-8 md:p-10">
                    <span className="text-xs font-bold uppercase tracking-[.18em] text-[#d8b590]">{scopeOf(event)} · Chương trình THPT</span>
                    <h3 className="mt-3 font-serif text-4xl leading-tight">{event.title}</h3>
                    <p className="mt-4 text-sm text-white/65">⌖ {event.location || 'Việt Nam'}</p>
                    <p className="mt-5 text-sm leading-7 text-white/72">{event.summary}</p>
                    <button onClick={() => navigateTo(paths.event(event.id))} className="mt-7 flex w-fit items-center gap-3 border-b border-[#d8b590] pb-1 text-sm font-bold text-[#f4dcc4]">Xem chi tiết sự kiện <span aria-hidden="true">→</span></button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </section>

      <section id="about" className="mx-auto max-w-[1400px] px-5 py-16 sm:px-8">
        <div className="grid gap-8 rounded-[28px] border border-[#ddd4c7] bg-white p-8 md:grid-cols-3">
          <div>
            <span className="section-kicker">Về dự án</span>
            <h2 className="font-serif text-3xl text-[#18283d]">Sử Việt</h2>
            <p className="mt-3 text-sm leading-7 text-[#686d75]">Website học Lịch sử THPT theo dòng thời gian, sơ đồ nhân quả và bài tập tương tác, phục vụ học sinh, giáo viên và quản trị viên.</p>
          </div>
          <div className="rounded-2xl bg-[#f2efe8] p-5">
            <strong className="block text-sm text-[#18283d]">Học sinh</strong>
            <p className="mt-2 text-xs leading-6 text-[#686d75]">Theo dõi trục thời gian, khám phá quan hệ nhân quả, làm quiz và nộp bài tự luận.</p>
          </div>
          <div className="rounded-2xl bg-[#f2efe8] p-5">
            <strong className="block text-sm text-[#18283d]">Giáo viên & quản trị</strong>
            <p className="mt-2 text-xs leading-6 text-[#686d75]">Biên soạn sự kiện, dựng trục thời gian, giao và chấm bài; quản lý tài khoản và cấu hình hệ thống.</p>
          </div>
        </div>
        <div className="mt-8 flex flex-wrap items-center justify-between gap-3 text-xs text-[#8c877e]">
          <span>© 2025 Sử Việt · Đồ án Website Lịch sử THPT</span>
          <button className="font-bold text-[#8f1f24]" onClick={() => toast.push('Tài liệu dự án nằm trong thư mục docs/ của mã nguồn.', 'info')}>Tài liệu dự án</button>
        </div>
      </section>
    </main>
  )
}

/* ------------------------------- Event detail ------------------------------- */

function EventDetail({ id }: { id: string }) {
  const toast = useToast()
  const query = useApiQuery(() => api.events.get(id), [id])
  const related = useApiQuery(async () => {
    const event = await api.events.get(id)
    const list = await api.events.list({ periodId: event.periodId })
    return list.filter((item) => item.id !== id).slice(0, 3)
  }, [id])

  if (query.loading) return <div className="mx-auto max-w-[1400px] px-5 py-16 sm:px-8"><Loading /></div>
  if (query.error || !query.data) {
    return (
      <div className="mx-auto max-w-[900px] px-5 py-20 sm:px-8">
        <ErrorState message={query.error ?? 'Không tìm thấy sự kiện.'} onRetry={query.reload} />
        <button onClick={() => navigateTo(paths.home)} className={`${primary} mt-6`}>Về trang chủ</button>
      </div>
    )
  }

  const event = query.data
  const style = atlasStyle(event)
  const paragraphs = event.description.split(/\n+/).filter(Boolean)

  return (
    <main className="pb-20">
      <section className="relative overflow-hidden bg-[#192a40] text-white">
        {style ? (
          <div className="absolute inset-0 bg-cover opacity-35" style={{ ...style, backgroundSize: '300% 200%' }} />
        ) : (
          <img src={heroImage} alt="" className="absolute inset-0 h-full w-full object-cover opacity-35" />
        )}
        <div className="absolute inset-0 bg-gradient-to-r from-[#132135] via-[#192a40]/90 to-[#192a40]/35" />
        <div className="relative mx-auto max-w-[1400px] px-5 py-20 sm:px-8 lg:py-28">
          <button onClick={() => navigateTo(paths.home)} className="mb-12 flex min-h-11 items-center gap-2 text-sm text-white/70 hover:text-white">← Trở về dòng thời gian</button>
          <span className="inline-flex rounded-full bg-[#8f1f24] px-4 py-2 text-xs font-bold uppercase tracking-[.16em]">{scopeOf(event)} · Năm {event.year}</span>
          <h1 className="mt-6 max-w-4xl font-serif text-[clamp(48px,7vw,88px)] font-semibold leading-[.98] tracking-[-.035em]">{event.title}</h1>
          <div className="mt-10 flex flex-wrap gap-7 text-sm text-white/75">
            <span className="flex items-center gap-2">▦ {event.date ? formatDate(event.date) : `Năm ${event.year}`}</span>
            <span className="flex items-center gap-2">⌖ {event.location || 'Đang cập nhật'}</span>
          </div>
        </div>
      </section>

      <div className="mx-auto grid max-w-[1400px] gap-12 px-5 pt-16 sm:px-8 lg:grid-cols-[1fr_320px]">
        <article className="space-y-14">
          <section className="story-section"><span>01</span><div><h2>Tóm tắt sự kiện</h2><p>{event.summary}</p></div></section>
          <section className="story-section"><span>02</span><div><h2>Diễn biến & bối cảnh</h2>{paragraphs.map((paragraph, index) => <p key={index}>{paragraph}</p>)}</div></section>
          <section className="story-section"><span>03</span><div><h2>Giá trị lịch sử</h2><p>Sự kiện năm {event.year} là một mắt xích quan trọng trong tiến trình lịch sử {event.tag === 'Việt Nam' ? 'dân tộc' : 'thế giới'}, giúp người học kết nối nguyên nhân, diễn biến và hệ quả với các mốc xung quanh.</p><blockquote>“Dân ta phải biết sử ta, cho tường gốc tích nước nhà Việt Nam.”<cite>— Chủ tịch Hồ Chí Minh</cite></blockquote></div></section>
          <section>
            <div className="mb-5 flex items-end justify-between"><div><span className="section-kicker">Tư liệu đa phương tiện</span><h2 className="font-serif text-4xl text-[#18283d]">Khoảnh khắc lịch sử</h2></div><span className="text-sm text-[#77736d]">Tư liệu minh họa</span></div>
            <button
              className="group relative block w-full overflow-hidden rounded-2xl text-left"
              onClick={() => toast.push('Tư liệu video tương tác sẽ được bổ sung ở mốc 4 của dự án.', 'info')}
            >
              <img src={heroImage} alt="Tư liệu lịch sử" className="h-[420px] w-full object-cover transition duration-700 group-hover:scale-105" />
              <span className="absolute inset-0 bg-black/25" />
              <span className="absolute inset-0 grid place-items-center"><span className="grid h-16 w-16 place-items-center rounded-full bg-white pl-1 text-lg text-[#8f1f24] shadow-xl">▶</span></span>
              <span className="absolute bottom-5 left-6 text-sm font-bold text-white">Xem phim tư liệu: {event.title}</span>
            </button>
          </section>
        </article>
        <aside>
          <div className="sticky top-[102px] rounded-2xl border border-[#ddd4c7] bg-white p-6 shadow-[0_14px_40px_rgba(43,47,48,.07)]">
            <span className="section-kicker">Đề xuất tìm hiểu</span><h3 className="mt-2 font-serif text-2xl text-[#18283d]">Sự kiện liên quan</h3>
            <div className="mt-5 divide-y divide-[#e8e2d8]">
              {(related.data ?? []).map((item) => (
                <button key={item.id} onClick={() => navigateTo(paths.event(item.id))} className="group flex w-full min-h-14 items-center gap-4 py-5 text-left">
                  <span className="font-serif text-lg font-bold text-[#8f1f24]">{item.year}</span>
                  <span className="flex-1 text-sm font-semibold text-[#384454] group-hover:text-[#8f1f24]">{item.title}</span>
                  <span aria-hidden="true">→</span>
                </button>
              ))}
              {!related.loading && !(related.data ?? []).length && <p className="py-4 text-xs text-[#8c877e]">Chưa có sự kiện cùng giai đoạn.</p>}
            </div>
            <div className="mt-5 rounded-xl bg-[#f2efe8] p-4 text-xs leading-5 text-[#6d6a65]">
              <strong className="mb-1 block text-[#18283d]">Ghi chú học tập</strong>
              Đăng nhập để tạo dòng thời gian, làm quiz và nộp bài tập về sự kiện này.
              <button onClick={() => navigateTo(paths.login)} className="mt-3 block font-bold text-[#8f1f24]">Đăng nhập ngay →</button>
            </div>
          </div>
        </aside>
      </div>
    </main>
  )
}

/* ------------------------------- Auth pages ------------------------------- */

function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <main className="grid min-h-[calc(100vh-78px)] lg:grid-cols-[.9fr_1.1fr]">
      <section className="relative hidden overflow-hidden bg-[#192a40] lg:block">
        <img src={heroImage} alt="" className="absolute inset-0 h-full w-full object-cover opacity-45" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#111c2d] via-[#192a40]/45 to-transparent" />
        <div className="absolute bottom-14 left-14 right-14 text-white">
          <blockquote className="max-w-xl font-serif text-4xl leading-tight">“Dân ta phải biết sử ta, cho tường gốc tích nước nhà Việt Nam.”</blockquote>
          <p className="mt-4 text-sm text-white/65">— Chủ tịch Hồ Chí Minh</p>
        </div>
      </section>
      <section className="flex items-center justify-center bg-[#f2efe8] px-5 py-14">
        <div className="w-full max-w-[520px]">{children}</div>
      </section>
    </main>
  )
}

function LoginPage({ notice }: { notice?: string }) {
  const { login } = useAuth()
  const toast = useToast()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [pending, setPending] = useState(false)

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    setError('')
    setPending(true)
    try {
      const user = await login(email.trim(), password)
      toast.push(`Chào mừng ${user.fullName} quay trở lại!`, 'success')
      navigateTo(homePathForRole(user.role))
    } catch (err) {
      setError(toMessage(err))
    } finally {
      setPending(false)
    }
  }

  const demo = async (role: 'student' | 'teacher' | 'admin') => {
    const accounts = {
      student: 'minhanh@suviet.edu.vn',
      teacher: 'huong.nguyen@suviet.edu.vn',
      admin: 'admin@suviet.edu.vn',
    }
    setEmail(accounts[role])
    setPassword('123456')
    setPending(true)
    setError('')
    try {
      const user = await login(accounts[role], '123456')
      toast.push(`Đăng nhập demo với vai trò ${roleLabels[user.role]}.`, 'success')
      navigateTo(homePathForRole(user.role))
    } catch (err) {
      setError(toMessage(err))
    } finally {
      setPending(false)
    }
  }

  return (
    <AuthLayout>
      <span className="section-kicker">Chào mừng trở lại</span>
      <h1 className="mt-2 font-serif text-5xl font-semibold text-[#18283d]">Đăng nhập</h1>
      <p className="mt-3 text-sm text-[#74716b]">Tiếp tục hành trình khám phá lịch sử của bạn.</p>
      {notice && <p className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs font-semibold text-amber-800">{notice}</p>}
      <form onSubmit={submit} className="mt-8 rounded-2xl border border-[#ddd4c7] bg-white p-6 shadow-[0_18px_50px_rgba(43,47,48,.08)] sm:p-8">
        <label className="form-label" htmlFor="login-email">Email</label>
        <input id="login-email" type="email" className="form-input" placeholder="tenban@suviet.edu.vn" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" />
        <div className="flex items-center justify-between">
          <label className="form-label" htmlFor="login-password">Mật khẩu</label>
          <button type="button" onClick={() => navigateTo(paths.forgot)} className="mb-2 text-xs font-semibold text-[#8f1f24]">Quên mật khẩu?</button>
        </div>
        <input id="login-password" type="password" className="form-input" placeholder="Tối thiểu 6 ký tự" value={password} onChange={(e) => setPassword(e.target.value)} required autoComplete="current-password" />
        {error && <p role="alert" className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-[#8f1f24]">{error}</p>}
        <button disabled={pending} className="flex w-full items-center justify-center gap-3 rounded-xl bg-[#8f1f24] px-5 py-3.5 text-sm font-bold text-white shadow-[0_10px_24px_rgba(143,31,36,.2)] disabled:opacity-60">{pending ? 'Đang đăng nhập...' : 'Đăng nhập'} <span aria-hidden="true">→</span></button>
        <p className="mt-5 text-center text-sm text-[#77736d]">Chưa có tài khoản? <button type="button" onClick={() => navigateTo(paths.register)} className="font-bold text-[#8f1f24]">Đăng ký</button></p>
      </form>
      <div className="mt-5 rounded-2xl border border-[#ddd4c7] bg-white p-4">
        <p className="text-xs font-bold uppercase tracking-wide text-[#8c877e]">Tài khoản demo · mật khẩu 123456</p>
        <div className="mt-3 grid gap-2 sm:grid-cols-3">
          <button onClick={() => demo('student')} className={btn}>Học sinh</button>
          <button onClick={() => demo('teacher')} className={btn}>Giáo viên</button>
          <button onClick={() => demo('admin')} className={btn}>Quản trị</button>
        </div>
      </div>
    </AuthLayout>
  )
}

function RegisterPage() {
  const { register } = useAuth()
  const toast = useToast()
  const publicData = useApiQuery(() => api.public.overview(), [])
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [classId, setClassId] = useState('')
  const [error, setError] = useState('')
  const [pending, setPending] = useState(false)

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    setError('')
    if (password.length < 6) return setError('Mật khẩu cần tối thiểu 6 ký tự.')
    if (password !== confirm) return setError('Mật khẩu xác nhận không khớp.')
    setPending(true)
    try {
      const user = await register({ fullName, email, password, classId: classId || null })
      toast.push(`Tạo tài khoản thành công. Chào mừng ${user.fullName}!`, 'success')
      navigateTo(paths.student('dashboard'))
    } catch (err) {
      setError(toMessage(err))
    } finally {
      setPending(false)
    }
  }

  return (
    <AuthLayout>
      <span className="section-kicker">Bắt đầu hành trình</span>
      <h1 className="mt-2 font-serif text-5xl font-semibold text-[#18283d]">Tạo tài khoản</h1>
      <p className="mt-3 text-sm text-[#74716b]">Gia nhập cộng đồng học Lịch sử THPT Việt Nam & thế giới.</p>
      <form onSubmit={submit} className="mt-8 rounded-2xl border border-[#ddd4c7] bg-white p-6 shadow-[0_18px_50px_rgba(43,47,48,.08)] sm:p-8">
        <label className="form-label" htmlFor="reg-name">Họ và tên</label>
        <input id="reg-name" className="form-input" value={fullName} onChange={(e) => setFullName(e.target.value)} required minLength={3} placeholder="Nguyễn Văn A" />
        <label className="form-label" htmlFor="reg-email">Email</label>
        <input id="reg-email" type="email" className="form-input" value={email} onChange={(e) => setEmail(e.target.value)} required placeholder="tenban@email.com" autoComplete="email" />
        <label className="form-label" htmlFor="reg-class">Lớp học (nếu có)</label>
        <select id="reg-class" className="form-input" value={classId} onChange={(e) => setClassId(e.target.value)}>
          <option value="">Chưa phân lớp</option>
          {(publicData.data?.classes ?? []).map((item) => <option key={item.id} value={item.id}>{item.name} · {item.schoolYear}</option>)}
        </select>
        <label className="form-label" htmlFor="reg-password">Mật khẩu</label>
        <input id="reg-password" type="password" className="form-input" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={6} placeholder="Tối thiểu 6 ký tự" autoComplete="new-password" />
        <label className="form-label" htmlFor="reg-confirm">Xác nhận mật khẩu</label>
        <input id="reg-confirm" type="password" className="form-input" value={confirm} onChange={(e) => setConfirm(e.target.value)} required autoComplete="new-password" />
        {error && <p role="alert" className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-[#8f1f24]">{error}</p>}
        <button disabled={pending} className="flex w-full items-center justify-center gap-3 rounded-xl bg-[#8f1f24] px-5 py-3.5 text-sm font-bold text-white shadow-[0_10px_24px_rgba(143,31,36,.2)] disabled:opacity-60">{pending ? 'Đang tạo tài khoản...' : 'Tạo tài khoản'} <span aria-hidden="true">→</span></button>
        <p className="mt-5 text-center text-sm text-[#77736d]">Đã có tài khoản? <button type="button" onClick={() => navigateTo(paths.login)} className="font-bold text-[#8f1f24]">Đăng nhập</button></p>
      </form>
    </AuthLayout>
  )
}

function ForgotPage() {
  const toast = useToast()
  const [email, setEmail] = useState('')
  return (
    <AuthLayout>
      <span className="section-kicker">Khôi phục truy cập</span>
      <h1 className="mt-2 font-serif text-5xl font-semibold text-[#18283d]">Quên mật khẩu</h1>
      <p className="mt-3 text-sm text-[#74716b]">Nhập email đã đăng ký để nhận hướng dẫn đặt lại mật khẩu.</p>
      <form
        className="mt-8 rounded-2xl border border-[#ddd4c7] bg-white p-6 shadow-[0_18px_50px_rgba(43,47,48,.08)] sm:p-8"
        onSubmit={(event) => {
          event.preventDefault()
          toast.push(`Nếu ${email} tồn tại, hướng dẫn đặt lại đã được gửi (mô phỏng).`, 'success')
        }}
      >
        <label className="form-label" htmlFor="forgot-email">Email</label>
        <input id="forgot-email" type="email" className="form-input" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="tenban@suviet.edu.vn" />
        <p className="mb-5 rounded-xl bg-[#f2efe8] p-4 text-xs leading-6 text-[#686d75]">Bản demo không gửi email thật. Tài khoản mẫu dùng mật khẩu <strong>123456</strong>; quản trị viên có thể đặt lại mật khẩu trong màn hình quản lý tài khoản.</p>
        <button className="flex w-full items-center justify-center gap-3 rounded-xl bg-[#8f1f24] px-5 py-3.5 text-sm font-bold text-white shadow-[0_10px_24px_rgba(143,31,36,.2)]">Gửi hướng dẫn <span aria-hidden="true">→</span></button>
        <p className="mt-5 text-center text-sm text-[#77736d]"><button type="button" onClick={() => navigateTo(paths.login)} className="font-bold text-[#8f1f24]">← Về đăng nhập</button></p>
      </form>
    </AuthLayout>
  )
}

/* ------------------------------- Account pages ------------------------------- */

function ProfilePage({ user }: { user: SafeUser }) {
  const { setUser } = useAuth()
  const toast = useToast()
  const [fullName, setFullName] = useState(user.fullName)
  const [pending, setPending] = useState(false)
  const classes = useApiQuery(() => api.classes.list(), [user.id], { enabled: user.role === 'student' })
  const classRoom = (classes.data ?? [])[0] as ClassRoomView | undefined

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    setPending(true)
    try {
      const updated = await api.auth.updateProfile({ fullName })
      setUser(updated)
      toast.push('Đã cập nhật hồ sơ cá nhân.', 'success')
    } catch (err) {
      toast.push(toMessage(err), 'error')
    } finally {
      setPending(false)
    }
  }

  return (
    <main className="mx-auto max-w-[1100px] px-5 py-12 sm:px-8">
      <div className="mb-8">
        <span className="section-kicker">Tài khoản</span>
        <h1 className="font-serif text-4xl font-semibold text-[#18283d]">Hồ sơ cá nhân</h1>
        <p className="mt-3 text-sm text-[#73716c]">Quản lý thông tin hiển thị và bảo mật tài khoản của bạn.</p>
      </div>
      <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
        <Card>
          <div className="grid h-20 w-20 place-items-center rounded-full bg-[#192a40] font-serif text-2xl font-bold text-white">{initials(user.fullName)}</div>
          <h2 className="mt-4 font-serif text-2xl text-[#18283d]">{user.fullName}</h2>
          <p className="mt-1 text-sm text-[#686d75]">{user.email}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Badge tone="info">{roleLabels[user.role]}</Badge>
            <Badge tone={user.status === 'active' ? 'success' : 'warning'}>{statusLabels[user.status]}</Badge>
          </div>
          <dl className="mt-6 space-y-3 border-t border-[#e8e2d8] pt-5 text-sm">
            <div className="flex justify-between gap-3"><dt className="text-[#77736d]">Lớp</dt><dd className="font-semibold text-[#384454]">{classRoom ? classRoom.name : '—'}</dd></div>
            <div className="flex justify-between gap-3"><dt className="text-[#77736d]">Giáo viên chủ nhiệm</dt><dd className="text-right font-semibold text-[#384454]">{classRoom?.teacherName ?? '—'}</dd></div>
            <div className="flex justify-between gap-3"><dt className="text-[#77736d]">Tham gia</dt><dd className="font-semibold text-[#384454]">{formatDate(user.createdAt)}</dd></div>
            <div className="flex justify-between gap-3"><dt className="text-[#77736d]">Đăng nhập gần nhất</dt><dd className="text-right font-semibold text-[#384454]">{formatDateTime(user.lastLoginAt)}</dd></div>
          </dl>
        </Card>
        <div className="space-y-6">
          <Card>
            <h2 className="font-serif text-2xl text-[#18283d]">Thông tin hiển thị</h2>
            <form className="mt-5 space-y-4" onSubmit={submit}>
              <Field label="Họ và tên"><input className={field} value={fullName} onChange={(e) => setFullName(e.target.value)} required minLength={3} /></Field>
              <Field label="Email" hint="Email dùng để đăng nhập, liên hệ quản trị viên nếu cần thay đổi."><input className={field} value={user.email} disabled /></Field>
              <div className="flex flex-wrap gap-2">
                <button className={primary} disabled={pending}>{pending ? 'Đang lưu...' : 'Lưu thay đổi'}</button>
                <button type="button" className={btn} onClick={() => navigateTo(paths.settings)}>Đổi mật khẩu</button>
              </div>
            </form>
          </Card>
          <Card>
            <h2 className="font-serif text-2xl text-[#18283d]">Lối tắt</h2>
            <div className="mt-4 grid gap-2 sm:grid-cols-3">
              <button className={btn} onClick={() => navigateTo(homePathForRole(user.role))}>Không gian của tôi</button>
              <button className={btn} onClick={() => navigateTo(paths.notifications)}>Thông báo</button>
              <button className={btn} onClick={() => navigateTo(paths.settings)}>Cài đặt</button>
            </div>
          </Card>
        </div>
      </div>
    </main>
  )
}

function SettingsPage({ user, dark, toggleTheme }: { user: SafeUser; dark: boolean; toggleTheme: () => void }) {
  const { logout, setUser } = useAuth()
  const toast = useToast()
  const [oldPassword, setOldPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [pending, setPending] = useState(false)

  const changePassword = async (event: FormEvent) => {
    event.preventDefault()
    if (newPassword.length < 6) return toast.push('Mật khẩu mới cần tối thiểu 6 ký tự.', 'error')
    if (newPassword !== confirm) return toast.push('Mật khẩu xác nhận không khớp.', 'error')
    setPending(true)
    try {
      await api.auth.changePassword(oldPassword, newPassword)
      toast.push('Đã đổi mật khẩu thành công.', 'success')
      setOldPassword('')
      setNewPassword('')
      setConfirm('')
    } catch (err) {
      toast.push(toMessage(err), 'error')
    } finally {
      setPending(false)
    }
  }

  const resetData = async () => {
    if (!window.confirm('Đặt lại toàn bộ dữ liệu về bản mẫu? Bạn sẽ được đăng xuất.')) return
    await api.reset()
    setUser(null)
    toast.push('Đã khôi phục dữ liệu mẫu.', 'success')
    navigateTo(paths.home)
  }

  const handleLogout = async () => {
    await logout()
    toast.push('Đã đăng xuất.', 'info')
    navigateTo(paths.home)
  }

  return (
    <main className="mx-auto max-w-[1100px] px-5 py-12 sm:px-8">
      <div className="mb-8">
        <span className="section-kicker">Tùy chọn</span>
        <h1 className="font-serif text-4xl font-semibold text-[#18283d]">Cài đặt</h1>
        <p className="mt-3 text-sm text-[#73716c]">Tùy chỉnh giao diện, bảo mật và quản lý dữ liệu mẫu.</p>
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <h2 className="font-serif text-2xl text-[#18283d]">Giao diện</h2>
          <p className="mt-2 text-sm text-[#686d75]">Chuyển giữa giao diện sáng và tối. Lựa chọn được lưu trên thiết bị.</p>
          <div className="mt-5 flex items-center justify-between rounded-xl border border-[#ddd4c7] p-4">
            <div><strong className="block text-sm text-[#18283d]">Chế độ hiện tại</strong><span className="text-xs text-[#77736d]">{dark ? 'Tối' : 'Sáng'}</span></div>
            <button className={btn} onClick={toggleTheme}>{dark ? '☀ Chuyển sáng' : '☾ Chuyển tối'}</button>
          </div>
        </Card>
        <Card>
          <h2 className="font-serif text-2xl text-[#18283d]">Đổi mật khẩu</h2>
          <form className="mt-4 space-y-3" onSubmit={changePassword}>
            <Field label="Mật khẩu hiện tại"><input type="password" className={field} value={oldPassword} onChange={(e) => setOldPassword(e.target.value)} required autoComplete="current-password" /></Field>
            <Field label="Mật khẩu mới"><input type="password" className={field} value={newPassword} onChange={(e) => setNewPassword(e.target.value)} required minLength={6} autoComplete="new-password" /></Field>
            <Field label="Xác nhận mật khẩu mới"><input type="password" className={field} value={confirm} onChange={(e) => setConfirm(e.target.value)} required autoComplete="new-password" /></Field>
            <button className={primary} disabled={pending}>{pending ? 'Đang cập nhật...' : 'Cập nhật mật khẩu'}</button>
          </form>
        </Card>
        <Card>
          <h2 className="font-serif text-2xl text-[#18283d]">Phiên đăng nhập</h2>
          <p className="mt-2 text-sm text-[#686d75]">Bạn đang đăng nhập với {user.email}.</p>
          <div className="mt-5 flex flex-wrap gap-2">
            <button className={btn} onClick={() => navigateTo(paths.profile)}>Xem hồ sơ</button>
            <button className={btn} onClick={handleLogout}>Đăng xuất</button>
          </div>
        </Card>
        <Card>
          <h2 className="font-serif text-2xl text-[#18283d]">Dữ liệu mẫu</h2>
          <p className="mt-2 text-sm leading-6 text-[#686d75]">
            Website chạy với dữ liệu mô phỏng lưu trong trình duyệt (localStorage), khởi tạo từ <strong>db.json</strong>.
            {user.role === 'admin' ? ' Bạn có thể khôi phục dữ liệu về trạng thái ban đầu.' : ' Liên hệ quản trị viên để khôi phục dữ liệu.'}
          </p>
          {user.role === 'admin' && <button className="mt-5 min-h-11 rounded-xl border border-red-200 bg-red-50 px-4 py-2 text-sm font-bold text-[#8f1f24]" onClick={resetData}>Khôi phục dữ liệu mẫu</button>}
        </Card>
      </div>
    </main>
  )
}

function NotificationsPage({ user }: { user: SafeUser }) {
  const toast = useToast()
  const query = useApiQuery(() => api.notifications.list(), [user.id])
  const items = query.data ?? []

  const markAll = async () => {
    await api.notifications.markAllRead()
    toast.push('Đã đánh dấu tất cả là đã đọc.', 'success')
    query.reload()
  }

  const openItem = async (id: string, link: string | null) => {
    await api.notifications.markRead(id)
    query.reload()
    if (link === 'assignments') {
      navigateTo(user.role === 'teacher' ? paths.teacher('assignments') : user.role === 'admin' ? paths.admin('dashboard') : paths.student('assignment'))
    } else if (link === 'quiz') {
      navigateTo(user.role === 'student' ? paths.student('quiz') : homePathForRole(user.role))
    } else if (link === 'users') {
      navigateTo(user.role === 'admin' ? paths.admin('users') : homePathForRole(user.role))
    }
  }

  return (
    <main className="mx-auto max-w-[900px] px-5 py-12 sm:px-8">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="section-kicker">Hộp thư</span>
          <h1 className="font-serif text-4xl font-semibold text-[#18283d]">Thông báo</h1>
          <p className="mt-3 text-sm text-[#73716c]">Cập nhật bài tập, điểm số và hoạt động tài khoản.</p>
        </div>
        <button className={btn} onClick={markAll} disabled={!items.some((item) => !item.read)}>Đánh dấu đã đọc tất cả</button>
      </div>
      {query.loading && <Loading />}
      {query.error && <ErrorState message={query.error} onRetry={query.reload} />}
      {!query.loading && !query.error && (
        <div className="space-y-3">
          {items.map((item) => (
            <button
              key={item.id}
              onClick={() => openItem(item.id, item.link)}
              className={`flex w-full items-start gap-4 rounded-2xl border p-5 text-left transition hover:border-[#8f1f24] ${item.read ? 'border-[#e8e2d8] bg-white' : 'border-[#d8b590] bg-[#fffbf5]'}`}
            >
              <span className={`mt-1 h-2.5 w-2.5 shrink-0 rounded-full ${item.read ? 'bg-[#d7d0c4]' : 'bg-[#8f1f24]'}`} />
              <span className="flex-1">
                <strong className="block text-sm text-[#18283d]">{item.title}</strong>
                <span className="mt-1 block text-sm leading-6 text-[#686d75]">{item.body}</span>
                <span className="mt-2 block text-[11px] text-[#8c877e]">{formatDateTime(item.createdAt)}</span>
              </span>
            </button>
          ))}
          {!items.length && <div className="rounded-2xl border border-dashed border-[#d7d0c4] bg-white p-10 text-center text-sm text-[#77736d]">Bạn chưa có thông báo nào.</div>}
        </div>
      )}
    </main>
  )
}

/* ------------------------------- Error screens ------------------------------- */

function NotFoundPage() {
  return (
    <main className="mx-auto grid min-h-[60vh] max-w-[900px] place-items-center px-5 py-16 sm:px-8">
      <div className="w-full text-center">
        <p className="font-serif text-[110px] leading-none text-[#8f1f24]">404</p>
        <h1 className="mt-4 font-serif text-4xl text-[#18283d]">Không tìm thấy trang</h1>
        <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-[#686d75]">Đường dẫn bạn truy cập không tồn tại hoặc đã được thay đổi.</p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <button className={primary} onClick={() => navigateTo(paths.home)}>Về trang chủ</button>
          <button className={btn} onClick={() => navigateTo(paths.login)}>Đến trang đăng nhập</button>
        </div>
      </div>
    </main>
  )
}

function ForbiddenPage() {
  const { user } = useAuth()
  return (
    <main className="mx-auto grid min-h-[60vh] max-w-[900px] place-items-center px-5 py-16 sm:px-8">
      <div className="w-full text-center">
        <p className="font-serif text-[110px] leading-none text-[#8f1f24]">403</p>
        <h1 className="mt-4 font-serif text-4xl text-[#18283d]">Bạn không có quyền truy cập</h1>
        <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-[#686d75]">Khu vực này yêu cầu vai trò khác. Hãy quay về không gian phù hợp với tài khoản của bạn.</p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          {user ? <button className={primary} onClick={() => navigateTo(homePathForRole(user.role))}>Về không gian của tôi</button> : <button className={primary} onClick={() => navigateTo(paths.login)}>Đăng nhập</button>}
          <button className={btn} onClick={() => navigateTo(paths.home)}>Trang chủ</button>
        </div>
      </div>
    </main>
  )
}

/* ------------------------------- Shell ------------------------------- */

function PublicLayout({ children, dark, toggleTheme }: { children: ReactNode; dark: boolean; toggleTheme: () => void }) {
  return (
    <div data-theme={dark ? 'dark' : 'light'} className="app-shell min-h-screen bg-[#fbfaf6]">
      <Header dark={dark} toggleTheme={toggleTheme} />
      {children}
    </div>
  )
}

export default function App() {
  const route = useRoute()
  const { user } = useAuth()
  const [dark, setDark] = useState(() => {
    const saved = localStorage.getItem('su-viet-theme')
    return saved ? saved === 'dark' : window.matchMedia('(prefers-color-scheme: dark)').matches
  })

  useEffect(() => {
    localStorage.setItem('su-viet-theme', dark ? 'dark' : 'light')
    document.documentElement.style.colorScheme = dark ? 'dark' : 'light'
  }, [dark])

  const location = routePath(route)

  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [location])

  useEffect(() => {
    if (route.kind === 'login' && user) {
      navigateTo(homePathForRole(user.role), { replace: true, keepScroll: true })
    }
  }, [route.kind, user])

  const toggleTheme = () => setDark((value) => !value)
  const publicPage = (node: ReactNode) => <PublicLayout dark={dark} toggleTheme={toggleTheme}>{node}</PublicLayout>

  if (route.kind === 'home') return publicPage(<Home />)
  if (route.kind === 'event') return publicPage(<EventDetail id={route.id} />)
  if (route.kind === 'login') return publicPage(<LoginPage />)
  if (route.kind === 'register') return publicPage(user ? <ForbiddenPage /> : <RegisterPage />)
  if (route.kind === 'forgot') return publicPage(user ? <ForbiddenPage /> : <ForgotPage />)
  if (route.kind === 'profile' || route.kind === 'settings' || route.kind === 'notifications') {
    if (!user) return publicPage(<LoginPage notice="Vui lòng đăng nhập để tiếp tục." />)
    if (route.kind === 'profile') return publicPage(<ProfilePage user={user} />)
    if (route.kind === 'settings') return publicPage(<SettingsPage user={user} dark={dark} toggleTheme={toggleTheme} />)
    return publicPage(<NotificationsPage user={user} />)
  }
  if (route.kind === 'forbidden') return publicPage(<ForbiddenPage />)
  if (route.kind === 'not-found') return publicPage(<NotFoundPage />)

  if (route.kind === 'student' || route.kind === 'teacher' || route.kind === 'admin') {
    if (!user) return publicPage(<LoginPage notice="Vui lòng đăng nhập để vào không gian học tập." />)
    if (user.role !== route.kind) return publicPage(<ForbiddenPage />)
    if (route.kind === 'student') {
      return (
        <div data-theme={dark ? 'dark' : 'light'} className="app-shell min-h-screen bg-[#f2efe8]">
          <StudentArea user={user} tab={route.tab} dark={dark} toggleTheme={toggleTheme} />
        </div>
      )
    }
    if (route.kind === 'teacher') {
      return (
        <div data-theme={dark ? 'dark' : 'light'} className="app-shell min-h-screen bg-[#f2efe8]">
          <TeacherArea user={user} tab={route.tab} dark={dark} toggleTheme={toggleTheme} />
        </div>
      )
    }
    return (
      <div data-theme={dark ? 'dark' : 'light'} className="app-shell min-h-screen bg-[#f2efe8]">
        <AdminArea user={user} tab={route.tab} dark={dark} toggleTheme={toggleTheme} />
      </div>
    )
  }

  return publicPage(<NotFoundPage />)
}
