import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import apiService from '../service/apiService';
import Pagination from '../components/Pagination';
import ConfirmActionModal from '../components/ConfirmActionModal';
import { getPageData } from '../utils/pagination';
import { formatDate } from '../utils/dateTime';
import { getApiErrorMessage } from '../utils/apiError';
import { getResumeStatusMeta } from '../utils/resumeStatus';

function UserProfilePage() {
    const [appliedJobs, setAppliedJobs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [currentPage, setCurrentPage] = useState(0);
    const [totalPages, setTotalPages] = useState(0);
    const [totalElements, setTotalElements] = useState(0);
    const [withdrawConfirmItem, setWithdrawConfirmItem] = useState(null);
    const [withdrawingId, setWithdrawingId] = useState(null);
    const pageSize = 10;

    const fetchAppliedJobs = useCallback(async () => {
        try {
            setLoading(true);
            setError(null);

            const response = await apiService.getMyAppliedJobs({ page: currentPage, size: pageSize });
            const pageData = getPageData(response);
            setAppliedJobs(pageData.content);
            setTotalPages(pageData.totalPages);
            setTotalElements(pageData.totalElements);
        } catch (err) {
            console.error('Lỗi kết nối API:', err);
            setError('Không thể kết nối đến máy chủ hoặc phiên đăng nhập đã hết hạn.');
        } finally {
            setLoading(false);
        }
    }, [currentPage]);

    useEffect(() => {
        let isActive = true;
        Promise.resolve().then(() => {
            if (isActive) {
                return fetchAppliedJobs();
            }
            return undefined;
        });
        return () => {
            isActive = false;
        };
    }, [fetchAppliedJobs]);

    const handleConfirmWithdraw = async () => {
        if (!withdrawConfirmItem) return;
        const targetItem = withdrawConfirmItem;
        setWithdrawingId(targetItem.id);
        setWithdrawConfirmItem(null);

        try {
            await apiService.withdrawResume(targetItem.id);
            setAppliedJobs((prev) => prev.map((item) => (
                item.id === targetItem.id ? { ...item, status: 'WITHDRAWN' } : item
            )));
            toast.success('Đã rút hồ sơ thành công.');
        } catch (err) {
            toast.error(getApiErrorMessage(err, 'Không thể rút hồ sơ.'));
            if (err?.response?.status === 400) {
                await fetchAppliedJobs();
            }
        } finally {
            setWithdrawingId(null);
        }
    };

    const renderStatusBadge = (status) => {
        const { label, badgeClass } = getResumeStatusMeta(status);
        return (
            <span className={`badge px-2.5 py-1.5 rounded-pill fw-semibold small ${badgeClass}`}>
                {label}
            </span>
        );
    };

    if (loading) {
        return (
            <div className="text-center my-5 py-5">
                <div className="spinner-border text-primary" role="status"></div>
                <p className="text-muted small mt-2">Đang tải lịch sử ứng tuyển...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="container my-5">
                <div className="alert alert-danger shadow-sm text-center py-4 rounded-3">
                    <i className="bi bi-exclamation-triangle-fill text-danger fs-3 d-block mb-2"></i>
                    <h5 className="fw-bold">Đã xảy ra lỗi</h5>
                    <p className="small mb-0">{error}</p>
                </div>
            </div>
        );
    }

    return (
        <div className="container my-5 text-dark">
            <div className="card border-0 shadow-sm p-3 bg-white rounded-3 mx-auto" style={{ maxWidth: '900px' }}>
                <div className="d-flex justify-content-between align-items-center mb-4 border-bottom pb-3">
                    <h5 className="fw-bold text-dark mb-0">
                        <i className="bi bi-folder-symlink-fill me-2 text-primary"></i>
                        Danh sách việc làm đã ứng tuyển
                    </h5>
                    <span className="badge bg-primary rounded-pill px-3 py-2">
                        Hồ sơ đã nộp: {totalElements}
                    </span>
                </div>

                {appliedJobs.length === 0 ? (
                    <div className="text-center py-5 text-secondary">
                        <i className="bi bi-file-earmark-x fs-1 d-block mb-3 text-muted"></i>
                        Bạn chưa nộp hồ sơ ứng tuyển vào vị trí nào trên hệ thống.
                    </div>
                ) : (
                    <div className="table-responsive">
                        <table className="table table-sm table-hover align-middle border-light small mb-0">
                            <thead className="table-light small fw-bold text-secondary text-uppercase">
                                <tr>
                                    <th scope="col" className="ps-3">Vị trí ứng tuyển</th>
                                    <th scope="col">Ngày nộp</th>
                                    <th scope="col" className="text-center">Trạng thái</th>
                                    <th scope="col" className="text-end pe-3">Hành động</th>
                                </tr>
                            </thead>
                            <tbody>
                                {appliedJobs.map((item) => (
                                    <tr key={item.id}>
                                        <td className="ps-3">
                                            <span className="fw-bold text-dark d-block mb-1">
                                                {item.jobName || 'Vị trí lập trình'}
                                            </span>
                                            <span className="text-muted small">Mã: #{item.id}</span>
                                        </td>
                                        <td className="text-muted small">
                                            {formatDate(item.createdAt) || 'Vừa xong'}
                                        </td>
                                        <td className="text-center">
                                            {renderStatusBadge(item.status)}
                                        </td>
                                        <td className="text-end pe-3 text-nowrap">
                                            {item.status === 'PENDING' && (
                                                <button
                                                    type="button"
                                                    className="btn btn-outline-danger btn-sm me-2"
                                                    onClick={() => setWithdrawConfirmItem(item)}
                                                    disabled={withdrawingId === item.id}
                                                >
                                                    <i className="bi bi-arrow-counterclockwise me-1"></i>
                                                    Rút hồ sơ
                                                </button>
                                            )}
                                            <Link
                                                to={`/jobs/${item.jobId || item.id}`}
                                                className="btn btn-light btn-sm text-primary border-light-subtle"
                                                title="Xem chi tiết công việc"
                                            >
                                                <i className="bi bi-eye-fill"></i>
                                            </Link>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
                <Pagination
                    currentPage={currentPage}
                    totalPages={totalPages}
                    onPageChange={setCurrentPage}
                    loading={loading}
                />
            </div>

            <ConfirmActionModal
                show={Boolean(withdrawConfirmItem)}
                title="Xác nhận rút hồ sơ"
                message={(
                    <>
                        Bạn có chắc chắn muốn rút hồ sơ khỏi vị trí{' '}
                        <strong className="text-dark">
                            {withdrawConfirmItem?.jobName || `#${withdrawConfirmItem?.id}`}
                        </strong>
                        ? Sau khi rút, nhà tuyển dụng sẽ không thể tải hoặc xử lý hồ sơ này nữa.
                    </>
                )}
                confirmText="Xác nhận rút"
                loading={withdrawingId !== null}
                onClose={() => setWithdrawConfirmItem(null)}
                onConfirm={handleConfirmWithdraw}
            />
        </div>
    );
}

export default UserProfilePage;
