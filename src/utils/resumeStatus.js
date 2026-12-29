export const RESUME_STATUS_CONFIG = {
    PENDING: {
        label: 'Chờ xử lý',
        badgeClass: 'bg-secondary-subtle text-secondary border border-secondary-subtle',
    },
    REVIEWING: {
        label: 'Đang xem xét',
        badgeClass: 'bg-primary-subtle text-primary border border-primary-subtle',
    },
    SUCCESS: {
        label: 'Đạt / Chấp nhận',
        badgeClass: 'bg-success-subtle text-success border border-success-subtle',
    },
    REJECTED: {
        label: 'Từ chối',
        badgeClass: 'bg-danger-subtle text-danger border border-danger-subtle',
    },
    WITHDRAWN: {
        label: 'Đã rút hồ sơ',
        badgeClass: 'bg-warning-subtle text-warning-emphasis border border-warning-subtle',
    },
};

export const RESUME_FILTER_OPTIONS = [
    { value: 'ALL', label: 'Tất cả' },
    { value: 'PENDING', label: 'Chờ xử lý' },
    { value: 'REVIEWING', label: 'Đang xem xét' },
    { value: 'SUCCESS', label: 'Đạt' },
    { value: 'REJECTED', label: 'Từ chối' },
    { value: 'WITHDRAWN', label: 'Đã rút' },
];

/** Return label and Bootstrap badge classes for a resume workflow status. */
export function getResumeStatusMeta(status) {
    return RESUME_STATUS_CONFIG[status] || {
        label: status || 'Không xác định',
        badgeClass: 'bg-light text-secondary border',
    };
}
