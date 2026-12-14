function Pagination({ currentPage, totalPages, onPageChange, loading = false }) {
    if (totalPages <= 1) return null;

    const startPage = Math.max(0, Math.min(currentPage - 2, totalPages - 5));
    const endPage = Math.min(totalPages, startPage + 5);
    const pages = Array.from({ length: endPage - startPage }, (_, index) => startPage + index);

    return (
        <nav aria-label="Điều hướng phân trang" className="mt-4">
            <ul className="pagination justify-content-center mb-0">
                <li className={`page-item ${currentPage === 0 || loading ? 'disabled' : ''}`}>
                    <button
                        type="button"
                        className="page-link"
                        aria-label="Trang trước"
                        disabled={currentPage === 0 || loading}
                        onClick={() => onPageChange(currentPage - 1)}
                    >
                        <i className="bi bi-chevron-left"></i>
                    </button>
                </li>
                {pages.map((page) => (
                    <li className={`page-item ${currentPage === page ? 'active' : ''}`} key={page}>
                        <button
                            type="button"
                            className="page-link"
                            aria-current={currentPage === page ? 'page' : undefined}
                            disabled={loading}
                            onClick={() => onPageChange(page)}
                        >
                            {page + 1}
                        </button>
                    </li>
                ))}
                <li className={`page-item ${currentPage >= totalPages - 1 || loading ? 'disabled' : ''}`}>
                    <button
                        type="button"
                        className="page-link"
                        aria-label="Trang sau"
                        disabled={currentPage >= totalPages - 1 || loading}
                        onClick={() => onPageChange(currentPage + 1)}
                    >
                        <i className="bi bi-chevron-right"></i>
                    </button>
                </li>
            </ul>
        </nav>
    );
}

export default Pagination;
