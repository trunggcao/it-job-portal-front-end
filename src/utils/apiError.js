export const getApiErrorMessage = (error, fallback) => {
    const data = error?.response?.data;
    const fieldErrors = data?.fieldErrors && typeof data.fieldErrors === 'object'
        ? Object.entries(data.fieldErrors)
        : [];
    const details = fieldErrors
        .map(([field, message]) => `${field}: ${message}`)
        .join('; ');

    return [data?.message || fallback, details].filter(Boolean).join(' — ');
};
