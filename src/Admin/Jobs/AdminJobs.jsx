import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import apiService from '../../service/apiService';
import { toast } from 'react-toastify';
import { formatDateTime } from '../../utils/dateTime';

function AdminJobs() {
    // === Các State Quản Lý Dữ Liệu ===
    const [jobsList, setJobsList] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchKeyword, setSearchKeyword] = useState('');
    const [searchQuery, setSearchQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState('ALL');
    const [activeFilter, setActiveFilter] = useState('ALL');
    const [currentPage, setCurrentPage] = useState(0);
    const [totalPages, setTotalPages] = useState(0);
    const [totalElements, setTotalElements] = useState(0);
    const pageSize = 10;

    // === Lấy danh sách tin tuyển dụng theo từ khóa và trang hiện tại ===
    useEffect(() => {
        let isCurrentRequest = true;

        const fetchJobs = async () => {
            try {
                setLoading(true);

                const params = { page: currentPage, size: pageSize };
                let response;

                if (statusFilter === 'PENDING' && activeFilter === 'ALL') {
                    response = await apiService.adminGetPendingJobs(params);
                } else {
                    if (statusFilter !== 'ALL') {
                        params.status = statusFilter;
                    }
                    if (activeFilter !== 'ALL') {
                        params.isActive = activeFilter === 'ACTIVE';
                    }
                    response = await apiService.adminGetJobs(params);
                }
                const responseData = response.data;
                const jobs = Array.isArray(responseData) ? responseData : responseData?.content || [];
                const searchFilteredJobs = searchQuery
                    ? jobs.filter((job) =>
                        `${job.name || ''} ${job.companyName || ''} ${job.id || ''}`
                            .toLowerCase()
                            .includes(searchQuery.toLowerCase())
                    )
                    : jobs;

                if (isCurrentRequest) {
                    setJobsList(searchFilteredJobs);
                    setTotalPages(Array.isArray(responseData)
                        ? (searchFilteredJobs.length > 0 ? 1 : 0)
                        : responseData?.totalPages ?? (searchFilteredJobs.length > 0 ? 1 : 0));
                    setTotalElements(Array.isArray(responseData)
                        ? searchFilteredJobs.length
                        : responseData?.totalElements ?? searchFilteredJobs.length);
                }
            } catch (error) {
                if (isCurrentRequest) {
                    console.error("Lỗi hệ thống khi gọi API lấy danh sách Jobs:", error);
                    const errorMsg = error.response?.data?.message || "Không thể kết nối đến máy chủ để tải danh sách tin tuyển dụng!";
                    toast.error(errorMsg);
                }
            } finally {
                if (isCurrentRequest) {
                    setLoading(false);
                }
            }
        };

        fetchJobs();
        return () => {
            isCurrentRequest = false;
        };
    }, [currentPage, pageSize, searchQuery, statusFilter, activeFilter]);

    const handleSearchSubmit = (e) => {
        e.preventDefault();
        setCurrentPage(0);
        setSearchQuery(searchKeyword.trim());
    };

    const getStatusBadge = (status) => {
        const statusConfig = {
            PENDING: ['bg-warning-subtle text-warning', 'Chờ duyệt'],
            OPEN: ['bg-success-subtle text-success', 'Đang mở'],
            CLOSED: ['bg-secondary-subtle text-secondary', 'Đã đóng'],
            EXPIRED: ['bg-dark-subtle text-dark', 'Hết hạn'],
            REJECTED: ['bg-danger-subtle text-danger', 'Đã từ chối'],
        };
        const [className, label] = statusConfig[status] || ['bg-secondary-subtle text-secondary', status || 'Không rõ'];
        return <span className={`badge ${className} rounded-pill px-2 py-1`}>{label}</span>;
    };

    const getVisiblePages = () => {
        const startPage = Math.max(0, Math.min(currentPage - 2, totalPages - 5));
        const endPage = Math.min(totalPages, startPage + 5);
        return Array.from({ length: endPage - startPage }, (_, index) => startPage + index);
    };

    return (
        <div className="jobs-page-container">
            <style>{`
                .table-card {
                    border: none;
                    border-radius: 12px;
                    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.04);
                }
                .search-box {
                    max-width: 280px;
                }
                .modal-body-custom {
                    max-height: 70vh;
                    overflow-y: auto;
                }
            `}</style>

            <div className="card table-card p-4 bg-white">
                {/* Tiêu đề & Thanh tìm kiếm */}
                <div className="d-flex flex-column flex-sm-row justify-content-between align-items-sm-center gap-3 mb-3">
                    <h5 className="fw-bold text-dark mb-0">
                        <i className="bi bi-briefcase-fill text-warning me-2"></i>Quản lý tin tuyển dụng (Jobs)
                    </h5>

                    <div className="d-flex flex-wrap gap-2 justify-content-sm-end">
                        <select
                            className="form-select form-select-sm"
                            style={{ width: '145px' }}
                            value={statusFilter}
                            onChange={(e) => {
                                setStatusFilter(e.target.value);
                                setCurrentPage(0);
                            }}
                            aria-label="Lọc trạng thái tin tuyển dụng"
                        >
                            <option value="ALL">Tất cả trạng thái</option>
                            <option value="PENDING">Chờ duyệt</option>
                            <option value="OPEN">Đang mở</option>
                            <option value="CLOSED">Đã đóng</option>
                            <option value="EXPIRED">Hết hạn</option>
                            <option value="REJECTED">Đã từ chối</option>
                        </select>
                        <select
                            className="form-select form-select-sm"
                            style={{ width: '120px' }}
                            value={activeFilter}
                            onChange={(e) => {
                                setActiveFilter(e.target.value);
                                setCurrentPage(0);
                            }}
                            aria-label="Lọc trạng thái hiển thị"
                        >
                            <option value="ALL">Tất cả hiển thị</option>
                            <option value="ACTIVE">Đang hoạt động</option>
                            <option value="INACTIVE">Không hoạt động</option>
                        </select>
                        <form onSubmit={handleSearchSubmit} className="search-box input-group input-group-sm">
                            <input
                                type="text"
                                className="form-control"
                                placeholder="Tìm kiếm tin..."
                                value={searchKeyword}
                                onChange={(e) => setSearchKeyword(e.target.value)}
                            />
                            <button className="btn btn-outline-secondary" type="submit">
                                <i className="bi bi-search"></i>
                            </button>
                        </form>
                    </div>
                </div>

                <div className="table-responsive">
                    <table className="table table-hover align-middle border-light">
                        <thead className="table-light small text-secondary">
                            <tr>
                                <th style={{ width: '100px' }}>Mã tin</th>
                                <th>Vị trí</th>
                                <th>Công ty đăng</th>
                                <th>Hạn nộp</th>
                                <th>Trạng thái</th>
                                <th>Hoạt động</th>
                                <th>Ngày đăng</th>
                                <th className="text-end">Thao tác</th>
                            </tr>
                        </thead>
                        <tbody>
                            {/* Hiển thị vòng xoay Loading khi đợi kết nối API */}
                            {loading ? (
                                <tr>
                                    <td colSpan="8" className="text-center py-4 text-secondary">
                                        <div className="spinner-border spinner-border-sm text-warning me-2" role="status"></div>
                                        Đang tải dữ liệu tin tuyển dụng...
                                    </td>
                                </tr>
                            ) : /* Kết nối thành công nhưng danh sách rỗng */
                                jobsList.length === 0 ? (
                                    <tr>
                                        <td colSpan="8" className="text-center py-4 text-muted">
                                            Không tìm thấy bài đăng tuyển dụng nào phù hợp.
                                        </td>
                                    </tr>
                                ) : (
                                    /* TH3: Đổ dữ liệu thật từ Server */
                                    jobsList.map((job) => (
                                        <tr key={job.id}>
                                            <td className="text-secondary"># {job.id}</td>
                                            <td className="fw-medium">
                                                <Link
                                                    to={`/admin/jobs/${job.id}`}
                                                    className="text-decoration-none text-dark"
                                                >
                                                    {job.name}
                                                </Link>
                                            </td>
                                            <td>{job.companyName}</td>
                                            <td>{job.endDate}</td>
                                            <td>
                                                {getStatusBadge(job.status)}
                                            </td>
                                            <td>
                                                {job.active === true ? (
                                                    <span className="badge bg-success-subtle text-success rounded-pill px-2 py-1">
                                                        Đang hoạt động
                                                    </span>
                                                ) : (
                                                    <span className="badge bg-secondary-subtle text-secondary rounded-pill px-2 py-1">
                                                        Không hoạt động
                                                    </span>
                                                )}
                                            </td>
                                            <td>{formatDateTime(job.createdAt)}</td>
                                            <td className="text-end">
                                                <Link
                                                    to={`/admin/jobs/${job.id}`}
                                                    className="btn btn-sm btn-outline-primary"
                                                >
                                                    <i className="bi bi-eye me-1"></i>Xem chi tiết
                                                </Link>
                                            </td>
                                        </tr>
                                    ))
                                )}
                        </tbody>
                    </table>
                </div>

                {!loading && totalPages > 1 && (
                    <div className="d-flex flex-column flex-sm-row justify-content-between align-items-center gap-2 mt-3">
                        <span className="text-secondary small">
                            Tổng cộng {totalElements} tin tuyển dụng
                        </span>
                        <nav aria-label="Phân trang danh sách tin tuyển dụng">
                            <ul className="pagination justify-content-center mb-0 shadow-sm">
                                <li className={`page-item ${currentPage === 0 ? 'disabled' : ''}`}>
                                    <button
                                        type="button"
                                        className="page-link"
                                        aria-label="Trang trước"
                                        disabled={loading || currentPage === 0}
                                        onClick={() => setCurrentPage((page) => page - 1)}
                                    >
                                        <i className="bi bi-chevron-left"></i>
                                    </button>
                                </li>
                                {getVisiblePages().map((page) => (
                                    <li className={`page-item ${currentPage === page ? 'active' : ''}`} key={page}>
                                        <button
                                            type="button"
                                            className="page-link"
                                            aria-current={currentPage === page ? 'page' : undefined}
                                            disabled={loading}
                                            onClick={() => setCurrentPage(page)}
                                        >
                                            {page + 1}
                                        </button>
                                    </li>
                                ))}
                                <li className={`page-item ${currentPage >= totalPages - 1 ? 'disabled' : ''}`}>
                                    <button
                                        type="button"
                                        className="page-link"
                                        aria-label="Trang sau"
                                        disabled={loading || currentPage >= totalPages - 1}
                                        onClick={() => setCurrentPage((page) => page + 1)}
                                    >
                                        <i className="bi bi-chevron-right"></i>
                                    </button>
                                </li>
                            </ul>
                        </nav>
                    </div>
                )}
            </div>

        </div>
    );
}

export default AdminJobs;