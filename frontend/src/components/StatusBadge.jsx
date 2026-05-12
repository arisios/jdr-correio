import React from 'react';

const STATUS_MAP = {
  pending: { label: 'Em análise', emoji: '⏳', className: 'status-pending' },
  approved: { label: 'Aprovada', emoji: '✅', className: 'status-approved' },
  rejected: { label: 'Rejeitada', emoji: '❌', className: 'status-rejected' },
  read: { label: 'Lida no palco', emoji: '🎤', className: 'status-read' },
};

export default function StatusBadge({ status }) {
  const info = STATUS_MAP[status] || STATUS_MAP.pending;
  return (
    <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium ${info.className}`}>
      <span>{info.emoji}</span>
      {info.label}
    </span>
  );
}
