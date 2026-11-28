import React from 'react';
import { Outlet } from "react-router-dom";
import Header from "../components/ui/header";

const AppLayout = () => {
  return (
    <div>
      <Header />
      <main className="min-h-screen container">
        <Outlet />
      </main>
      <div className="p-10 text-center mt-10">made with love</div>
    </div>
  );
};

export default AppLayout;
