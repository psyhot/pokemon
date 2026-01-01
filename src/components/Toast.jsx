import React, { createContext, useContext, useState, useCallback } from 'react';

const ToastContext = createContext(null);

export const ToastProvider = ({ children }) => {
    const [toast, setToast] = useState(null);

    const showToast = useCallback((message, duration = 3000) => {
        setToast({ message, id: Date.now() });
        setTimeout(() => {
            setToast(null);
        }, duration);
    }, []);

    return (
        <ToastContext.Provider value={{ showToast }}>
            {children}
            {toast && (
                <div className="fixed top-24 left-1/2 transform -translate-x-1/2 z-50 animate-[bounce-slight_0.5s_ease-out]">
                    <div className="bg-white/90 backdrop-blur-md border-2 border-blue-400 text-blue-900 px-6 py-3 rounded-full shadow-2xl flex items-center gap-3">
                        <span className="text-2xl">💬</span>
                        <span className="font-jua text-lg">{toast.message}</span>
                    </div>
                </div>
            )}
        </ToastContext.Provider>
    );
};

export const useToast = () => {
    const context = useContext(ToastContext);
    if (!context) {
        throw new Error('useToast must be used within a ToastProvider');
    }
    return context;
};
