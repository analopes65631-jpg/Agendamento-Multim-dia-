import React from 'react';
import { useBookings } from '../context/BookingContext';
import { RESOURCES_LIST, SHIFT_LABELS } from '../constants/schoolData';
import { ResourceIcon } from './ResourceIcon';
import { Activity, CheckCircle, ShieldAlert, Sparkles } from 'lucide-react';

export const StatsBanner: React.FC = () => {
  const { bookings, selectedMonth, selectedYear, activeShift } = useBookings();

  // Filter bookings in selected month and year
  const monthBookings = bookings.filter((b) => {
    if (b.status === 'cancelado') return false;
    const [y, m] = b.date.split('-').map(Number);
    return y === selectedYear && m - 1 === selectedMonth;
  });

  const matutinoCount = monthBookings.filter((b) => b.shift === 'matutino').length;
  const vespertinoCount = monthBookings.filter((b) => b.shift === 'vespertino').length;
  const noturnoCount = monthBookings.filter((b) => b.shift === 'noturno').length;

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 no-print">
      {/* 1. Total Reservas no Mês */}
      <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-xs flex items-center justify-between">
        <div>
          <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block">
            Total do Mês
          </span>
          <span className="text-xl font-black text-slate-900 tabular-nums">
            {monthBookings.length}
          </span>
          <span className="text-[11px] text-slate-500 block">atividades reservadas</span>
        </div>
        <div className="w-9 h-9 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
          <Activity className="w-5 h-5" />
        </div>
      </div>

      {/* 2. Matutino */}
      <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-xs flex items-center justify-between">
        <div>
          <span className="text-[11px] font-semibold text-amber-600 uppercase tracking-wider block">
            Matutino
          </span>
          <span className="text-xl font-black text-slate-900 tabular-nums">
            {matutinoCount}
          </span>
          <span className="text-[11px] text-slate-500 block">agendamentos</span>
        </div>
        <div className="w-9 h-9 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center font-bold text-[11px] tabular-nums">
          7h15
        </div>
      </div>

      {/* 3. Vespertino */}
      <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-xs flex items-center justify-between">
        <div>
          <span className="text-[11px] font-semibold text-orange-600 uppercase tracking-wider block">
            Vespertino
          </span>
          <span className="text-xl font-black text-slate-900 tabular-nums">
            {vespertinoCount}
          </span>
          <span className="text-[11px] text-slate-500 block">agendamentos</span>
        </div>
        <div className="w-9 h-9 rounded-lg bg-orange-50 text-orange-600 flex items-center justify-center font-bold text-[11px] tabular-nums">
          13h
        </div>
      </div>

      {/* 4. Noturno */}
      <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-xs flex items-center justify-between">
        <div>
          <span className="text-[11px] font-semibold text-indigo-600 uppercase tracking-wider block">
            Noturno
          </span>
          <span className="text-xl font-black text-slate-900 tabular-nums">
            {noturnoCount}
          </span>
          <span className="text-[11px] text-slate-500 block">agendamentos</span>
        </div>
        <div className="w-9 h-9 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold text-xs">
          19h
        </div>
      </div>
    </div>
  );
};
