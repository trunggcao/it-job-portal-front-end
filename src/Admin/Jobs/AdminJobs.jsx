import { useState, useEffect } from 'react';
import apiService from '../../service/apiService';
import { toast } from 'react-toastify';

function AdminJobs() {
    // === Các State Quản Lý Dữ Liệu ===
    const [jobsList, setJobsList] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchKeyword, setSearchKeyword] = useState('');
    const [searchQuery, setSearchQuery] = useState('');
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
                if (searchQuery) {
                    params.search = searchQuery;
                }

                const response = await apiService.getAllJobs(params);
                const responseData = response.data;
                const jobs = Array.isArray(responseData) ? responseData : responseData?.content || [];

                if (isCurrentRequest) {
                    setJobsList(jobs);
                    setTotalPages(Array.isArray(responseData)
                        ? (jobs.length > 0 ? 1 : 0)
                        : responseData?.totalPages ?? (jobs.length > 0 ? 1 : 0));
                    setTotalElements(Array.isArray(responseData)
                        ? jobs.length
                        : responseData?.totalElements ?? jobs.length);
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
    }, [currentPage, pageSize, searchQuery]);

    const handleSearchSubmit = (e) => {
        e.preventDefault();
        setCurrentPage(0);
        setSearchQuery(searchKeyword.trim());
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

                    {/* Form Tìm kiếm truyền Params */}
                    <form onSubmit={handleSearchSubmit} className="search-box input-group input-group-sm">
                        <input
                            type="text"
                            className="form-control"
                            placeholder="Tìm kiếm vị trí tin..."
                            value={searchKeyword}
                            onChange={(e) => setSearchKeyword(e.target.value)}
                        />
                        <button className="btn btn-outline-secondary" type="submit">
                            <i className="bi bi-search"></i>
                        </button>
                    </form>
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
                                <th>Ngày đăng</th>
                            </tr>
                        </thead>
                        <tbody>
                            {/* Hiển thị vòng xoay Loading khi đợi kết nối API */}
                            {loading ? (
                                <tr>
                                    <td colSpan="6" className="text-center py-4 text-secondary">
                                        <div className="spinner-border spinner-border-sm text-warning me-2" role="status"></div>
                                        Đang tải dữ liệu tin tuyển dụng...
                                    </td>
                                </tr>
                            ) : /* Kết nối thành công nhưng danh sách rỗng */
                                jobsList.length === 0 ? (
                                    <tr>
                                        <td colSpan="6" className="text-center py-4 text-muted">
                                            Không tìm thấy bài đăng tuyển dụng nào phù hợp.
                                        </td>
                                    </tr>
                                ) : (
                                    /* TH3: Đổ dữ liệu thật từ Server */
                                    jobsList.map((job) => (
                                        <tr key={job.id}>
                                            <td className="text-secondary"># {job.id}</td>
                                            <td className="fw-medium text-dark">{job.name}</td>
                                            <td>{job.companyName}</td>
                                            <td>{job.endDate}</td>
                                            <td>
                                                {job.active === true ? (
                                                    <span className="badge bg-success-subtle text-success rounded-pill px-2.5 py-1.5 small">
                                                        Đang hiển thị
                                                    </span>
                                                ) : (
                                                    <span className="badge bg-danger-subtle text-danger rounded-pill px-2.5 py-1.5 small">
                                                        Đã ẩn/Khóa
                                                    </span>
                                                )}
                                            </td>
                                            <td>{job.createdAt}</td>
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