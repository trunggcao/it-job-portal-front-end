import { describe, expect, it } from 'vitest';
import { formatDate, formatDateTime, formatJobType, parseDateTime } from '../dateTime';

describe('dateTime utils', () => {
    it('parses ISO string, space-separated string, and Jackson array', () => {
        const fromIso = parseDateTime('2026-11-26T09:05:00');
        expect(fromIso).toBeInstanceOf(Date);
        expect(fromIso.getFullYear()).toBe(2026);
        expect(fromIso.getMonth()).toBe(10);
        expect(fromIso.getDate()).toBe(26);

        const fromSpace = parseDateTime('2026-11-26 09:05:00');
        expect(fromSpace).toBeInstanceOf(Date);
        expect(fromSpace.getHours()).toBe(9);
        expect(fromSpace.getMinutes()).toBe(5);

        const fromArray = parseDateTime([2026, 11, 26, 14, 30, 0]);
        expect(fromArray).toBeInstanceOf(Date);
        expect(fromArray.getHours()).toBe(14);
        expect(fromArray.getMinutes()).toBe(30);
    });

    it('returns null or empty string for invalid or missing date inputs', () => {
        expect(parseDateTime(null)).toBeNull();
        expect(parseDateTime('not-a-date')).toBeNull();
        expect(formatDateTime(null)).toBe('');
        expect(formatDate(undefined)).toBe('');
    });

    it('formats date and datetime in dd/MM/yyyy format', () => {
        expect(formatDate([2026, 3, 5])).toBe('05/03/2026');
        expect(formatDateTime([2026, 3, 5, 8, 7])).toBe('05/03/2026 08:07');
    });

    it('formats job types in Vietnamese with fallback', () => {
        expect(formatJobType('FULL_TIME')).toBe('Toàn thời gian');
        expect(formatJobType('part_time')).toBe('Bán thời gian');
        expect(formatJobType('REMOTE')).toBe('Làm việc từ xa');
        expect(formatJobType('HYBRID')).toBe('Kết hợp');
        expect(formatJobType('UNKNOWN')).toBe('Chưa xác định');
    });
});
