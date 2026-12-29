import axiosClient from "./axiosClient";

const apiService = {

    // job api
    getAllJobs: (params) => {
        return axiosClient.get('/jobs', { params });
    },
    searchJobs: (params) => {
        return axiosClient.get('/jobs/search', { params });
    },
    getJobById: (jobId) => {
        return axiosClient.get(`/jobs/${jobId}`);
    },
    getJobsByCompanyId: (companyId) => {
        return axiosClient.get(`/jobs/companies/${companyId}`);
    },


    createJob: (jobDTO) => {
        return axiosClient.post('/jobs', jobDTO);
    },
    updateJob: (jobId, jobDTO) => {
        return axiosClient.put(`/jobs/${jobId}`, jobDTO);
    },
    closeJob: (jobId) => {
        return axiosClient.put(`/jobs/${jobId}/close`);
    },
    calculateJobPoints: (startDate, endDate) => {
        return axiosClient.get('/jobs/calculate-points', {
            params: { startDate, endDate }
        });
    },

    // companies api

    createCompany: (companyDTO) => {
        const config = companyDTO instanceof FormData
            ? { headers: { 'Content-Type': 'multipart/form-data' } }
            : undefined;
        return axiosClient.post('/companies', companyDTO, config);
    },
    getAllCompanies: (params = {}) => {
        const keyword = params.keyword?.trim();
        const endpoint = keyword ? '/companies/search' : '/companies';
        const requestParams = { ...params };
        delete requestParams.keyword;

        return axiosClient.get(endpoint, {
            params: {
                ...requestParams,
                ...(keyword ? { keyword } : {})
            }
        });
    },
    getCompanyById: (id) => {
        return axiosClient.get(`/companies/${id}`);
    },
    register: (userDTO) => {

        return axiosClient.post('/register', userDTO);
    },
    activateAccount: (token) => {
        return axiosClient.get('/activate', { params: { token } });
    },
    login: (authDTO) => {
        return axiosClient.post('/login', authDTO);
    },
    applyJob: (jobId, resumeData) => {
        const config = resumeData instanceof FormData
            ? { headers: { 'Content-Type': 'multipart/form-data' } }
            : undefined;
        return axiosClient.post(`/candidate/resumes/apply/jobs/${jobId}`, resumeData, config);
    },
    getMyProfile: () => {
        return axiosClient.get('/me');
    },
    getMyAppliedJobs: (params = {}) => {
        return axiosClient.get('/candidate/resumes/my-apply', { params });
    },
    withdrawResume: (resumeId) => {
        return axiosClient.put(`/candidate/resumes/${resumeId}/withdraw`);
    },

    // REcruiter API
    getEmployerJobs: () => {
        return axiosClient.get('/jobs/employer/my-jobs');
    },
    sendCandidateContact: (contactDTO) => {
        return axiosClient.post('/contacts', contactDTO);
    },
    getSentCandidateContacts: (params = {}) => {
        return axiosClient.get('/contacts/sent', { params });
    },
    getReceivedCandidateContacts: (params = {}) => {
        return axiosClient.get('/contacts/received', { params });
    },
    getResumesByJobId: (jobId, params = {}) => {
        return axiosClient.get(`/recruiter/resumes/jobs/${jobId}`, { params });
    },
    downloadResume: (resumeId) => {
        return axiosClient.get(`/recruiter/resumes/${resumeId}/download`, {
            responseType: 'blob',
        });
    },
    updateResumeStatus: (resumeId, status) => {
        return axiosClient.put(`/recruiter/resumes/${resumeId}/status`, null, {
            params: { status },
        });
    },

    //skill API

    getAllSkills: () => {
        return axiosClient.get('/skills');
    },
    searchSkills: (keyword) => {
        return axiosClient.get(`/skills/search?keyword=${keyword}`);
    },

    createSkill: (skillDTO) => {
        return axiosClient.post('/skills', skillDTO);
    },

    updateSkill: (id, skillDTO) => {
        return axiosClient.put(`/skills/${id}`, skillDTO);
    },

    // Company verification API
    getHistoryVerification: (id) => {
        return axiosClient.get(`/verifications/employer/history/${id}`);
    },
    createVerificationRequest: (verificationDTO, files = null) => {
        if (!files || files.length === 0) {
            return axiosClient.post('/verifications/employer', verificationDTO);
        }

        const formData = new FormData();
        formData.append('companyId', String(verificationDTO.companyId));
        formData.append('employerId', String(verificationDTO.employerId || ''));
        formData.append('taxCode', verificationDTO.taxCode);
        files.forEach((file) => formData.append('files', file));

        return axiosClient.post('/verifications/employer', formData, {
            headers: { 'Content-Type': 'multipart/form-data' }
        });
    },
    getAllVerificationRequests: (params = {}) => {
        return axiosClient.get('/verifications/admin', { params });
    },
    getVerificationRequestById: (id) => {
        return axiosClient.get(`/verifications/${id}`);
    },
    approveVerificationRequest: (id) => {
        return axiosClient.put(`/verifications/admin/approve-verification/${id}`);
    },
    rejectVerificationRequest: (id, rejectData) => {
        return axiosClient.put(`/verifications/admin/reject-verification/${id}`, rejectData);
    },

    // ADMIN API
    getAllUsers: (params = {}) => {
        return axiosClient.get('/admin/users', { params });
    },
    // Admin Job API
    adminGetPendingJobs: (params = {}) => {
        return axiosClient.get('/admin/jobs/pending', { params });
    },
    adminGetJobs: (params = {}) => {
        return axiosClient.get('/admin/jobs', { params });
    },
    adminApproveJob: (id) => {
        return axiosClient.put(`/admin/jobs/${id}/approve`);
    },
    adminRejectJob: (id, rejectData = {}) => {
        return axiosClient.put(`/admin/jobs/${id}/reject`, rejectData);
    },
    getUserById: (id) => {
        return axiosClient.get(`/users/${id}`);
    },
    updateUser: (id, userDTO) => {
        return axiosClient.put(`/users/${id}`, userDTO);
    },


    // Profile Candidate API
    getCandidateProfile: (id) => {
        return axiosClient.get(`/candidate/profiles/${id}`);
    },
    createOrSaveCandidateProfile: (id, profileDTO) => {
        return axiosClient.post(`/candidate/profiles/save/${id}`, profileDTO);
    },

    // Project Candidate API
    getCandidateProjectsByUserId: (id) => {
        return axiosClient.get(`/candidate/projects/user/${id}`);
    },
    createCandidateProject: (id, projectDTO) => {
        return axiosClient.post(`/candidate/projects/add/${id}`, projectDTO);
    },
    updateCandidateProject: (projectId, projectDTO) => {
        return axiosClient.put(`/candidate/projects/update/${projectId}`, projectDTO);
    },
    deleteCandidateProject: (projectId) => {
        return axiosClient.delete(`/candidate/projects/delete/${projectId}`);
    },

    // Find Candidate API (employer)
    findCandidates: (params) => {
        return axiosClient.get('/candidate/profiles/search', { params });
    },
    getCandidateProfileDetail: (profileId, employerId) => {
        return axiosClient.get(`/candidate/profiles/details/${profileId}`, {
            params: {
                employerId: employerId
            }
        });
    },
    getCandidateProjectsByProfileId: (id) => {
        return axiosClient.get(`/candidate/projects/details/${id}`);
    },
    // unlock profile by emloyer
    unlockCandidateProfile: (profileId, employerId) => {
        return axiosClient.post('/candidate/profiles/unlock', null, {
            params: {
                profileId: profileId,
                employerId: employerId
            }
        });
    },

    // blog
    getPublishedBlogs: (params) => {
        return axiosClient.get('/blogs', { params });
    },
    getBlogDetail: (id) => {
        return axiosClient.get(`/blogs/${id}`);
    },
    getBlogsByCategory: (categoryId, params) => {
        return axiosClient.get(`/blogs/category/${categoryId}`, { params });
    },
    searchBlogs: (keyword, params = {}) => {
        return axiosClient.get('/blogs/search', { params: { ...params, keyword } });
    },
    searchBlogsByCategory: (categoryId, keyword, params = {}) => {
        return axiosClient.get(`/blogs/category/${categoryId}/search`, { params: { ...params, keyword } });
    },

    // admin blog
    adminGetAllBlogs: (params) => axiosClient.get('/blogs/admin', { params }),
    adminGetBlogsByCategory: (categoryId, params) => axiosClient.get(`/blogs/admin/category/${categoryId}`, { params }),
    adminGetBlogDetail: (id) => axiosClient.get(`/blogs/admin/${id}`),
    adminCreateBlog: (data) => axiosClient.post('/blogs/admin', data),
    adminUpdateBlog: (id, data) => axiosClient.put(`/blogs/admin/${id}`, data),
    adminDeleteBlog: (id) => axiosClient.delete(`/blogs/admin/${id}`),
    adminPublishBlog: (id, isPublished) => axiosClient.post(`/blogs/admin/${id}/publish?published=${isPublished}`),
    getBlogCategories: () => axiosClient.get('/blogs/categories'),

    // payment API
    createCheckoutSession: (stripeRequest) => {
        return axiosClient.post('/checkout', stripeRequest);
    },
    getCheckoutStatus: (sessionId) => {
        return axiosClient.get('/checkout/status', {
            params: { sessionId }
        });
    },
    getPackages: () => {
        return axiosClient.get('/packages');
    },

    // ADMIN payment packages API
    getAllPackages: () => {
        return axiosClient.get('/admin/packages');
    },
    createPackage: (packageDTO) => {
        return axiosClient.post('/admin/packages', packageDTO);
    },
    updatePackage: (id, isActive) => {
        return axiosClient.patch(`/admin/packages/${id}`, { isActive });
    },
    // ADMIN payment transactions API
    getAllTransactions: (params) => {
        return axiosClient.get('/admin/transactions', { params });
    },

    // Notification API
    getNotifications: () => {
        return axiosClient.get('/notifications');
    },
    getUnreadNotificationCount: () => {
        return axiosClient.get('/notifications/unread-count');
    },
    markNotificationAsRead: (id) => {
        return axiosClient.patch(`/notifications/${id}/read`);
    },
    markAllNotificationsAsRead: () => {
        return axiosClient.patch('/notifications/read-all');
    }


};

export default apiService;