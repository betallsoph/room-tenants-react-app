import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { appToaster } from '../lib/toaster';
import './LoginPage.css';

const DEMO_EMAIL = 'tenant@roomtenant.vn';

export function LoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [showSkeleton, setShowSkeleton] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const token = window.localStorage.getItem('room-tenant-auth');
    if (token) {
      navigate('/', { replace: true });
    }
  }, [navigate]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting) return;

    setSubmitting(true);
    setShowSkeleton(true);
    setError(null);

    try {
      await new Promise((resolve) => setTimeout(resolve, 900));

      if (!email || !password) {
        throw new Error('Vui lòng nhập đầy đủ email và mật khẩu.');
      }

      window.localStorage.setItem(
        'room-tenant-auth',
        JSON.stringify({
          token: 'tenant-demo-token',
          email,
          loggedInAt: Date.now(),
        }),
      );

      appToaster.success({
        title: 'Đăng nhập thành công',
        description: 'Chào mừng bạn đến với Room Tenant!',
      });

      if (email !== DEMO_EMAIL) {
        appToaster.info({
          title: 'Tài khoản demo',
          description: 'Bạn có thể dùng tenant@roomtenant.vn để trải nghiệm đầy đủ dữ liệu mẫu.',
        });
      }

      navigate('/', { replace: true });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Đăng nhập thất bại. Vui lòng thử lại.';
      setError(message);
      appToaster.error({
        title: 'Không thể đăng nhập',
        description: message,
      });
    } finally {
      setShowSkeleton(false);
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-pattern" aria-hidden />

      <div className="auth-card">
        <div className="auth-form">
          <div className="auth-form__header">
            <span className="auth-form__eyebrow">Room Tenant</span>
            <h1>Xin chào!</h1>
            <p>Đăng nhập để quản lý hóa đơn, yêu cầu bảo trì và nhận thông báo mới nhất.</p>
            <p className="auth-demo-hint">
              Tài khoản demo: <strong>{DEMO_EMAIL}</strong>
            </p>
          </div>

          <form className="auth-form__body" onSubmit={handleSubmit}>
            <label htmlFor="email">
              <span>Email</span>
              <input
                id="email"
                type="email"
                value={email}
                autoComplete="email"
                onChange={(event) => setEmail(event.target.value)}
                placeholder="tenant@roomtenant.vn"
                required
              />
            </label>

            <label htmlFor="password">
              <span>Mật khẩu</span>
              <input
                id="password"
                type="password"
                value={password}
                autoComplete="current-password"
                onChange={(event) => setPassword(event.target.value)}
                placeholder="••••••••"
                required
              />
            </label>

            <div className="auth-form__actions">
              <button type="submit" className="auth-primary-btn" disabled={submitting}>
                {submitting ? 'Đang đăng nhập...' : 'Đăng nhập'}
              </button>
              <button
                type="button"
                className="auth-secondary-btn"
                onClick={() => navigate('/register')}
              >
                Đăng ký
              </button>
            </div>

            {error && <div className="auth-error">{error}</div>}
          </form>
        </div>

        <div className="auth-hero" aria-hidden>
          <img src="/images/login.png" alt="Room Tenant illustration" className="auth-illustration" />
          {showSkeleton && (
            <div className="auth-hero__skeleton">
              <div className="auth-skeleton-card">
                <div className="auth-skeleton-avatar" />
                <div className="auth-skeleton-lines">
                  <span />
                  <span />
                  <span className="short" />
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      <p className="auth-footer">
        <Link to="/" className="auth-footer__link">
          Quay lại trang chính
        </Link>
      </p>
    </div>
  );
}

export default LoginPage;
