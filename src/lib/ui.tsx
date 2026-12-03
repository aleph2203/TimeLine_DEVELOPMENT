import {
  Component,
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ErrorInfo,
  type ReactNode,
} from 'react'

export const btn =
  'min-h-11 rounded-xl border border-[#ddd4c7] bg-white px-4 py-2 text-sm font-semibold text-[#18283d] transition hover:border-[#8f1f24] disabled:cursor-not-allowed disabled:opacity-50'
export const primary =
  'min-h-11 rounded-xl bg-[#8f1f24] px-5 py-2 text-sm font-semibold text-white transition hover:bg-[#75191e] disabled:cursor-not-allowed disabled:opacity-60'
export const field =
  'min-h-11 w-full rounded-xl border border-[#ddd4c7] bg-[#fbfaf6] px-3 py-2 text-sm text-[#18283d] outline-none transition focus:border-[#8f1f24] disabled:opacity-60'

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <section className={`rounded-2xl border border-[#ddd4c7] bg-white p-5 shadow-[0_8px_28px_rgba(24,40,61,.04)] sm:p-6 ${className}`}>
      {children}
    </section>
  )
}

export function PageHeader({
  eyebrow,
  title,
  description,
  children,
}: {
  eyebrow: string
  title: string
  description?: string
  children?: ReactNode
}) {
  return (
    <div className="mb-8 flex flex-col justify-between gap-5 md:flex-row md:items-end">
      <div>
        <span className="section-kicker">{eyebrow}</span>
        <h1 className="font-serif text-4xl font-semibold text-[#18283d] sm:text-5xl">{title}</h1>
        {description && <p className="mt-3 max-w-2xl text-sm leading-6 text-[#73716c]">{description}</p>}
      </div>
      {children}
    </div>
  )
}

export function Field({ label, children, hint }: { label: string; children: ReactNode; hint?: string }) {
  return (
    <label className="block space-y-2 text-sm font-semibold text-[#384454]">
      <span>{label}</span>
      {children}
      {hint && <span className="block text-xs font-normal text-[#8c877e]">{hint}</span>}
    </label>
  )
}

type Tone = 'neutral' | 'success' | 'warning' | 'danger' | 'info'
const toneClasses: Record<Tone, string> = {
  neutral: 'bg-[#f2efe8] text-[#686d75]',
  success: 'bg-emerald-50 text-emerald-700',
  warning: 'bg-amber-50 text-amber-800',
  danger: 'bg-red-50 text-[#8f1f24]',
  info: 'bg-sky-50 text-sky-800',
}

export function Badge({ children, tone = 'neutral' }: { children: ReactNode; tone?: Tone }) {
  return <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-wide ${toneClasses[tone]}`}>{children}</span>
}

export function Loading({ label = 'Đang tải dữ liệu...' }: { label?: string }) {
  return (
    <div role="status" className="flex items-center justify-center gap-3 rounded-2xl border border-dashed border-[#ddd4c7] bg-[#fbfaf6] p-10 text-sm text-[#686d75]">
      <span className="h-5 w-5 animate-spin rounded-full border-2 border-[#d8d0c4] border-t-[#8f1f24]" aria-hidden="true" />
      {label}
    </div>
  )
}

export function EmptyState({ title, description, action }: { title: string; description?: string; action?: ReactNode }) {
  return (
    <div className="rounded-2xl border border-dashed border-[#d7d0c4] bg-[#fbfaf6] p-9 text-center">
      <p className="font-serif text-xl text-[#18283d]">{title}</p>
      {description && <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#77736d]">{description}</p>}
      {action && <div className="mt-5 flex justify-center gap-2">{action}</div>}
    </div>
  )
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div role="alert" className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-[#8f1f24]">
      <strong className="block font-semibold">Không tải được dữ liệu</strong>
      <p className="mt-1 leading-6">{message}</p>
      {onRetry && (
        <button onClick={onRetry} className="mt-4 rounded-lg border border-[#8f1f24] px-3 py-1.5 text-xs font-bold">
          Thử lại
        </button>
      )}
    </div>
  )
}

export function Modal({ open, title, onClose, children }: { open: boolean; title: string; onClose: () => void; children: ReactNode }) {
  if (!open) return null
  return (
    <div className="fixed inset-0 z-[80] grid place-items-center bg-[#0d151f]/55 p-4" onClick={onClose} role="presentation">
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#ddd4c7] bg-[#fbfaf6] p-6 shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="mb-5 flex items-center justify-between gap-4">
          <h2 className="font-serif text-2xl text-[#18283d]">{title}</h2>
          <button onClick={onClose} aria-label="Đóng" className="grid h-10 w-10 place-items-center rounded-xl border border-[#ddd4c7] bg-white text-lg">
            ×
          </button>
        </div>
        {children}
      </div>
    </div>
  )
}

/* ---------------------------- Toasts ---------------------------- */

type ToastKind = 'success' | 'error' | 'info'
interface ToastItem {
  id: number
  message: string
  kind: ToastKind
}

const ToastContext = createContext<{ push: (message: string, kind?: ToastKind) => void } | null>(null)

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([])

  const push = useCallback((message: string, kind: ToastKind = 'info') => {
    const id = Date.now() + Math.random()
    setItems((list) => [...list, { id, message, kind }])
    window.setTimeout(() => {
      setItems((list) => list.filter((item) => item.id !== id))
    }, 4200)
  }, [])

  const value = useMemo(() => ({ push }), [push])

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="pointer-events-none fixed bottom-5 right-5 z-[100] flex w-[min(360px,calc(100vw-40px))] flex-col gap-3" aria-live="polite">
        {items.map((item) => (
          <div
            key={item.id}
            role="status"
            className={`pointer-events-auto rounded-xl border px-4 py-3 text-sm font-semibold shadow-lg ${
              item.kind === 'success'
                ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                : item.kind === 'error'
                  ? 'border-red-200 bg-red-50 text-[#8f1f24]'
                  : 'border-[#ddd4c7] bg-white text-[#18283d]'
            }`}
          >
            {item.message}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}

export function useToast() {
  const context = useContext(ToastContext)
  if (!context) throw new Error('useToast phải dùng bên trong ToastProvider')
  return context
}

/* ---------------------------- Error boundary ---------------------------- */

interface BoundaryState {
  hasError: boolean
  message: string
}

export class ErrorBoundary extends Component<{ children: ReactNode }, BoundaryState> {
  state: BoundaryState = { hasError: false, message: '' }

  static getDerivedStateFromError(error: Error): BoundaryState {
    return { hasError: true, message: error.message }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('[Su Viet] UI error:', error, info.componentStack)
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="grid min-h-screen place-items-center bg-[#fbfaf6] p-6">
          <div className="max-w-lg rounded-2xl border border-[#ddd4c7] bg-white p-8 text-center shadow-xl">
            <span className="section-kicker">Đã xảy ra lỗi</span>
            <h1 className="font-serif text-3xl text-[#18283d]">Trang không hiển thị được</h1>
            <p className="mt-3 text-sm leading-6 text-[#686d75]">Hệ thống đã ghi nhận lỗi giao diện. Bạn có thể tải lại trang để tiếp tục.</p>
            <p className="mt-2 break-words text-xs text-[#8c877e]">{this.state.message}</p>
            <button onClick={() => window.location.reload()} className={`${primary} mt-6`}>Tải lại trang</button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

/* ---------------------------- Formatting ---------------------------- */

const dateFormatter = new Intl.DateTimeFormat('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' })
const dateTimeFormatter = new Intl.DateTimeFormat('vi-VN', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
})

export function formatDate(value: string | null | undefined): string {
  if (!value) return '—'
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? '—' : dateFormatter.format(date)
}

export function formatDateTime(value: string | null | undefined): string {
  if (!value) return '—'
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? '—' : dateTimeFormatter.format(date)
}

export function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(-2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('')
}

export const roleLabels: Record<string, string> = {
  student: 'Học sinh',
  teacher: 'Giáo viên',
  admin: 'Quản trị viên',
}

export const statusLabels: Record<string, string> = {
  active: 'Hoạt động',
  inactive: 'Tạm khóa',
  open: 'Đang nhận bài',
  closed: 'Đã đóng',
  submitted: 'Đang chờ chấm',
  graded: 'Đã chấm',
  returned: 'Bị trả lại',
  draft: 'Bản nháp',
  published: 'Đã công bố',
  archived: 'Lưu trữ',
  easy: 'Dễ',
  medium: 'Trung bình',
  hard: 'Khó',
}
