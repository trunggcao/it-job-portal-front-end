import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import apiService from '../service/apiService';
import Pagination from '../components/Pagination';
import { getPageData } from '../utils/pagination';
import { formatDate } from '../utils/dateTime';

function UserProfilePage() {
    const [appliedJobs, setAppliedJobs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [currentPage, setCurrentPage] = useState(0);
    const [totalPages, setTotalPages] = useState(0);
    const [totalElements, setTotalElements] = useState(0);
    const pageSize = 10;

    useEffect(() => {
        const fetchAppliedJobs = async () => {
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
        };

        fetchAppliedJobs();
    }, [currentPage]);

    const renderStatusBadge = (status) => {
        switch (status) {
            case 'PENDING':
                return (
                    <span className="badge bg-warning text-dark px-2.5 py-1.5 rounded-pill fw-semibold small">
                        Đã gửi
                    </span>
                );
            case 'REVIEWING':
                return (
                    <span className="badge bg-primary px-2.5 py-1.5 rounded-pill fw-semibold small">
                        Đã xem
                    </span>
                );
            case 'APPROVED':
                return (
                    <span className="badge bg-success px-2.5 py-1.5 rounded-pill fw-semibold small">
                        Đã duyệt
                    </span>
                );
            case 'REJECTED':
                return (
                    <span className="badge bg-danger px-2.5 py-1.5 rounded-pill fw-semibold small">
                        Từ chối
                    </span>
                );
            case 'SUCCESS':
                return (
                    <span className="badge bg-success px-2.5 py-1.5 rounded-pill fw-semibold small">
                        Thành công
                    </span>
                );
            default:
                return (
                    <span className="badge bg-secondary px-2.5 py-1.5 rounded-pill fw-semibold small">
                        {status || 'Không xác định'}
                    </span>
                );
        }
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
                                        <td className="text-end pe-3">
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
        </div>
    );
}

export default UserProfilePage;
