export function parseDateTime(value) {
    if (!value) return null;

    if (Array.isArray(value) && value.length >= 3) {
        const [year, month, day, hour = 0, minute = 0, second = 0] = value;
        const date = new Date(year, month - 1, day, hour, minute, second);
        return Number.isNaN(date.getTime()) ? null : date;
    }

    if (typeof value === 'string') {
        const normalized = /^\d{4}-\d{2}-\d{2}T/.test(value)
            ? value
            : value.replace(' ', 'T');
        const date = new Date(normalized);
        return Number.isNaN(date.getTime()) ? null : date;
    }

    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? null : date;
}

export function formatDateTime(value) {
    const date = parseDateTime(value);
    if (!date) return '';
    const pad = (number) => String(number).padStart(2, '0');
    return `${pad(date.getDate())}/${pad(date.getMonth() + 1)}/${date.getFullYear()} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function formatDate(value) {
    const date = parseDateTime(value);
    if (!date) return '';
    const pad = (number) => String(number).padStart(2, '0');
    return `${pad(date.getDate())}/${pad(date.getMonth() + 1)}/${date.getFullYear()}`;
}

export function formatJobType(typeJob) {
    const jobTypes = {
        FULL_TIME: 'Toàn thời gian',
        PART_TIME: 'Bán thời gian',
        REMOTE: 'Làm việc từ xa',
        HYBRID: 'Kết hợp'
    };

    return jobTypes[String(typeJob || '').toUpperCase()] || 'Chưa xác định';
}
