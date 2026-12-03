import { useSyncExternalStore } from 'react'

export type StudentTab = 'dashboard' | 'timeline' | 'causality' | 'quiz' | 'assignment'
export type TeacherTab = 'dashboard' | 'events' | 'timeline' | 'causality' | 'assignments'
export type AdminTab = 'dashboard' | 'users' | 'config'

export type Route =
  | { kind: 'home' }
  | { kind: 'event'; id: string }
  | { kind: 'login' }
  | { kind: 'register' }
  | { kind: 'forgot' }
  | { kind: 'profile' }
  | { kind: 'settings' }
  | { kind: 'notifications' }
  | { kind: 'forbidden' }
  | { kind: 'not-found' }
  | { kind: 'student'; tab: StudentTab }
  | { kind: 'teacher'; tab: TeacherTab }
  | { kind: 'admin'; tab: AdminTab }

const studentSlugs: Record<StudentTab, string> = {
  dashboard: 'tong-quan',
  timeline: 'truc-thoi-gian',
  causality: 'nhan-qua',
  quiz: 'quiz',
  assignment: 'bai-tap',
}

const teacherSlugs: Record<TeacherTab, string> = {
  dashboard: 'tong-quan',
  events: 'su-kien',
  timeline: 'truc-thoi-gian',
  causality: 'nhan-qua',
  assignments: 'bai-tap',
}

const adminSlugs: Record<AdminTab, string> = {
  dashboard: 'tong-quan',
  users: 'tai-khoan',
  config: 'cau-hinh',
}

const studentBase = '/hoc-sinh'
const teacherBase = '/giao-vien'
const adminBase = '/quan-tri'

export function parseRoute(hash: string): Route {
  const path = hash.replace(/^#/, '').split('?')[0]
  const clean = path.replace(/\/+$/, '') || '/'
  if (clean === '/' || clean === '') return { kind: 'home' }
  if (clean === '/dang-nhap') return { kind: 'login' }
  if (clean === '/dang-ky') return { kind: 'register' }
  if (clean === '/quen-mat-khau') return { kind: 'forgot' }
  if (clean === '/ho-so') return { kind: 'profile' }
  if (clean === '/cai-dat') return { kind: 'settings' }
  if (clean === '/thong-bao') return { kind: 'notifications' }
  if (clean === '/403') return { kind: 'forbidden' }
  if (clean === '/404') return { kind: 'not-found' }
  const segments = clean.split('/').filter(Boolean)
  if (segments[0] === 'su-kien' && segments[1]) return { kind: 'event', id: decodeURIComponent(segments[1]) }
  if (segments[0] === 'hoc-sinh') {
    const tab = (Object.keys(studentSlugs) as StudentTab[]).find((key) => studentSlugs[key] === segments[1])
    return { kind: 'student', tab: tab ?? 'dashboard' }
  }
  if (segments[0] === 'giao-vien') {
    const tab = (Object.keys(teacherSlugs) as TeacherTab[]).find((key) => teacherSlugs[key] === segments[1])
    return { kind: 'teacher', tab: tab ?? 'dashboard' }
  }
  if (segments[0] === 'quan-tri') {
    const tab = (Object.keys(adminSlugs) as AdminTab[]).find((key) => adminSlugs[key] === segments[1])
    return { kind: 'admin', tab: tab ?? 'dashboard' }
  }
  return { kind: 'not-found' }
}

export function routePath(route: Route): string {
  switch (route.kind) {
    case 'home':
      return '/'
    case 'event':
      return `/su-kien/${encodeURIComponent(route.id)}`
    case 'login':
      return '/dang-nhap'
    case 'register':
      return '/dang-ky'
    case 'forgot':
      return '/quen-mat-khau'
    case 'profile':
      return '/ho-so'
    case 'settings':
      return '/cai-dat'
    case 'notifications':
      return '/thong-bao'
    case 'forbidden':
      return '/403'
    case 'not-found':
      return '/404'
    case 'student':
      return `${studentBase}/${studentSlugs[route.tab]}`
    case 'teacher':
      return `${teacherBase}/${teacherSlugs[route.tab]}`
    case 'admin':
      return `${adminBase}/${adminSlugs[route.tab]}`
  }
}

export const paths = {
  home: '/',
  login: '/dang-nhap',
  register: '/dang-ky',
  forgot: '/quen-mat-khau',
  profile: '/ho-so',
  settings: '/cai-dat',
  notifications: '/thong-bao',
  student: (tab: StudentTab) => `${studentBase}/${studentSlugs[tab]}`,
  teacher: (tab: TeacherTab) => `${teacherBase}/${teacherSlugs[tab]}`,
  admin: (tab: AdminTab) => `${adminBase}/${adminSlugs[tab]}`,
  event: (id: string) => `/su-kien/${encodeURIComponent(id)}`,
}

export function navigateTo(path: string, options: { replace?: boolean; keepScroll?: boolean } = {}) {
  const target = `#${path}`
  if (window.location.hash === target) {
    if (!options.keepScroll) window.scrollTo({ top: 0, behavior: 'smooth' })
    return
  }
  if (options.replace) {
    window.history.replaceState(null, '', target)
    window.dispatchEvent(new HashChangeEvent('hashchange'))
  } else {
    window.location.hash = path
  }
  if (!options.keepScroll) window.scrollTo({ top: 0, behavior: 'smooth' })
}

export function useRoute(): Route {
  const hash = useHash()
  return parseRoute(hash)
}

function subscribe(callback: () => void) {
  window.addEventListener('hashchange', callback)
  return () => window.removeEventListener('hashchange', callback)
}

function getSnapshot() {
  return window.location.hash
}

function useHash() {
  return useSyncExternalStore(subscribe, getSnapshot, () => '')
}

export function homePathForRole(role: 'student' | 'teacher' | 'admin'): string {
  if (role === 'teacher') return paths.teacher('dashboard')
  if (role === 'admin') return paths.admin('dashboard')
  return paths.student('dashboard')
}

export function currentPath(): string {
  return parseRoute(window.location.hash) ? routePath(parseRoute(window.location.hash)) : '/'
}
