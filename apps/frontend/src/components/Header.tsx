import React from 'react';
import { Zap, ShieldCheck, LogOut, User as UserIcon } from 'lucide-react';

interface HeaderProps {
  user: any;
  onLogout: () => void;
}

const Header: React.FC<HeaderProps> = ({ user, onLogout }) => {
  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-10 glass">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
            <Zap size={18} className="text-white fill-current" />
          </div>
          <h1 className="text-xl font-bold tracking-tight">PaySim <span className="text-primary-600">POC</span></h1>
        </div>

        {user ? (
          <div className="flex items-center gap-6">
            <div className="hidden md:flex items-center gap-1.5 text-slate-500 text-sm font-medium">
              <ShieldCheck size={16} className="text-emerald-500" />
              Idempotency Active
            </div>
            
            <div className="h-8 w-[1px] bg-slate-200 hidden md:block"></div>

            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-slate-100 rounded-full flex items-center justify-center text-slate-600">
                  <UserIcon size={16} />
                </div>
                <div className="hidden sm:block">
                  <p className="text-sm font-bold text-slate-700 leading-none">{user.name}</p>
                  <p className="text-[10px] text-slate-400 mt-1 uppercase tracking-wider font-bold">SISID: {user.sisid}</p>
                </div>
              </div>
              <button 
                onClick={onLogout}
                className="p-2 text-slate-400 hover:text-rose-500 hover:bg-rose-50 rounded-lg transition-all"
                title="Logout"
              >
                <LogOut size={20} />
              </button>
            </div>
          </div>
        ) : (
          <div className="text-slate-400 text-sm font-medium italic">
            Secure Simulation Environment
          </div>
        )}
      </div>
    </header>
  );
};

export default Header;
