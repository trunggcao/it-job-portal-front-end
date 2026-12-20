import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import apiService from '../service/apiService';
import { getApiErrorMessage } from '../utils/apiError';
import { useAuth } from '../Auth/AuthContext';

const getTodayDate = () => {
    const today = new Date();
    today.setMinutes(today.getMinutes() - today.getTimezoneOffset());
    return today.toISOString().split('T')[0];
};

function CreateJob() {
    const navigate = useNavigate();
    const { setUser } = useAuth();

    // 1. Khai báo state lưu danh sách gốc từ DB
    const [availableSkills, setAvailableSkills] = useState([]);

    // 2. Trạng thái Form (Đầy đủ trường typeJob và requirement)
    const [formData, setFormData] = useState({
        name: '',
        location: '',
        salary: '',
        level: 'INTERN',
        description: '',
        selectedSkills: [], // Mảng chứa các object { id: ..., name: ... } được tích chọn
        otherSkills: [],
        typeJob: 'FULL_TIME',
        requirement: '',
        endDate: ''
    });

    const [loading, setLoading] = useState(false);
    const [fetchingSkills, setFetchingSkills] = useState(true);
    const [message, setMessage] = useState({ type: '', text: '' });
    const [billingPreview, setBillingPreview] = useState(null);
    const [billingLoading, setBillingLoading] = useState(false);

    useEffect(() => {
        const startDate = getTodayDate();
        const endDate = formData.endDate;

        if (!endDate || endDate < startDate) {
            return undefined;
        }

        let cancelled = false;
        const timer = setTimeout(async () => {
            try {
                setBillingLoading(true);
                const response = await apiService.calculateJobPoints(startDate, endDate);
                if (!cancelled) {
                    setBillingPreview(response?.data ?? response);
                }
            } catch {
                if (!cancelled) {
                    setBillingPreview(null);
                }
            } finally {
                if (!cancelled) {
                    setBillingLoading(false);
                }
            }
        }, 300);

        return () => {
            cancelled = true;
            clearTimeout(timer);
        };
    }, [formData.endDate]);

    // 3. Tự động tải danh sách Skill từ Database khi vừa mở trang lên
    useEffect(() => {
        const fetchSkillsData = async () => {
            try {
                setFetchingSkills(true);
                const response = await apiService.getAllSkills();
                setAvailableSkills(response.data || []);
            } catch (error) {
                console.error("Lỗi khi lấy danh sách kỹ năng:", error);
                setMessage({ type: 'danger', text: ' Không thể tải danh sách kỹ năng từ hệ thống!' });
            } finally {
                setFetchingSkills(false);
            }
        };
        fetchSkillsData();
    }, []);

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
        if (name === 'endDate') {
            setBillingPreview(null);
        }
    };

    // 4. Xử lý logic khi bấm Check/Uncheck từng ô kĩ năng
    const handleSkillCheck = (skill) => {
        setFormData(prev => {
            const isChecked = prev.selectedSkills.some(s => s.id === skill.id);
            const updatedSkills = isChecked
                ? prev.selectedSkills.filter(s => s.id !== skill.id)
                : [...prev.selectedSkills, { id: skill.id, name: skill.name }];

            return { ...prev, selectedSkills: updatedSkills };
        });
    };

    const handleOtherSkillChange = (index, value) => {
        setFormData(prev => ({
            ...prev,
            otherSkills: prev.otherSkills.map((skill, skillIndex) =>
                skillIndex === index ? value : skill
            )
        }));
    };

    const addOtherSkill = () => {
        setFormData(prev => ({
            ...prev,
            otherSkills: [...prev.otherSkills, '']
        }));
    };

    const removeOtherSkill = (index) => {
        setFormData(prev => ({
            ...prev,
            otherSkills: prev.otherSkills.filter((_, skillIndex) => skillIndex !== index)
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!formData.name.trim() || formData.name.length > 200 ||
            !formData.location.trim() || formData.location.length > 255 ||
            !formData.description.trim() || !formData.requirement.trim()) {
            setMessage({ type: 'danger', text: 'Vui lòng nhập đầy đủ thông tin hợp lệ cho vị trí tuyển dụng.' });
            return;
        }

        if (formData.selectedSkills.length === 0) {
            setMessage({ type: 'danger', text: ' Vui lòng chọn ít nhất một kỹ năng yêu cầu!' });
            return;
        }

        const salary = formData.salary.trim() === '' ? null : Number(formData.salary);
        const startDate = getTodayDate();
        if ((salary !== null && (!Number.isFinite(salary) || salary < 0)) ||
            !formData.endDate || formData.endDate < startDate) {
            setMessage({ type: 'danger', text: 'Mức lương phải từ 0 trở lên và hạn cuối không được trước ngày bắt đầu.' });
            return;
        }

        setLoading(true);
        setMessage({ type: '', text: '' });

        // Gộp đầy đủ các trường dữ liệu truyền sang cho JobDTO ở Backend
        const otherSkills = [...new Set(formData.otherSkills.map(skill => skill.trim()).filter(Boolean))];
        const jobDataPayload = {
            name: formData.name.trim(),
            location: formData.location.trim(),
            salary,
            level: formData.level,
            description: formData.description.trim(),
            requirement: formData.requirement.trim(),
            typeJob: formData.typeJob,
            startDate,
            endDate: formData.endDate,
            isActive: true,
            skills: formData.selectedSkills,
            otherSkills: otherSkills.length > 0 ? otherSkills : null
        };

        try {
            const response = await apiService.createJob(jobDataPayload);
            const createdJob = response?.data ?? response;
            if (createdJob?.remainingPoints !== undefined) {
                setUser(prev => {
                    if (!prev) return prev;
                    const updatedUser = { ...prev, points: createdJob.remainingPoints };
                    localStorage.setItem('user', JSON.stringify(updatedUser));
                    return updatedUser;
                });
            }
            setMessage({ type: 'success', text: ' Đăng tin tuyển dụng mới thành công!' });
            toast.success(
                `Đăng tin tuyển dụng thành công! Đã trừ ${Number(createdJob?.pointsCharged ?? billingPreview?.totalPoints ?? 0).toLocaleString('vi-VN')} điểm; còn ${Number(createdJob?.remainingPoints ?? 0).toLocaleString('vi-VN')} điểm.`,
                { position: 'top-right', autoClose: 3000 }
            );

            setTimeout(() => {
                navigate('/employer/dashboard');
            }, 1500);
        } catch (error) {
            const responseData = error?.response?.data;
            const errorMessage = getApiErrorMessage(error, 'Lỗi hệ thống, không thể đăng bài!');

            if (responseData?.error === 'INSUFFICIENT_POINTS') {
                toast.error(
                    `${responseData.message || 'Số điểm không đủ để tạo tin tuyển dụng.'} Số điểm hiện có: ${Number(responseData.currentPoints ?? 0).toLocaleString('vi-VN')}; số điểm cần: ${Number(responseData.requiredPoints ?? 0).toLocaleString('vi-VN')}.`,
                    { position: 'top-right', autoClose: 5000 }
                );
            } else {
                toast.error(errorMessage, { position: 'top-right', autoClose: 5000 });
            }

            setMessage({
                type: 'danger',
                text: errorMessage
            });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{ backgroundColor: '#f4f6f9', minHeight: '100vh' }}>
            <div className="container mt-4">
                <div className="d-flex align-items-center gap-2 mb-3">
                    <Link to="/employer/dashboard">
                        <button type="button" className="btn btn-outline-secondary btn-sm rounded-circle">
                            <i className="bi bi-arrow-left"></i>
                        </button>
                    </Link>
                    <h2 className="h4 fw-bold text-dark mb-0">Đăng tin tuyển dụng công nghệ mới</h2>
                </div>
            </div>

            <div className="container pb-5">
                <div className="row justify-content-center">
                    <div className="col-lg-9">
                        {message.text && (
                            <div className={`alert alert-${message.type} border-0 shadow-sm mb-4`}>
                                {message.text}
                            </div>
                        )}

                        <div className="card border-0 shadow-sm p-4 bg-white rounded-3">
                            <form onSubmit={handleSubmit}>

                                {/* PHẦN 1: THÔNG TIN VỊ TRÍ */}
                                <div className="mb-3">
                                    <label className="form-label small fw-bold text-secondary">Tên vị trí công việc <span className="text-danger">*</span></label>
                                    <input type="text" name="name" className="form-control py-2" maxLength={200} required value={formData.name} onChange={handleInputChange} />
                                </div>

                                <div className="row g-3 mb-3">
                                    <div className="col-md-6">
                                        <label className="form-label small fw-bold text-secondary">Địa điểm làm việc <span className="text-danger">*</span></label>
                                        <input type="text" name="location" className="form-control py-2" maxLength={255} required value={formData.location} onChange={handleInputChange} />
                                    </div>
                                    <div className="col-md-6">
                                        <label className="form-label small fw-bold text-secondary">Cấp bậc công việc <span className="text-danger">*</span></label>
                                        <select name="level" className="form-select py-2" required value={formData.level} onChange={handleInputChange}>
                                            <option value="INTERN">Intern</option>
                                            <option value="FRESHER">Fresher</option>
                                            <option value="JUNIOR">Junior</option>
                                        </select>
                                    </div>
                                </div>

                                <div className="row g-3 mb-4">
                                    <div className="col-md-6">
                                        <label className="form-label small fw-bold text-secondary">Hình thức làm việc <span className="text-danger">*</span></label>
                                        <select name="typeJob" className="form-select py-2" required value={formData.typeJob} onChange={handleInputChange}>
                                            <option value="FULL_TIME">Full-time</option>
                                            <option value="PART_TIME">Part-time</option>
                                            <option value="REMOTE">Remote</option>
                                            <option value="HYBRID">Hybrid</option>
                                        </select>
                                    </div>
                                    <div className="col-md-6">
                                        <label className="form-label small fw-bold text-secondary">Mức lương (vnđ)</label>
                                        <input type="number" name="salary" className="form-control py-2" min="0" step="any" value={formData.salary} onChange={handleInputChange} placeholder="Để trống nếu thỏa thuận" />
                                    </div>
                                </div>

                                {/* PHẦN 2: CHỌN KỸ NĂNG TỪ DATABASE */}
                                <div className="form-section mt-4 border-top pt-3">
                                    <div className="text-primary fw-bold mb-3" style={{ fontSize: '1.1rem' }}>
                                        <i className="bi bi-tags-fill me-2"></i>2. Yêu cầu kỹ năng công nghệ<span className="text-danger">*</span>
                                    </div>

                                    {fetchingSkills ? (
                                        <div className="text-muted small py-2">
                                            <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                                            Đang tải danh sách kỹ năng từ dữ liệu...
                                        </div>
                                    ) : (
                                        <div className="card p-3 bg-light border-0 rounded-3">
                                            <div className="row g-2">
                                                {availableSkills.map((skill) => {
                                                    const isChecked = formData.selectedSkills.some(s => s.id === skill.id);
                                                    return (
                                                        <div key={skill.id} className="col-6 col-sm-4 col-md-3">
                                                            <div className={`form-check p-2 rounded border bg-white d-flex align-items-center gap-2 ${isChecked ? 'border-primary shadow-sm' : ''}`} style={{ cursor: 'pointer' }}>
                                                                <input
                                                                    className="form-check-input ms-1 mt-0"
                                                                    type="checkbox"
                                                                    id={`skill-${skill.id}`}
                                                                    checked={isChecked}
                                                                    onChange={() => handleSkillCheck(skill)}
                                                                />
                                                                <label className="form-check-label text-dark small fw-medium text-truncate w-100" htmlFor={`skill-${skill.id}`} style={{ cursor: 'pointer' }}>
                                                                    {skill.name}
                                                                </label>
                                                            </div>
                                                        </div>
                                                    );
                                                })}
                                                {availableSkills.length === 0 && (
                                                    <div className="text-center text-muted small py-2">Không tìm thấy dữ liệu kỹ năng nào.</div>
                                                )}
                                            </div>
                                        </div>
                                    )}
                                    <div className="form-text small text-muted mt-2">
                                        Đã chọn: <span className="fw-bold text-primary">{formData.selectedSkills.map(s => s.name).join(', ') || 'Chưa chọn kĩ năng nào'}</span>
                                    </div>

                                    <div className="mt-3">
                                        <label className="form-label small fw-bold text-secondary">Kỹ năng khác (không bắt buộc)</label>
                                        {formData.otherSkills.map((skill, index) => (
                                            <div className="input-group mb-2" key={`other-skill-${index}`}>
                                                <input
                                                    type="text"
                                                    className="form-control"
                                                    maxLength={100}
                                                    value={skill}
                                                    onChange={(e) => handleOtherSkillChange(index, e.target.value)}
                                                    placeholder="Ví dụ: Rust"
                                                />
                                                <button
                                                    type="button"
                                                    className="btn btn-outline-danger"
                                                    onClick={() => removeOtherSkill(index)}
                                                    aria-label="Xóa kỹ năng"
                                                >
                                                    <i className="bi bi-trash"></i>
                                                </button>
                                            </div>
                                        ))}
                                        <button type="button" className="btn btn-outline-primary btn-sm" onClick={addOtherSkill}>
                                            <i className="bi bi-plus-lg me-1"></i>Thêm kỹ năng
                                        </button>
                                    </div>
                                </div>

                                {/* PHẦN 3: MÔ TẢ & YÊU CẦU CHI TIẾT */}
                                <div className="mb-3 mt-4">
                                    <label className="form-label small fw-bold text-secondary">Mô tả công việc <span className="text-danger">*</span></label>
                                    <textarea name="description" className="form-control" rows="4" required value={formData.description} onChange={handleInputChange} placeholder="Nhiệm vụ, công việc cần làm hàng ngày..."></textarea>
                                </div>

                                <div className="mb-4">
                                    <label className="form-label small fw-bold text-secondary">Yêu cầu ứng viên <span className="text-danger">*</span></label>
                                    <textarea name="requirement" className="form-control" rows="4" required value={formData.requirement} onChange={handleInputChange} placeholder="Kinh nghiệm, học vấn, tư duy, công cụ cần thiết..."></textarea>
                                </div>

                                <div className="mb-4 col-md-6">
                                    <label className="form-label small fw-bold text-secondary">Hạn cuối tiếp nhận hồ sơ <span className="text-danger">*</span></label>
                                    <input type="date" name="endDate" className="form-control py-2" min={getTodayDate()} required value={formData.endDate} onChange={handleInputChange} />
                                </div>

                                <div className="alert alert-info border-0 d-flex justify-content-between align-items-center mb-4" role="status">
                                    <div>
                                        <div className="fw-bold"><i className="bi bi-calculator me-2"></i>Chi phí dự kiến</div>
                                        <div className="small">
                                            {billingLoading ? 'Đang tính số điểm...' : billingPreview
                                                ? `${billingPreview.months} tháng x ${Number(billingPreview.pointsPerMonth).toLocaleString('vi-VN')} điểm/tháng`
                                                : 'Chọn hạn cuối để xem chi phí'}
                                        </div>
                                    </div>
                                    {billingPreview && (
                                        <div className="fs-5 fw-bold text-primary text-nowrap ms-3">
                                            {Number(billingPreview.totalPoints).toLocaleString('vi-VN')} điểm
                                        </div>
                                    )}
                                </div>

                                <div className="d-flex justify-content-end gap-2 border-top pt-4">
                                    <Link to="/employer/dashboard" className="btn btn-outline-secondary px-4">Hủy bỏ</Link>
                                    <button type="submit" className="btn btn-primary px-5 fw-bold" disabled={loading || fetchingSkills}>
                                        {loading ? 'Đang đăng tin...' : 'Xuất bản bài đăng'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default CreateJob;