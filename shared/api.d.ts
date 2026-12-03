export type Role = 'student' | 'teacher' | 'admin';
export type UserStatus = 'active' | 'inactive';
export type TimelineStatus = 'draft' | 'published' | 'archived';
export type AssignmentStatus = 'open' | 'closed';
export type SubmissionStatus = 'submitted' | 'graded' | 'returned';
export type NotificationType = 'grade' | 'deadline' | 'submission' | 'account' | 'assignment' | 'quiz' | 'system';

export interface User {
  id: string;
  fullName: string;
  email: string;
  passwordHash: string;
  role: Role;
  classId: string | null;
  status: UserStatus;
  avatar: string | null;
  createdAt: string;
  updatedAt: string;
  lastLoginAt: string | null;
}

export type SafeUser = Omit<User, 'passwordHash'>;

export interface ClassRoom {
  id: string;
  name: string;
  schoolYear: string;
  teacherId: string | null;
  room: string;
  studentCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface ClassRoomView extends ClassRoom {
  teacherName: string;
}

export interface Period {
  id: string;
  name: string;
  startYear: number;
  endYear: number;
  theme: string;
  description: string;
  order: number;
  createdAt: string;
  updatedAt: string;
}

export interface AtlasPosition {
  x: number;
  y: number;
}

export interface HistoryEvent {
  id: string;
  periodId: string;
  title: string;
  year: number;
  date: string;
  summary: string;
  description: string;
  location: string;
  image: string | null;
  tag: string;
  tone: string;
  atlasPosition: AtlasPosition | null;
  createdAt: string;
  updatedAt: string;
}

export interface Timeline {
  id: string;
  ownerId: string;
  title: string;
  description: string;
  eventIds: string[];
  status: TimelineStatus;
  isPublic: boolean;
  viewCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface TimelineView extends Timeline {
  ownerName: string;
  events: HistoryEvent[];
}

export interface CausalityLink {
  id: string;
  fromEventId: string;
  toEventId: string;
  relation: string;
  explanation: string;
  strength: number;
  createdAt: string;
  updatedAt: string;
}

export interface CausalityLinkView extends CausalityLink {
  from: HistoryEvent | null;
  to: HistoryEvent | null;
}

export interface QuizQuestion {
  id: string;
  eventId: string | null;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  difficulty: 'easy' | 'medium' | 'hard';
  createdAt: string;
  updatedAt: string;
}

export type StudentQuizQuestion = Omit<QuizQuestion, 'correctIndex'>;

export interface QuizResult {
  id: string;
  userId: string;
  answers: number[];
  score: number;
  total: number;
  durationSec: number;
  submittedAt: string;
}

export interface QuizResultView extends QuizResult {
  studentName: string;
}

export interface QuizSubmitPayload {
  answers: number[];
  durationSec: number;
}

export interface QuizAnswerDetail {
  id: string;
  picked: number;
  correctIndex: number;
  correct: boolean;
  explanation: string;
}

export interface QuizSubmitResult {
  result: QuizResult;
  details: QuizAnswerDetail[];
  passed: boolean;
  passScore: number;
}

export interface Assignment {
  id: string;
  classId: string;
  teacherId: string;
  title: string;
  description: string;
  dueAt: string;
  status: AssignmentStatus;
  maxScore: number;
  createdAt: string;
  updatedAt: string;
}

export interface AssignmentView extends Assignment {
  isPastDue: boolean;
  daysLeft: number;
  className: string;
  teacherName: string;
  submissionCount: number;
  gradedCount: number;
  mySubmission?: Submission | null;
}

export interface Submission {
  id: string;
  assignmentId: string;
  studentId: string;
  content: string;
  fileName: string | null;
  submittedAt: string;
  status: SubmissionStatus;
  score: number | null;
  feedback: string | null;
  gradedBy: string | null;
  gradedAt: string | null;
}

export interface SubmissionView extends Submission {
  assignmentTitle: string;
  maxScore: number;
  className: string;
  studentName: string;
  late: boolean;
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  body: string;
  type: NotificationType;
  read: boolean;
  link: string | null;
  createdAt: string;
}

export interface ActivityLog {
  id: string;
  actorId: string | null;
  action: string;
  targetType: string;
  targetId: string;
  detail: string;
  createdAt: string;
}

export interface ActivityLogView extends ActivityLog {
  actorName: string;
}

export interface Setting {
  id: string;
  key: string;
  label: string;
  value: string | number | boolean;
  updatedBy: string;
  updatedAt: string;
}

export interface AdminStats {
  users: number;
  students: number;
  teachers: number;
  activeStudents: number;
  classes: number;
  events: number;
  timelines: number;
  assignments: number;
  openAssignments: number;
  pendingSubmissions: number;
  avgQuiz: number;
  quizAttempts: number;
}

export interface Session {
  token: string;
  userId: string;
  role: Role;
  issuedAt: string;
}

export interface LoginResult {
  user: SafeUser;
  token: string;
}

export class ApiError extends Error {
  code: string;
  details: unknown;
  constructor(code: string, message: string, details?: unknown);
}

export const DB_KEY: string;
export const SESSION_KEY: string;
export function configureApi(options: {
  latencyMin?: number;
  latencyMax?: number;
  failureRate?: number;
}): void;
export function resetDatabase(): Promise<unknown>;
export function hashForDemo(password: string): Promise<string>;
export function getSession(): Session | null;

export interface AuthApi {
  current(): SafeUser | null;
  login(email: string, password: string): Promise<LoginResult>;
  logout(): Promise<boolean>;
  register(payload: {
    fullName: string;
    email: string;
    password: string;
    classId?: string | null;
  }): Promise<SafeUser>;
  updateProfile(patch: { fullName?: string; avatar?: string | null }): Promise<SafeUser>;
  changePassword(oldPassword: string, newPassword: string): Promise<boolean>;
}

export interface UsersApi {
  list(filters?: { role?: Role; status?: UserStatus; classId?: string; q?: string }): Promise<SafeUser[]>;
  get(id: string): Promise<SafeUser>;
  create(payload: {
    fullName: string;
    email: string;
    role: Role;
    classId?: string | null;
    password?: string;
    status?: UserStatus;
  }): Promise<SafeUser>;
  update(
    id: string,
    patch: {
      fullName?: string;
      email?: string;
      role?: Role;
      classId?: string | null;
      status?: UserStatus;
    },
  ): Promise<SafeUser>;
  setStatus(id: string, status: UserStatus): Promise<SafeUser>;
  resetPassword(id: string): Promise<{ email: string; password: string }>;
  remove(id: string): Promise<boolean>;
}

export interface ClassesApi {
  list(): Promise<ClassRoomView[]>;
  create(payload: Partial<ClassRoom>): Promise<ClassRoom>;
  update(id: string, patch: Partial<ClassRoom>): Promise<ClassRoom>;
  remove(id: string): Promise<boolean>;
}

export interface PeriodsApi {
  list(): Promise<Period[]>;
  create(payload: Partial<Period>): Promise<Period>;
  update(id: string, patch: Partial<Period>): Promise<Period>;
  remove(id: string): Promise<boolean>;
}

export interface EventsApi {
  list(filters?: {
    periodId?: string;
    tag?: string;
    yearFrom?: number;
    yearTo?: number;
    q?: string;
  }): Promise<HistoryEvent[]>;
  get(id: string): Promise<HistoryEvent>;
  create(payload: Partial<HistoryEvent>): Promise<HistoryEvent>;
  update(id: string, patch: Partial<HistoryEvent>): Promise<HistoryEvent>;
  remove(id: string): Promise<boolean>;
}

export interface TimelinesApi {
  list(filters?: { ownerId?: string; mine?: boolean }): Promise<TimelineView[]>;
  get(id: string): Promise<TimelineView>;
  save(payload: {
    id?: string;
    title: string;
    description?: string;
    eventIds: string[];
    status?: TimelineStatus;
    isPublic?: boolean;
  }): Promise<Timeline>;
  setStatus(id: string, status: TimelineStatus): Promise<Timeline>;
  remove(id: string): Promise<boolean>;
}

export interface CausalityApi {
  list(filters?: { eventId?: string }): Promise<CausalityLinkView[]>;
  create(payload: {
    fromEventId: string;
    toEventId: string;
    relation?: string;
    explanation: string;
    strength?: number;
  }): Promise<CausalityLink>;
  remove(id: string): Promise<boolean>;
}

export interface QuizApi {
  getQuestions(): Promise<QuizQuestion[] | StudentQuizQuestion[]>;
  submit(payload: QuizSubmitPayload): Promise<QuizSubmitResult>;
  results(filters?: { userId?: string }): Promise<QuizResultView[]>;
  createQuestion(payload: Partial<QuizQuestion>): Promise<QuizQuestion>;
  removeQuestion(id: string): Promise<boolean>;
}

export interface AssignmentsApi {
  list(filters?: { classId?: string; status?: AssignmentStatus }): Promise<AssignmentView[]>;
  get(id: string): Promise<AssignmentView>;
  create(payload: {
    classId: string;
    title: string;
    description: string;
    dueAt: string;
    maxScore?: number;
  }): Promise<Assignment>;
  update(
    id: string,
    patch: { title?: string; description?: string; dueAt?: string; status?: AssignmentStatus },
  ): Promise<Assignment>;
  remove(id: string): Promise<boolean>;
}

export interface SubmissionsApi {
  list(filters?: {
    assignmentId?: string;
    studentId?: string;
    status?: SubmissionStatus;
  }): Promise<SubmissionView[]>;
  create(payload: {
    assignmentId: string;
    content: string;
    fileName?: string | null;
  }): Promise<Submission>;
  grade(
    id: string,
    payload: { score: number; feedback: string; status?: SubmissionStatus },
  ): Promise<Submission>;
  remove(id: string): Promise<boolean>;
}

export interface NotificationsApi {
  list(): Promise<Notification[]>;
  unreadCount(): Promise<number>;
  markRead(id: string): Promise<Notification>;
  markAllRead(): Promise<boolean>;
}

export interface ActivityApi {
  list(filters?: { limit?: number }): Promise<ActivityLogView[]>;
}

export interface SettingsApi {
  get(): Promise<Setting[]>;
  update(key: string, value: string | number | boolean): Promise<Setting>;
}

export interface StatsApi {
  overview(): Promise<AdminStats>;
}

export interface PublicApi {
  overview(): Promise<{
    events: HistoryEvent[];
    periods: Period[];
    classes: Array<{ id: string; name: string; schoolYear: string }>;
    stats: { events: number; learners: number; timelines: number; questions: number };
  }>;
}

export interface Api {
  auth: AuthApi;
  users: UsersApi;
  classes: ClassesApi;
  periods: PeriodsApi;
  events: EventsApi;
  timelines: TimelinesApi;
  causality: CausalityApi;
  quiz: QuizApi;
  assignments: AssignmentsApi;
  submissions: SubmissionsApi;
  notifications: NotificationsApi;
  activity: ActivityApi;
  settings: SettingsApi;
  stats: StatsApi;
  public: PublicApi;
  reset(): Promise<unknown>;
}

export const api: Api;
export default api;
