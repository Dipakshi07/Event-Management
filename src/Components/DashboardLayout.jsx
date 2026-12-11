
import React, { useState } from "react";
import Sidebar from "./Sidebar";
import Navbar from "./Navbar";
import Footer from "./Footer";
import "./DashboardLayout.css";

const DashboardLayout = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleMenuClick = () => {
    setSidebarOpen((prev) => !prev);
  };

  const closeSidebar = () => {
    setSidebarOpen(false);
  };

  return (
    <div className="dashboard-layout">
      <Sidebar
        isOpen={sidebarOpen}
        onClose={closeSidebar}
      />

      <div className="dashboard-layout-main">
        <Navbar onMenuClick={handleMenuClick} />

        <main className="dashboard-main-content">
          <div className="dashboard-page-wrapper">
            {children}
          </div>
        </main>

        <Footer />
      </div>
    </div>
  );
};

export default DashboardLayout;
