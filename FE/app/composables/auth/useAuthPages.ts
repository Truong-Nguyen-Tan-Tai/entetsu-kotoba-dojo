/** View logic of the sign-in and sign-up pages (`pages/login.vue`, `pages/admin/login.vue`, `pages/register.vue`). */

/** Same rule as the backend (docs/spec/02-api.md, register): for now only a maximum length. */
const MAX_LENGTH = 50

/** Where to go after signing in: `?next=` if it is a page of this app, else `fallback`. */
function nextPath(value: unknown, fallback = '/'): string {
  if (typeof value !== 'string' || !value.startsWith('/') || value.startsWith('//')) return fallback
  return /^\/(login|register|admin\/login)\b/.test(value) ? fallback : value
}

/** `Nguyễn Tấn Tài` → `tai.nguyen`: a suggestion the learner can change. */
function suggestUsername(fullName: string): string {
  const words = fullName.normalize('NFD').replace(/\p{M}/gu, '').replace(/[đĐ]/g, 'd')
    .toLowerCase().replace(/[^a-z0-9 ]/g, '').split(' ').filter(Boolean)
  if (!words.length) return ''
  const name = words.length > 1 ? `${words.at(-1)}.${words[0]}` : words[0]!
  return name.length <= MAX_LENGTH ? name : ''
}

/** Empty, or longer than MAX_LENGTH: the only checks on the sign-up form for now. */
function lengthError(value: string): string {
  if (!value) return 'Chưa nhập'
  return value.length > MAX_LENGTH ? `Tối đa ${MAX_LENGTH} ký tự` : ''
}

/**
 * The sign-in form. `admin`: the editor's sign-in at `/admin/login` (docs/spec/08-public-learning.md),
 * which goes to `/admin` and skips the entrance doors.
 */
export function useLoginPage(options: { admin?: boolean } = {}) {
  const route = useRoute()
  const router = useRouter()
  const username = ref('')
  const password = ref('')
  const showPassword = ref(false)
  const busy = ref(false)
  const error = ref('')

  async function submit() {
    if (busy.value) return
    error.value = ''
    busy.value = true
    try {
      const user = await useAuth().login(username.value.trim(), password.value)
      if (!options.admin) greetSignIn(user)
      await router.replace(nextPath(route.query.next, options.admin ? '/admin' : '/'))
    }
    catch (e) {
      error.value = errorMessage(e)
      password.value = ''
    }
    finally {
      busy.value = false
    }
  }

  return {
    username,
    password,
    showPassword,
    togglePassword: () => { showPassword.value = !showPassword.value },
    busy,
    error,
    submit,
    registerLink: computed(() => ({ path: '/register', query: route.query.next ? { next: route.query.next } : {} })),
  }
}

export function useRegisterPage() {
  const route = useRoute()
  const router = useRouter()
  const step = ref<1 | 2>(1)
  const busy = ref(false)
  const error = ref('')
  /** The name is already taken: the error box links to the sign-in page. */
  const taken = ref(false)

  const fullName = ref('')
  /** From the employee list, once step 1 has found the name. */
  const greetingName = ref('')
  const listedName = ref('')
  /** Their level, for the belt shown at step 2. */
  const level = ref('')

  const username = ref('')
  const password = ref('')
  const nickname = ref('')
  const showPassword = ref(false)
  /** Field errors show only after a first try, not while typing. */
  const tried = ref(false)

  const cleanUsername = computed(() => username.value.trim().toLowerCase())
  const fieldErrors = computed(() => ({
    username: lengthError(cleanUsername.value),
    password: lengthError(password.value),
  }))
  const shown = computed(() => (tried.value ? fieldErrors.value : { username: '', password: '' }))

  async function run(work: () => Promise<void>) {
    if (busy.value) return
    error.value = ''
    taken.value = false
    busy.value = true
    try {
      await work()
    }
    catch (e) {
      error.value = errorMessage(e)
      taken.value = errorCode(e) === 'EMPLOYEE_ALREADY_REGISTERED'
    }
    finally {
      busy.value = false
    }
  }

  /** Step 1: look the name up in the employee list. */
  const checkName = () => run(async () => {
    const found = await useAuth().checkName(fullName.value.trim())
    greetingName.value = found.greetingName
    listedName.value = found.fullName
    level.value = found.level
    if (!username.value) username.value = suggestUsername(found.fullName)
    step.value = 2
  })

  /** Step 2: create the account, then the doors greet the newcomer. */
  const create = () => {
    tried.value = true
    if (Object.values(fieldErrors.value).some(Boolean)) return
    return run(async () => {
      const { user, welcomeMessage } = await useAuth().register({
        fullName: fullName.value.trim(),
        username: cleanUsername.value,
        password: password.value,
        ...(nickname.value.trim() && { nickname: nickname.value.trim() }),
      })
      greetNewUser(welcomeMessage, user)
      showWelcome(welcomeMessage, user)
      await router.replace(nextPath(route.query.next))
    })
  }

  function back() {
    step.value = 1
    error.value = ''
    taken.value = false
  }

  return {
    step,
    busy,
    error,
    taken,
    fullName,
    greetingName,
    listedName,
    level,
    username,
    password,
    nickname,
    showPassword,
    togglePassword: () => { showPassword.value = !showPassword.value },
    errors: shown,
    checkName,
    create,
    back,
    loginLink: computed(() => ({ path: '/login', query: route.query.next ? { next: route.query.next } : {} })),
  }
}
