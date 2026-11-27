
import { useState } from 'react'
import Dashboard from './dashboard'
import './App.css'
import { signupUser, loginUser } from './api'

function App() {
  const [page, setPage] = useState('login')
  const [showDashboard, setShowDashboard] = useState(false)
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    setMessage('')
    setLoading(true)

    const formData = new FormData(event.currentTarget)

    const name = formData.get('name')
    const email = formData.get('email')
    const university = formData.get('university')
    const password = formData.get('password')

    try {
      let result

      if (page === 'signup') {
        result = await signupUser({
          name,
          email,
          university,
          password,
        })
      } else {
        result = await loginUser({
          email,
          password,
        })
      }

      localStorage.setItem('token', result.token)
      localStorage.setItem('student', JSON.stringify(result.user))

      setMessage(result.message || 'Success!')
      setShowDashboard(true)
    } catch (error) {
      setMessage(error.message || 'Something went wrong.')
    } finally {
      setLoading(false)
    }
  }

  function changePage(nextPage) {
    setPage(nextPage)
    setMessage('')
    setShowPassword(false)
  }

  if (showDashboard) {
    return <Dashboard />
  }

  return (
    <main className="auth-container">
      <div className="auth-background-glow"></div>

      <section className="auth-card">
        <div className="auth-brand">
          <div className="brand-icon">CC</div>
          <h1>Campus<span>Connect</span></h1>
          <p className="auth-subtitle">
            Connect. Learn. Grow.
          </p>
        </div>

        <div className="auth-tabs">
          <button
            type="button"
            className={page === 'login' ? 'tab active' : 'tab'}
            onClick={() => changePage('login')}
          >
            Login
          </button>

          <button
            type="button"
            className={page === 'signup' ? 'tab active' : 'tab'}
            onClick={() => changePage('signup')}
          >
            Sign Up
          </button>
        </div>

        <div className="auth-heading">
          <h2>
            {page === 'login'
              ? 'Welcome Back!'
              : 'Create Your Account'}
          </h2>

          <p>
            {page === 'login'
              ? 'Log in to your student community.'
              : 'Join the CampusConnect community today.'}
          </p>
        </div>

        <form className="auth-form" onSubmit={handleSubmit}>
          {page === 'signup' && (
            <>
              <div className="form-group">
                <label htmlFor="name">Full Name</label>
                <input
                  id="name"
                  type="text"
                  name="name"
                  placeholder="Enter your full name"
                  autoComplete="name"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="university">University</label>
                <input
                  id="university"
                  type="text"
                  name="university"
                  placeholder="Enter your university"
                  required
                />
              </div>
            </>
          )}

          <div className="form-group">
            <label htmlFor="email">Email Address</label>
            <input
              id="email"
              type="email"
              name="email"
              placeholder="Enter your email"
              autoComplete="email"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>

            <div className="password-wrapper">
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                name="password"
                placeholder="Enter your password"
                autoComplete={
                  page === 'login' ? 'current-password' : 'new-password'
                }
                minLength={6}
                required
              />

              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>
          </div>

          {message && (
            <p className="form-message" role="status">
              {message}
            </p>
          )}

          <button
            type="submit"
            className="submit-btn"
            disabled={loading}
          >
            {loading
              ? 'Please wait...'
              : page === 'login'
                ? 'LOGIN'
                : 'CREATE ACCOUNT'}
          </button>
        </form>

        <div className="auth-footer">
          <p>
            {page === 'login'
              ? "Don't have an account?"
              : 'Already have an account?'}
          </p>

          <button
            type="button"
            className="switch-btn"
            onClick={() =>
              changePage(page === 'login' ? 'signup' : 'login')
            }
          >
            {page === 'login' ? 'Create Account' : 'Login'}
          </button>
        </div>

        <p className="auth-bottom-text">
          YOUR CAMPUS. YOUR COMMUNITY.
        </p>
      </section>
    </main>
  )
}

export default App
