import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import apiService from '../service/apiService';
import Pagination from '../components/Pagination';
import ConfirmActionModal from '../components/ConfirmActionModal';
import { getPageData } from '../utils/pagination';
import { formatDateTime } from '../utils/dateTime';
import { getApiErrorMessage } from '../utils/apiError';
import { getResumeStatusMeta, RESUME_FILTER_OPTIONS } from '../utils/resumeStatus';

function EmployerDashboard() {
    const [jobs, setJobs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Quản lý trạng thái xác thực và hồ sơ doanh nghiệp
    const [isCompanyActive, setIsCompanyActive] = useState(false);
    const [hasCompany, setHasCompany] = useState(false);

    const [selectedJob, setSelectedJob] = useState(null);
    const [currentResumes, setCurrentResumes] = useState([]);
    const [loadingResumes, setLoadingResumes] = useState(false);
    const [downloadingResumeId, setDownloadingResumeId] = useState(null);
    const [updatingResumeId, setUpdatingResumeId] = useState(null);
    const [resumeStatusFilter, setResumeStatusFilter] = useState('ALL');
    const [rejectConfirmResume, setRejectConfirmResume] = useState(null);
    const [resumeDownloadError, setResumeDownloadError] = useState(null);
    const [closingJobId, setClosingJobId] = useState(null);
    const [closeConfirmJob, setCloseConfirmJob] = useState(null);
    const [resumeCurrentPage, setResumeCurrentPage] = useState(0);
    const [resumeTotalPages, setResumeTotalPages] = useState(0);
    const resumePageSize = 10;

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                setLoading(true);

                // Sử dụng Promise.all để gọi song song 2 API độc lập
                const [jobsResponse, profileResponse] = await Promise.all([
                    apiService.getEmployerJobs(),
                    apiService.getMyProfile()
                ]);

                setJobs(jobsResponse.data || jobsResponse);
                const profileData = profileResponse.data || profileResponse;

                if (profileData) {
                    // Kiểm tra xem User này đã gắn với thực thể công ty nào chưa thông qua companyId
                    setHasCompany(!!profileData.companyId);
                    setIsCompanyActive(profileData.companyIsAtive === true);
                }

                setError(null);
            } catch (err) {
                console.error("Lỗi đồng bộ dữ liệu phòng tuyển dụng:", err);
                setError(err.response?.data?.message || "Không thể kết nối danh sách tuyển dụng.");
            } finally {
                setLoading(false);
            }
        };

        fetchDashboardData();
    }, []);

    // BỘ THỐNG KÊ TỰ ĐỘNG BẰNG DỮ LIỆU THỰC
    const totalJobs = jobs.length;
    const totalResumes = jobs.reduce((sum, job) => sum + (job.applicationCount ?? 0), 0);
    const pendingResumes = jobs.length > 0 ? jobs.reduce((sum, job) => sum + (job.pendingResumesCount || 0), 0) : 0;

    const fetchJobResumes = async (jobId, page = resumeCurrentPage) => {
        setLoadingResumes(true);
        try {
            const response = await apiService.getResumesByJobId(jobId, { page, size: resumePageSize });
            const pageData = getPageData(response);
            setCurrentResumes(pageData.content);
            setResumeTotalPages(pageData.totalPages);
        } catch (err) {
            console.error(`Lỗi khi lấy danh sách CV của job #${jobId}:`, err);
            setCurrentResumes([]);
            setResumeTotalPages(0);
        } finally {
            setLoadingResumes(false);
        }
    };

    const handleViewResumes = async (job) => {
        setSelectedJob(job);
        setCurrentResumes([]);
        setResumeDownloadError(null);
        setResumeStatusFilter('ALL');
        setRejectConfirmResume(null);
        setResumeCurrentPage(0);
        await fetchJobResumes(job.id, 0);
    };

    const decrementPendingCount = (jobId) => {
        if (!jobId) return;
        setJobs((prevJobs) => prevJobs.map((item) => (
            item.id === jobId
                ? { ...item, pendingResumesCount: Math.max(0, (item.pendingResumesCount || 0) - 1) }
                : item
        )));
    };

    const handleUpdateResumeStatus = async (resume, targetStatus) => {
        setUpdatingResumeId(resume.id);
        setRejectConfirmResume(null);
        try {
            await apiService.updateResumeStatus(resume.id, targetStatus);
            setCurrentResumes((resumes) => resumes.map((item) => (
                item.id === resume.id ? { ...item, status: targetStatus } : item
            )));
            if (resume.status === 'PENDING') {
                decrementPendingCount(selectedJob?.id);
            }
            const candidateName = resume.userFullName || resume.userName || `#${resume.id}`;
            toast.success(
                targetStatus === 'SUCCESS'
                    ? `Đã chấp nhận hồ sơ của ${candidateName}.`
                    : `Đã từ chối hồ sơ của ${candidateName}.`
            );
        } catch (err) {
            toast.error(getApiErrorMessage(err, 'Không thể cập nhật trạng thái hồ sơ.'));
        } finally {
            setUpdatingResumeId(null);
        }
    };

    const handleCloseJob = async (job) => {
        if (!job) return;

        try {
            setClosingJobId(job.id);
            const response = await apiService.closeJob(job.id);
            const updatedJob = response.data || response;
            setJobs((currentJobs) => currentJobs.map((item) =>
                item.id === job.id
                    ? { ...item, ...updatedJob, status: updatedJob.status || 'CLOSED', active: false }
                    : item
            ));
            toast.success('Đã đóng tin tuyển dụng thành công.');
        } catch (err) {
            toast.error(getApiErrorMessage(err, 'Không thể đóng tin tuyển dụng.'));
        } finally {
            setClosingJobId(null);
            setCloseConfirmJob(null);
        }
    };

    const getJobStatusBadge = (status) => {
        const statusConfig = {
            PENDING: ['bg-warning-subtle text-warning', 'Chờ duyệt'],
            OPEN: ['bg-success-subtle text-success', 'Đang mở'],
            CLOSED: ['bg-secondary-subtle text-secondary', 'Đã đóng'],
            EXPIRED: ['bg-dark-subtle text-dark', 'Hết hạn'],
            REJECTED: ['bg-danger-subtle text-danger', 'Đã từ chối'],
        };
        const [className, label] = statusConfig[status] || ['bg-light text-secondary', status || 'Không rõ'];
        return <span className={`badge rounded-pill px-2 py-1 ${className}`}>{label}</span>;
    };

    const handleDownloadResume = async (resume) => {
        setDownloadingResumeId(resume.id);
        setResumeDownloadError(null);
        const jobId = selectedJob?.id;

        try {
            const response = await apiService.downloadResume(resume.id);
            if (resume.status === 'PENDING') {
                decrementPendingCount(jobId);
            }
            setCurrentResumes((resumes) => resumes.map((item) => (
                item.id === resume.id && item.status === 'PENDING'
                    ? { ...item, status: 'REVIEWING' }
                    : item
            )));

            const downloadUrl = window.URL.createObjectURL(response.data);
            const link = document.createElement('a');
            const contentDisposition = response.headers['content-disposition'];
            const filename = contentDisposition?.match(/filename="?([^";]+)"?/i)?.[1]
                || `cv_${resume.userFullName || resume.userName || 'ung_vien'}_${resume.id}.pdf`;

            link.href = downloadUrl;
            link.download = filename.replace(/[\\/:*?"<>|]/g, '_');
            document.body.appendChild(link);
            window.setTimeout(() => {
                link.click();
                link.remove();
                window.setTimeout(() => window.URL.revokeObjectURL(downloadUrl), 1000);
            }, 0);
        } catch (err) {
            console.error(`Lỗi khi tải CV #${resume.id}:`, err);
            let statusChanged = false;

            if (jobId) {
                try {
                    const latestResumesResponse = await apiService.getResumesByJobId(jobId, {
                        page: resumeCurrentPage,
                        size: resumePageSize
                    });
                    const latestPage = getPageData(latestResumesResponse);
                    const latestResumes = latestPage.content;
                    setCurrentResumes(latestResumes);
                    setResumeTotalPages(latestPage.totalPages);
                    statusChanged = resume.status === 'PENDING'
                        && latestResumes.some((item) => item.id === resume.id && item.status === 'REVIEWING');
                } catch (refreshError) {
                    console.error(`Lỗi khi đồng bộ lại trạng thái CV của job #${jobId}:`, refreshError);
                }
            }

            if (!statusChanged) {
                setResumeDownloadError(
                    err.response?.status === 403
                        ? 'Bạn không có quyền tải CV này.'
                        : 'Không thể tải CV. Vui lòng thử lại.'
                );
            }
        } finally {
            setDownloadingResumeId(null);
        }
    };

    if (loading) {
        return (
            <div className="container my-5 text-center py-5 text-secondary">
                <div className="spinner-border text-primary mb-3" role="status"></div>
                <p>Đang đồng bộ dữ liệu phòng tuyển dụng...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="container my-5">
                <div className="alert alert-danger border-0 shadow-sm" role="alert">
                    <i className="bi bi-exclamation-triangle-fill me-2"></i> {error}
                </div>
            </div>
        );
    }

    return (
        <div className="container my-5">

            {/* BANNER THÔNG BÁO TRẠNG THÁI DOANH NGHIỆP */}
            {!isCompanyActive ? (
                <div className="alert alert-warning border-0 shadow-sm d-flex align-items-center justify-content-between p-3 mb-4 rounded-3" role="alert">
                    <div className="d-flex align-items-center text-dark">
                        <i className="bi bi-shield-exclamation text-warning fs-3 me-3"></i>
                        <div>
                            <strong className="d-block mb-0.5">Tài khoản doanh nghiệp chưa được xác thực!</strong>
                            <span className="small text-secondary">
                                {!hasCompany
                                    ? "Bạn chưa tạo thông tin công ty. Vui lòng cập nhật hồ sơ để gửi yêu cầu kích hoạt."
                                    : "Hồ sơ công ty của bạn đang chờ quản trị viên hệ thống phê duyệt hoặc cần xác minh."}
                            </span>
                        </div>
                    </div>
                    {/* Đường dẫn điền thông tin hoặc nộp hồ sơ minh chứng */}
                    <Link to={!hasCompany ? "/employer/create-company" : "/employer/verify-company"}>
                        <button className="btn btn-warning btn-sm fw-bold px-3 shadow-sm text-dark">
                            <i className="bi bi-patch-check-fill me-1"></i> Xác thực ngay
                        </button>
                    </Link>
                </div>
            ) : (
                <div className="alert alert-success border-0 shadow-sm d-flex align-items-center justify-content-between p-3 mb-4 rounded-3" role="alert" style={{ backgroundColor: '#e8f5e9' }}>
                    <div className="d-flex align-items-center text-dark">
                        <i className="bi bi-patch-check-fill text-success fs-3 me-3"></i>
                        <div>
                            <strong className="d-block mb-0.5 text-success">Doanh nghiệp đã được xác thực bảo mật!</strong>
                            <span className="small text-muted">
                                Hệ thống đã xác minh tính pháp lý. Bạn hiện có toàn quyền đăng tin và tiếp nhận CV từ các ứng viên.
                            </span>
                        </div>
                    </div>
                    {/* Đường dẫn chuyển sang nút kiểm tra và theo dõi lại lịch sử đã gửi */}
                    <Link to="/employer/verify-company">
                        <button className="btn btn-outline-success btn-sm fw-bold px-3 shadow-sm">
                            <i className="bi bi-clock-history me-1"></i> Xem lịch sử xác thực
                        </button>
                    </Link>
                </div>
            )}

            {/* MAIN HEADER */}
            <div className="d-flex justify-content-between align-items-center mb-4">
                <div>
                    <h2 className="fw-bold text-dark mb-1">Trung tâm tuyển dụng</h2>
                    <p className="text-muted small mb-0">Dưới đây là hiệu suất tuyển dụng của doanh nghiệp bạn.</p>
                </div>

                {/* Kiểm soát nút Đăng tin mới dựa vào trạng thái Active */}
                {isCompanyActive ? (
                    <Link to="/employer/create-job" className="text-decoration-none">
                        <button className="btn btn-primary btn-sm fw-bold px-3 py-2 shadow-sm">
                            <i className="bi bi-plus-circle-fill me-2"></i>Đăng tin mới
                        </button>
                    </Link>
                ) : (
                    <button
                        className="btn btn-secondary btn-sm fw-bold px-3 py-2 shadow-sm opacity-65"
                        disabled
                        title="Bạn cần xác thực tài khoản doanh nghiệp để sử dụng tính năng này"
                    >
                        <i className="bi bi-lock-fill me-2"></i>Đăng tin (Bị khóa)
                    </button>
                )}
            </div>

            {/* CARDS THỐNG KÊ */}
            <div className="row g-3 mb-5">
                <div className="col-6 col-md-3">
                    <div className="card p-3 border-0 shadow-sm bg-white rounded-3">
                        <div className="d-flex align-items-center justify-content-between">
                            <div>
                                <span className="text-muted small d-block mb-1 fw-medium">Tin đang đăng</span>
                                <h3 className="fw-bold text-dark mb-0">{totalJobs}</h3>
                            </div>
                            <div className="bg-primary-subtle text-primary rounded-circle p-2 fs-4 d-flex align-items-center justify-content-center" style={{ width: '45px', height: '45px' }}>
                                <i className="bi bi-file-earmark-post"></i>
                            </div>
                        </div>
                    </div>
                </div>
                <div className="col-6 col-md-3">
                    <div className="card p-3 border-0 shadow-sm bg-white rounded-3">
                        <div className="d-flex align-items-center justify-content-between">
                            <div>
                                <span className="text-muted small d-block mb-1 fw-medium">Tổng hồ sơ nhận</span>
                                <h3 className="fw-bold text-success mb-0">{totalResumes}</h3>
                            </div>
                            <div className="bg-success-subtle text-success rounded-circle p-2 fs-4 d-flex align-items-center justify-content-center" style={{ width: '45px', height: '45px' }}>
                                <i className="bi bi-file-earmark-person"></i>
                            </div>
                        </div>
                    </div>
                </div>
                <div className="col-6 col-md-3">
                    <div className="card p-3 border-0 shadow-sm bg-white rounded-3">
                        <div className="d-flex align-items-center justify-content-between">
                            <div>
                                <span className="text-muted small d-block mb-1 fw-medium">Hồ sơ chờ duyệt</span>
                                <h3 className="fw-bold text-warning mb-0">{pendingResumes}</h3>
                            </div>
                            <div className="bg-warning-subtle text-warning rounded-circle p-2 fs-4 d-flex align-items-center justify-content-center" style={{ width: '45px', height: '45px' }}>
                                <i className="bi bi-hourglass-split"></i>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* BẢNG HIỂN THỊ VIỆC LÀM ĐÃ ĐĂNG */}
            <div className="card border-0 shadow-sm bg-white rounded-3 overflow-hidden">
                <div className="card-header bg-white border-bottom py-3">
                    <h5 className="fw-bold text-dark mb-0">Danh sách bài đăng tuyển dụng</h5>
                </div>

                <div className="table-responsive">
                    <table className="table table-hover align-middle mb-0 text-dark small">
                        <thead className="table-light text-secondary fw-semibold">
                            <tr>
                                <th className="ps-4" style={{ width: '100px' }}>Mã Vị Trí</th>
                                <th>Chi tiết công việc</th>
                                <th>Khu vực</th>
                                <th>Hạn nộp</th>
                                <th>Mức lương</th>
                                <th className="text-center">Trạng thái</th>
                                <th className="text-center">Số CV nhận</th>
                                <th className="text-center text-nowrap" style={{ minWidth: '230px' }}>Hành động</th>
                            </tr>
                        </thead>
                        <tbody>
                            {jobs.length === 0 ? (
                                <tr>
                                    <td colSpan="8" className="text-center py-4 text-muted">
                                        {isCompanyActive
                                            ? "Công ty của bạn chưa có bài đăng tuyển dụng nào."
                                            : "Vui lòng hoàn tất xác thực công ty để thực hiện đăng bài tuyển dụng đầu tiên."}
                                    </td>
                                </tr>
                            ) : (
                                jobs.map((job) => (
                                    <tr key={job.id}>
                                        <td className="ps-4 text-muted fw-medium">#JOB-00{job.id}</td>
                                        <td>
                                            <div className="fw-bold text-dark mb-0">{job.name}</div>
                                            <span className="text-muted x-small text-uppercase fw-medium text-primary">{job.level}</span>
                                        </td>
                                        <td><i className="bi bi-geo-alt me-1 text-secondary"></i>{job.location}</td>
                                        <td className="text-muted">{job.endDate}</td>
                                        <td className="fw-bold text-secondary">
                                            {job.salary && job.salary > 0 ? `${job.salary.toLocaleString()} vnđ` : "Thỏa thuận"}
                                        </td>
                                        <td className="text-center">{getJobStatusBadge(job.status)}</td>
                                        <td className="text-center">
                                            <span className={`badge rounded-pill px-2.5 py-1.5 ${(job.applicationCount ?? 0) > 0 ? 'bg-primary-subtle text-primary' : 'bg-light text-muted'}`}>
                                                {job.applicationCount ?? 0} ứng viên
                                            </span>
                                        </td>
                                        <td className="text-center text-nowrap">
                                            <div className="d-inline-flex align-items-center justify-content-center gap-2 flex-nowrap">
                                                <button
                                                    type="button"
                                                    className="btn btn-outline-primary btn-sm d-inline-flex align-items-center fw-medium px-2.5 py-1 text-nowrap"
                                                    data-bs-toggle="modal"
                                                    data-bs-target="#resumeModal"
                                                    onClick={() => handleViewResumes(job)}
                                                    title="Xem danh sách CV ứng tuyển"
                                                >
                                                    <i className="bi bi-people-fill me-1"></i>Xem CV
                                                </button>
                                                {job.status !== 'CLOSED' && (
                                                    <Link
                                                        to={`/employer/update-job/${job.id}`}
                                                        className="btn btn-outline-warning btn-sm d-inline-flex align-items-center justify-content-center px-2 py-1"
                                                        title="Sửa bài đăng"
                                                        aria-label="Sửa bài đăng"
                                                    >
                                                        <i className="bi bi-pencil-square"></i>
                                                    </Link>
                                                )}
                                                {job.status !== 'CLOSED' && job.status !== 'EXPIRED' && job.status !== 'REJECTED' && (
                                                    <button
                                                        type="button"
                                                        className="btn btn-outline-danger btn-sm d-inline-flex align-items-center fw-medium px-2.5 py-1 text-nowrap"
                                                        disabled={closingJobId === job.id}
                                                        onClick={() => setCloseConfirmJob(job)}
                                                        title="Đóng tin tuyển dụng"
                                                    >
                                                        <i className="bi bi-x-circle me-1"></i>
                                                        {closingJobId === job.id ? 'Đang đóng...' : 'Đóng tin'}
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* === POPUP MODAL XEM CV === */}
            <div className="modal fade" id="resumeModal" tabIndex="-1" aria-labelledby="resumeModalLabel" aria-hidden="true">
                <div className="modal-dialog modal-xl modal-dialog-centered">
                    <div className="modal-content border-0 shadow">
                        <div className="modal-header bg-light">
                            <h5 className="modal-title fw-bold text-dark" id="resumeModalLabel">
                                Hồ sơ ứng tuyển: <span className="text-primary">{selectedJob?.name}</span>
                            </h5>
                            <button type="button" className="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
                        </div>

                        <div className="modal-body p-4 text-dark" style={{ minHeight: '200px' }}>
                            {resumeDownloadError && (
                                <div className="alert alert-danger small py-2" role="alert">
                                    <i className="bi bi-exclamation-circle-fill me-2"></i>{resumeDownloadError}
                                </div>
                            )}
                            {!loadingResumes && currentResumes.length > 0 && (
                                <div className="d-flex flex-wrap gap-2 mb-3">
                                    {RESUME_FILTER_OPTIONS.map((option) => (
                                        <button
                                            key={option.value}
                                            type="button"
                                            className={`btn btn-sm rounded-pill px-3 fw-medium ${resumeStatusFilter === option.value
                                                ? 'btn-primary'
                                                : 'btn-outline-secondary'
                                                }`}
                                            onClick={() => setResumeStatusFilter(option.value)}
                                        >
                                            {option.label}
                                        </button>
                                    ))}
                                </div>
                            )}
                            {loadingResumes ? (
                                <div className="text-center py-5 text-secondary">
                                    <div className="spinner-border text-primary spinner-border-sm mb-2" role="status"></div>
                                    <p className="small mb-0">Đang tải danh sách hồ sơ ứng viên...</p>
                                </div>
                            ) : currentResumes.length === 0 ? (
                                <div className="text-center py-5 text-secondary">
                                    <i className="bi bi-folder-x fs-1 d-block text-muted mb-3"></i>
                                    Chưa có hồ sơ ứng viên nào nộp đơn ứng tuyển cho vị trí này.
                                </div>
                            ) : (() => {
                                const filteredResumes = resumeStatusFilter === 'ALL'
                                    ? currentResumes
                                    : currentResumes.filter((item) => item.status === resumeStatusFilter);

                                if (filteredResumes.length === 0) {
                                    return (
                                        <div className="text-center py-4 text-muted small">
                                            Không có hồ sơ nào thuộc trạng thái đang chọn trên trang này.
                                        </div>
                                    );
                                }

                                return (
                                    <div className="table-responsive">
                                        <table className="table table-sm align-middle small mb-0">
                                            <thead className="table-light text-secondary fw-semibold">
                                                <tr>
                                                    <th>Tên ứng viên</th>
                                                    <th>Email liên lạc</th>
                                                    <th>Ngày nộp đơn</th>
                                                    <th>Trạng thái hồ sơ</th>
                                                    <th className="text-end">Thao tác</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {filteredResumes.map((res) => {
                                                    const { label, badgeClass } = getResumeStatusMeta(res.status);
                                                    const canDecide = res.status === 'PENDING' || res.status === 'REVIEWING';
                                                    const isBusy = updatingResumeId === res.id || downloadingResumeId === res.id;

                                                    return (
                                                        <tr key={res.id}>
                                                            <td className="fw-bold text-dark">{res.userFullName || res.userName}</td>
                                                            <td className="text-secondary">{res.userEmail || res.email}</td>
                                                            <td className="text-muted">{formatDateTime(res.createdAt)}</td>
                                                            <td>
                                                                <span className={`badge rounded-pill px-2.5 py-1 ${badgeClass}`}>
                                                                    {label}
                                                                </span>
                                                            </td>
                                                            <td className="text-end text-nowrap">
                                                                {res.status === 'WITHDRAWN' ? (
                                                                    <span className="text-muted fst-italic">Ứng viên đã rút</span>
                                                                ) : (
                                                                    <div className="d-inline-flex align-items-center justify-content-end gap-2">
                                                                        <button
                                                                            type="button"
                                                                            onClick={() => handleDownloadResume(res)}
                                                                            disabled={downloadingResumeId !== null || updatingResumeId === res.id}
                                                                            className="btn btn-primary btn-sm px-2.5 py-1 text-white shadow-sm"
                                                                        >
                                                                            {downloadingResumeId === res.id ? (
                                                                                <>
                                                                                    <span className="spinner-border spinner-border-sm me-1" role="status" aria-hidden="true"></span>
                                                                                    Đang tải...
                                                                                </>
                                                                            ) : (
                                                                                <>
                                                                                    <i className="bi bi-download me-1"></i> Tải CV
                                                                                </>
                                                                            )}
                                                                        </button>
                                                                        {canDecide && (
                                                                            <>
                                                                                <button
                                                                                    type="button"
                                                                                    onClick={() => handleUpdateResumeStatus(res, 'SUCCESS')}
                                                                                    disabled={isBusy || updatingResumeId !== null}
                                                                                    className="btn btn-success btn-sm px-2.5 py-1 fw-medium shadow-sm"
                                                                                >
                                                                                    <i className="bi bi-check-lg me-1"></i> Chấp nhận
                                                                                </button>
                                                                                <button
                                                                                    type="button"
                                                                                    onClick={() => setRejectConfirmResume(res)}
                                                                                    disabled={isBusy || updatingResumeId !== null}
                                                                                    className="btn btn-danger btn-sm px-2.5 py-1 fw-medium shadow-sm"
                                                                                >
                                                                                    <i className="bi bi-x-lg me-1"></i> Từ chối
                                                                                </button>
                                                                            </>
                                                                        )}
                                                                    </div>
                                                                )}
                                                            </td>
                                                        </tr>
                                                    );
                                                })}
                                            </tbody>
                                        </table>
                                    </div>
                                );
                            })()}
                        </div>
                        <div className="px-4 pb-3">
                            <Pagination
                                currentPage={resumeCurrentPage}
                                totalPages={resumeTotalPages}
                                onPageChange={(page) => {
                                    setResumeCurrentPage(page);
                                    if (selectedJob) {
                                        void fetchJobResumes(selectedJob.id, page);
                                    }
                                }}
                                loading={loadingResumes}
                            />
                        </div>

                        <div className="modal-footer bg-light border-0">
                            <button type="button" className="btn btn-secondary btn-sm fw-medium px-3" data-bs-dismiss="modal">
                                Đóng lại
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {(() => {
                const confirmProps = rejectConfirmResume
                    ? {
                        title: 'Xác nhận từ chối hồ sơ',
                        message: (
                            <>
                                Bạn có chắc chắn muốn từ chối hồ sơ của{' '}
                                <strong className="text-dark">
                                    {rejectConfirmResume.userFullName || rejectConfirmResume.userName || `#${rejectConfirmResume.id}`}
                                </strong>
                                ? Sau khi chốt kết quả sẽ không thể thay đổi lại.
                            </>
                        ),
                        confirmText: 'Xác nhận từ chối',
                        loading: updatingResumeId !== null,
                        zIndex: 1065,
                        onClose: () => setRejectConfirmResume(null),
                        onConfirm: () => handleUpdateResumeStatus(rejectConfirmResume, 'REJECTED'),
                    }
                    : closeConfirmJob
                        ? {
                            title: 'Xác nhận đóng tin tuyển dụng',
                            message: (
                                <>
                                    Bạn có chắc chắn muốn đóng tin{' '}
                                    <strong className="text-dark">"{closeConfirmJob.name}"</strong>
                                    ? Sau khi đóng, tin sẽ ngừng nhận hồ sơ mới và không còn chỉnh sửa được.
                                </>
                            ),
                            confirmText: 'Xác nhận đóng tin',
                            loading: closingJobId !== null,
                            zIndex: 1055,
                            onClose: () => setCloseConfirmJob(null),
                            onConfirm: () => handleCloseJob(closeConfirmJob),
                        }
                        : null;

                return (
                    <ConfirmActionModal
                        show={Boolean(confirmProps)}
                        title={confirmProps?.title || ''}
                        message={confirmProps?.message || null}
                        confirmText={confirmProps?.confirmText}
                        loading={Boolean(confirmProps?.loading)}
                        zIndex={confirmProps?.zIndex}
                        onClose={confirmProps?.onClose || (() => {})}
                        onConfirm={confirmProps?.onConfirm || (() => {})}
                    />
                );
            })()}
        </div>
    );
}

export default EmployerDashboard;