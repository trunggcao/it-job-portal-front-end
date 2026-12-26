/** Modal for composing and sending a contact message to a candidate. */
function CandidateContactModal({
    candidate,
    fallbackProfileId,
    senderEmail,
    contactForm,
    sending,
    onChange,
    onClose,
    onSubmit
}) {
    if (!candidate) return null;

    const profileLabel = candidate.fullName || `#${candidate.profileId || fallbackProfileId}`;

    return (
        <div
            className="modal fade show d-block"
            tabIndex="-1"
            role="dialog"
            aria-modal="true"
            aria-labelledby="candidateContactTitle"
            style={{ backgroundColor: 'rgba(0, 0, 0, 0.5)' }}
            onClick={() => { if (!sending) onClose(); }}
        >
            <div className="modal-dialog modal-dialog-centered modal-lg" onClick={(e) => e.stopPropagation()}>
                <form className="modal-content border-0 shadow-lg" onSubmit={onSubmit}>
                    <div className="modal-header">
                        <h5 className="modal-title fw-bold" id="candidateContactTitle">
                            <i className="bi bi-send-fill text-primary me-2"></i>
                            Liên hệ ứng viên {profileLabel}
                        </h5>
                        <button
                            type="button"
                            className="btn-close"
                            aria-label="Đóng"
                            onClick={onClose}
                            disabled={sending}
                        />
                    </div>
                    <div className="modal-body">
                        <div className="row g-3">
                            <div className="col-12">
                                <label className="form-label small fw-bold text-secondary">Email liên hệ</label>
                                <input className="form-control" value={senderEmail || ''} readOnly />
                                <div className="form-text">Email này được tự động lấy từ tài khoản HR.</div>
                            </div>
                            <div className="col-12">
                                <label className="form-label small fw-bold text-secondary">
                                    Tiêu đề <span className="text-danger">*</span>
                                </label>
                                <input
                                    type="text"
                                    className="form-control"
                                    name="subject"
                                    maxLength={255}
                                    required
                                    value={contactForm.subject}
                                    onChange={onChange}
                                />
                            </div>
                            <div className="col-12">
                                <label className="form-label small fw-bold text-secondary">
                                    Nội dung lời nhắn <span className="text-danger">*</span>
                                </label>
                                <textarea
                                    className="form-control"
                                    name="message"
                                    rows={5}
                                    required
                                    value={contactForm.message}
                                    onChange={onChange}
                                />
                            </div>
                        </div>
                    </div>
                    <div className="modal-footer">
                        <button
                            type="button"
                            className="btn btn-outline-secondary"
                            onClick={onClose}
                            disabled={sending}
                        >
                            Hủy
                        </button>
                        <button type="submit" className="btn btn-primary fw-bold" disabled={sending}>
                            {sending ? (
                                <>
                                    <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                                    Đang gửi...
                                </>
                            ) : (
                                <>
                                    <i className="bi bi-send me-2"></i>Gửi liên hệ
                                </>
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

export default CandidateContactModal;
