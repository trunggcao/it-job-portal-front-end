function JobFormFields({
    formData,
    availableSkills,
    fetchingSkills = false,
    minEndDate,
    onInputChange,
    onToggleSkill,
    onOtherSkillChange,
    onAddOtherSkill,
    onRemoveOtherSkill,
}) {
    return (
        <>
            <div className="mb-3">
                <label className="form-label small fw-bold text-secondary">
                    Tên vị trí công việc <span className="text-danger">*</span>
                </label>
                <input
                    type="text"
                    name="name"
                    className="form-control py-2"
                    maxLength={200}
                    required
                    value={formData.name}
                    onChange={onInputChange}
                />
            </div>

            <div className="row g-3 mb-3">
                <div className="col-md-6">
                    <label className="form-label small fw-bold text-secondary">
                        Địa điểm làm việc <span className="text-danger">*</span>
                    </label>
                    <input
                        type="text"
                        name="location"
                        className="form-control py-2"
                        maxLength={255}
                        required
                        value={formData.location}
                        onChange={onInputChange}
                    />
                </div>
                <div className="col-md-6">
                    <label className="form-label small fw-bold text-secondary">
                        Cấp bậc công việc <span className="text-danger">*</span>
                    </label>
                    <select
                        name="level"
                        className="form-select py-2"
                        required
                        value={formData.level}
                        onChange={onInputChange}
                    >
                        <option value="INTERN">Intern</option>
                        <option value="FRESHER">Fresher</option>
                        <option value="JUNIOR">Junior</option>
                    </select>
                </div>
            </div>

            <div className="row g-3 mb-4">
                <div className="col-md-6">
                    <label className="form-label small fw-bold text-secondary">
                        Hình thức làm việc <span className="text-danger">*</span>
                    </label>
                    <select
                        name="typeJob"
                        className="form-select py-2"
                        required
                        value={formData.typeJob}
                        onChange={onInputChange}
                    >
                        <option value="FULL_TIME">Full-time</option>
                        <option value="PART_TIME">Part-time</option>
                        <option value="REMOTE">Remote</option>
                        <option value="HYBRID">Hybrid</option>
                    </select>
                </div>
                <div className="col-md-6">
                    <label className="form-label small fw-bold text-secondary">Mức lương (vnđ)</label>
                    <input
                        type="number"
                        name="salary"
                        className="form-control py-2"
                        min="0"
                        step="any"
                        value={formData.salary ?? ''}
                        onChange={onInputChange}
                        placeholder="Để trống nếu thỏa thuận"
                    />
                </div>
            </div>

            <div className="form-section mt-4 border-top pt-3">
                <div className="text-primary fw-bold mb-3" style={{ fontSize: '1.1rem' }}>
                    <i className="bi bi-tags-fill me-2"></i>2. Yêu cầu kỹ năng công nghệ
                    <span className="text-danger">*</span>
                </div>

                {fetchingSkills ? (
                    <div className="text-muted small py-2">
                        <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                        Đang tải danh sách kỹ năng từ dữ liệu...
                    </div>
                ) : (
                    <div className="card p-3 bg-light border-0 rounded-3">
                        <div className="row g-2">
                            {availableSkills.map((skill) => {
                                const isChecked = formData.selectedSkills.some((s) => s.id === skill.id);
                                return (
                                    <div key={skill.id} className="col-6 col-sm-4 col-md-3">
                                        <div
                                            className={`form-check p-2 rounded border bg-white d-flex align-items-center gap-2 ${isChecked ? 'border-primary shadow-sm' : ''}`}
                                            style={{ cursor: 'pointer' }}
                                        >
                                            <input
                                                className="form-check-input ms-1 mt-0"
                                                type="checkbox"
                                                id={`skill-${skill.id}`}
                                                checked={isChecked}
                                                onChange={() => onToggleSkill(skill)}
                                            />
                                            <label
                                                className="form-check-label text-dark small fw-medium text-truncate w-100"
                                                htmlFor={`skill-${skill.id}`}
                                                style={{ cursor: 'pointer' }}
                                            >
                                                {skill.name}
                                            </label>
                                        </div>
                                    </div>
                                );
                            })}
                            {availableSkills.length === 0 && (
                                <div className="text-center text-muted small py-2">
                                    Không tìm thấy dữ liệu kỹ năng nào.
                                </div>
                            )}
                        </div>
                    </div>
                )}

                <div className="form-text small text-muted mt-2">
                    Đã chọn:{' '}
                    <span className="fw-bold text-primary">
                        {formData.selectedSkills.map((s) => s.name).join(', ') || 'Chưa chọn kĩ năng nào'}
                    </span>
                </div>

                <div className="mt-3">
                    <label className="form-label small fw-bold text-secondary">
                        Kỹ năng khác (không bắt buộc)
                    </label>
                    {formData.otherSkills.map((skill, index) => (
                        <div className="input-group mb-2" key={`other-skill-${index}`}>
                            <input
                                type="text"
                                className="form-control"
                                maxLength={100}
                                value={skill}
                                onChange={(e) => onOtherSkillChange(index, e.target.value)}
                                placeholder="Ví dụ: Rust"
                            />
                            <button
                                type="button"
                                className="btn btn-outline-danger"
                                onClick={() => onRemoveOtherSkill(index)}
                                aria-label="Xóa kỹ năng"
                            >
                                <i className="bi bi-trash"></i>
                            </button>
                        </div>
                    ))}
                    <button type="button" className="btn btn-outline-primary btn-sm" onClick={onAddOtherSkill}>
                        <i className="bi bi-plus-lg me-1"></i>Thêm kỹ năng
                    </button>
                </div>
            </div>

            <div className="mb-3 mt-4">
                <label className="form-label small fw-bold text-secondary">
                    Mô tả công việc <span className="text-danger">*</span>
                </label>
                <textarea
                    name="description"
                    className="form-control"
                    rows="4"
                    required
                    value={formData.description}
                    onChange={onInputChange}
                    placeholder="Nhiệm vụ, công việc cần làm hàng ngày..."
                ></textarea>
            </div>

            <div className="mb-4">
                <label className="form-label small fw-bold text-secondary">
                    Yêu cầu ứng viên <span className="text-danger">*</span>
                </label>
                <textarea
                    name="requirement"
                    className="form-control"
                    rows="4"
                    required
                    value={formData.requirement}
                    onChange={onInputChange}
                    placeholder="Kinh nghiệm, học vấn, tư duy, công cụ cần thiết..."
                ></textarea>
            </div>

            <div className="mb-4 col-md-6">
                <label className="form-label small fw-bold text-secondary">
                    Hạn cuối tiếp nhận hồ sơ <span className="text-danger">*</span>
                </label>
                <input
                    type="date"
                    name="endDate"
                    className="form-control py-2"
                    min={minEndDate}
                    required
                    value={formData.endDate}
                    onChange={onInputChange}
                />
            </div>
        </>
    );
}

export default JobFormFields;
