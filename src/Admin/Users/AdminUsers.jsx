import { useState, useEffect } from 'react';
import apiService from '../../service/apiService';
import { toast } from 'react-toastify';
import Pagination from '../../components/Pagination';
import { getPageData } from '../../utils/pagination';

const pageSize = 10;

function AdminUsers() {
    // === Các State Quản Lý Dữ Liệu ===
    const [usersList, setUsersList] = useState([]);
    const [loading, setLoading] = useState(false);
    const [searchKeyword, setSearchKeyword] = useState('');
    const [searchQuery, setSearchQuery] = useState('');
    const [currentPage, setCurrentPage] = useState(0);
    const [totalPages, setTotalPages] = useState(0);
    const [totalElements, setTotalElements] = useState(0);

    // === Hàm Tải & Tìm Kiếm Danh Sách Người Dùng ===
    useEffect(() => {
        let isCurrentRequest = true;
        const fetchUsers = async () => {
            try {
                setLoading(true);
                const response = await apiService.getAllUsers({
                    ...(searchQuery ? { keyword: searchQuery } : {}),
                    page: currentPage,
                    size: pageSize
                });
                const pageData = getPageData(response);
                if (isCurrentRequest) {
                    setUsersList(pageData.content);
                    setTotalPages(pageData.totalPages);
                    setTotalElements(pageData.totalElements);
                }
            } catch (error) {
                console.error("Lỗi khi tải danh sách người dùng:", error);
                const errorMsg = error.response?.data?.message || error.message || "Không thể kết nối dữ liệu người dùng!";
                if (isCurrentRequest) toast.error(errorMsg);
            } finally {
                if (isCurrentRequest) setLoading(false);
            }
        };

        fetchUsers();
        return () => {
            isCurrentRequest = false;
        };
    }, [currentPage, searchQuery]);

    // Xử lý khi Submit form Tìm kiếm
    const handleSearchSubmit = (e) => {
        e.preventDefault();
        setCurrentPage(0);
        setSearchQuery(searchKeyword.trim());
    };

    // gán màu sắc Badge dựa theo tên Role từ DB
    const getBadgeClass = (role) => {
        switch (role) {
            case 'ROLE_ADMIN':
                return 'bg-danger-subtle text-danger';
            case 'ROLE_EMPLOYER':
                return 'bg-success-subtle text-success';
            case 'ROLE_CANDIDATE':
            default:
                return 'bg-primary-subtle text-primary';
        }
    };

    const getRoleLabel = (role) => {
        switch (role) {
            case 'ROLE_ADMIN':
                return 'Quản trị viên';
            case 'ROLE_EMPLOYER':
                return 'Nhà tuyển dụng';
            case 'ROLE_CANDIDATE':
                return 'Ứng viên';
            default:
                return role || 'Không xác định';
        }
    };

    return (
        <div className="users-page-container">
            <style>{`
                .table-card {
                    border: none;
                    border-radius: 12px;
                    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.04);
                }

                .badge-role {
                    font-size: 0.75rem;
                    padding: 5px 10px;
                }

                .search-input-group {
                    max-width: 380px;
                }
            `}</style>

            {/* === BẢNG DANH SÁCH USER === */}
            <div className="card table-card p-4 bg-white">

                {/* Thanh Tiêu Đề & Bộ Điều Hướng Tìm Kiếm */}
                <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-4">
                    <h5 className="fw-bold text-dark mb-0">
                        <i className="bi bi-people-fill text-primary me-2"></i>Danh sách người dùng
                    </h5>

                    <div className="d-flex align-items-center gap-2 flex-grow-1 justify-content-md-end">
                        {/* Form Tìm Kiếm */}
                        <form onSubmit={handleSearchSubmit} className="search-input-group input-group input-group-sm w-100">
                            <input
                                type="text"
                                className="form-control px-3"
                                placeholder="Tìm theo tên hoặc email..."
                                value={searchKeyword}
                                onChange={(e) => setSearchKeyword(e.target.value)}
                                style={{ borderRadius: '6px 0 0 6px' }}
                            />
                            <button className="btn btn-primary px-3" type="submit" disabled={loading}>
                                {loading ? (
                                    <span className="spinner-border spinner-border-sm" role="status"></span>
                                ) : (
                                    <><i className="bi bi-search me-1"></i> Tìm</>
                                )}
                            </button>
                        </form>

                        <button
                            className="btn btn-primary btn-sm fw-semibold px-3 text-nowrap"
                            style={{ height: '31px', borderRadius: '6px' }}
                            onClick={() => alert('Chức năng thêm người dùng')}
                        >
                            <i className="bi bi-plus-lg me-1"></i>Thêm User
                        </button>
                    </div>
                </div>

                {/* Bảng Dữ Liệu */}
                <div className="table-responsive">
                    <table className="table table-hover align-middle border-light">
                        <thead className="table-light small text-secondary">
                            <tr>
                                <th style={{ width: '80px' }}>ID</th>
                                <th>Họ tên</th>
                                <th>Email</th>
                                <th>Vai trò (Role)</th>
                                <th style={{ width: '160px' }}>Trạng thái</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr>
                                    <td colSpan="5" className="text-center py-4 text-secondary">
                                        <div className="spinner-border spinner-border-sm text-primary me-2"></div>
                                        Đang tải dữ liệu người dùng...
                                    </td>
                                </tr>
                            ) : usersList.length === 0 ? (
                                <tr>
                                    <td colSpan="5" className="text-center py-4 text-muted">
                                        Không tìm thấy thành viên nào phù hợp với từ khóa.
                                    </td>
                                </tr>
                            ) : (
                                usersList.map((user) => (
                                    <tr key={user.id}>
                                        <td className="text-secondary">#{user.id}</td>
                                        <td className="fw-bold text-dark">{user.fullName || user.name}</td>
                                        <td>{user.email}</td>
                                        <td>
                                            <span className={`badge ${getBadgeClass(user.role)} badge-role`}>
                                                {getRoleLabel(user.role)}
                                            </span>
                                        </td>

                                        <td>
                                            <span className={`badge rounded-pill px-2.5 py-1.5 ${user.isActive ? 'bg-success-subtle text-success' : 'bg-danger-subtle text-danger'}`}>
                                                {user.isActive ? 'Hoạt động' : 'Đang khóa'}
                                            </span>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
                <div className="d-flex justify-content-between align-items-center mt-3 small text-secondary">
                    <span>Hiển thị {usersList.length} / {totalElements} người dùng</span>
                </div>
                <Pagination
                    currentPage={currentPage}
                    totalPages={totalPages}
                    loading={loading}
                    onPageChange={setCurrentPage}
                />
            </div>
        </div>
    );
}

export default AdminUsers;