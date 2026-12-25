import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import apiService from '../service/apiService';
import { getPageData } from '../utils/pagination';
import { formatDateTime, formatJobType } from '../utils/dateTime';
import './HomePage.css';

function HomePage() {
    const navigate = useNavigate();
    const [keyword, setKeyword] = useState('');
    const [location, setLocation] = useState('');
    const [jobs, setJobs] = useState([]);
    const [companies, setCompanies] = useState([]);
    const [blogs, setBlogs] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let active = true;

        const loadHomeData = async () => {
            try {
                setLoading(true);
                const [jobsResponse, companiesResponse, blogsResponse] = await Promise.all([
                    apiService.searchJobs({ page: 0, size: 6 }),
                    apiService.getAllCompanies({ page: 0, size: 6 }),
                    apiService.getPublishedBlogs({ page: 0, size: 3 })
                ]);

                if (!active) return;

                setJobs(getPageData(jobsResponse).content);
                setCompanies(getPageData(companiesResponse).content);
                setBlogs(getPageData(blogsResponse).content);
            } catch (error) {
                console.error('Không thể tải dữ liệu trang chủ:', error);
                if (active) {
                    setJobs([]);
                    setCompanies([]);
                    setBlogs([]);
                }
            } finally {
                if (active) setLoading(false);
            }
        };

        loadHomeData();
        return () => {
            active = false;
        };
    }, []);

    const handleSearch = (event) => {
        event.preventDefault();
        const params = new URLSearchParams();
        if (keyword.trim()) params.set('name', keyword.trim());
        if (location) params.set('location', location);
        navigate(`/jobs${params.toString() ? `?${params.toString()}` : ''}`);
    };

    return (
        <div className="home-page">
            <section className="home-hero">
                <div className="container">
                    <div className="row align-items-center g-4">
                        <div className="col-lg-7">
                            <span className="home-kicker">
                                <i className="bi bi-stars me-2"></i>Cơ hội nghề nghiệp IT hàng đầu
                            </span>
                            <h1>Tìm cơ hội công việc IT dành cho các bạn <span>Sinh viên</span></h1>
                            <p>
                                Kết nối với các công ty công nghệ chất lượng và khám phá cơ hội phát triển sự nghiệp.
                            </p>
                        </div>
                        <div className="col-lg-5 d-none d-lg-block">
                            <div className="hero-visual">
                                <div className="hero-code-card">
                                    <div className="hero-code-header">
                                        <span></span><span></span><span></span>
                                    </div>
                                    <div className="hero-code-lines">
                                        <i></i><i></i><i></i><i></i>
                                    </div>
                                </div>
                                <div className="hero-stat-card hero-stat-top">
                                    <strong>{jobs.length || 0}+</strong>
                                    <span>Việc làm mới</span>
                                </div>
                                <div className="hero-stat-card hero-stat-bottom">
                                    <strong>{companies.length || 0}+</strong>
                                    <span>Công ty công nghệ</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    <form className="home-search" onSubmit={handleSearch}>
                        <div className="home-search-field">
                            <i className="bi bi-search"></i>
                            <input
                                type="text"
                                value={keyword}
                                onChange={(event) => setKeyword(event.target.value)}
                                placeholder="Vị trí, công ty hoặc kỹ năng..."
                            />
                        </div>
                        <div className="home-search-field home-search-location">
                            <i className="bi bi-geo-alt"></i>
                            <select
                                value={location}
                                onChange={(event) => setLocation(event.target.value)}
                                aria-label="Địa điểm"
                            >
                                <option value="">Tất cả địa điểm</option>
                                <option value="Hồ Chí Minh">Hồ Chí Minh</option>
                                <option value="Hà Nội">Hà Nội</option>
                                <option value="Đà Nẵng">Đà Nẵng</option>
                            </select>
                        </div>
                        <button type="submit" className="btn btn-light home-search-button">
                            Tìm việc làm
                        </button>
                    </form>
                </div>
            </section>

            <main>
                <section className="home-section">
                    <div className="container">
                        <div className="home-section-heading">
                            <div>
                                <span className="home-section-kicker">Cơ hội dành cho bạn</span>
                                <h2>Việc làm mới</h2>
                            </div>
                            <Link to="/jobs" className="home-view-all">
                                Xem tất cả <i className="bi bi-arrow-right ms-1"></i>
                            </Link>
                        </div>

                        {loading ? (
                            <div className="text-center py-5">
                                <div className="spinner-border text-primary"></div>
                            </div>
                        ) : (
                            <div className="row g-3">
                                {jobs.map((job) => (
                                    <div className="col-lg-6" key={job.id}>
                                        <article className="home-job-card">
                                            <div className="home-job-logo">
                                                {job.companyLogoUrl ? (
                                                    <img src={job.companyLogoUrl} alt={job.companyName || 'Công ty'} />
                                                ) : (
                                                    (job.companyName || 'IT').substring(0, 2).toUpperCase()
                                                )}
                                            </div>
                                            <div className="home-job-content">
                                                <h3>
                                                    <Link to={`/jobs/${job.id}`}>{job.name}</Link>
                                                </h3>
                                                <p className="home-job-company">{job.companyName || 'Công ty công nghệ'}</p>
                                                <div className="home-job-meta">
                                                    <span><i className="bi bi-geo-alt"></i>{job.location || 'Chưa cập nhật'}</span>
                                                    <span><i className="bi bi-briefcase"></i>{formatJobType(job.typeJob)}</span>
                                                </div>
                                                <div className="home-job-skills">
                                                    {(job.skills || []).slice(0, 3).map((skill, index) => (
                                                        <span key={skill.id || skill.name || index}>{skill.name || skill}</span>
                                                    ))}
                                                </div>
                                            </div>
                                            <div className="home-job-side">
                                                <strong>
                                                    {typeof job.salary === 'number' && job.salary > 0
                                                        ? `${job.salary.toLocaleString('vi-VN')} đ`
                                                        : 'Thỏa thuận'}
                                                </strong>
                                                <small>{formatDateTime(job.createdAt)}</small>
                                            </div>
                                        </article>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </section>

                <section className="home-section home-section-soft">
                    <div className="container">
                        <div className="home-section-heading">
                            <div>
                                <span className="home-section-kicker">Doanh nghiệp tiêu biểu</span>
                                <h2>Công ty công nghệ hàng đầu</h2>
                            </div>
                            <Link to="/companies" className="home-view-all">
                                Khám phá công ty <i className="bi bi-arrow-right ms-1"></i>
                            </Link>
                        </div>

                        <div className="row g-3">
                            {companies.map((company) => (
                                <div className="col-sm-6 col-lg-4" key={company.id}>
                                    <Link className="home-company-card" to={`/companies/${company.id}`}>
                                        <div className="home-company-logo">
                                            {company.logoUrl ? (
                                                <img src={company.logoUrl} alt={company.companyName || 'Công ty'} />
                                            ) : (
                                                (company.companyName || 'IT').substring(0, 2).toUpperCase()
                                            )}
                                        </div>
                                        <div>
                                            <h3>{company.companyName || 'Công ty công nghệ'}</h3>
                                            <p><i className="bi bi-geo-alt me-1"></i>{company.address || 'Chưa cập nhật địa chỉ'}</p>
                                            <span>{company.activeJobCount ?? 0} việc làm đang tuyển</span>
                                        </div>
                                    </Link>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                {blogs.length > 0 && (
                    <section className="home-section">
                        <div className="container">
                            <div className="home-section-heading">
                                <div>
                                    <span className="home-section-kicker">Kiến thức & xu hướng</span>
                                    <h2>Tin tức IT</h2>
                                </div>
                                <Link to="/blogs" className="home-view-all">
                                    Xem tất cả <i className="bi bi-arrow-right ms-1"></i>
                                </Link>
                            </div>

                            <div className="row g-3">
                                {blogs.map((blog) => {
                                    const blogImageUrl = blog.image || blog.imageUrl || blog.thumbnailUrl;
                                    const hasValidImage = typeof blogImageUrl === 'string' && (blogImageUrl.startsWith('http://') || blogImageUrl.startsWith('https://'));

                                    return (
                                        <div className="col-md-4" key={blog.id}>
                                            <article className="home-blog-card">
                                                <div className="home-blog-image">
                                                    {hasValidImage ? (
                                                        <img
                                                            src={blogImageUrl}
                                                            alt={blog.title}
                                                        />
                                                    ) : (
                                                        <i className="bi bi-newspaper"></i>
                                                    )}
                                                </div>
                                                <div className="home-blog-content">
                                                    <small>{formatDateTime(blog.time)}</small>
                                                    <h3>
                                                        <Link to={`/blogs/${blog.id}`}>{blog.title}</Link>
                                                    </h3>
                                                    <p>{blog.summary || blog.content || 'Khám phá nội dung mới nhất trong lĩnh vực công nghệ.'}</p>
                                                </div>
                                            </article>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </section>
                )}
            </main>
        </div>
    );
}

export default HomePage;
