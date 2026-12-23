import { useState, useEffect } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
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

function UpdateJob() {
    const { id } = useParams();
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
        startDate: '',
        endDate: '',
        companyId: 1,
        isActive: true,
    });

    const [loading, setLoading] = useState(false);
    const [fetchingData, setFetchingData] = useState(true);
    const [message, setMessage] = useState({ type: '', text: '' });
    const [billingPreview, setBillingPreview] = useState(null);
    const [billingLoading, setBillingLoading] = useState(false);
    const [originalEndDate, setOriginalEndDate] = useState('');

    useEffect(() => {
        if (!formData.startDate || !originalEndDate || !formData.endDate || formData.endDate < formData.startDate) {
            return undefined;
        }

        let cancelled = false;
        const timer = setTimeout(async () => {
            try {
                setBillingLoading(true);
                const [oldResponse, newResponse] = await Promise.all([
                    apiService.calculateJobPoints(formData.startDate, originalEndDate),
                    apiService.calculateJobPoints(formData.startDate, formData.endDate),
                ]);
                const oldBilling = oldResponse?.data ?? oldResponse;
                const nextBilling = newResponse?.data ?? newResponse;
                if (!cancelled) {
                    const extraMonths = Math.max(0, (nextBilling.months || 0) - (oldBilling.months || 0));
                    setBillingPreview({
                        ...nextBilling,
                        oldMonths: oldBilling.months || 0,
                        extraMonths,
                        extraPoints: extraMonths * (nextBilling.pointsPerMonth || 200),
                    });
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
    }, [formData.startDate, originalEndDate, formData.endDate]);

    useEffect(() => {
        const loadInitialData = async () => {
            try {
                setFetchingData(true);
                setMessage({ type: '', text: '' });

                const [skillsResponse, jobResponse] = await Promise.all([
                    apiService.getAllSkills(),
                    apiService.getJobById(id),
                ]);

                setAvailableSkills(skillsResponse.data || []);

                const currentJobFromDB = jobResponse.data || jobResponse;
                setFormData({
                    name: currentJobFromDB.name || '',
                    location: currentJobFromDB.location || '',
                    salary: currentJobFromDB.salary || '',
                    level: currentJobFromDB.level || 'INTERN',
                    description: currentJobFromDB.description || '',
                    requirement: currentJobFromDB.requirement || '',
                    typeJob: currentJobFromDB.typeJob || 'FULL_TIME',
                    startDate: currentJobFromDB.startDate || '',
                    endDate: currentJobFromDB.endDate || '',
                    companyId: currentJobFromDB.companyId || 1,
                    selectedSkills: currentJobFromDB.skills || [],
                    otherSkills: Array.isArray(currentJobFromDB.otherSkills) ? currentJobFromDB.otherSkills : [],
                    isActive: currentJobFromDB.isActive !== undefined ? currentJobFromDB.isActive : true,
                });
                setOriginalEndDate(currentJobFromDB.endDate || '');
            } catch (error) {
                console.error('Lỗi khi tải dữ liệu cập nhật:', error);
                setMessage({ type: 'danger', text: ' Không thể tải thông tin bài đăng công việc hoặc danh sách kỹ năng!' });
            } finally {
                setFetchingData(false);
            }
        };

        if (id) {
            loadInitialData();
        }
    }, [id]);

    const handleInputChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value,
        }));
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
        const validation = validateJobForm(formData, formData.startDate);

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
            startDate: formData.startDate,
            endDate: formData.endDate,
            companyId: formData.companyId,
            isActive: formData.isActive,
            skills: formData.selectedSkills.map((s) => ({ id: s.id })),
            otherSkills: validation.otherSkills,
        };

        try {
            const response = await apiService.updateJob(id, jobDataPayload);
            const updatedJob = response?.data ?? response;
            syncRemainingPoints(setUser, updatedJob?.remainingPoints);

            setMessage({ type: 'success', text: ' Cập nhật thông tin tuyển dụng thành công!' });
            toast.success(
                `Cập nhật tin tuyển dụng thành công!${Number(updatedJob?.pointsCharged ?? 0) > 0
                    ? ` Đã trừ ${Number(updatedJob.pointsCharged).toLocaleString('vi-VN')} điểm; còn ${Number(updatedJob.remainingPoints ?? 0).toLocaleString('vi-VN')} điểm.`
                    : ' Không phát sinh phí gia hạn.'}`,
                { position: 'top-right', autoClose: 3000 }
            );

            setTimeout(() => {
                navigate('/employer/dashboard');
            }, 1500);
        } catch (error) {
            console.error('Lỗi khi cập nhật tin bài:', error);
            const responseData = error?.response?.data;
            if (responseData?.error === 'INSUFFICIENT_POINTS') {
                toast.error(
                    `${responseData.message || 'Số điểm không đủ để gia hạn tin tuyển dụng.'} Số điểm hiện có: ${Number(responseData.currentPoints ?? 0).toLocaleString('vi-VN')}; số điểm cần: ${Number(responseData.requiredPoints ?? 0).toLocaleString('vi-VN')}.`,
                    { position: 'top-right', autoClose: 5000 }
                );
            }
            setMessage({
                type: 'danger',
                text: getApiErrorMessage(error, ' Lỗi hệ thống, không thể cập nhật bài đăng!'),
            });
        } finally {
            setLoading(false);
        }
    };

    if (fetchingData) {
        return (
            <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '100vh', backgroundColor: '#f4f6f9' }}>
                <div className="text-center">
                    <div className="spinner-border text-primary mb-2" role="status"></div>
                    <div className="text-muted small">Đang tải thông tin bài đăng công việc...</div>
                </div>
            </div>
        );
    }

    return (
        <div style={{ backgroundColor: '#f4f6f9', minHeight: '100vh' }}>
            <div className="container mt-4">
                <div className="d-flex align-items-center gap-2 mb-3">
                    <Link to="/employer/dashboard">
                        <button type="button" className="btn btn-outline-secondary btn-sm rounded-circle">
                            <i className="bi bi-arrow-left"></i>
                        </button>
                    </Link>
                    <h2 className="h4 fw-bold text-dark mb-0">Chỉnh sửa tin tuyển dụng (ID: #{id})</h2>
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
                                    minEndDate={formData.startDate || undefined}
                                    onInputChange={handleInputChange}
                                    onToggleSkill={handleSkillCheck}
                                    onOtherSkillChange={handleOtherSkillChange}
                                    onAddOtherSkill={addOtherSkill}
                                    onRemoveOtherSkill={removeOtherSkill}
                                />

                                <div className="alert alert-info border-0 d-flex justify-content-between align-items-center mb-4" role="status">
                                    <div>
                                        <div className="fw-bold"><i className="bi bi-calculator me-2"></i>Chi phí gia hạn</div>
                                        <div className="small">
                                            {billingLoading ? 'Đang tính số điểm...' : billingPreview
                                                ? billingPreview.extraMonths > 0
                                                    ? `Gia hạn thêm ${billingPreview.extraMonths} tháng (${billingPreview.extraMonths} x ${Number(billingPreview.pointsPerMonth).toLocaleString('vi-VN')} điểm)`
                                                    : 'Không gia hạn thêm tháng, không trừ điểm'
                                                : 'Chọn hạn cuối hợp lệ để xem chi phí'}
                                        </div>
                                    </div>
                                    {billingPreview && (
                                        <div className="fs-5 fw-bold text-primary text-nowrap ms-3">
                                            {Number(billingPreview.extraPoints).toLocaleString('vi-VN')} điểm
                                        </div>
                                    )}
                                </div>

                                <div className="d-flex justify-content-end gap-2 border-top pt-4">
                                    <Link to="/employer/dashboard" className="btn btn-outline-secondary px-4">Hủy bỏ</Link>
                                    <button type="submit" className="btn btn-warning text-dark px-5 fw-bold" disabled={loading}>
                                        {loading ? 'Đang lưu đổi...' : 'Lưu thay đổi'}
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

export default UpdateJob;
