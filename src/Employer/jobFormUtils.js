export function toggleSkillSelection(selectedSkills, skill) {
    const isChecked = selectedSkills.some((item) => item.id === skill.id);
    if (isChecked) {
        return selectedSkills.filter((item) => item.id !== skill.id);
    }
    return [...selectedSkills, { id: skill.id, name: skill.name }];
}

export function updateOtherSkillAt(otherSkills, index, value) {
    return otherSkills.map((skill, skillIndex) => (skillIndex === index ? value : skill));
}

export function removeOtherSkillAt(otherSkills, index) {
    return otherSkills.filter((_, skillIndex) => skillIndex !== index);
}

export function validateJobForm(formData, minStartDate) {
    if (
        !formData.name.trim() ||
        formData.name.length > 200 ||
        !formData.location.trim() ||
        formData.location.length > 255 ||
        !formData.description.trim() ||
        !formData.requirement.trim()
    ) {
        return { valid: false, error: 'Vui lòng nhập đầy đủ thông tin hợp lệ cho vị trí tuyển dụng.' };
    }

    if (formData.selectedSkills.length === 0) {
        return { valid: false, error: ' Vui lòng chọn ít nhất một kỹ năng yêu cầu!' };
    }

    const rawSalary = String(formData.salary ?? '').trim();
    const salary = rawSalary === '' ? null : Number(rawSalary);
    if (
        (salary !== null && (!Number.isFinite(salary) || salary < 0)) ||
        !minStartDate ||
        !formData.endDate ||
        formData.endDate < minStartDate
    ) {
        return {
            valid: false,
            error: 'Mức lương phải từ 0 trở lên và hạn cuối không được trước ngày bắt đầu.',
        };
    }

    const otherSkills = [...new Set(formData.otherSkills.map((skill) => skill.trim()).filter(Boolean))];
    return {
        valid: true,
        salary,
        otherSkills: otherSkills.length > 0 ? otherSkills : null,
    };
}

export function syncRemainingPoints(setUser, remainingPoints) {
    if (remainingPoints === undefined) return;
    setUser((prev) => {
        if (!prev) return prev;
        const updatedUser = { ...prev, points: remainingPoints };
        localStorage.setItem('user', JSON.stringify(updatedUser));
        return updatedUser;
    });
}
