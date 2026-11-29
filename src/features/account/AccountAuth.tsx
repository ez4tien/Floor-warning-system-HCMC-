import { useState } from 'react'
import type { FormEvent } from 'react'
import { demoAccount } from './account-data'
import type { AccountProfile } from './account-data'

type AuthMode = 'login' | 'register' | 'forgot'

type AccountAuthProps = {
  onAuthenticate: (account: AccountProfile) => void
}

function getInitials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => Array.from(part)[0]?.toLocaleUpperCase('vi-VN') ?? '')
    .join('')
}

function createAccountProfile(displayName: string, email: string): AccountProfile {
  return {
    displayName,
    email,
    initials: getInitials(displayName) || 'ND',
    memberSince: `Tham gia ${new Intl.DateTimeFormat('vi-VN', { month: 'long', year: 'numeric' }).format(new Date())}`,
    contributorStatus: 'unverified',
    reports: [],
  }
}

function displayNameFromEmail(email: string) {
  const name = email.split('@')[0].replace(/[._-]+/g, ' ').trim()
  return name ? `${name.charAt(0).toLocaleUpperCase('vi-VN')}${name.slice(1)}` : 'Người dùng'
}

export default function AccountAuth({ onAuthenticate }: AccountAuthProps) {
  const [mode, setMode] = useState<AuthMode>('login')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const changeMode = (nextMode: AuthMode) => {
    setMode(nextMode)
    setError('')
    setNotice('')
    setShowPassword(false)
  }

  const handleLogin = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    const email = String(formData.get('email') ?? '').trim().toLowerCase()

    if (email === demoAccount.email) {
      onAuthenticate(demoAccount)
      return
    }

    onAuthenticate(createAccountProfile(displayNameFromEmail(email), email))
  }

  const handleRegister = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    const displayName = String(formData.get('displayName') ?? '').trim()
    const email = String(formData.get('email') ?? '').trim().toLowerCase()
    const password = String(formData.get('password') ?? '')
    const confirmPassword = String(formData.get('confirmPassword') ?? '')

    if (displayName.length < 2) {
      setError('Vui lòng nhập tên có ít nhất 2 ký tự.')
      return
    }
    if (password.length < 8) {
      setError('Mật khẩu cần có ít nhất 8 ký tự.')
      return
    }
    if (password !== confirmPassword) {
      setError('Mật khẩu xác nhận chưa khớp.')
      return
    }

    onAuthenticate(createAccountProfile(displayName, email))
  }

  const handlePasswordReset = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')
    setNotice('Nếu email này đã đăng ký, hướng dẫn khôi phục sẽ được gửi. Bản demo hiện chưa gửi email.')
  }

  const title = mode === 'login'
    ? 'Đăng nhập'
    : mode === 'register'
      ? 'Tạo tài khoản'
      : 'Quên mật khẩu'
  const subtitle = mode === 'login'
    ? 'Đăng nhập để xem hồ sơ và đóng góp của bạn.'
    : mode === 'register'
      ? 'Tạo hồ sơ để lưu lại những đóng góp cộng đồng.'
      : 'Nhập email đã đăng ký để nhận hướng dẫn khôi phục.'

  return (
    <section className="app-page auth-page">
      <header className="page-header">
        <div>
          <p>Tài khoản cộng đồng</p>
          <h1>{title}</h1>
        </div>
      </header>

      <div className="auth-card">
        <div className="auth-emblem" aria-hidden="true">
          <svg viewBox="0 0 32 32" fill="none">
            <path d="M16 3 26 7v7c0 7-4.3 12.1-10 15-5.7-2.9-10-8-10-15V7l10-4Z" />
            <path d="M10 17h12M16 11v12" />
          </svg>
        </div>
        <h2>{title === 'Đăng nhập' ? 'Chào mừng bạn trở lại' : title}</h2>
        <p className="auth-subtitle">{subtitle}</p>

        {mode === 'login' && (
          <form className="auth-form" onSubmit={handleLogin}>
            <label className="auth-field">
              <span>Email</span>
              <input
                type="email"
                name="email"
                autoComplete="email"
                placeholder="ban@email.com"
                required
              />
            </label>
            <label className="auth-field">
              <span>Mật khẩu</span>
              <span className="auth-password-field">
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  autoComplete="current-password"
                  placeholder="Nhập mật khẩu"
                  required
                />
                <button type="button" onClick={() => setShowPassword((value) => !value)}>
                  {showPassword ? 'Ẩn' : 'Hiện'}
                </button>
              </span>
            </label>
            <div className="auth-link-row">
              <button type="button" className="auth-text-button" onClick={() => changeMode('forgot')}>
                Quên mật khẩu?
              </button>
            </div>
            <button className="auth-submit" type="submit">Đăng nhập</button>
            <p className="auth-switch">
              Chưa có tài khoản?{' '}
              <button type="button" className="auth-text-button" onClick={() => changeMode('register')}>
                Tạo tài khoản
              </button>
            </p>
            <button
              type="button"
              className="auth-demo-button"
              onClick={() => onAuthenticate(demoAccount)}
            >
              Xem hồ sơ minh họa
            </button>
          </form>
        )}

        {mode === 'register' && (
          <form className="auth-form" onSubmit={handleRegister}>
            <label className="auth-field">
              <span>Tên hiển thị</span>
              <input
                type="text"
                name="displayName"
                autoComplete="name"
                placeholder="Tên của bạn"
                minLength={2}
                maxLength={60}
                required
              />
            </label>
            <label className="auth-field">
              <span>Email</span>
              <input
                type="email"
                name="email"
                autoComplete="email"
                placeholder="ban@email.com"
                required
              />
            </label>
            <label className="auth-field">
              <span>Mật khẩu</span>
              <span className="auth-password-field">
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  autoComplete="new-password"
                  placeholder="Ít nhất 8 ký tự"
                  minLength={8}
                  required
                />
                <button type="button" onClick={() => setShowPassword((value) => !value)}>
                  {showPassword ? 'Ẩn' : 'Hiện'}
                </button>
              </span>
            </label>
            <label className="auth-field">
              <span>Nhập lại mật khẩu</span>
              <input
                type={showPassword ? 'text' : 'password'}
                name="confirmPassword"
                autoComplete="new-password"
                placeholder="Nhập lại mật khẩu"
                minLength={8}
                required
              />
            </label>
            <button className="auth-submit" type="submit">Tạo tài khoản</button>
            <p className="auth-switch">
              Đã có tài khoản?{' '}
              <button type="button" className="auth-text-button" onClick={() => changeMode('login')}>
                Đăng nhập
              </button>
            </p>
          </form>
        )}

        {mode === 'forgot' && (
          <form className="auth-form" onSubmit={handlePasswordReset}>
            <label className="auth-field">
              <span>Email</span>
              <input
                type="email"
                name="email"
                autoComplete="email"
                placeholder="ban@email.com"
                required
              />
            </label>
            <button className="auth-submit" type="submit">Gửi hướng dẫn khôi phục</button>
            <p className="auth-switch">
              Nhớ mật khẩu rồi?{' '}
              <button type="button" className="auth-text-button" onClick={() => changeMode('login')}>
                Quay lại đăng nhập
              </button>
            </p>
          </form>
        )}

        {error && <p className="auth-message error" role="alert">{error}</p>}
        {notice && <p className="auth-message success" role="status">{notice}</p>}
      </div>

      <p className="auth-demo-note">
        Bản demo chỉ mô phỏng biểu mẫu, chưa xác thực tài khoản hay gửi email. Mật khẩu không được gửi đi hoặc lưu lại.
      </p>
    </section>
  )
}
