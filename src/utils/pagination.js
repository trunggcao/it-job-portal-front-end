export function getPageData(response) {
    let page = response?.data ?? response;

    if (page && !Array.isArray(page) && !Array.isArray(page.content) && page.data !== undefined) {
        page = page.data;
    }

    const content = Array.isArray(page) ? page : page?.content;
    if (!Array.isArray(content)) {
        throw new Error('Dữ liệu phân trang không hợp lệ.');
    }

    return {
        content,
        totalPages: Number.isFinite(page?.totalPages) ? page.totalPages : (content.length > 0 ? 1 : 0),
        totalElements: Number.isFinite(page?.totalElements) ? page.totalElements : content.length
    };
}
