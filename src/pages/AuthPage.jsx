import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowRight, LockKeyhole, Mail, Sparkles } from 'lucide-react'
import BrandLogo from '../components/navigation/BrandLogo'
import { authClient } from '../services/authClient'
import { apiRequest } from '../services/api'

function GoogleMark() {
  return (
    <svg aria-hidden="true" viewBox="0 0 48 48" className="h-5 w-5">
      <path
        fill="#FFC107"
        d="M43.6 24.5c0-1.4-.1-2.8-.4-4.1H24v7.8h11a9.4 9.4 0 0 1-4.1 6.2v5.1h6.6c3.9-3.6 6.1-8.8 6.1-15Z"
      />
      <path
        fill="#4CAF50"
        d="M24 44c5.5 0 10.1-1.8 13.5-4.8l-6.6-5.1c-1.8 1.2-4 1.9-6.9 1.9-5.3 0-9.8-3.6-11.4-8.4H5.8v5.3A20 20 0 0 0 24 44Z"
      />
      <path
        fill="#1976D2"
        d="M12.6 27.6a12 12 0 0 1 0-7.2v-5.3H5.8a20 20 0 0 0 0 17.8l6.8-5.3Z"
      />
      <path
        fill="#E53935"
        d="M24 12c3 0 5.7 1 7.8 3.1l5.8-5.8A19.4 19.4 0 0 0 24 4 20 20 0 0 0 5.8 15.1l6.8 5.3C14.2 15.6 18.7 12 24 12Z"
      />
    </svg>
  )
}

export default function AuthPage({ initialMessage = '' }) {
  const navigate = useNavigate()
  const [mode, setMode] = useState('signin')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState(initialMessage)
  const [googleOAuthEnabled, setGoogleOAuthEnabled] = useState(false)
  const [isConfigLoading, setIsConfigLoading] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [backendStatus, setBackendStatus] = useState('')

  const isSignUp = mode === 'signup'

  useEffect(() => {
    let active = true
    apiRequest('/api/config')
      .then((configuration) => {
        if (active) setGoogleOAuthEnabled(configuration.googleOAuthEnabled)
      })
      .catch((error) => {
        if (active) setBackendStatus(error.message)
      })
      .finally(() => {
        if (active) setIsConfigLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  const handleSubmit = async (event) => {
    event.preventDefault()
    setMessage('')

    if (isSignUp && !name.trim()) {
      setMessage('Enter your name to create an account.')
      return
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setMessage('Enter a valid email address.')
      return
    }

    if (password.length < 8) {
      setMessage('Your password must be at least 8 characters.')
      return
    }

    setIsSubmitting(true)
    try {
      const result = isSignUp
        ? await authClient.signUp.email({
            name: name.trim(),
            email: email.trim(),
            password,
            callbackURL: window.location.origin,
          })
        : await authClient.signIn.email({
            email: email.trim(),
            password,
            callbackURL: window.location.origin,
          })

      if (result.error) {
        setMessage(result.error.message || 'Authentication failed. Try again.')
        return
      }

      navigate('/', { replace: true })
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Authentication failed. Try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleGoogleSignIn = async () => {
    if (!googleOAuthEnabled) return
    setMessage('')
    setIsSubmitting(true)
    try {
      const result = await authClient.signIn.social({
        provider: 'google',
        callbackURL: window.location.origin,
      })
      if (result.error) {
        setMessage(result.error.message || 'Google sign-in failed. Try again.')
      }
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Google sign-in failed. Try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <main className="canvas-wash relative flex min-h-screen items-center overflow-hidden px-4 py-8 sm:px-8 lg:px-12">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 top-8 h-72 w-72 rounded-full bg-lavender-soft/60 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-28 left-0 h-80 w-80 rounded-full bg-butter-soft/55 blur-3xl"
      />

      <div className="relative mx-auto grid w-full max-w-[1080px] items-center gap-10 lg:grid-cols-[1fr_0.88fr] lg:gap-16">
        <section className="mx-auto w-full max-w-xl">
          <div className="mb-9 inline-flex rounded-3xl border border-white/80 bg-white/70 p-3 shadow-[var(--shadow-soft)]">
            <BrandLogo />
          </div>
          <p className="mb-3 inline-flex items-center gap-2 rounded-full border border-violet-brand/10 bg-white/70 px-3.5 py-1.5 text-xs font-bold uppercase tracking-[0.12em] text-violet-brand">
            <Sparkles className="h-3.5 w-3.5" />
            A softer place for your stories
          </p>
          <h1 className="font-display text-[42px] font-bold leading-[1.08] tracking-tight text-ink sm:text-[54px]">
            Your memories deserve a home.
          </h1>
          <p className="mt-5 max-w-lg text-base leading-7 text-ink-muted sm:text-lg sm:leading-8">
            Preserve the little details, revisit the moments that shaped you,
            and keep every precious chapter close.
          </p>

          <div className="mt-8 flex flex-wrap gap-2.5 text-sm font-semibold text-ink-muted">
            <span className="rounded-full border border-white/80 bg-white/70 px-4 py-2 shadow-xs">
              Your moments, together
            </span>
            <span className="rounded-full border border-white/80 bg-white/70 px-4 py-2 shadow-xs">
              Stories worth revisiting
            </span>
          </div>
        </section>

        <section className="mx-auto w-full max-w-[440px] rounded-[30px] border border-white/85 bg-white/90 p-6 shadow-[var(--shadow-card)] backdrop-blur-sm sm:p-9">
          <div className="mb-7">
            <h2 className="text-[25px] font-bold tracking-tight text-ink">
              {isSignUp ? 'Create your account' : 'Welcome back'}
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">
              {isSignUp
                ? 'Start a space for all the moments you want to keep.'
                : 'Sign in to find your memories right where you left them.'}
            </p>
          </div>

          <button
            type="button"
            onClick={handleGoogleSignIn}
            disabled={!googleOAuthEnabled || isSubmitting || isConfigLoading}
            className="flex h-12 w-full items-center justify-center gap-3 rounded-full border border-sand/90 bg-white px-4 text-sm font-semibold text-ink shadow-[var(--shadow-soft)] transition-colors hover:bg-cream/75 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <GoogleMark />
            Continue with Google
          </button>
          {!googleOAuthEnabled && (
            <p className="mt-2 text-center text-xs text-ink-soft">
              Google sign-in requires OAuth credentials in the backend environment.
            </p>
          )}

          <div className="my-5 flex items-center gap-3">
            <span className="h-px flex-1 bg-sand/75" />
            <span className="text-xs font-medium text-ink-soft">or continue with email</span>
            <span className="h-px flex-1 bg-sand/75" />
          </div>

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            {isSignUp && (
              <div>
                <label htmlFor="auth-name" className="mb-1.5 block text-sm font-semibold text-ink">
                  Your name
                </label>
                <input
                  id="auth-name"
                  autoComplete="name"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="What should we call you?"
                  className="h-11 w-full rounded-2xl border border-sand/90 bg-white px-4 text-sm text-ink placeholder:text-ink-soft transition-colors focus:border-violet-brand/55 focus:outline-none"
                />
              </div>
            )}

            <div>
              <label htmlFor="auth-email" className="mb-1.5 block text-sm font-semibold text-ink">
                Email address
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-soft" />
                <input
                  id="auth-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="you@example.com"
                  className="h-11 w-full rounded-2xl border border-sand/90 bg-white pl-10 pr-4 text-sm text-ink placeholder:text-ink-soft transition-colors focus:border-violet-brand/55 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label htmlFor="auth-password" className="mb-1.5 block text-sm font-semibold text-ink">
                Password
              </label>
              <div className="relative">
                <LockKeyhole className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-soft" />
                <input
                  id="auth-password"
                  type="password"
                  autoComplete={isSignUp ? 'new-password' : 'current-password'}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="At least 8 characters"
                  className="h-11 w-full rounded-2xl border border-sand/90 bg-white pl-10 pr-4 text-sm text-ink placeholder:text-ink-soft transition-colors focus:border-violet-brand/55 focus:outline-none"
                />
              </div>
            </div>

            {message && (
              <p
                role="alert"
                className="rounded-2xl border border-[#f2d6ca] bg-peach-soft/65 px-3.5 py-3 text-sm leading-relaxed text-[#8f4937]"
              >
                {message}
              </p>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-violet-brand px-5 text-sm font-semibold text-white shadow-[var(--shadow-button)] transition-all hover:-translate-y-0.5 hover:bg-violet-hover active:scale-[0.985] disabled:cursor-wait disabled:opacity-65"
            >
              {isSubmitting ? 'Please wait...' : isSignUp ? 'Create account' : 'Sign in'}
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <p className="mt-5 text-center text-sm text-ink-muted">
            {isSignUp ? 'Already have an account?' : 'New to MemoryLane?'}{' '}
            <button
              type="button"
              onClick={() => {
                setMode(isSignUp ? 'signin' : 'signup')
                setMessage('')
              }}
              className="font-bold text-violet-brand hover:underline"
            >
              {isSignUp ? 'Sign in' : 'Create an account'}
            </button>
          </p>

          <p className="mt-5 border-t border-sand/60 pt-4 text-center text-xs leading-relaxed text-ink-soft">
            {backendStatus
              ? `Backend unavailable: ${backendStatus}`
              : 'Email and Google sign-in use the configured MemoryLane authentication server.'}
          </p>

          {import.meta.env.DEV && (
            <div className="mt-4 flex flex-wrap justify-center gap-x-4 gap-y-2 text-xs font-semibold text-violet-brand">
              <a href="/preview" className="hover:underline">
                Preview an empty workspace
              </a>
              <a href="/preview?demo=1" className="hover:underline">
                Preview sample content
              </a>
            </div>
          )}
        </section>
      </div>
    </main>
  )
}
