import React, { useState } from 'react';
import LoginForm from '../components/LoginForm';
import RegisterForm from '../components/RegisterForm';
import { useAuth } from '../context/AuthContext';

const AuthPage: React.FC = () => {
  const { login } = useAuth();
  const [mode, setMode] = useState<'login' | 'register'>('login');

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 px-4">
      {mode === 'login' ? (
        <LoginForm onLogin={login} onSwitch={() => setMode('register')} />
      ) : (
        <RegisterForm
          onRegister={() => setMode('login')}
          onSwitch={() => setMode('login')}
        />
      )}
    </div>
  );
};

export default AuthPage;
