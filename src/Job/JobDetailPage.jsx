import { useEffect, useRef, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import apiService from '../service/apiService';
import { formatDateTime, formatJobType } from '../utils/dateTime';
import "./job.css"

function JobDetailPage() {
    // 1. LẤY ID ĐỘNG TỪ THANH URL XUỐNG
    const { id } = useParams();
    const navigate = useNavigate();

    // 2. KHAI BÁO CÁC STATE QUẢN LÝ DỮ LIỆU
    const [job, setJob] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const [resumeFile, setResumeFile] = useState(null);
    const [isDraggingResume, setIsDraggingResume] = useState(false);
    const resumeInputRef = useRef(null);
    const [applyLoading, setApplyLoading] = useState(false);
    const [applyError, setApplyError] = useState(null);
    const [applySuccess, setApplySuccess] = useState(false);

    const isJobClosed = job?.status === 'CLOSED';
    const isJobExpired = job?.status === 'EXPIRED'
        || (job?.endDate && new Date(`${job.endDate}T23:59:59`) < new Date());

    const handleResumeFile = (file) => {
        setApplyError(null);
        if (!file) return;

        const isPdfExtension = file.name.toLowerCase().endsWith('.pdf');
        const isPdfType = !file.type || file.type.toLowerCase() === 'application/pdf';
        if (file.size === 0) {
            setResumeFile(null);
            if (resumeInputRef.current) resumeInputRef.current.value = '';
            setApplyError('Tệp hồ sơ không được để trống.');
            return;
        }

        if (!isPdfExtension || !isPdfType) {
            setResumeFile(null);
            if (resumeInputRef.current) resumeInputRef.current.value = '';
            setApplyError('Vui lòng chọn tệp hồ sơ định dạng PDF.');
            return;
        }

        setResumeFile(file);
    };

    const handleResumeDrop = (e) => {
        e.preventDefault();
        setIsDraggingResume(false);
        if (!applyLoading && !applySuccess) {
            handleResumeFile(e.dataTransfer.files[0]);
        }
    };

    // 3. GỌI API LẤY CHI TIẾT CÔNG VIỆC THEO ID
    useEffect(() => {
        const fetchJobDetail = async () => {
            try {
                setLoading(true);
                const response = await apiService.getJobById(id);

                setJob(response.data);
                setError(null);
            } catch (err) {
                console.error("Lỗi khi tải chi tiết công việc:", err);
                setError("Không thể tải thông tin công việc hoặc công việc không tồn tại.");
            } finally {
                setLoading(false);
            }
        };

        if (id) {
            fetchJobDetail();
        }
    }, [id]);

    const handleApplySubmit = async (e) => {
        e.preventDefault();
        setApplyError(null);
        setApplySuccess(false);

        if (isJobClosed) {
            setApplyError("Tin tuyển dụng đã được đóng.");
            return;
        }
        if (isJobExpired) {
            setApplyError("Tin tuyển dụng đã hết hạn.");
            return;
        }

        // Kiểm tra trạng thái đăng nhập dựa vào Token dưới LocalStorage
        const token = localStorage.getItem('token');
        if (!token) {
            setApplyError("Bạn cần đăng nhập với tư cách Ứng viên để thực hiện chức năng này.");
            setTimeout(() => {
                // Đóng modal thủ công bằng cách loại bỏ backdrop trước khi chuyển trang
                const modalElement = document.getElementById('applyModal');
                const modalBackdrop = document.querySelector('.modal-backdrop');
                if (modalElement) modalElement.classList.remove('show');
                if (modalBackdrop) modalBackdrop.remove();
                navigate('/login');
            }, 1800);
            return;
        }

        if (!resumeFile) {
            setApplyError('Vui lòng tải lên tệp hồ sơ PDF trước khi nộp.');
            return;
        }

        try {
            setApplyLoading(true);

            const formData = new FormData();
            formData.append('file', resumeFile);

            await apiService.applyJob(id, formData);

            setApplySuccess(true);
            setResumeFile(null);
            if (resumeInputRef.current) resumeInputRef.current.value = '';

        } catch (err) {
            console.error("Lỗi ứng tuyển:", err);
            if (err.response && err.response.data) {
                setApplyError(err.response.data.message || "Ứng tuyển thất bại. Vui lòng thử lại.");
            } else {
                setApplyError("Có lỗi xảy ra trong quá trình nộp hồ sơ.");
            }
        } finally {
            setApplyLoading(false);
        }
    };

    // 4. HIỂN THỊ TRẠNG THÁI LOADING VÀ BÁO LỖI VĂN BẢN
    if (loading) {
        return (
            <div className="text-center my-5 py-5">
                <div className="spinner-border text-primary" role="status"></div>
                <p className="text-muted mt-2 small">Đang tải chi tiết công việc...</p>
            </div>
        );
    }

    if (error || !job) {
        return (
            <div className="container mt-5 text-center">
                <div className="alert alert-danger d-inline-block shadow-sm px-5" role="alert">
                    <i className="bi bi-exclamation-triangle-fill me-2"></i>{error || "Đã xảy ra lỗi"}
                </div>
                <div className="mt-3">
                    <Link to="/jobs" className="btn btn-primary btn-sm rounded-pill px-4">Quay lại danh sách</Link>
                </div>
            </div>
        );
    }

    // 5. ĐỔ DATA ĐỘNG VÀO GIAO DIỆN 
    return (
        <div>
            {/* JOB HEADER SECTION */}
            <div className="job-header py-5 mb-4 shadow-sm bg-light">
                <div className="container">
                    <div className="row align-items-center g-4">
                        <div className="col-auto">
                            <div className="bg-primary-subtle rounded text-primary company-logo border border-primary-subtle d-flex align-items-center justify-content-center fw-bold fs-4 overflow-hidden" style={{ width: '65px', height: '65px' }}>
                                {job.companyLogoUrl ? (
                                    <img
                                        src={job.companyLogoUrl}
                                        alt={`Logo ${job.companyName || 'công ty'}`}
                                        className="w-100 h-100 rounded"
                                    />
                                ) : (
                                    job.companyName ? job.companyName.substring(0, 2).toUpperCase() : 'IT'
                                )}
                            </div>
                        </div>
                        <div className="col">
                            <nav aria-label="breadcrumb">
                                <ol className="breadcrumb mb-2 small">
                                    <li className="breadcrumb-item"><Link to="/jobs" className="text-decoration-none">Việc làm</Link></li>
                                    <li className="breadcrumb-item text-secondary">{job.category || "Công nghệ phần mềm"}</li>
                                    <li className="breadcrumb-item active" aria-current="page">{job.title}</li>
                                </ol>
                            </nav>
                            <h1 className="h2 fw-bold text-dark mb-2">{job.name}</h1>
                            <div className="d-flex flex-wrap gap-4 text-secondary small fw-medium">
                                <span><i className="bi bi-building me-1 text-primary"></i> {job.companyName || "Công ty công nghệ"}</span>
                                <span><i className="bi bi-geo-alt me-1 text-primary"></i> {job.location}</span>
                                <span><i className="bi bi-calendar-event me-1 text-primary"></i> Đăng {formatDateTime(job.createdAt) || "gần đây"}</span>
                            </div>
                        </div>
                        <div className="col-lg-auto text-lg-end d-flex gap-2 w-100-mobile">
                            {isJobClosed ? (
                                <button type="button" className="btn btn-secondary px-4 py-2 fw-medium" disabled>
                                    <i className="bi bi-x-circle me-1"></i> Đã đóng
                                </button>
                            ) : isJobExpired ? (
                                <button type="button" className="btn btn-secondary px-4 py-2 fw-medium" disabled>
                                    <i className="bi bi-hourglass-bottom me-1"></i> Hết hạn
                                </button>
                            ) : (
                                <button className="btn btn-primary px-4 py-2 fw-medium" data-bs-toggle="modal" data-bs-target="#applyModal">
                                    <i className="bi bi-cursor-fill me-1"></i> Ứng tuyển ngay
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* MAIN CONTENT SECTION */}
            <div className="container pb-5">
                <div className="row g-4">
                    <div className="col-lg-8">
                        <div className="card p-4 border-0 shadow-sm mb-4 bg-white">
                            <h4 className="fw-bold text-dark mb-4 border-start border-primary border-4 ps-2">Chi tiết tin tuyển dụng</h4>

                            <div className="mb-4">
                                <h5 className="fw-bold text-dark fs-6">
                                    <i className="bi bi-stack me-2 text-primary"></i>Các kỹ năng yêu cầu
                                </h5>
                                {job.skills && job.skills.length > 0 ? (
                                    <div className="d-flex flex-wrap gap-2 ps-1 mt-2">
                                        {job.skills.map((skill, index) => (
                                            <span
                                                className="badge bg-primary-subtle text-primary border border-primary-subtle px-3 py-2 fw-medium"
                                                key={skill.id || skill.name || index}
                                            >
                                                {skill.name || skill}
                                            </span>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="text-secondary small ps-1 mt-2">Chưa có thông tin kỹ năng yêu cầu.</div>
                                )}
                            </div>

                            <div className="mb-4">
                                <h5 className="fw-bold text-dark fs-6"><i className="bi bi-journal-text me-2 text-primary"></i>Mô tả công việc</h5>
                                <div className="text-secondary lh-lg ps-1 mt-2 small" style={{ whitespace: 'pre-line' }}>
                                    {job.description || "Chưa có thông tin mô tả chi tiết."}
                                </div>
                            </div>

                            {/* Yêu cầu ứng viên */}
                            <div className="mb-4">
                                <h5 className="fw-bold text-dark fs-6"><i className="bi bi-file-earmark-person me-2 text-primary"></i>Yêu cầu ứng viên</h5>
                                <div className="text-secondary lh-lg ps-1 mt-2 small" style={{ whitespace: 'pre-line' }}>
                                    {job.requirement || "Chưa có thông tin yêu cầu cụ thể."}
                                </div>
                            </div>

                        </div>
                    </div>

                    {/* CỘT PHẢI: TỔNG QUAN VÀ THÔNG TIN CÔNG TY */}
                    <div className="col-lg-4">
                        <div className="sticky-sidebar">

                            {/* Thông tin chung sơ lược */}
                            <div className="card p-4 border-0 shadow-sm mb-4 bg-white">
                                <h5 className="fw-bold text-dark mb-3 fs-6">Thông tin chung</h5>
                                <div className="d-flex align-items-start mb-3">
                                    <div className="fs-4 text-primary me-3"><i className="bi bi-cash-stack"></i></div>
                                    <div>
                                        <span className="text-muted small d-block">Mức lương</span>
                                        <span className="fw-bold text-danger">
                                            {typeof job.salary === 'number' ? `${job.salary.toLocaleString()} vnđ` : job.salary || "Thỏa thuận"}
                                        </span>
                                    </div>
                                </div>
                                <div className="d-flex align-items-start mb-3">
                                    <div className="fs-4 text-primary me-3"><i className="bi bi-briefcase"></i></div>
                                    <div>
                                        <span className="text-muted small d-block">Cấp Bậc</span>
                                        <span className="fw-medium text-dark">{job.level || "Tất Cả"}</span>
                                    </div>
                                </div>
                                <div className="d-flex align-items-start mb-3">
                                    <div className="fs-4 text-primary me-3"><i className="bi bi-briefcase"></i></div>
                                    <div>
                                        <span className="text-muted small d-block">Loại công việc</span>
                                        <span className="fw-medium text-dark">{formatJobType(job.typeJob)}</span>
                                    </div>
                                </div>
                                <div className="d-flex align-items-start mb-3">
                                    <div className="fs-4 text-primary me-3"><i className="bi bi-people"></i></div>
                                    <div>
                                        <span className="text-muted small d-block">Địa điểm</span>
                                        <span className="fw-medium text-dark">{job.location || "Chưa cập nhật địa điểm"}</span>
                                    </div>
                                </div>
                                <div className="d-flex align-items-start mb-0">
                                    <div className="fs-4 text-primary me-3"><i className="bi bi-hourglass-split"></i></div>
                                    <div>
                                        <span className="text-muted small d-block">Hạn nộp hồ sơ</span>
                                        <span className="fw-medium text-dark">                                        {job.startDate && job.endDate ? `Từ ${job.startDate} đến ${job.endDate}` : "Xem chi tiết"}</span>
                                    </div>
                                </div>
                            </div>

                            {/* Thông tin công ty */}
                            <div className="card p-4 border-0 shadow-sm bg-white">
                                <h5 className="fw-bold text-dark mb-3 fs-6">Thông tin công ty</h5>
                                <h6 className="fw-bold text-primary mb-1"><i className="bi bi-patch-check-fill me-1"></i> {job.companyName || "Công ty công nghệ"}</h6>
                                <p className="text-muted small mb-3">{job.companyDescription || "Đơn vị tuyển dụng công nghệ uy tín"}</p>

                                <div className="small text-secondary mb-2">
                                    <i className="bi bi-geo-alt-fill me-2 text-muted"></i>{job.companyAddress || job.location}
                                </div>
                                <div className="small text-secondary mb-3">
                                    <i className="bi bi-globe me-2 text-muted"></i>{job.companyWebsite || "https://example.com"}
                                </div>
                                <hr className="my-3" />
                                <a href="#" className="btn btn-outline-primary btn-sm w-100 fw-medium">
                                    Xem trang công ty <i className="bi bi-box-arrow-up-right ms-1"></i>
                                </a>
                            </div>

                        </div>
                    </div>
                </div>
            </div>
            <div className="modal fade" id="applyModal" tabIndex="-1" aria-labelledby="applyModalLabel" aria-hidden="true">
                <div className="modal-dialog modal-dialog-centered">
                    <div className="modal-content border-0 shadow">
                        <div className="modal-header bg-light">
                            <h5 className="modal-title fw-bold text-dark" id="applyModalLabel">
                                Ứng tuyển vị trí: <span className="text-primary">{job.name}</span>
                            </h5>
                            <button type="button" className="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
                        </div>

                        <form onSubmit={handleApplySubmit}>
                            <div className="modal-body p-4">
                                {/* HIỂN THỊ CÁC THÔNG BÁO LỖI HOẶC THÀNH CÔNG */}
                                {applyError && (
                                    <div className="alert alert-danger small py-2 animate__animated animate__fadeIn" role="alert">
                                        <i className="bi bi-exclamation-circle-fill me-2"></i>{applyError}
                                    </div>
                                )}
                                {applySuccess && (
                                    <div className="alert alert-success small py-2 animate__animated animate__fadeIn" role="alert">
                                        <i className="bi bi-check-circle-fill me-2"></i>
                                        Nộp CV thành công! Hãy kiểm tra hòm thư Email để cập nhật thông tin.
                                    </div>
                                )}

                                <div className="mb-3">
                                    <label className="form-label small fw-medium text-secondary">Tệp hồ sơ CV (PDF)</label>
                                    <input
                                        ref={resumeInputRef}
                                        type="file"
                                        accept=".pdf,application/pdf"
                                        className="d-none"
                                        onChange={(e) => handleResumeFile(e.target.files[0])}
                                        disabled={applySuccess || applyLoading}
                                    />
                                    <div
                                        role="button"
                                        tabIndex={0}
                                        className={`border border-2 border-dashed rounded-3 p-4 text-center ${isDraggingResume ? 'border-primary bg-primary-subtle' : 'border-secondary-subtle bg-light'} ${applyLoading || applySuccess ? 'opacity-50' : ''}`}
                                        onClick={() => {
                                            if (!applyLoading && !applySuccess) resumeInputRef.current?.click();
                                        }}
                                        onKeyDown={(e) => {
                                            if ((e.key === 'Enter' || e.key === ' ') && !applyLoading && !applySuccess) {
                                                e.preventDefault();
                                                resumeInputRef.current?.click();
                                            }
                                        }}
                                        onDragOver={(e) => {
                                            e.preventDefault();
                                            if (!applyLoading && !applySuccess) setIsDraggingResume(true);
                                        }}
                                        onDragLeave={() => setIsDraggingResume(false)}
                                        onDrop={handleResumeDrop}
                                        aria-label="Kéo thả hoặc chọn tệp hồ sơ PDF"
                                        aria-disabled={applyLoading || applySuccess}
                                    >
                                        <i className={`bi bi-file-earmark-pdf fs-2 ${resumeFile ? 'text-danger' : 'text-primary'}`}></i>
                                        <p className="fw-medium text-dark mb-1">
                                            {isDraggingResume ? 'Thả tệp PDF vào đây' : 'Kéo thả tệp PDF vào đây'}
                                        </p>
                                        <span className="small text-muted">hoặc nhấn để chọn tệp từ thiết bị</span>
                                    </div>
                                    {resumeFile && (
                                        <div className="d-flex align-items-center justify-content-between mt-2 p-2 rounded bg-light">
                                            <span className="small text-dark text-truncate">
                                                <i className="bi bi-file-earmark-pdf-fill text-danger me-2"></i>
                                                {resumeFile.name}
                                            </span>
                                            <button
                                                type="button"
                                                className="btn btn-sm btn-outline-secondary ms-2"
                                                onClick={() => {
                                                    setResumeFile(null);
                                                    if (resumeInputRef.current) resumeInputRef.current.value = '';
                                                }}
                                                disabled={applySuccess || applyLoading}
                                                aria-label="Xóa tệp hồ sơ đã chọn"
                                            >
                                                <i className="bi bi-x-lg"></i>
                                            </button>
                                        </div>
                                    )}
                                    <div className="form-text small text-muted mt-2">
                                        Chỉ hỗ trợ tệp PDF.
                                    </div>
                                </div>
                            </div>

                            <div className="modal-footer bg-light border-top-0 d-flex justify-content-end gap-2">
                                <button
                                    type="button"
                                    className="btn btn-secondary btn-sm fw-medium px-3"
                                    data-bs-dismiss="modal"
                                    disabled={applyLoading}
                                >
                                    Đóng lại
                                </button>
                                {!applySuccess && (
                                    <button
                                        type="submit"
                                        className="btn btn-primary btn-sm fw-bold px-4"
                                        disabled={applyLoading}
                                    >
                                        {applyLoading ? (
                                            <>
                                                <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                                                Đang nộp đơn...
                                            </>
                                        ) : "Xác nhận nộp"}
                                    </button>
                                )}
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default JobDetailPage;