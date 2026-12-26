/** Confirmation modal shown before spending 15 points to unlock candidate contact details. */
function UnlockProfileModal({
    show,
    candidateName,
    unlocking = false,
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
            aria-labelledby="unlockConfirmationTitle"
            style={{ backgroundColor: 'rgba(0, 0, 0, 0.5)' }}
            onClick={() => { if (!unlocking) onClose(); }}
        >
            <div className="modal-dialog modal-dialog-centered" onClick={(e) => e.stopPropagation()}>
                <div className="modal-content border-0 shadow-lg">
                    <div className="modal-header border-bottom-0 pb-0">
                        <h5 className="modal-title fw-bold text-dark" id="unlockConfirmationTitle">
                            Xác nhận mở khóa
                        </h5>
                        <button
                            type="button"
                            className="btn-close"
                            aria-label="Đóng"
                            disabled={unlocking}
                            onClick={onClose}
                        />
                    </div>
                    <div className="modal-body py-4">
                        Mở khóa thông tin liên hệ của{' '}
                        <strong>{candidateName || 'ứng viên này'}</strong> sẽ tốn 15 điểm.
                    </div>
                    <div className="modal-footer border-top-0 pt-0">
                        <button
                            type="button"
                            className="btn btn-outline-secondary px-4"
                            disabled={unlocking}
                            onClick={onClose}
                        >
                            Không
                        </button>
                        <button
                            type="button"
                            className="btn btn-primary px-4"
                            disabled={unlocking}
                            onClick={onConfirm}
                        >
                            Có
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default UnlockProfileModal;
