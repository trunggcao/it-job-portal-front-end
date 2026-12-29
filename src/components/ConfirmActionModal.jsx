/** Reusable confirmation modal for destructive or irreversible user actions. */
function ConfirmActionModal({
    show,
    title,
    message,
    confirmText = 'Xác nhận',
    confirmButtonClass = 'btn-danger',
    iconClass = 'bi-exclamation-triangle-fill text-danger',
    loading = false,
    zIndex = 1055,
    onClose,
    onConfirm
}) {
    if (!show) return null;

    return (
        <div
            className="modal fade show d-block"
            tabIndex="-1"
            role="dialog"
            aria-modal="true"
            style={{ backgroundColor: 'rgba(0, 0, 0, 0.55)', zIndex }}
            onClick={() => { if (!loading) onClose(); }}
        >
            <div className="modal-dialog modal-dialog-centered" onClick={(e) => e.stopPropagation()}>
                <div className="modal-content border-0 shadow-lg">
                    <div className="modal-header border-bottom-0 pb-0">
                        <h5 className="modal-title fw-bold text-dark">
                            <i className={`bi ${iconClass} me-2`}></i>
                            {title}
                        </h5>
                        <button
                            type="button"
                            className="btn-close"
                            aria-label="Đóng"
                            disabled={loading}
                            onClick={onClose}
                        />
                    </div>
                    <div className="modal-body py-3 text-secondary">
                        {message}
                    </div>
                    <div className="modal-footer border-top-0 pt-0">
                        <button
                            type="button"
                            className="btn btn-sm btn-outline-secondary px-3"
                            disabled={loading}
                            onClick={onClose}
                        >
                            Hủy bỏ
                        </button>
                        <button
                            type="button"
                            className={`btn btn-sm fw-semibold px-3 ${confirmButtonClass}`}
                            disabled={loading}
                            onClick={onConfirm}
                        >
                            {loading ? 'Đang xử lý...' : confirmText}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default ConfirmActionModal;
