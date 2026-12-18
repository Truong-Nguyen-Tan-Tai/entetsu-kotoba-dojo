/**
 * Who is signed in (docs/spec/03-flows.md, section 2). The session is an httpOnly cookie
 * the backend sets, so the frontend never sees a token: it asks `GET /api/auth/me` once
 * when the app opens, and keeps the user in memory.
 */

/** The `user` object of the auth API (docs/spec/02-api.md). */
export interface AuthUser {
  id: number
  username: string
  fullName: string
  /** How greetings address the user: `anh Tài`. */
  greetingName: string
  nickname: string | null
  level: string
  leaderboardName: 'full_name' | 'nickname' | 'hidden'
  role: 'learner' | 'admin'
  /** May use the content editor: an admin, or anyone while the server opens it (spec 07). */
  canEdit: boolean
  localImported: boolean
}

export interface RegisterBody {
  fullName: string
  username: string
  password: string
  nickname?: string
}

const user = ref<AuthUser | null>(null)
/** Learning needs no account; only admins sign in, at /admin (docs/spec/08-public-learning.md). */
const publicLearning = ref(false)
let checked: Promise<void> | null = null

/**
 * Resolves once the app knows whether someone is signed in and whether learning is public.
 * Asks the backend only the first time.
 */
function ready(): Promise<void> {
  checked ??= Promise.all([
    $fetch<{ user: AuthUser }>('/api/auth/me').then(
      (res) => { user.value = res.user },
      () => { user.value = null }, // 401, or the backend is down: either way, nobody signed in
    ),
    $fetch<{ publicLearning: boolean }>('/api/app-config').then(
      (res) => { publicLearning.value = res.publicLearning },
      () => { publicLearning.value = false },
    ),
  ]).then(() => {})
  return checked
}

async function login(username: string, password: string): Promise<AuthUser> {
  const res = await $fetch<{ user: AuthUser }>('/api/auth/login', { method: 'POST', body: { username, password } })
  user.value = res.user
  return res.user
}

/** Step 1 of sign-up: the name is on the list and has no account yet. */
function checkName(fullName: string) {
  return $fetch<{ greetingName: string, fullName: string, level: string }>('/api/auth/check-name', { method: 'POST', body: { fullName } })
}

/** Step 2: creates the account, which is then signed in. */
async function register(body: RegisterBody): Promise<{ user: AuthUser, welcomeMessage: string }> {
  const res = await $fetch<{ user: AuthUser, welcomeMessage: string }>('/api/auth/register', { method: 'POST', body })
  user.value = res.user
  return res
}

/**
 * Ends the session, then reloads, which also clears every round in progress: on the sign-in
 * page, or on the home page while learning is public.
 */
async function logout(): Promise<void> {
  try { await $fetch('/api/auth/logout', { method: 'POST' }) }
  finally { location.assign(publicLearning.value ? '/' : '/login') }
}

/** The session ended while the app was open (an API call answered 401): sign in again, then come back here. */
function expired(): void {
  const page = location.pathname.startsWith('/admin') ? '/admin/login' : '/login'
  if (location.pathname === page) return
  location.assign(`${page}?next=${encodeURIComponent(location.pathname + location.search)}`)
}

/** Messages by the API's error `code` (docs/spec/02-api.md, "Định dạng lỗi"). */
const MESSAGES: Record<string, string> = {
  INVALID_CREDENTIALS: 'Sai username hoặc mật khẩu.',
  EMPLOYEE_NOT_FOUND: 'Không tìm thấy tên này trong danh sách. Kiểm tra lại cách viết (gõ không dấu cũng được), hoặc báo người quản lý.',
  EMPLOYEE_ALREADY_REGISTERED: 'Tên này đã có tài khoản. Hãy đăng nhập; nếu không phải bạn tạo, báo người quản lý nhé.',
  USERNAME_TAKEN: 'Username này đã có người dùng, chọn tên khác nhé.',
  TOO_MANY_REQUESTS: 'Thử nhiều lần quá. Đợi một phút rồi thử lại nhé.',
  VALIDATION_FAILED: 'Thông tin chưa hợp lệ, kiểm tra lại các ô nhé.',
  FORBIDDEN: 'Chỉ quản trị viên được làm việc này.',
  NOT_FOUND: 'Không tìm thấy (có thể vừa bị đổi). Tải lại trang rồi thử lại.',
  WORD_DUPLICATE: 'Bài này đã có từ này rồi.',
  WORD_HAS_KANJI: 'Từ này có kanji: chỉ sửa được nghĩa và nhóm.',
  LESSON_LIMIT: 'Đã hết số bài.',
  REGISTER_CLOSED: 'Hiện không mở đăng ký.',
}

/** The error code of a failed `$fetch`, or `NETWORK` when the backend did not answer. */
export function errorCode(error: unknown): string {
  const data = (error as { data?: { code?: unknown } } | null)?.data
  return typeof data?.code === 'string' ? data.code : 'NETWORK'
}

/** A message for the learner, in Vietnamese. */
export function errorMessage(error: unknown): string {
  return MESSAGES[errorCode(error)] ?? 'Không kết nối được máy chủ. Thử lại sau ít phút nhé.'
}

export function useAuth() {
  return {
    get user() { return user.value },
    get publicLearning() { return publicLearning.value },
    ready,
    login,
    checkName,
    register,
    logout,
    expired,
  }
}
