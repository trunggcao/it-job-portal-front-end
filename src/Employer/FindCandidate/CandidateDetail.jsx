import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import apiService from '../../service/apiService';
import { useAuth } from '../../Auth/AuthContext';
import { getApiErrorMessage } from '../../utils/apiError';

function CandidateDetail() {
    const { id } = useParams(); // Lấy profileId từ URL
    const navigate = useNavigate();
    const { user, setUser, loading: authLoading } = useAuth();

    // === State lưu trữ thông tin ứng viên ===
    const [candidate, setCandidate] = useState(null);
    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showUnlockModal, setShowUnlockModal] = useState(false);
    const [unlocking, setUnlocking] = useState(false);
    const [showContactModal, setShowContactModal] = useState(false);
    const [sendingContact, setSendingContact] = useState(false);
    const [contactForm, setContactForm] = useState({
        subject: '',
        message: ''
    });

    const confirmUnlockProfile = async () => {
        if (!user || !user.id) {
            toast.error('Phiên đăng nhập không hợp lệ!');
            return;
        }

        const profileId = candidate?.profileId || Number(id);
        setShowUnlockModal(false);
        try {
            setUnlocking(true);
            const response = await apiService.unlockCandidateProfile(profileId, user.id);
            const result = response.data || response;

            if (result.remainingPoints !== undefined) {
                const updatedUser = { ...user, points: result.remainingPoints };
                setUser(updatedUser);
                localStorage.setItem('user', JSON.stringify(updatedUser));
            }

            toast.success(
                typeof result === 'string'
                    ? result
                    : `${result.message || 'Mở khóa thông tin ứng viên thành công!'} Đã trừ ${result.deductedPoints ?? 15} điểm; còn ${result.remainingPoints ?? user.points} điểm.`
            );

            await fetchCandidateData();
        } catch (error) {
            console.error('Lỗi khi mở khóa hồ sơ:', error);
            const responseData = error.response?.data;
            const errorMsg = typeof responseData === 'string'
                ? responseData
                : getApiErrorMessage(error, 'Mở khóa thất bại, vui lòng thử lại!');
            toast.error(errorMsg);
        } finally {
            setUnlocking(false);
        }
    };

    const openContactModal = () => {
        setContactForm({
            subject: candidate?.title ? `Mời trao đổi cơ hội ${candidate.title}` : 'Mời trao đổi cơ hội tuyển dụng',
            message: `Chào ${candidate?.fullName || 'bạn'}, mình là HR tại công ty của chúng tôi và rất ấn tượng với hồ sơ của bạn. `
        });
        setShowContactModal(true);
    };

    const handleContactInputChange = (event) => {
        const { name, value } = event.target;
        setContactForm(prev => ({ ...prev, [name]: value }));
    };

    const sendContact = async (event) => {
        event.preventDefault();
        if (!contactForm.subject.trim() || !contactForm.message.trim()) {
            toast.error('Vui lòng nhập đầy đủ tiêu đề và nội dung liên hệ.');
            return;
        }

        setSendingContact(true);
        try {
            await apiService.sendCandidateContact({
                profileId: candidate.profileId || Number(id),
                subject: contactForm.subject.trim(),
                message: contactForm.message.trim()
            });
            toast.success(`Đã gửi lời liên hệ tới ${candidate.fullName || 'ứng viên'} thành công.`);
            setShowContactModal(false);
        } catch (error) {
            const data = error?.response?.data;
            toast.error(data?.message || 'Không thể gửi liên hệ. Vui lòng thử lại.');
        } finally {
            setSendingContact(false);
        }
    };

    const userId = user?.id;

    // --- Gọi đồng thời API Hồ sơ & API Danh sách Dự án ---
    const fetchCandidateData = useCallback(async () => {
        if (!userId) return;
        try {
            setLoading(true);

            // Chạy song song cả 2 API để tối ưu tốc độ tải trang
            const [profileRes, projectsRes] = await Promise.all([
                apiService.getCandidateProfileDetail(id, userId),
                apiService.getCandidateProjectsByProfileId(id)
            ]);

            // Xử lý dữ liệu hồ sơ ứng viên
            if (profileRes && profileRes.data) {
                setCandidate(profileRes.data);
            } else {
                toast.error("Không tìm thấy thông tin ứng viên này!");
            }

            // Xử lý dữ liệu danh sách dự án
            if (projectsRes && projectsRes.data) {
                setProjects(projectsRes.data);
            }
        } catch (error) {
            console.error("Lỗi khi tải dữ liệu ứng viên:", error);
            toast.error("Lỗi hệ thống khi tải thông tin!");
        } finally {
            setLoading(false);
        }
    }, [id, userId]);

    // --- Lắng nghe trạng thái đăng nhập và ID để tải dữ liệu ---
    useEffect(() => {
        if (authLoading || !userId) return undefined;
        let isActive = true;
        Promise.resolve().then(() => {
            if (isActive) {
                return fetchCandidateData();
            }
            return undefined;
        });
        return () => {
            isActive = false;
        };
    }, [authLoading, userId, fetchCandidateData]);

    // === GIAO DIỆN CHỜ XÁC THỰC TÀI KHOẢN ===
    if (authLoading) {
        return (
            <div className="text-center py-5" style={{ minHeight: '400px', marginTop: '100px' }}>
                <div className="spinner-border text-primary" role="status"></div>
                <p className="text-muted mt-2 small fw-medium">Đang xác thực tài khoản nhà tuyển dụng...</p>
            </div>
        );
    }

    // === GIAO DIỆN CHẶN NẾU CHƯA ĐĂNG NHẬP HOẶC KHÔNG PHẢI EMPLOYER ===
    if (!user || !user.id) {
        return (
            <div className="container py-5 text-center">
                <div className="alert alert-warning d-inline-block px-5 py-4 shadow-sm rounded-4" style={{ maxWidth: '600px' }}>
                    <i className="bi bi-exclamation-triangle-fill display-5 d-block mb-3 text-warning"></i>
                    <h5 className="fw-bold text-dark">Quyền truy cập bị hạn chế</h5>
                    <p className="text-muted small mb-0">Vui lòng đăng nhập tài khoản **Nhà tuyển dụng** để xem thông tin chi tiết hồ sơ ứng viên.</p>
                </div>
            </div>
        );
    }

    // === GIAO DIỆN ĐANG TẢI DỮ LIỆU TỪ API ===
    if (loading) {
        return (
            <div className="container py-5 text-center">
                <div className="spinner-border text-primary" role="status"></div>
                <p className="text-muted mt-2 small">Đang tải chi tiết hồ sơ ứng viên từ hệ thống...</p>
            </div>
        );
    }

    // === GIAO DIỆN NẾU KHÔNG CÓ DỮ LIỆU ===
    if (!candidate) {
        return (
            <div className="container py-5 text-center">
                <div className="alert alert-danger d-inline-block px-5 rounded-3 shadow-sm">
                    <i className="bi bi-x-circle-fill display-6 d-block mb-2"></i>
                    <h5>Hồ sơ ứng viên không tồn tại hoặc đã bị ẩn công khai!</h5>
                    <button className="btn btn-sm btn-outline-danger mt-3" onClick={() => navigate(-1)}> Quay lại</button>
                </div>
            </div>
        );
    }

    return (
        <div className="container py-4">
            <style>{`
                .cv-header-card {
                    background: linear-gradient(135deg, #0f2027, #203a43, #2c5364);
                    color: #ffffff;
                    border: none;
                    border-radius: 16px;
                }
                .cv-section-card {
                    border: none;
                    border-radius: 14px;
                    box-shadow: 0 4px 16px rgba(0,0,0,0.04);
                }
                .section-title {
                    font-size: 1.1rem;
                    color: #0d6efd;
                    font-weight: 700;
                    border-bottom: 2px solid #0d6efd;
                    padding-bottom: 6px;
                    margin-bottom: 15px;
                }
                .blur-text {
                    filter: blur(5px);
                    user-select: none;
                }
                .badge-skill {
                    background-color: #f8f9fa;
                    color: #495057;
                    border: 1px solid #dee2e6;
                    padding: 6px 12px;
                    font-size: 0.85rem;
                    font-weight: 500;
                }
                .project-item {
                    border-left: 3px solid #0d6efd;
                    padding-left: 15px;
                }
            `}</style>

            {/* THANH ĐIỀU HƯỚNG QUAY LẠI */}
            <div className="mb-3">
                <Link
                    to="/employer/find-candidates"
                    className="btn btn-link text-decoration-none p-0 fw-medium text-secondary"
                >
                    <i className="bi bi-arrow-left me-1"></i> Quay lại danh sách ứng viên
                </Link>
            </div>

            <div className="row g-4">
                {/* ================= CỘT TRÁI: THÔNG TIN TỔNG QUAN & AVATAR ================= */}
                <div className="col-lg-4 col-12">
                    {/* KHỐI PROFILE CHÍNH */}
                    <div className="card cv-section-card p-4 text-center bg-white mb-4">
                        <div className="position-relative d-inline-block mx-auto mb-3">
                            <div className="rounded-circle bg-primary-subtle text-primary d-flex align-items-center justify-content-center shadow-sm" style={{ width: '100px', height: '100px' }}>
                                <i className="bi bi-person-fill display-4"></i>
                            </div>
                        </div>

                        <h4 className={`fw-bold text-dark mb-1 ${!candidate.unlocked ? 'blur-text' : ''}`}>
                            {candidate.fullName || "Nguyễn Văn A"}
                        </h4>
                        <p className="text-primary fw-semibold small mb-3">{candidate.title || "Chưa cập nhật vị trí"}</p>

                        <div className="d-flex justify-content-center gap-2 mb-2">
                            <span className="badge bg-light text-dark border px-2 py-1.5 small rounded-pill">
                                <i className="bi bi-briefcase text-muted me-1"></i> {candidate.yearsOfExperience || 0} năm EXP
                            </span>
                            {candidate.unlocked ? (
                                <span className="badge bg-success-subtle text-success border border-success-subtle px-2 py-1.5 small rounded-pill">
                                    <i className="bi bi-unlock-fill me-1"></i> Đã mở khóa
                                </span>
                            ) : (
                                <span className="badge bg-danger-subtle text-danger border border-danger-subtle px-2 py-1.5 small rounded-pill">
                                    <i className="bi bi-lock-fill me-1"></i> Hồ sơ khóa
                                </span>
                            )}
                        </div>
                    </div>

                    {/* KHỐI LIÊN HỆ (BẢO MẬT THEO TRẠNG THÁI UNLOCKED) */}
                    <div className="card cv-section-card p-4 bg-white">
                        <h6 className="fw-bold text-dark border-bottom pb-2 mb-3">Thông tin liên hệ</h6>

                        <div className="d-flex flex-column gap-3">
                            {/* Email */}
                            <div className="d-flex align-items-start gap-2.5">
                                <div className="text-primary"><i className="bi bi-envelope-fill fs-5"></i></div>
                                <div>
                                    <small className="text-muted d-block" style={{ fontSize: '0.75rem' }}>Địa chỉ Email</small>
                                    <span className={`small fw-medium ${!candidate.unlocked ? 'blur-text' : ''}`}>
                                        {candidate.email || "candidate@gmail.com"}
                                    </span>
                                </div>
                            </div>

                        </div>

                        {/* NÚT THAO TÁC MUA HỒ SƠ NẾU CHƯA UNLOCK */}
                        {!candidate.unlocked && (
                            <div className="mt-4 border-top pt-3 text-center">
                                <div className="alert alert-light p-2 rounded-3 small text-muted mb-3 border">
                                    <i className="bi bi-info-circle me-1 text-danger"></i> Hồ sơ đang được bảo mật thông tin liên hệ.
                                </div>
                                <button
                                    type="button"
                                    className="btn btn-danger w-100 fw-bold rounded-pill shadow-sm py-2"
                                    disabled={unlocking}
                                    onClick={() => setShowUnlockModal(true)}
                                >
                                    {unlocking ? (
                                        <>
                                            <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                                            Đang xử lý...
                                        </>
                                    ) : (
                                        <>
                                            <i className="bi bi-unlock-fill me-1"></i> Mở khóa liên hệ hồ sơ (15 điểm)
                                        </>
                                    )}
                                </button>
                            </div>
                        )}
                        {candidate.unlocked && (
                            <button
                                type="button"
                                className="btn btn-success w-100 fw-bold rounded-pill shadow-sm py-2 mt-4"
                                onClick={openContactModal}
                            >
                                <i className="bi bi-send-fill me-2"></i>Liên hệ ứng viên
                            </button>
                        )}
                    </div>
                </div>

                {/* ================= CỘT PHẢI: KỸ NĂNG, KINH NGHIỆM CHI TIẾT & DỰ ÁN ================= */}
                <div className="col-lg-8 col-12">
                    {/* BANNER THÔNG TIN CHÍNH */}
                    <div className="card cv-header-card p-4 mb-4 shadow-sm">
                        <small className="opacity-75 text-uppercase tracking-wider fw-semibold small">Ứng viên tiềm năng</small>
                        <h2 className={`fw-bold mt-1 mb-2 ${!candidate.unlocked ? 'blur-text' : ''}`}>
                            {candidate.fullName || "Nguyễn Văn A"}
                        </h2>
                        <h5 className="opacity-90 fw-medium mb-0">
                            <i className="bi bi-briefcase me-1.5"></i> Vị trí: {candidate.title || "Chưa cập nhật vị trí"}
                        </h5>
                    </div>

                    {/* CARD THÔNG TIN CHI TIẾT CV */}
                    <div className="card cv-section-card p-4 bg-white mb-4">
                        {/* 1. Phần Kỹ năng chuyên môn */}
                        <div className="mb-4">
                            <div className="section-title">
                                <i className="bi bi-cpu-fill me-2"></i> Kỹ năng chuyên môn
                            </div>
                            <div className="d-flex flex-wrap gap-2">
                                {candidate.skills && candidate.skills.length > 0 ? (
                                    candidate.skills.map((skillName, index) => (
                                        <span key={index} className="badge badge-skill rounded-2 shadow-sm">
                                            {skillName}
                                        </span>
                                    ))
                                ) : (
                                    <span className="text-muted small italic">Chưa cập nhật danh sách kỹ năng chuyên môn.</span>
                                )}
                            </div>
                        </div>

                        <div className="mb-2">
                            <div className="section-title">
                                <i className="bi bi-diagram-3-fill me-2"></i> Các Dự án đã tham gia
                            </div>
                            {projects && projects.length > 0 ? (
                                <div className="d-flex flex-column gap-4 mt-3">
                                    {projects.map((project, index) => (
                                        <div key={project.id || index} className="project-item mb-2">
                                            <div className="d-flex justify-content-between align-items-center flex-wrap gap-2">
                                                {/* Tên dự án */}
                                                <h6 className="fw-bold text-dark mb-0">
                                                    {project.projectName || "Dự án không tên"}
                                                </h6>

                                                {/* Thời gian thực hiện dự án (startDate -> endDate) */}
                                                {(project.startDate || project.endDate) && (
                                                    <span className="badge bg-primary-subtle text-primary border border-primary-subtle fs-6 fw-bold px-3 py-2">
                                                        <i className="bi bi-calendar3 me-2"></i>
                                                        {project.startDate ? new Date(project.startDate).toLocaleDateString('vi-VN') : '...'}
                                                        {' → '}
                                                        {project.endDate ? new Date(project.endDate).toLocaleDateString('vi-VN') : 'Hiện tại'}
                                                    </span>
                                                )}
                                            </div>

                                            {/* Mô tả chi tiết dự án */}
                                            {project.description && (
                                                <div className="text-muted small lh-base mt-2" style={{ textAlign: 'justify', whiteSpace: 'pre-line' }}>
                                                    <strong>Mô tả dự án:</strong> {project.description}
                                                </div>
                                            )}
                                            {Array.isArray(project.linkProjects) && project.linkProjects.length > 0 && (
                                                candidate.unlocked ? (
                                                    <div className="d-flex flex-wrap gap-2 mt-3">
                                                        {project.linkProjects.map((link, linkIndex) => (
                                                            <a
                                                                key={`${link}-${linkIndex}`}
                                                                href={link}
                                                                target="_blank"
                                                                rel="noopener noreferrer"
                                                                className="btn btn-sm btn-outline-primary"
                                                            >
                                                                <i className="bi bi-link-45deg me-1"></i>
                                                                Link {linkIndex + 1}
                                                            </a>
                                                        ))}
                                                    </div>
                                                ) : (
                                                    <div className="d-flex align-items-center gap-2 mt-3 text-muted small">
                                                        <span className="blur-text bg-light border rounded px-3 py-2">
                                                            https://project-link-hidden
                                                        </span>
                                                        <i className="bi bi-lock-fill text-danger" title="Cần mở khóa hồ sơ"></i>
                                                    </div>
                                                )
                                            )}
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="text-center py-4 border border-dashed rounded bg-light text-muted small">
                                    <i className="bi bi-folder-symlink d-block display-6 text-muted mb-2"></i>
                                    Ứng viên chưa đính kèm danh sách dự án chi tiết nào.
                                </div>
                            )}
                        </div>

                    </div>
                </div>
            </div>

            {showUnlockModal && (
                <div
                    className="modal fade show d-block"
                    tabIndex="-1"
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="unlockConfirmationTitle"
                    style={{ backgroundColor: 'rgba(0, 0, 0, 0.5)' }}
                    onClick={() => { if (!unlocking) setShowUnlockModal(false); }}
                >
                    <div className="modal-dialog modal-dialog-centered" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-content border-0 shadow-lg">
                            <div className="modal-header border-bottom-0 pb-0">
                                <h5 className="modal-title fw-bold text-dark" id="unlockConfirmationTitle">
                                    Xác nhận mở khóa
                                </h5>
                                <button
                                    type="button"
                                    className="btn-close"
                                    aria-label="Đóng"
                                    disabled={unlocking}
                                    onClick={() => setShowUnlockModal(false)}
                                />
                            </div>
                            <div className="modal-body py-4">
                                Mở khóa thông tin liên hệ của{' '}
                                <strong>{candidate.fullName || 'ứng viên này'}</strong> sẽ tốn 15 điểm.
                            </div>
                            <div className="modal-footer border-top-0 pt-0">
                                <button
                                    type="button"
                                    className="btn btn-outline-secondary px-4"
                                    disabled={unlocking}
                                    onClick={() => setShowUnlockModal(false)}
                                >
                                    Không
                                </button>
                                <button
                                    type="button"
                                    className="btn btn-primary px-4"
                                    disabled={unlocking}
                                    onClick={confirmUnlockProfile}
                                >
                                    Có
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {showContactModal && (
                <div
                    className="modal fade show d-block"
                    tabIndex="-1"
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="candidateContactTitle"
                    style={{ backgroundColor: 'rgba(0, 0, 0, 0.5)' }}
                    onClick={() => { if (!sendingContact) setShowContactModal(false); }}
                >
                    <div className="modal-dialog modal-dialog-centered modal-lg" onClick={(e) => e.stopPropagation()}>
                        <form className="modal-content border-0 shadow-lg" onSubmit={sendContact}>
                            <div className="modal-header">
                                <h5 className="modal-title fw-bold" id="candidateContactTitle">
                                    <i className="bi bi-send-fill text-primary me-2"></i>
                                    Liên hệ ứng viên {candidate.fullName || `#${candidate.profileId || id}`}
                                </h5>
                                <button
                                    type="button"
                                    className="btn-close"
                                    aria-label="Đóng"
                                    onClick={() => !sendingContact && setShowContactModal(false)}
                                    disabled={sendingContact}
                                />
                            </div>
                            <div className="modal-body">
                                <div className="row g-3">
                                    <div className="col-12">
                                        <label className="form-label small fw-bold text-secondary">Email liên hệ</label>
                                        <input className="form-control" value={user?.email || ''} readOnly />
                                        <div className="form-text">Email này được tự động lấy từ tài khoản HR.</div>
                                    </div>
                                    <div className="col-12">
                                        <label className="form-label small fw-bold text-secondary">
                                            Tiêu đề <span className="text-danger">*</span>
                                        </label>
                                        <input
                                            type="text"
                                            className="form-control"
                                            name="subject"
                                            maxLength={255}
                                            required
                                            value={contactForm.subject}
                                            onChange={handleContactInputChange}
                                        />
                                    </div>
                                    <div className="col-12">
                                        <label className="form-label small fw-bold text-secondary">
                                            Nội dung lời nhắn <span className="text-danger">*</span>
                                        </label>
                                        <textarea
                                            className="form-control"
                                            name="message"
                                            rows={5}
                                            required
                                            value={contactForm.message}
                                            onChange={handleContactInputChange}
                                        />
                                    </div>
                                </div>
                            </div>
                            <div className="modal-footer">
                                <button
                                    type="button"
                                    className="btn btn-outline-secondary"
                                    onClick={() => setShowContactModal(false)}
                                    disabled={sendingContact}
                                >
                                    Hủy
                                </button>
                                <button type="submit" className="btn btn-primary fw-bold" disabled={sendingContact}>
                                    {sendingContact ? (
                                        <>
                                            <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                                            Đang gửi...
                                        </>
                                    ) : (
                                        <>
                                            <i className="bi bi-send me-2"></i>Gửi liên hệ
                                        </>
                                    )}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}

export default CandidateDetail;