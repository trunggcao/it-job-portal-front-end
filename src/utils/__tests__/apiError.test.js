import { describe, expect, it } from 'vitest';
import { getApiErrorMessage } from '../apiError';

describe('getApiErrorMessage', () => {
    it('returns fallback when error response has no message', () => {
        expect(getApiErrorMessage({}, 'Có lỗi xảy ra')).toBe('Có lỗi xảy ra');
    });

    it('returns server message and formatted field errors', () => {
        const error = {
            response: {
                data: {
                    message: 'Dữ liệu không hợp lệ',
                    fieldErrors: {
                        email: 'Email không đúng định dạng',
                        password: 'Ít nhất 6 ký tự',
                    },
                },
            },
        };

        expect(getApiErrorMessage(error, 'Fallback')).toBe(
            'Dữ liệu không hợp lệ — email: Email không đúng định dạng; password: Ít nhất 6 ký tự'
        );
    });

    it('includes point balance details when error is INSUFFICIENT_POINTS', () => {
        const error = {
            response: {
                data: {
                    error: 'INSUFFICIENT_POINTS',
                    message: 'Không đủ điểm',
                    currentPoints: 5,
                    requiredPoints: 15,
                },
            },
        };

        const result = getApiErrorMessage(error, 'Fallback');
        expect(result).toContain('Không đủ điểm');
        expect(result).toContain('Số điểm hiện có: 5');
        expect(result).toContain('Số điểm cần: 15');
    });
});
