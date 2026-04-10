import toast from 'react-hot-toast';
import React from 'react';

/**
 * Modern Toast Notifications Utility
 * Uses react-hot-toast and Tailwind CSS
 */

const toastConfig = {
  style: {
    borderRadius: '12px',
    background: '#1e293b', // slate-800
    color: '#fff',
    fontFamily: 'Inter, sans-serif',
    fontSize: '14px',
    padding: '12px 24px',
    boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
  },
  success: {
    iconTheme: {
      primary: '#10b981', // green-500
      secondary: '#fff',
    },
  },
  error: {
    iconTheme: {
      primary: '#ef4444', // red-500
      secondary: '#fff',
    },
  },
};

export const toastSuccess = (message) => toast.success(message, toastConfig);

export const toastError = (message) => toast.error(message, toastConfig);

export const toastInfo = (message) => toast(message, {
  ...toastConfig,
  icon: 'ℹ️',
});

export const toastLoading = (message) => toast.loading(message, toastConfig);

/**
 * Modern Confirm Dialog using Toast
 * @param {string} title 
 * @param {string} message 
 * @param {function} onConfirm 
 * @param {function} onCancel 
 */
export const confirmToast = (title, message, onConfirm, onCancel) => {
  toast((t) => (
    <div className="flex flex-col space-y-4 font-inter min-w-[250px]">
      <div>
        <h3 className="font-bold text-slate-100 text-lg">{title}</h3>
        <p className="text-slate-400 text-sm">{message}</p>
      </div>
      <div className="flex justify-end space-x-3">
        <button
          onClick={() => {
            if (onCancel) onCancel();
            toast.dismiss(t.id);
          }}
          className="px-4 py-2 text-xs font-bold text-slate-400 hover:text-slate-200 uppercase tracking-widest transition-colors"
        >
          Hủy bỏ
        </button>
        <button
          onClick={async () => {
            toast.dismiss(t.id);
            if (onConfirm) await onConfirm();
          }}
          className="px-5 py-2 text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white rounded-xl uppercase tracking-widest transition-all"
        >
          Xác nhận
        </button>
      </div>
    </div>
  ), {
    duration: Infinity,
    style: {
      ...toastConfig.style,
      padding: '20px',
      maxWidth: '400px',
    },
  });
};

export default {
  success: toastSuccess,
  error: toastError,
  info: toastInfo,
  loading: toastLoading,
  confirm: confirmToast,
};
