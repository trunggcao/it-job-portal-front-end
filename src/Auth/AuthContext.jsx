import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import apiService from '../service/apiService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(() => Boolean(localStorage.getItem('token')));

    const fetchUserProfile = useCallback(async () => {
        try {
            setLoading(true);
            const res = await apiService.getMyProfile();
            setUser(res.data); // Lưu nguyên cục JSON profile vào state
        } catch (err) {
            console.error("Lỗi lấy thông tin profile:", err);
            setUser(null);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        // Tự động chạy khi f5 lại trang nếu có token
        const token = localStorage.getItem('token');
        if (!token) return undefined;

        let isActive = true;
        apiService.getMyProfile()
            .then((res) => {
                if (isActive) {
                    setUser(res.data);
                }
            })
            .catch((err) => {
                console.error("Lỗi lấy thông tin profile:", err);
                if (isActive) {
                    setUser(null);
                }
            })
            .finally(() => {
                if (isActive) {
                    setLoading(false);
                }
            });

        return () => {
            isActive = false;
        };
    }, []);

    return (
        <AuthContext.Provider value={{ user, loading, setUser, refreshProfile: fetchUserProfile }}>
            {children}
        </AuthContext.Provider>
    );
}

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => useContext(AuthContext);