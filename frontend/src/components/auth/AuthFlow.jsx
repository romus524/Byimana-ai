
import { useEffect, useState } from 'react'
import {
  loginUser,
  registerUser,
  getCurrentUser,
  loginWithGoogle,
} from '../../services/auth'
import {
  GoogleOAuthProvider,
  GoogleLogin,
} from '@react-oauth/google'
import './Auth.css'

export default function AuthFlow({ onAuthenticated }) {
  const [screen, setScreen] = useState('splash')
  const [mode, setMode] = useState('login')
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID

  useEffect(() => {
    const timer = setTimeout(() => setScreen('intro'), 2200)
    return () => clearTimeout(timer)
  }, [])

  async function completeAuthentication(result) {
    const token = result.access_token

    if (!token) {
      throw new Error('The server did not return an access token.')
    }

    sessionStorage.setItem('byimana_access_token', token)

    const profile = await getCurrentUser(token)
    onAuthenticated(profile.user, token)
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setLoading(true)

    try {
      const result =
        mode === 'signup'
          ? await registerUser({
              full_name: fullName,
              email,
              password,
            })
          : await loginUser({
              email,
              password,
            })

      await completeAuthentication(result)
    } catch (err) {
      sessionStorage.removeItem('byimana_access_token')
      setError(err.message || 'Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  async function handleGoogleSuccess(response) {
    setError('')
    setLoading(true)

    try {
      if (!response.credential) {
        throw new Error('Google did not provide an authentication credential.')
      }

      const result = await loginWithGoogle(response.credential)

      await completeAuthentication(result)
    } catch (err) {
      sessionStorage.removeItem('byimana_access_token')
      setError(err.message || 'Google sign-in failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  function handleGoogleError() {
    setError('Google sign-in was unsuccessful. Please try again.')
  }

  function changeMode(nextMode) {
    setMode(nextMode)
    setError('')
    setPassword('')
  }

  if (screen === 'splash') {
    return (
      <main className="auth-splash">
        <div className="auth-logo-mark">
          <span className="logo-person logo-person-one" />
          <span className="logo-person logo-person-two" />
        </div>

        <h1>BYIMANA AI</h1>
        <p>INTELLIGENT STUDENT SUCCESS</p>

        <div className="splash-loader">
          <span />
        </div>
      </main>
    )
  }

  if (screen === 'intro') {
    return (
      <main className="auth-intro">
        <div className="intro-brand">
          <div className="auth-logo-mark small">
            <span className="logo-person logo-person-one" />
            <span className="logo-person logo-person-two" />
          </div>
          <span>BYIMANA AI</span>
        </div>

        <section className="intro-content">
          <div className="intro-illustration">
            <div className="illustration-orbit orbit-one" />
            <div className="illustration-orbit orbit-two" />

            <div className="illustration-core">
              <span className="illustration-person person-one" />
              <span className="illustration-person person-two" />
            </div>

            <span className="floating-dot dot-one" />
            <span className="floating-dot dot-two" />
            <span className="floating-dot dot-three" />
          </div>

          <span className="auth-eyebrow">
            A SMARTER WAY TO LEARN
          </span>

          <h1>
            Every student.
            <br />
            <span>Every possibility.</span>
          </h1>

          <p>
            Discover student progress, understand academic performance,
            and explore personalized learning pathways with intelligent
            insights designed to support student success.
          </p>

          <button
            className="auth-primary-button"
            onClick={() => setScreen('auth')}
          >
            Continue <span>→</span>
          </button>

          <span className="intro-footer">
            BUILT FOR THE FUTURE OF EDUCATION
          </span>
        </section>
      </main>
    )
  }

  return (
    <main className="auth-page">
      <section className="auth-visual">
        <div className="auth-visual-brand">
          <div className="auth-logo-mark small">
            <span className="logo-person logo-person-one" />
            <span className="logo-person logo-person-two" />
          </div>
          <span>BYIMANA AI</span>
        </div>

        <div className="auth-visual-content">
          <span className="auth-eyebrow">
            INTELLIGENCE FOR EDUCATION
          </span>

          <h1>
            Understand.
            <br />
            Improve.
            <br />
            <span>Achieve more.</span>
          </h1>

          <p>
            Bringing academic insights and student success pathways
            together in one intelligent platform.
          </p>
        </div>

        <span className="auth-visual-footer">
          BYIMANA AI · STUDENT SUCCESS PLATFORM
        </span>
      </section>

      <section className="auth-form-side">
        <div className="auth-form-container">
          <div className="mobile-auth-brand">
            <div className="auth-logo-mark small">
              <span className="logo-person logo-person-one" />
              <span className="logo-person logo-person-two" />
            </div>
            <span>BYIMANA AI</span>
          </div>

          <span className="auth-eyebrow">
            {mode === 'login' ? 'WELCOME BACK' : 'GET STARTED'}
          </span>

          <h2>
            {mode === 'login'
              ? 'Sign in to your account'
              : 'Create your account'}
          </h2>

          <p className="auth-subtitle">
            {mode === 'login'
              ? 'Enter your details to access your workspace.'
              : 'Join the BYIMANA AI student success platform.'}
          </p>

          <div className="auth-mode-switch">
            <button
              className={mode === 'login' ? 'selected' : ''}
              onClick={() => changeMode('login')}
              type="button"
            >
              Sign in
            </button>

            <button
              className={mode === 'signup' ? 'selected' : ''}
              onClick={() => changeMode('signup')}
              type="button"
            >
              Create account
            </button>
          </div>

          <form className="auth-form" onSubmit={handleSubmit}>
            {mode === 'signup' && (
              <label>
                Full name

                <input
                  type="text"
                  placeholder="Enter your full name"
                  value={fullName}
                  onChange={(event) => setFullName(event.target.value)}
                  minLength={2}
                  maxLength={120}
                  required
                />
              </label>
            )}

            <label>
              Email address

              <input
                type="email"
                placeholder="name@example.com"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
              />
            </label>

            <label>
              Password

              <input
                type="password"
                placeholder={
                  mode === 'signup'
                    ? 'At least 10 characters'
                    : 'Enter your password'
                }
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                minLength={mode === 'signup' ? 10 : undefined}
                maxLength={128}
                required
              />
            </label>

            {error && (
              <div className="auth-error" role="alert">
                {error}
              </div>
            )}

            <button
              className="auth-primary-button auth-submit"
              type="submit"
              disabled={loading}
            >
              {loading
                ? 'Please wait...'
                : mode === 'login'
                  ? 'Sign in to BYIMANA AI'
                  : 'Create account'}

              {!loading && <span>→</span>}
            </button>
          </form>

          <div className="auth-divider">
            <span>OR CONTINUE WITH GOOGLE</span>
          </div>

          <div className="google-signin-wrap">
            {googleClientId ? (
              <GoogleOAuthProvider clientId={googleClientId}>
                <GoogleLogin
                  onSuccess={handleGoogleSuccess}
                  onError={handleGoogleError}
                  text="continue_with"
                  theme="outline"
                  shape="rect"
                  size="large"
                  width="350"
                />
              </GoogleOAuthProvider>
            ) : (
              <p className="auth-security-note">
                Google sign-in will be available after configuration.
              </p>
            )}
          </div>

          <p className="auth-security-note">
            Your account provides access to the BYIMANA AI school workspace.
          </p>

          <p className="auth-switch-note">
            {mode === 'login'
              ? "Don't have an account?"
              : 'Already have an account?'}
            {' '}

            <button
              type="button"
              onClick={() =>
                changeMode(mode === 'login' ? 'signup' : 'login')
              }
            >
              {mode === 'login' ? 'Create one' : 'Sign in'}
            </button>
          </p>
        </div>
      </section>
    </main>
  )
}
