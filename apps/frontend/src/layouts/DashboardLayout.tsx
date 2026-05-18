import React from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { Zap, LogOut, User as UserIcon, Home, History, Activity, GitCompare } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const navClass = ({ isActive }: { isActive: boolean }) =>
  `flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
    isActive
      ? 'bg-primary-600 text-white'
      : 'text-slate-600 hover:bg-slate-100'
  }`;

const DashboardLayout: React.FC = () => {
  const { user, logout } = useAuth();

  return (
    <div className="min-h-screen bg-slate-50 pb-12">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-4">
          <div className="h-16 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
                <Zap size={18} className="text-white fill-current" />
              </div>
              <h1 className="text-xl font-bold">
                PaySim <span className="text-primary-600">POC</span>
              </h1>
            </div>
            <div className="flex items-center gap-3">
              <div className="hidden sm:flex items-center gap-2 text-sm text-slate-600">
                <UserIcon size={16} />
                {user?.name}
              </div>
              <button
                type="button"
                onClick={logout}
                className="p-2 text-slate-400 hover:text-rose-500 rounded-lg"
                title="Logout"
              >
                <LogOut size={20} />
              </button>
            </div>
          </div>
          <nav className="flex gap-2 pb-3 overflow-x-auto">
            <NavLink to="/" end className={navClass}>
              <Home size={16} /> Pay
            </NavLink>
            <NavLink to="/transactions" className={navClass}>
              <History size={16} /> Transactions
            </NavLink>
            {/* <NavLink to="/stability" className={navClass}>
              <Activity size={16} /> System Stability
            </NavLink>
            <NavLink to="/reconciliation" className={navClass}>
              <GitCompare size={16} /> Reconciliation
            </NavLink> */}
          </nav>
        </div>
      </header>
      <main className="max-w-6xl mx-auto px-4 mt-8">
        <Outlet />
      </main>
    </div>
  );
};

export default DashboardLayout;
