import { toast } from 'react-toastify';
import apiService from '../../service/apiService';
import { getApiErrorMessage } from '../../utils/apiError';

/** Build the default subject and greeting message for contacting a candidate. */
export function createInitialContactForm(candidate) {
    return {
        subject: candidate?.title
            ? `Mời trao đổi cơ hội ${candidate.title}`
            : 'Mời trao đổi cơ hội tuyển dụng',
        message: `Chào ${candidate?.fullName || 'bạn'}, mình là HR tại công ty của chúng tôi và rất ấn tượng với hồ sơ của bạn. `
    };
}

/** Unlock a candidate profile, update stored employer points, and surface feedback. */
export async function executeUnlockProfile({ profileId, user, setUser }) {
    if (!user || !user.id) {
        toast.error('Phiên đăng nhập không hợp lệ!');
        return false;
    }

    try {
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
        return true;
    } catch (error) {
        console.error('Lỗi khi mở khóa hồ sơ:', error);
        const responseData = error.response?.data;
        const errorMsg = typeof responseData === 'string'
            ? responseData
            : getApiErrorMessage(error, 'Mở khóa thất bại, vui lòng thử lại!');
        toast.error(errorMsg);
        return false;
    }
}

/** Validate and send a contact email to an unlocked candidate profile. */
export async function submitCandidateContact({ profileId, contactForm, candidateName }) {
    if (!contactForm.subject.trim() || !contactForm.message.trim()) {
        toast.error('Vui lòng nhập đầy đủ tiêu đề và nội dung liên hệ.');
        return false;
    }

    try {
        await apiService.sendCandidateContact({
            profileId,
            subject: contactForm.subject.trim(),
            message: contactForm.message.trim()
        });
        toast.success(`Đã gửi lời liên hệ tới ${candidateName || 'ứng viên'} thành công.`);
        return true;
    } catch (error) {
        const data = error?.response?.data;
        toast.error(data?.message || 'Không thể gửi liên hệ. Vui lòng thử lại.');
        return false;
    }
}
