import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../hooks/useAuth';
import Bandeirinhas from '../components/Bandeirinhas';
import LoadingSpinner from '../components/LoadingSpinner';

export default function AuthPage() {
  const [mode, setMode] = useState('login');
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ name: '', phone: '', password: '' });
  const { login, register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const formatPhone = (value) => {
    const digits = value.replace(/\D/g, '').slice(0, 11);
    if (digits.length <= 2) return digits;
    if (digits.length <= 6) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
    if (digits.length <= 10) return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
  };

  const handlePhoneChange = (e) => {
    setForm({ ...form, phone: formatPhone(e.target.value) });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (mode === 'login') {
        const user = await login(form.phone, form.password);
        toast.success(`Bem-vindo(a), ${user.name.split(' ')[0]}! 💌`);
        navigate(user.role === 'admin' ? '/admin' : '/dashboard');
      } else {
        if (!form.name.trim()) return toast.error('Informe seu nome');
        const user = await register(form.name, form.phone, form.password);
        toast.success(`Conta criada! Bem-vindo(a), ${user.name.split(' ')[0]}! 🎉`);
        navigate('/dashboard');
      }
    } catch (err) {
      toast.error(err.response?.data?.error || 'Algo deu errado');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-junina flex flex-col">
      {/* Header decorativo */}
      <div className="pt-8 pb-2">
        <Bandeirinhas />
      </div>

      {/* Main */}
      <div className="flex-1 flex items-center justify-center px-4 py-8">
        <div className="w-full max-w-sm animate-slide-up">
          {/* Logo */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-amber-400 to-rose-400 shadow-lg mb-4 animate-float">
              <span className="text-3xl">💌</span>
            </div>
            <h1 className="font-display text-3xl font-bold text-amber-900 leading-tight">
              Correio do Amor
            </h1>
            <p className="text-amber-700 mt-1 text-sm font-medium tracking-wide uppercase">
              Juninas do Rio
            </p>
          </div>

          {/* Card */}
          <div className="card-warm p-6">
            {/* Tabs */}
            <div className="flex rounded-xl bg-amber-50 p-1 mb-6">
              <button
                onClick={() => setMode('login')}
                className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-all ${
                  mode === 'login' ? 'bg-white shadow-sm text-amber-900' : 'text-amber-700 hover:text-amber-900'
                }`}
              >
                Entrar
              </button>
              <button
                onClick={() => setMode('register')}
                className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-all ${
                  mode === 'register' ? 'bg-white shadow-sm text-amber-900' : 'text-amber-700 hover:text-amber-900'
                }`}
              >
                Cadastrar
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {mode === 'register' && (
                <div>
                  <label className="block text-sm font-medium text-amber-800 mb-1.5">
                    Seu nome
                  </label>
                  <input
                    name="name"
                    type="text"
                    className="input-warm"
                    placeholder="Como você quer ser chamado(a)"
                    value={form.name}
                    onChange={handleChange}
                    required
                    autoFocus
                  />
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-amber-800 mb-1.5">
                  Telefone
                </label>
                <input
                  name="phone"
                  type="tel"
                  className="input-warm"
                  placeholder="(21) 99999-9999"
                  value={form.phone}
                  onChange={handlePhoneChange}
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-amber-800 mb-1.5">
                  Senha
                </label>
                <input
                  name="password"
                  type="password"
                  className="input-warm"
                  placeholder={mode === 'register' ? 'Mínimo 6 caracteres' : '••••••••'}
                  value={form.password}
                  onChange={handleChange}
                  required
                />
              </div>

              <button
                type="submit"
                className="btn-primary w-full mt-2"
                disabled={loading}
              >
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <LoadingSpinner size="sm" />
                    {mode === 'login' ? 'Entrando...' : 'Criando conta...'}
                  </span>
                ) : (
                  mode === 'login' ? 'Entrar na festa 🎉' : 'Criar minha conta 💌'
                )}
              </button>
            </form>
          </div>

          <p className="text-center text-xs text-amber-600 mt-6">
            Envie mensagens de amor com carinho 💛
          </p>
        </div>
      </div>

      {/* Footer */}
      <div className="pb-6">
        <Bandeirinhas />
      </div>
    </div>
  );
}
