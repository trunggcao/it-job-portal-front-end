import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import apiService from '../service/apiService';
import { getApiErrorMessage } from '../utils/apiError';
import { useAuth } from '../Auth/AuthContext';
import JobFormFields from './JobFormFields';
import {
    removeOtherSkillAt,
    syncRemainingPoints,
    toggleSkillSelection,
    updateOtherSkillAt,
    validateJobForm,
} from './jobFormUtils';

const getTodayDate = () => {
    const today = new Date();
    today.setMinutes(today.getMinutes() - today.getTimezoneOffset());
    return today.toISOString().split('T')[0];
};

function CreateJob() {
    const navigate = useNavigate();
    const { setUser } = useAuth();

    const [availableSkills, setAvailableSkills] = useState([]);
    const [formData, setFormData] = useState({
        name: '',
        location: '',
        salary: '',
        level: 'INTERN',
        description: '',
        selectedSkills: [],
        otherSkills: [],
        typeJob: 'FULL_TIME',
        requirement: '',
        endDate: '',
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

    useEffect(() => {
        const fetchSkillsData = async () => {
            try {
                setFetchingSkills(true);
                const response = await apiService.getAllSkills();
                setAvailableSkills(response.data || []);
            } catch (error) {
                console.error('Lỗi khi lấy danh sách kỹ năng:', error);
                setMessage({ type: 'danger', text: ' Không thể tải danh sách kỹ năng từ hệ thống!' });
            } finally {
                setFetchingSkills(false);
            }
        };
        fetchSkillsData();
    }, []);

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
        if (name === 'endDate') {
            setBillingPreview(null);
        }
    };

    const handleSkillCheck = (skill) => {
        setFormData((prev) => ({
            ...prev,
            selectedSkills: toggleSkillSelection(prev.selectedSkills, skill),
        }));
    };

    const handleOtherSkillChange = (index, value) => {
        setFormData((prev) => ({
            ...prev,
            otherSkills: updateOtherSkillAt(prev.otherSkills, index, value),
        }));
    };

    const addOtherSkill = () => {
        setFormData((prev) => ({
            ...prev,
            otherSkills: [...prev.otherSkills, ''],
        }));
    };

    const removeOtherSkill = (index) => {
        setFormData((prev) => ({
            ...prev,
            otherSkills: removeOtherSkillAt(prev.otherSkills, index),
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const startDate = getTodayDate();
        const validation = validateJobForm(formData, startDate);

        if (!validation.valid) {
            setMessage({ type: 'danger', text: validation.error });
            return;
        }

        setLoading(true);
        setMessage({ type: '', text: '' });

        const jobDataPayload = {
            name: formData.name.trim(),
            location: formData.location.trim(),
            salary: validation.salary,
            level: formData.level,
            description: formData.description.trim(),
            requirement: formData.requirement.trim(),
            typeJob: formData.typeJob,
            startDate,
            endDate: formData.endDate,
            isActive: true,
            skills: formData.selectedSkills,
            otherSkills: validation.otherSkills,
        };

        try {
            const response = await apiService.createJob(jobDataPayload);
            const createdJob = response?.data ?? response;
            syncRemainingPoints(setUser, createdJob?.remainingPoints);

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

            setMessage({ type: 'danger', text: errorMessage });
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
                                <JobFormFields
                                    formData={formData}
                                    availableSkills={availableSkills}
                                    fetchingSkills={fetchingSkills}
                                    minEndDate={getTodayDate()}
                                    onInputChange={handleInputChange}
                                    onToggleSkill={handleSkillCheck}
                                    onOtherSkillChange={handleOtherSkillChange}
                                    onAddOtherSkill={addOtherSkill}
                                    onRemoveOtherSkill={removeOtherSkill}
                                />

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
