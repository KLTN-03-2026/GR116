import React from 'react';

const PolicyLayout = ({ title, lastUpdated, children }) => {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 pt-24 pb-20 transition-colors duration-300">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
          {/* Header */}
          <div className="bg-slate-900 dark:bg-blue-600 p-8 md:p-12 text-center">
            <h1 className="text-3xl md:text-4xl font-black text-white tracking-tight mb-4">
              {title}
            </h1>
            <p className="text-slate-400 dark:text-blue-100/70 text-sm font-medium">
              Cập nhật lần cuối: {lastUpdated}
            </p>
          </div>

          {/* Content */}
          <div className="p-8 md:p-12 prose prose-slate dark:prose-invert max-w-none">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PolicyLayout;
