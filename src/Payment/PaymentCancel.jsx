import { useNavigate } from 'react-router-dom';
import './PaymentResult.css';

export default function PaymentCancel() {
    const navigate = useNavigate();

    return (
        <main className="payment-result-page">
            <section className="payment-result-card">
                <div className="payment-result-icon cancelled-icon">
                    <i className="bi bi-exclamation-lg" aria-hidden="true"></i>
                </div>
                <h1>Thanh toán đã hủy</h1>
                <p>Bạn đã hủy phiên thanh toán. Chưa có điểm nào được cộng vào tài khoản.</p>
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
