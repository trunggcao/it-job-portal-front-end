export const getApiErrorMessage = (error, fallback) => {
    const data = error?.response?.data;
    const fieldErrors = data?.fieldErrors && typeof data.fieldErrors === 'object'
        ? Object.entries(data.fieldErrors)
        : [];
    const details = fieldErrors
        .map(([field, message]) => `${field}: ${message}`)
        .join('; ');

    const insufficientPoints = data?.error === 'INSUFFICIENT_POINTS';
    const balanceText = insufficientPoints &&
        (data?.currentPoints !== undefined || data?.requiredPoints !== undefined)
        ? `Số điểm hiện có: ${Number(data.currentPoints ?? 0).toLocaleString('vi-VN')} - Số điểm cần: ${Number(data.requiredPoints ?? 0).toLocaleString('vi-VN')}`
        : '';

    return [data?.message || fallback, balanceText, details].filter(Boolean).join(' — ');
};
