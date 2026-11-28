import React from 'react';
import { useBookings } from '../context/BookingContext';
import { formatDateLongPT, formatDatePT } from '../utils/dateUtils';
import { SHIFT_LABELS, RESOURCES_LIST } from '../constants/schoolData';
import { ResourceIcon } from './ResourceIcon';
import { Trash2, AlertTriangle, X, Clock, User, BookOpen } from 'lucide-react';

export const DeleteConfirmModal: React.FC = () => {
  const { bookingToDelete, confirmDeleteBooking, cancelDeleteBooking } = useBookings();

  if (!bookingToDelete) return null;

  const shiftInfo = SHIFT_LABELS[bookingToDelete.shift];

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="relative bg-white rounded-2xl max-w-md w-full shadow-2xl border border-slate-200 overflow-hidden my-6 animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 bg-rose-50/60">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-rose-100 text-rose-700 flex items-center justify-center shrink-0">
              <Trash2 className="w-5 h-5 text-rose-600" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-900">
                Confirmar Exclusão de Agendamento
              </h2>
              <p className="text-[11px] text-slate-500">
                Esta ação liberará os recursos imediatamente
              </p>
            </div>
          </div>
          <button
            onClick={cancelDeleteBooking}
            className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-200/60 rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Booking Details Card */}
        <div className="p-5 space-y-4 text-xs">
          <div className="bg-slate-50 rounded-xl p-3.5 border border-slate-200/80 space-y-2">
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className="font-bold text-slate-900 text-sm block">
                  {bookingToDelete.turma}
                </span>
                <span className="text-indigo-700 font-semibold text-xs">
                  {bookingToDelete.disciplina}
                </span>
              </div>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-200 text-slate-700 uppercase">
                {shiftInfo.title}
              </span>
            </div>

            <div className="flex items-center gap-1.5 text-slate-700 pt-1">
              <User className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span className="font-medium">{bookingToDelete.professor}</span>
            </div>

            <div className="flex items-center gap-1.5 text-slate-600">
              <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span>
                {formatDatePT(bookingToDelete.date)} ·{' '}
                {bookingToDelete.periods.map((p) => `${p}ª aula`).join(', ')}
              </span>
            </div>

            {/* Resources list */}
            <div className="flex flex-wrap gap-1 pt-1.5 border-t border-slate-200/60">
              {bookingToDelete.resources.map((resId) => {
                const r = RESOURCES_LIST.find((item) => item.id === resId);
                return (
                  <span
                    key={resId}
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-medium bg-white text-slate-800 border border-slate-200"
                  >
                    <ResourceIcon id={resId} className="w-2.5 h-2.5 text-slate-600" />
                    <span>{r?.name.split('/')[0]}</span>
                  </span>
                );
              })}
            </div>
          </div>

          <p className="text-slate-600 leading-relaxed text-xs">
            Tem certeza de que deseja excluir este agendamento? Ele será removido do quadro de horários e os equipamentos ficarão livres para novos agendamentos.
          </p>
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-end gap-2.5 px-5 py-3.5 bg-slate-50 border-t border-slate-100">
          <button
            type="button"
            onClick={cancelDeleteBooking}
            className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-800 hover:bg-slate-200/70 rounded-lg transition-colors cursor-pointer"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={confirmDeleteBooking}
            className="px-4 py-2 text-xs font-semibold text-white bg-rose-600 hover:bg-rose-700 active:bg-rose-800 rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer shadow-xs"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Sim, Excluir Agendamento</span>
          </button>
        </div>
      </div>
    </div>
  );
};
