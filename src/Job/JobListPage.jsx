import { useState, useEffect } from 'react';
import apiService from '../service/apiService';
import { Link, useSearchParams } from 'react-router-dom';
import { formatDateTime, formatJobType } from '../utils/dateTime';
import "./job.css"

function JobListPage() {
    const [searchParams] = useSearchParams();
    const initialName = searchParams.get('name') || '';
    const initialLocation = searchParams.get('location') || null;
    // 1. KHAI BÁO CÁC STATE ĐỂ QUẢN LÝ DỮ LIỆU
    const [jobs, setJobs] = useState([]);          // Lưu danh sách công việc từ Backend
    const [loading, setLoading] = useState(true);    // Trạng thái đang tải dữ liệu
    const [error, setError] = useState(null);        // Lưu thông báo lỗi nếu có
    const [currentPage, setCurrentPage] = useState(0);
    const [totalPages, setTotalPages] = useState(0);
    const [totalElements, setTotalElements] = useState(0);
    const [searchName, setSearchName] = useState(initialName);
    const [filters, setFilters] = useState({
        name: initialName,
        location: initialLocation,
        level: "",
        typeJob: "",
    });
    const pageSize = 10;

    // 2. GỌI API KHI COMPONENT ĐƯỢC LOAD (MOUNTED)
    useEffect(() => {
        const fetchJobs = async () => {
            try {
                setLoading(true);
                const response = await apiService.searchJobs({
                    ...filters,
                    page: currentPage,
                    size: pageSize,
                });


                const data = Array.isArray(response.data) ? response.data : response.data.content || [];

                setJobs(data);
                setTotalPages(response.data.totalPages ?? (data.length > 0 ? 1 : 0));
                setTotalElements(response.data.totalElements ?? data.length);
                setError(null);
            } catch (err) {
                console.error("Lỗi khi lấy danh sách công việc:", err);
                setError("Không thể kết nối đến máy chủ hoặc tải dữ liệu thất bại.");
            } finally {
                setLoading(false);
            }
        };

        fetchJobs();
    }, [currentPage, filters, pageSize]);

    const getVisiblePages = () => {
        const startPage = Math.max(0, Math.min(currentPage - 2, totalPages - 5));
        const endPage = Math.min(totalPages, startPage + 5);
        return Array.from({ length: endPage - startPage }, (_, index) => startPage + index);
    };

    const updateFilter = (key, value) => {
        setCurrentPage(0);
        setFilters((currentFilters) => ({ ...currentFilters, [key]: value }));
    };

    const handleSearchSubmit = (event) => {
        event.preventDefault();
        updateFilter("name", searchName);
    };

    const handleClearFilters = () => {
        setSearchName("");
        setCurrentPage(0);
        setFilters({ name: "", location: null, level: "", typeJob: "" });
    };

    return (
        <div>
            {/* SEARCH BAR SECTION */}
            <div className="bg-primary py-4 mb-4 shadow-sm">
                <div className="container">
                    <form className="row g-2" onSubmit={handleSearchSubmit}>
                        <div className="col-md-10">
                            <div className="input-group">
                                <span className="input-group-text bg-white border-end-0 text-muted">
                                    <i className="bi bi-search"></i>
                                </span>
                                <input
                                    type="text"
                                    className="form-control border-start-0 py-2.5 shadow-none"
                                    placeholder="Nhập từ khóa tìm kiếm: Vị trí, kỹ năng (Java, Spring Boot, React)..."
                                    value={searchName}
                                    onChange={(event) => setSearchName(event.target.value)}
                                />
                            </div>
                        </div>
                        <div className="col-md-2">
                            <button type="submit" className="btn btn-warning text-dark fw-bold w-100 h-100 py-2.5">
                                <i className="bi bi-sliders me-1"></i> Tìm kiếm
                            </button>
                        </div>
                    </form>
                </div>
            </div>

            {/* MAIN CONTENT BỐ CỤC 2 CỘT */}
            <div className="container pb-5">
                <div className="row g-4">

                    {/* SIDEBAR BỘ LỌC TRÁI */}
                    <div className="col-lg-3">
                        <div className="card filter-card p-4 bg-white sticky-top" style={{ top: '90px', zIndex: 10 }}>
                            <div className="d-flex justify-content-between align-items-center mb-3 pb-2 border-bottom">
                                <h5 className="fw-bold text-dark mb-0">
                                    <i className="bi bi-funnel-fill text-primary me-2"></i>Bộ lọc nâng cao
                                </h5>
                                <button
                                    type="button"
                                    className="btn btn-link p-0 small text-decoration-none"
                                    onClick={handleClearFilters}
                                >
                                    Xóa bộ lọc
                                </button>
                            </div>

                            <div className="mb-4">
                                <label className="form-label small fw-bold text-dark mb-2">Địa điểm</label>
                                <select
                                    className="form-select form-select-sm"
                                    aria-label="Địa điểm"
                                    value={filters.location ?? ""}
                                    onChange={(event) => updateFilter("location", event.target.value || null)}
                                >
                                    <option value="">Tất cả địa điểm</option>
                                    <option value="Hồ Chí Minh">Hồ Chí Minh</option>
                                    <option value="Hà Nội">Hà Nội</option>
                                    <option value="Đà Nẵng">Đà Nẵng</option>
                                </select>
                            </div>

                            <div className="mb-4">
                                <label className="form-label small fw-bold text-dark mb-2">Hình thức làm việc</label>
                                <select
                                    className="form-select form-select-sm"
                                    aria-label="Hình thức làm việc"
                                    value={filters.typeJob}
                                    onChange={(event) => updateFilter("typeJob", event.target.value)}
                                >
                                    <option value="">Tất cả hình thức</option>
                                    <option value="FULL_TIME">Toàn thời gian</option>
                                    <option value="PART_TIME">Bán thời gian</option>
                                    <option value="REMOTE">Làm việc từ xa</option>
                                    <option value="HYBRID">Kết hợp</option>
                                </select>
                            </div>

                            <div className="mb-4">
                                <label className="form-label small fw-bold text-dark mb-2">Cấp bậc</label>
                                <select
                                    className="form-select form-select-sm"
                                    aria-label="Cấp bậc"
                                    value={filters.level}
                                    onChange={(event) => updateFilter("level", event.target.value)}
                                >
                                    <option value="">Tất cả cấp bậc</option>
                                    <option value="INTERN">Intern</option>
                                    <option value="FRESHER">Fresher</option>
                                    <option value="JUNIOR">Junior</option>
                                </select>
                            </div>
                        </div>
                    </div>

                    {/* CỘT PHẢI: DANH SÁCH THẺ JOB DỰA TRÊN STATE */}
                    <div className="col-lg-9">
                        <div className="d-flex justify-content-between align-items-center mb-3 bg-white p-3 rounded-3 shadow-sm border border-light-subtle">
                            <span className="text-secondary small fw-medium">
                                Tìm thấy <strong className="text-primary">{totalElements}</strong> việc làm công nghệ phù hợp
                            </span>
                        </div>

                        {/* HIỂN THỊ TRẠNG THÁI LOADING / BÁO LỖI / HOẶC ĐỔ DATA */}
                        {loading ? (
                            <div className="text-center my-5">
                                <div className="spinner-border text-primary" role="status"></div>
                                <p className="text-muted mt-2 small">Đang tải danh sách việc làm...</p>
                            </div>
                        ) : error ? (
                            <div className="alert alert-danger shadow-sm small" role="alert">
                                <i className="bi bi-exclamation-triangle-fill me-2"></i>{error}
                            </div>
                        ) : jobs.length === 0 ? (
                            <div className="text-center bg-white p-5 rounded shadow-sm text-muted">
                                <i className="bi bi-search fs-2 d-block mb-2 text-secondary"></i>
                                Hiện tại chưa có việc làm nào được đăng tuyển.
                            </div>
                        ) : (
                            <div className="d-flex flex-column gap-3">
                                {/* VÒNG LẶP RENDER DANH SÁCH CÔNG VIỆC TỪ BACKEND */}
                                {jobs.map((job) => (
                                    <div className="card job-list-card p-4 bg-white border-0 shadow-sm" key={job.id}>
                                        <div className="row align-items-center g-3">
                                            <div className="col-auto">
                                                {/* Logo viết tắt từ tên công ty */}
                                                <div className="bg-primary-subtle text-primary company-logo-box rounded d-flex align-items-center justify-content-center fw-bold overflow-hidden" style={{ width: '60px', height: '60px', marginLeft: '0' }}>
                                                    {job.companyLogoUrl ? (
                                                        <img
                                                            src={job.companyLogoUrl}
                                                            alt={`Logo ${job.companyName || 'công ty'}`}
                                                            className="w-100 h-100"
                                                        />
                                                    ) : (
                                                        job.companyName ? job.companyName.substring(0, 2).toUpperCase() : 'IT'
                                                    )}
                                                </div>
                                            </div>
                                            <div className="col">
                                                <h5 className="fw-bold mb-1 fs-5">
                                                    <a href="#" className="text-decoration-none text-dark hover-primary">
                                                        {job.name}
                                                    </a>
                                                </h5>
                                                <h6 className="text-secondary fw-semibold mb-2 small">{job.companyName || "Công ty công nghệ"}</h6>

                                                <div className="d-flex flex-wrap text-muted small mb-2">
                                                    <span className="me-3"><i className="bi bi-geo-alt me-1"></i> {job.location}</span>
                                                    <span className="me-3"><i className="bi bi-briefcase me-1"></i> {formatJobType(job.typeJob)}</span>
                                                    <span><i className="bi bi-clock me-1"></i> {formatDateTime(job.createdAt) || "Vừa xong"}</span>
                                                </div>

                                                {/* Hiển thị danh sách kỹ năng nếu Backend trả về mảng chuỗi kỹ năng */}
                                                <div className="gap-1 d-flex flex-wrap">
                                                    {job.skills && job.skills.map((skill, index) => (
                                                        <span className="badge bg-light text-secondary border" key={index}>
                                                            {skill.name || skill}
                                                        </span>
                                                    ))}
                                                </div>
                                            </div>
                                            <div className="col-md-auto text-md-end text-start border-start border-light-subtle ps-md-4">
                                                <span className="text-danger fw-bold d-block mb-2 fs-5">
                                                    {typeof job.salary === 'number' && job.salary > 0
                                                        ? `${new Intl.NumberFormat('vi-VN').format(job.salary)} vnđ`
                                                        : "Thỏa thuận"}
                                                </span>
                                                <Link to={`/jobs/${job.id}`} className="btn btn-primary btn-sm px-4 rounded-pill fw-medium">
                                                    Xem chi tiết
                                                </Link>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}

                        {!loading && !error && totalPages > 1 && (
                            <nav aria-label="Page navigation" className="mt-4">
                                <ul className="pagination justify-content-center shadow-sm d-inline-flex rounded-3 bg-white p-1">
                                    <li className={`page-item ${currentPage === 0 ? 'disabled' : ''}`}>
                                        <button
                                            type="button"
                                            className="page-link border-0 rounded-2"
                                            aria-label="Trang trước"
                                            disabled={currentPage === 0}
                                            onClick={() => setCurrentPage((page) => page - 1)}
                                        >
                                            <i className="bi bi-chevron-left"></i>
                                        </button>
                                    </li>
                                    {getVisiblePages().map((page) => (
                                        <li className={`page-item ${currentPage === page ? 'active' : ''}`} key={page}>
                                            <button
                                                type="button"
                                                className="page-link border-0 rounded-2"
                                                aria-current={currentPage === page ? 'page' : undefined}
                                                onClick={() => setCurrentPage(page)}
                                            >
                                                {page + 1}
                                            </button>
                                        </li>
                                    ))}
                                    <li className={`page-item ${currentPage >= totalPages - 1 ? 'disabled' : ''}`}>
                                        <button
                                            type="button"
                                            className="page-link border-0 rounded-2"
                                            aria-label="Trang sau"
                                            disabled={currentPage >= totalPages - 1}
                                            onClick={() => setCurrentPage((page) => page + 1)}
                                        >
                                            <i className="bi bi-chevron-right"></i>
                                        </button>
                                    </li>
                                </ul>
                            </nav>
                        )}

                    </div>
                </div>
            </div>

        </div>
    );
}

export default JobListPage;