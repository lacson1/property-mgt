import React, { useState } from 'react';
import { LoadingSpinner, SparkleIcon } from './Icons';
import * as apiService from '../services/apiService';

interface AuthProps {
  onAuthSuccess: (data: { token: string; name: string; email: string }) => void;
}

type AuthMode = 'login' | 'register' | 'forgot' | 'reset';

const Auth: React.FC<AuthProps> = ({ onAuthSuccess }) => {
  const [mode, setMode] = useState<AuthMode>('login');
  
  // Form fields
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [token, setToken] = useState('');
  
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const resetFormState = () => {
    setName('');
    setEmail('');
    setPassword('');
    setConfirmPassword('');
    setToken('');
    setError('');
    setSuccessMessage('');
  };

  const handleModeChange = (newMode: AuthMode, message?: { type: 'success' | 'error', text: string }) => {
    resetFormState();
    if (message) {
        if (message.type === 'success') {
            setSuccessMessage(message.text);
        } else {
            setError(message.text);
        }
    }
    setMode(newMode);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    setSuccessMessage('');

    try {
      if (mode === 'login') {
        const data = await apiService.login(email, password);
        onAuthSuccess(data);
      } else if (mode === 'register') {
        if (password !== confirmPassword) throw new Error("Passwords do not match.");
        const data = await apiService.register(name, email, password);
        onAuthSuccess(data);
      } else if (mode === 'forgot') {
        const data = await apiService.forgotPassword(email);
        setSuccessMessage(`If an account with that email exists, a reset token has been generated. For this demo, please check the server console for your token.`);
      } else if (mode === 'reset') {
        if (password !== confirmPassword) throw new Error("Passwords do not match.");
        const data = await apiService.resetPassword(token, password);
        handleModeChange('login', { type: 'success', text: `${data.message} You can now log in.`});
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unknown error occurred.');
    } finally {
      setIsLoading(false);
    }
  };

  const getTitle = () => {
    switch (mode) {
      case 'login': return 'Sign in to your account';
      case 'register': return 'Create a new account';
      case 'forgot': return 'Forgot Password';
      case 'reset': return 'Reset Your Password';
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-slate-900 flex flex-col justify-center items-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <SparkleIcon className="h-12 w-12 text-sky-500 mx-auto" />
          <h1 className="text-3xl font-bold text-slate-800 dark:text-slate-100 mt-2">Welcome to PropManage UK</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">{getTitle()}</p>
        </div>
        <div className="bg-white dark:bg-slate-800 shadow-lg rounded-xl p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            {mode === 'register' && (
              <div>
                <label htmlFor="name" className="block text-sm font-medium text-slate-700 dark:text-slate-200">Full Name</label>
                <input id="name" type="text" required value={name} onChange={(e) => setName(e.target.value)} className="mt-1 appearance-none block w-full px-3 py-2 border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 rounded-md shadow-sm placeholder-slate-400 focus:outline-none focus:ring-sky-500 focus:border-sky-500 sm:text-sm" />
              </div>
            )}
            {(mode === 'login' || mode === 'register' || mode === 'forgot') && (
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-slate-700 dark:text-slate-200">Email address</label>
                <input id="email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="mt-1 appearance-none block w-full px-3 py-2 border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 rounded-md shadow-sm placeholder-slate-400 focus:outline-none focus:ring-sky-500 focus:border-sky-500 sm:text-sm" />
              </div>
            )}
            {mode === 'reset' && (
              <div>
                <label htmlFor="token" className="block text-sm font-medium text-slate-700 dark:text-slate-200">Reset Token</label>
                <input id="token" type="text" required value={token} onChange={(e) => setToken(e.target.value)} placeholder="Paste token from console" className="mt-1 appearance-none block w-full px-3 py-2 border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 rounded-md shadow-sm placeholder-slate-400 focus:outline-none focus:ring-sky-500 focus:border-sky-500 sm:text-sm" />
              </div>
            )}
            {(mode === 'login' || mode === 'register' || mode === 'reset') && (
              <div>
                <label htmlFor="password" className="block text-sm font-medium text-slate-700 dark:text-slate-200">{mode === 'reset' ? 'New Password' : 'Password'}</label>
                <input id="password" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} className="mt-1 appearance-none block w-full px-3 py-2 border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 rounded-md shadow-sm placeholder-slate-400 focus:outline-none focus:ring-sky-500 focus:border-sky-500 sm:text-sm" />
              </div>
            )}
             {(mode === 'register' || mode === 'reset') && (
              <div>
                <label htmlFor="confirmPassword" className="block text-sm font-medium text-slate-700 dark:text-slate-200">Confirm Password</label>
                <input id="confirmPassword" type="password" required value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} className="mt-1 appearance-none block w-full px-3 py-2 border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 rounded-md shadow-sm placeholder-slate-400 focus:outline-none focus:ring-sky-500 focus:border-sky-500 sm:text-sm" />
              </div>
            )}

            {mode === 'login' && (
              <div className="text-sm text-right">
                <button type="button" onClick={() => handleModeChange('forgot')} className="font-medium text-sky-600 hover:text-sky-500">Forgot your password?</button>
              </div>
            )}

            {error && <p className="text-sm text-red-600">{error}</p>}
            {successMessage && <p className="text-sm text-green-600">{successMessage}</p>}

            {(mode !== 'forgot' || !successMessage) && (
                <div>
                  <button type="submit" disabled={isLoading} className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-sky-600 hover:bg-sky-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-sky-500 disabled:bg-slate-400">
                    {isLoading ? <LoadingSpinner className="h-5 w-5" /> : 
                      mode === 'login' ? 'Sign in' : 
                      mode === 'register' ? 'Create account' : 
                      mode === 'forgot' ? 'Send Reset Link' : 'Reset Password'}
                  </button>
                </div>
            )}
          </form>

          <div className="mt-6 text-center">
            {mode === 'login' && <p className="text-sm text-slate-600 dark:text-slate-400">Don't have an account? <button onClick={() => handleModeChange('register')} className="font-medium text-sky-600 hover:text-sky-500 ml-1">Sign up</button></p>}
            {mode === 'register' && <p className="text-sm text-slate-600 dark:text-slate-400">Already have an account? <button onClick={() => handleModeChange('login')} className="font-medium text-sky-600 hover:text-sky-500 ml-1">Sign in</button></p>}
            {(mode === 'forgot' || mode === 'reset') && <p className="text-sm text-slate-600 dark:text-slate-400">Remembered your password? <button onClick={() => handleModeChange('login')} className="font-medium text-sky-600 hover:text-sky-500 ml-1">Back to login</button></p>}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Auth;