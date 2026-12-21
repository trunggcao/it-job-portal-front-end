import { describe, expect, it } from 'vitest';
import { getPageData } from '../pagination';

describe('getPageData', () => {
    it('extracts array responses', () => {
        expect(getPageData({ data: [{ id: 1 }, { id: 2 }] })).toEqual({
            content: [{ id: 1 }, { id: 2 }],
            totalPages: 1,
            totalElements: 2,
        });
    });

    it('extracts Spring Page objects', () => {
        expect(
            getPageData({
                data: {
                    content: [{ id: 1 }],
                    totalPages: 5,
                    totalElements: 42,
                },
            })
        ).toEqual({
            content: [{ id: 1 }],
            totalPages: 5,
            totalElements: 42,
        });
    });

    it('extracts nested data.content wrappers', () => {
        expect(
            getPageData({
                data: {
                    data: {
                        content: [],
                        totalPages: 0,
                        totalElements: 0,
                    },
                },
            })
        ).toEqual({
            content: [],
            totalPages: 0,
            totalElements: 0,
        });
    });

    it('throws when pagination data is invalid', () => {
        expect(() => getPageData({ data: { invalid: true } })).toThrow('Dữ liệu phân trang không hợp lệ.');
    });
});
