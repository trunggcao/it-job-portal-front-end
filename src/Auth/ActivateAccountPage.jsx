import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import apiService from '../service/apiService';
import '../Payment/PaymentResult.css';

/** Page that verifies email activation tokens from registration links. */
function ActivateAccountPage() {
    const [searchParams] = useSearchParams();
    const token = searchParams.get('token');
    const [status, setStatus] = useState(token ? 'loading' : 'error');
    const [message, setMessage] = useState(
        token
            ? 'Hệ thống đang xác nhận mã kích hoạt của bạn. Vui lòng chờ trong giây lát.'
            : 'Liên kết kích hoạt không hợp lệ hoặc bị thiếu mã xác nhận.'
    );
    const hasCalledRef = useRef(false);

    useEffect(() => {
        if (!token || hasCalledRef.current) return;
        hasCalledRef.current = true;

        apiService.activateAccount(token)
            .then(() => {
                setStatus('success');
                setMessage('Kích hoạt tài khoản thành công! Bạn có thể đăng nhập để sử dụng hệ thống ngay bây giờ.');
            })
            .catch((error) => {
                setStatus('error');
                setMessage(
                    error?.response?.data?.message ||
                    'Liên kết kích hoạt không tồn tại, đã hết hạn hoặc đã được sử dụng trước đó.'
                );
            });
    }, [token]);

    if (status === 'loading') {
        return (
            <main className="payment-result-page">
                <section className="payment-result-card payment-result-pending">
                    <div className="payment-result-icon pending-icon">
                        <span className="spinner-border" role="status" aria-hidden="true"></span>
                    </div>
                    <h1>Đang xác thực tài khoản</h1>
                    <p>{message}</p>
                </section>
            </main>
        );
    }

    if (status === 'error') {
        return (
            <main className="payment-result-page">
                <section className="payment-result-card">
                    <div className="payment-result-icon failed-icon">
                        <i className="bi bi-x-lg" aria-hidden="true"></i>
                    </div>
                    <h1>Kích hoạt thất bại</h1>
                    <p className="payment-result-subtitle">{message}</p>
                    <div className="d-flex flex-wrap justify-content-center gap-2 mt-4">
                        <Link to="/login" className="btn btn-primary fw-semibold px-4 py-2 rounded-3">
                            Đăng nhập
                        </Link>
                        <Link to="/register" className="btn btn-outline-secondary fw-semibold px-4 py-2 rounded-3">
                            Đăng ký lại
                        </Link>
                    </div>
                </section>
            </main>
        );
    }

    return (
        <main className="payment-result-page">
            <section className="payment-result-card">
                <div className="payment-result-icon success-icon">
                    <i className="bi bi-check-lg" aria-hidden="true"></i>
                </div>
                <h1>Kích hoạt thành công</h1>
                <p className="payment-result-subtitle">{message}</p>
                <Link to="/login" className="btn btn-primary fw-semibold px-4 py-2 rounded-3 mt-4 d-inline-block">
                    Đăng nhập ngay
                </Link>
            </section>
        </main>
    );
}

export default ActivateAccountPage;
