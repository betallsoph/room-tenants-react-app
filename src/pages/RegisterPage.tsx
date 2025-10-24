import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { appToaster } from '../lib/toaster';
import './LoginPage.css';

const DEMO_EMAIL = 'tenant@roomtenant.vn';

export function RegisterPage() {
  const navigate = useNavigate();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [roomCode, setRoomCode] = useState('');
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
      if (password !== confirmPassword) {
        throw new Error('Mật khẩu xác nhận không khớp.');
      }

      if (!email || !password || !fullName || !phone) {
        throw new Error('Vui lòng điền đầy đủ thông tin bắt buộc.');
      }

      await new Promise((resolve) => setTimeout(resolve, 1000));

      window.sessionStorage.setItem(
        'room-tenant-pending-registration',
        JSON.stringify({
          fullName,
          email,
          phone,
          roomCode,
          createdAt: Date.now(),
        }),
      );

      appToaster.success({
        title: 'Đăng ký thành công',
        description: 'Vui lòng đăng nhập bằng tài khoản mới để hoàn tất.',
      });

      if (email !== DEMO_EMAIL) {
        appToaster.info({
          title: 'Thông tin tham khảo',
          description: 'Bạn có thể dùng tài khoản demo tenant@roomtenant.vn để khám phá ứng dụng.',
        });
      }

      navigate('/login', { replace: true });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Đăng ký thất bại. Vui lòng thử lại.';
      setError(message);
      appToaster.error({
        title: 'Không thể đăng ký',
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
            <h1>Tạo tài khoản</h1>
            <p>Điền thông tin dưới đây để đăng ký tài khoản cư dân và quản lý phòng của bạn.</p>
            <p className="auth-demo-hint">
              Tài khoản demo có sẵn: <strong>{DEMO_EMAIL}</strong>
            </p>
          </div>

          <form className="auth-form__body" onSubmit={handleSubmit}>
            <label htmlFor="fullName">
              <span>Họ và tên</span>
              <input
                id="fullName"
                type="text"
                value={fullName}
                onChange={(event) => setFullName(event.target.value)}
                placeholder="Nguyễn Văn A"
                required
              />
            </label>

            <label htmlFor="phone">
              <span>Số điện thoại</span>
              <input
                id="phone"
                type="tel"
                value={phone}
                onChange={(event) => setPhone(event.target.value)}
                placeholder="0987 654 321"
                required
              />
            </label>

            <label htmlFor="email">
              <span>Email</span>
              <input
                id="email"
                type="email"
                value={email}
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
                onChange={(event) => setPassword(event.target.value)}
                placeholder="••••••••"
                required
              />
            </label>

            <label htmlFor="confirmPassword">
              <span>Xác nhận mật khẩu</span>
              <input
                id="confirmPassword"
                type="password"
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                placeholder="••••••••"
                required
              />
            </label>

            <label htmlFor="roomCode">
              <span>Mã phòng (nếu có)</span>
              <input
                id="roomCode"
                type="text"
                value={roomCode}
                onChange={(event) => setRoomCode(event.target.value)}
                placeholder="VD: B-1203"
              />
            </label>

            <div className="auth-form__actions">
              <button type="submit" className="auth-primary-btn" disabled={submitting}>
                {submitting ? 'Đang đăng ký...' : 'Đăng ký'}
              </button>
              <Link to="/login" className="auth-secondary-btn" style={{ textAlign: 'center' }}>
                Tôi đã có tài khoản
              </Link>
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
        Đã có tài khoản?{' '}
        <Link to="/login" className="auth-footer__link">
          Đăng nhập ngay
        </Link>
      </p>
    </div>
  );
}

export default RegisterPage;
