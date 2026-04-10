import React from 'react';
import Navbar from './Navbar';
import Footer from './Footer';
import { Outlet } from 'react-router-dom';

const Layout = () => {
  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-[#001e00] transition-colors duration-300">
      <Navbar />
      <main className="flex-grow max-w-[1024px] mx-auto w-full px-6 py-8">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
};


export default Layout;
