import React, { useState, useEffect, useCallback } from 'react';
import toast from 'react-hot-toast';
import { useAuth } from '../hooks/useAuth';
import api from '../utils/api';
import Bandeirinhas from '../components/Bandeirinhas';
import StatusBadge from '../components/StatusBadge';
import LoadingSpinner from '../components/LoadingSpinner';
import WalletBadge from '../components/WalletBadge';

const MAX_CONTENT = 300;

export default function Dashboard() {
  const { user, logout } = useAuth();
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [tab, setTab] = useState('send');
  const [form, setForm] = useState({ recipient: '', content: '' });

  const fetchMessages = useCallback(async () => {
    try {
      const { data } = await api.get('/messages/my');
      setMessages(data.messages);
    } catch {
      toast.error('Erro ao carregar mensagens');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchMessages(); }, [fetchMessages]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!form.recipient.trim() || !form.content.trim()) return toast.error('Preencha todos os campos');
    setSending(true);
    try {
      await api.post('/messages', form);
      toast.success('Mensagem enviada! 💌');
      toast('🪙 Moedas adicionadas à sua carteira!', { icon: '🪙', duration: 3000 });
      setForm({ recipient: '', content: '' });
      fetchMessages();
      setTab('history');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Erro ao enviar');
    } finally {
      setSending(false);
    }
  };

  const formatDate = (d) => new Date(d).toLocaleDateString('pt-BR', { day:'2-digit', month:'2-digit', hour:'2-digit', minute:'2-digit' });

  return (
    <div className="min-h-screen bg-junina flex flex-col">
      <Bandeirinhas />

      <header className="px-4 py-4">
        <div className="max-w-lg mx-auto flex items-center justify-between">
          <div>
            <h1 className="font-display text-xl font-bold" style={{ color: '#4B1E6D' }}>Correio do Amor</h1>
            <p className="text-xs" style={{ color: '#C79A3B' }}>
              Olá, {(user?.name || user?.instagram || '').split(' ')[0]}! 👋
            </p>
          </div>
          <div className="flex items-center gap-2">
            <WalletBadge />
            <button onClick={logout}
              className="text-sm font-medium px-3 py-1.5 rounded-lg transition-colors"
              style={{ color: '#6F2DA8' }}>
              Sair
            </button>
          </div>
        </div>
      </header>

      {/* Tabs */}
      <div className="px-4 mb-4">
        <div className="max-w-lg mx-auto flex rounded-xl p-1" style={{ background: 'rgba(199,154,59,0.15)' }}>
          {[
            { id: 'send', label: '💌 Enviar' },
            { id: 'history', label: `📋 Histórico${messages.length > 0 ? ` (${messages.length})` : ''}` },
          ].map(t => (
            <button key={t.id} onClick={() => { setTab(t.id); if (t.id === 'history') fetchMessages(); }}
              className="flex-1 py-2.5 rounded-lg text-sm font-semibold transition-all"
              style={tab === t.id
                ? { background: '#fff', color: '#4B1E6D', boxShadow: '0 2px 8px rgba(75,30,109,0.1)' }
                : { color: '#6F2DA8' }}>
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <main className="flex-1 px-4 pb-8">
        <div className="max-w-lg mx-auto">

          {/* Send Tab */}
          {tab === 'send' && (
            <div className="card-warm p-5 animate-slide-up">
              <h2 className="font-display text-xl font-semibold mb-1" style={{ color: '#4B1E6D' }}>
                Enviar mensagem
              </h2>
              <p className="text-sm mb-5" style={{ color: '#6F2DA8' }}>
                Sua mensagem será analisada e lida no palco! 🎤
              </p>

              <form onSubmit={handleSend} className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold mb-1.5" style={{ color: '#4B1E6D' }}>
                    Para quem é a mensagem?
                  </label>
                  <input type="text" className="input-warm"
                    placeholder="Nome do destinatário"
                    value={form.recipient}
                    onChange={(e) => setForm({ ...form, recipient: e.target.value })}
                    maxLength={80} required />
                </div>

                <div>
                  <label className="block text-sm font-semibold mb-1.5" style={{ color: '#4B1E6D' }}>
                    Sua mensagem
                    <span className="ml-2 text-xs font-normal"
                      style={{ color: form.content.length > 270 ? '#C21874' : '#C79A3B' }}>
                      {form.content.length}/{MAX_CONTENT}
                    </span>
                  </label>
                  <textarea className="input-warm resize-none" rows={5}
                    placeholder="Escreva sua mensagem de amor com carinho... 💛"
                    value={form.content}
                    onChange={(e) => setForm({ ...form, content: e.target.value.slice(0, MAX_CONTENT) })}
                    required />
                </div>

                <button type="submit" className="btn-primary w-full" disabled={sending}>
                  {sending
                    ? <span className="flex items-center justify-center gap-2"><LoadingSpinner size="sm" />Enviando...</span>
                    : 'Enviar mensagem 💌'
                  }
                </button>
              </form>
            </div>
          )}

          {/* History Tab */}
          {tab === 'history' && (
            <div className="animate-slide-up">
              {loading
                ? <div className="flex justify-center py-12"><LoadingSpinner text="Carregando mensagens..." /></div>
                : messages.length === 0
                  ? (
                    <div className="card-warm p-10 text-center">
                      <span className="text-5xl block mb-3">💌</span>
                      <p className="font-display text-lg" style={{ color: '#4B1E6D' }}>Nenhuma mensagem ainda</p>
                      <p className="text-sm mt-1" style={{ color: '#C79A3B' }}>Envie sua primeira mensagem de amor!</p>
                      <button onClick={() => setTab('send')} className="btn-primary mt-4 text-sm">
                        Enviar agora
                      </button>
                    </div>
                  )
                  : (
                    <div className="space-y-3">
                      {messages.map((msg) => (
                        <div key={msg.id} className="card-warm p-4">
                          <div className="flex items-start justify-between gap-3 mb-2">
                            <div>
                              <span className="text-xs font-semibold uppercase tracking-wide" style={{ color: '#C79A3B' }}>Para</span>
                              <p className="font-semibold" style={{ color: '#4B1E6D' }}>{msg.recipient}</p>
                            </div>
                            <StatusBadge status={msg.status} />
                          </div>

                          <p className="text-sm leading-relaxed rounded-lg p-3"
                            style={{ background: 'rgba(199,154,59,0.08)', color: '#3A1F14' }}>
                            "{msg.content}"
                          </p>

                          {msg.admin_note && (
                            <div className="mt-2 flex gap-2 items-start">
                              <span className="text-xs">💬</span>
                              <p className="text-xs italic" style={{ color: '#6F2DA8' }}>{msg.admin_note}</p>
                            </div>
                          )}

                          <p className="text-xs mt-2" style={{ color: 'rgba(199,154,59,0.7)' }}>{formatDate(msg.created_at)}</p>
                        </div>
                      ))}
                    </div>
                  )
              }
            </div>
          )}
        </div>
      </main>

      <Bandeirinhas />
    </div>
  );
}
