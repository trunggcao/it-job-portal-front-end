import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import apiService from '../../service/apiService';

function AdminJobDetail() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [job, setJob] = useState(null);
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState(false);
    const [showRejectInput, setShowRejectInput] = useState(false);
    const [rejectReason, setRejectReason] = useState('');

    const fetchJobDetail = useCallback(async () => {
        try {
            setLoading(true);
            const response = await apiService.getJobById(id);
            setJob(response.data || response);
        } catch (error) {
            toast.error(error.response?.data?.message || 'Không thể tải chi tiết tin tuyển dụng.');
        } finally {
            setLoading(false);
        }
    }, [id]);

    useEffect(() => {
        if (!id) return undefined;
        let isActive = true;
        Promise.resolve().then(() => {
            if (isActive) {
                return fetchJobDetail();
            }
            return undefined;
        });
        return () => {
            isActive = false;
        };
    }, [id, fetchJobDetail]);

    const handleApprove = async () => {
        if (!window.confirm(`Duyệt tin tuyển dụng "${job?.name}"?`)) return;

        try {
            setActionLoading(true);
            const response = await apiService.adminApproveJob(id);
            setJob(response.data || response);
            toast.success('Duyệt tin tuyển dụng thành công.');
        } catch (error) {
            toast.error(error.response?.data?.message || 'Không thể duyệt tin tuyển dụng.');
        } finally {
            setActionLoading(false);
        }
    };

    const handleReject = async (e) => {
        e.preventDefault();

        try {
            setActionLoading(true);
            const data = rejectReason.trim() ? { rejectReason: rejectReason.trim() } : {};
            const response = await apiService.adminRejectJob(id, data);
            setJob(response.data || response);
            setShowRejectInput(false);
            toast.success('Đã từ chối tin tuyển dụng.');
        } catch (error) {
            toast.error(error.response?.data?.message || 'Không thể từ chối tin tuyển dụng.');
        } finally {
            setActionLoading(false);
        }
    };

    const getStatusBadge = (status) => {
        const statusConfig = {
            PENDING: ['bg-warning text-dark', 'Chờ duyệt'],
            OPEN: ['bg-success', 'Đang mở'],
            CLOSED: ['bg-secondary', 'Đã đóng'],
            EXPIRED: ['bg-dark', 'Hết hạn'],
            REJECTED: ['bg-danger', 'Đã từ chối'],
        };
        const [className, label] = statusConfig[status] || ['bg-secondary', status || 'Không rõ'];
        return <span className={`badge ${className} px-2 py-1`}>{label}</span>;
    };

    if (loading) {
        return (
            <div className="card border-0 shadow-sm p-5 text-center">
                <div className="spinner-border text-warning" role="status"></div>
                <div className="text-secondary mt-2">Đang tải chi tiết tin tuyển dụng...</div>
            </div>
        );
    }

    if (!job) {
        return (
            <div className="card border-0 shadow-sm p-5 text-center">
                <div className="text-muted mb-3">Không tìm thấy tin tuyển dụng.</div>
                <button className="btn btn-outline-secondary" onClick={() => navigate('/admin/jobs')}>
                    Quay lại danh sách
                </button>
            </div>
        );
    }

    return (
        <div className="card border-0 shadow-sm p-4 bg-white">
            <div className="d-flex justify-content-between align-items-start gap-3 mb-4">
                <div>
                    <Link to="/admin/jobs" className="text-decoration-none small text-secondary">
                        <i className="bi bi-arrow-left me-1"></i>Quản lý tin tuyển dụng
                    </Link>
                    <h4 className="fw-bold mt-2 mb-1">{job.name}</h4>
                    <div className="text-secondary">Mã tin: # {job.id}</div>
                </div>
                {getStatusBadge(job.status)}
            </div>

            <div className="row g-3">
                <div className="col-md-6">
                    <div className="border rounded-3 p-3 h-100">
                        <div className="text-secondary small mb-1">Công ty</div>
                        <div className="fw-semibold">{job.companyName || 'Chưa cập nhật'}</div>
                    </div>
                </div>
                <div className="col-md-3">
                    <div className="border rounded-3 p-3 h-100">
                        <div className="text-secondary small mb-1">Địa điểm</div>
                        <div className="fw-semibold">{job.location || 'Chưa cập nhật'}</div>
                    </div>
                </div>
                <div className="col-md-3">
                    <div className="border rounded-3 p-3 h-100">
                        <div className="text-secondary small mb-1">Mức lương</div>
                        <div className="fw-semibold">
                            {typeof job.salary === 'number' && job.salary > 0
                                ? `${job.salary.toLocaleString('vi-VN')} vnđ`
                                : job.salary || 'Thỏa thuận'}
                        </div>
                    </div>
                </div>
                <div className="col-md-3">
                    <div className="border rounded-3 p-3 h-100">
                        <div className="text-secondary small mb-1">Cấp bậc</div>
                        <div className="fw-semibold">{job.level || 'Chưa cập nhật'}</div>
                    </div>
                </div>
                <div className="col-md-3">
                    <div className="border rounded-3 p-3 h-100">
                        <div className="text-secondary small mb-1">Loại công việc</div>
                        <div className="fw-semibold">{job.typeJob || 'Chưa cập nhật'}</div>
                    </div>
                </div>
                <div className="col-md-3">
                    <div className="border rounded-3 p-3 h-100">
                        <div className="text-secondary small mb-1">Ngày bắt đầu</div>
                        <div className="fw-semibold">{job.startDate || 'Chưa cập nhật'}</div>
                    </div>
                </div>
                <div className="col-md-3">
                    <div className="border rounded-3 p-3 h-100">
                        <div className="text-secondary small mb-1">Hạn nộp</div>
                        <div className="fw-semibold">{job.endDate || 'Chưa cập nhật'}</div>
                    </div>
                </div>
            </div>

            {job.skills?.length > 0 && (
                <div className="mt-4">
                    <h6 className="fw-bold">Kỹ năng yêu cầu</h6>
                    <div className="d-flex flex-wrap gap-2">
                        {job.skills.map((skill) => (
                            <span key={skill.id} className="badge bg-light text-primary border px-3 py-2">
                                {skill.name}
                            </span>
                        ))}
                    </div>
                </div>
            )}

            {job.otherSkills?.length > 0 && (
                <div className="mt-4">
                    <h6 className="fw-bold">Kỹ năng khác</h6>
                    <div className="d-flex flex-wrap gap-2">
                        {job.otherSkills.map((skill, index) => (
                            <span key={`${skill}-${index}`} className="badge bg-light text-info border px-3 py-2">
                                {skill}
                            </span>
                        ))}
                    </div>
                </div>
            )}

            <div className="mt-4">
                <h6 className="fw-bold">Mô tả công việc</h6>
                <div className="border rounded-3 p-3 bg-light" style={{ whiteSpace: 'pre-line' }}>
                    {job.description || 'Chưa có mô tả.'}
                </div>
            </div>

            <div className="mt-4">
                <h6 className="fw-bold">Yêu cầu ứng viên</h6>
                <div className="border rounded-3 p-3 bg-light" style={{ whiteSpace: 'pre-line' }}>
                    {job.requirement || 'Chưa có yêu cầu cụ thể.'}
                </div>
            </div>

            {job.rejectReason && (
                <div className="alert alert-danger mt-4 mb-0">
                    <strong>Lý do từ chối:</strong> {job.rejectReason}
                </div>
            )}

            {job.status === 'PENDING' && (
                <div className="mt-4 border-top pt-4">
                    {!showRejectInput ? (
                        <div className="d-flex gap-3">
                            <button
                                type="button"
                                className="btn btn-success flex-grow-1 fw-bold"
                                disabled={actionLoading}
                                onClick={handleApprove}
                            >
                                <i className="bi bi-check-lg me-1"></i>
                                {actionLoading ? 'Đang xử lý...' : 'Duyệt tin tuyển dụng'}
                            </button>
                            <button
                                type="button"
                                className="btn btn-outline-danger px-4"
                                disabled={actionLoading}
                                onClick={() => setShowRejectInput(true)}
                            >
                                <i className="bi bi-x-lg me-1"></i>Từ chối
                            </button>
                        </div>
                    ) : (
                        <form onSubmit={handleReject} className="border border-danger-subtle rounded-3 p-3 bg-danger-subtle">
                            <label className="form-label fw-semibold text-danger">Lý do từ chối (không bắt buộc)</label>
                            <textarea
                                className="form-control"
                                rows="3"
                                value={rejectReason}
                                onChange={(e) => setRejectReason(e.target.value)}
                                disabled={actionLoading}
                                placeholder="Nhập lý do từ chối..."
                            />
                            <div className="d-flex justify-content-end gap-2 mt-3">
                                <button
                                    type="button"
                                    className="btn btn-outline-secondary"
                                    disabled={actionLoading}
                                    onClick={() => {
                                        setShowRejectInput(false);
                                        setRejectReason('');
                                    }}
                                >
                                    Hủy
                                </button>
                                <button type="submit" className="btn btn-danger" disabled={actionLoading}>
                                    {actionLoading ? 'Đang xử lý...' : 'Xác nhận từ chối'}
                                </button>
                            </div>
                        </form>
                    )}
                </div>
            )}
        </div>
    );
}

export default AdminJobDetail;
