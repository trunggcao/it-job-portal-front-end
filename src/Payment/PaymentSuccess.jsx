import { useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import apiService from '../service/apiService';
import { useAuth } from '../Auth/AuthContext';
import './PaymentResult.css';

export default function PaymentSuccess() {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const { setUser } = useAuth();
    const [status, setStatus] = useState('PENDING');
    const [payment, setPayment] = useState(null);
    const [errorMessage, setErrorMessage] = useState('');
    const pollCount = useRef(0);

    useEffect(() => {
        const sessionId = searchParams.get('session_id');
        if (!sessionId) {
            setStatus('FAILED');
            setErrorMessage('Không tìm thấy mã phiên thanh toán.');
            return undefined;
        }

        let isCancelled = false;
        let timeoutId;

        const checkStatus = async () => {
            try {
                const response = await apiService.getCheckoutStatus(sessionId);
                const data = response?.data ?? response;

                if (isCancelled) return;

                if (data?.status === 'SUCCESS') {
                    setPayment(data);
                    setStatus('SUCCESS');
                    setErrorMessage('');
                    setUser((currentUser) => (
                        currentUser
                            ? { ...currentUser, points: data.currentPoints }
                            : currentUser
                    ));
                    return;
                }

                if (data?.status === 'FAILED') {
                    setStatus('FAILED');
                    setErrorMessage(data.message || 'Phiên thanh toán đã thất bại hoặc hết hạn.');
                    return;
                }

                pollCount.current += 1;
                if (pollCount.current >= 15) {
                    setStatus('FAILED');
                    setErrorMessage('Hệ thống chưa nhận được kết quả thanh toán. Vui lòng kiểm tra lại lịch sử giao dịch.');
                    return;
                }

                timeoutId = window.setTimeout(checkStatus, 1500);
            } catch (error) {
                if (isCancelled) return;
                setStatus('FAILED');
                setErrorMessage(error?.response?.data?.message || error.message || 'Không thể kiểm tra trạng thái thanh toán.');
            }
        };

        checkStatus();
        return () => {
            isCancelled = true;
            if (timeoutId) window.clearTimeout(timeoutId);
        };
    }, [searchParams, setUser]);

    const formatAmount = (amount, currency) => {
        if (amount == null) return '';
        const normalizedCurrency = currency?.toUpperCase() || 'VND';
        if (normalizedCurrency === 'VND') {
            return `${Number(amount).toLocaleString('vi-VN')} VNĐ`;
        }
        return `${Number(amount).toLocaleString('vi-VN')} ${normalizedCurrency}`;
    };

    if (status === 'PENDING') {
        return (
            <main className="payment-result-page">
                <section className="payment-result-card payment-result-pending">
                    <div className="payment-result-icon pending-icon">
                        <span className="spinner-border" role="status" aria-hidden="true"></span>
                    </div>
                    <h1>Đang xử lý thanh toán</h1>
                    <p>Chúng tôi đang xác nhận giao dịch. Trang sẽ tự cập nhật trong giây lát.</p>
                </section>
            </main>
        );
    }

    if (status === 'FAILED') {
        return (
            <main className="payment-result-page">
                <section className="payment-result-card">
                    <div className="payment-result-icon failed-icon">
                        <i className="bi bi-x-lg" aria-hidden="true"></i>
                    </div>
                    <h1>Thanh toán thất bại</h1>
                    <p>{errorMessage}</p>
                    <button
                        type="button"
                        className="payment-result-button"
                        onClick={() => navigate('/employer/buy-points')}
                    >
                        Quay lại mua gói điểm
                    </button>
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
                <h1>Thanh toán thành công</h1>
                <p className="payment-result-subtitle">Hệ thống đã cộng điểm vào tài khoản của bạn.</p>

                <div className="payment-result-details">
                    <div>
                        <span>Gói điểm</span>
                        <strong>{payment?.packageName || 'Không có thông tin'}</strong>
                    </div>
                    <div>
                        <span>Điểm nhận được</span>
                        <strong className="success-text">+{Number(payment?.pointsAwarded || 0).toLocaleString('vi-VN')} điểm</strong>
                    </div>
                    <div>
                        <span>Điểm hiện có</span>
                        <strong>{Number(payment?.currentPoints || 0).toLocaleString('vi-VN')} điểm</strong>
                    </div>
                    {payment?.amount != null && (
                        <div>
                            <span>Số tiền</span>
                            <strong>{formatAmount(payment.amount, payment.currency)}</strong>
                        </div>
                    )}
                </div>

                <button
                    type="button"
                    className="payment-result-button"
                    onClick={() => navigate('/employer/dashboard')}
                >
                    Về trang chủ nhà tuyển dụng
                </button>
            </section>
        </main>
    );
}
