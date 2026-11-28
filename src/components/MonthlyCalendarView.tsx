import React from 'react';
import { useBookings } from '../context/BookingContext';
import { getMonthCalendarGrid, formatDatePT, formatDateLongPT, MONTH_NAMES_PT, WEEKDAYS_PT } from '../utils/dateUtils';
import { SHIFT_LABELS, RESOURCES_LIST } from '../constants/schoolData';
import { Shift, Booking } from '../types';
import { ResourceIcon } from './ResourceIcon';
import { Plus, Calendar, Clock, User, BookOpen, Layers, Trash2, Edit, Copy } from 'lucide-react';

export const MonthlyCalendarView: React.FC = () => {
  const {
    bookings,
    selectedMonth,
    selectedYear,
    selectedDate,
    setSelectedDate,
    openBookingModal,
    setActiveView,
    activeShift,
    requestDeleteBooking,
    duplicateBooking,
  } = useBookings();

  const calendarDays = getMonthCalendarGrid(selectedYear, selectedMonth);

  // Group bookings by day
  const bookingsByDate: Record<string, Booking[]> = {};
  bookings.forEach((b) => {
    if (b.status === 'cancelado') return;
    if (!bookingsByDate[b.date]) {
      bookingsByDate[b.date] = [];
    }
    bookingsByDate[b.date].push(b);
  });

  const selectedDayBookings = bookingsByDate[selectedDate] || [];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
      {/* Month Calendar Grid (2 Cols on lg) */}
      <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        {/* Days of week header */}
        <div className="grid grid-cols-7 bg-slate-50 border-b border-slate-200 text-center py-2.5 text-xs font-bold text-slate-600">
          {WEEKDAYS_PT.map((w, idx) => (
            <div key={idx} className={w.isWeekend ? 'text-slate-400' : 'text-slate-700'}>
              <span className="hidden sm:inline">{w.full}</span>
              <span className="sm:hidden">{w.short}</span>
            </div>
          ))}
        </div>

        {/* 6-week Days Grid */}
        <div className="grid grid-cols-7 divide-x divide-y divide-slate-100 border-b border-slate-200 text-xs">
          {calendarDays.map((cell) => {
            const isSelected = cell.dateStr === selectedDate;
            const dayBookings = bookingsByDate[cell.dateStr] || [];

            // Group day bookings by shift
            const matutinoCount = dayBookings.filter((b) => b.shift === 'matutino').length;
            const vespertinoCount = dayBookings.filter((b) => b.shift === 'vespertino').length;
            const noturnoCount = dayBookings.filter((b) => b.shift === 'noturno').length;

            return (
              <div
                key={cell.dateStr}
                onClick={() => setSelectedDate(cell.dateStr)}
                className={`min-h-[92px] p-1.5 transition-colors cursor-pointer flex flex-col justify-between ${
                  !cell.isCurrentMonth
                    ? 'bg-slate-50/50 text-slate-400'
                    : isSelected
                    ? 'bg-indigo-50/50'
                    : cell.isWeekend
                    ? 'bg-slate-50/20 text-slate-500'
                    : 'bg-white hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span
                    className={`font-semibold text-xs rounded-full w-5 h-5 flex items-center justify-center tabular-nums ${
                      cell.isToday
                        ? 'bg-indigo-600 text-white font-bold'
                        : isSelected
                        ? 'bg-indigo-100 text-indigo-700'
                        : ''
                    }`}
                  >
                    {cell.dayNumber}
                  </span>

                  {dayBookings.length > 0 && (
                    <span className="text-[10px] font-bold text-slate-500 tabular-nums">
                      {dayBookings.length} agend.
                    </span>
                  )}
                </div>

                {/* Badges by Shift */}
                <div className="space-y-1 my-1">
                  {matutinoCount > 0 && (
                    <div className="text-[10px] px-1 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200/60 truncate flex items-center justify-between">
                      <span className="truncate">Matutino</span>
                      <span className="font-bold tabular-nums ml-1">{matutinoCount}</span>
                    </div>
                  )}
                  {vespertinoCount > 0 && (
                    <div className="text-[10px] px-1 py-0.5 rounded bg-orange-50 text-orange-800 border border-orange-200/60 truncate flex items-center justify-between">
                      <span className="truncate">Vespertino</span>
                      <span className="font-bold tabular-nums ml-1">{vespertinoCount}</span>
                    </div>
                  )}
                  {noturnoCount > 0 && (
                    <div className="text-[10px] px-1 py-0.5 rounded bg-indigo-50 text-indigo-800 border border-indigo-200/60 truncate flex items-center justify-between">
                      <span className="truncate">Noturno</span>
                      <span className="font-bold tabular-nums ml-1">{noturnoCount}</span>
                    </div>
                  )}
                </div>

                {/* Subtle add button on hover for active month days */}
                {cell.isCurrentMonth && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      openBookingModal({ date: cell.dateStr, shift: activeShift });
                    }}
                    className="text-[10px] text-indigo-600 hover:text-indigo-800 text-left font-medium opacity-0 hover:opacity-100 transition-opacity"
                  >
                    + Agendar
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Selected Day Details Panel */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-5 space-y-4">
        <div className="flex items-start justify-between border-b border-slate-100 pb-3">
          <div>
            <h3 className="text-sm font-bold text-slate-900">
              {formatDateLongPT(selectedDate)}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              {selectedDayBookings.length} {selectedDayBookings.length === 1 ? 'atividade agendada' : 'atividades agendadas'}
            </p>
          </div>
          <button
            onClick={() => openBookingModal({ date: selectedDate })}
            className="px-2.5 py-1 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors flex items-center gap-1 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Agendar neste dia</span>
          </button>
        </div>

        {selectedDayBookings.length === 0 ? (
          <div className="text-center py-8 text-slate-400">
            <Calendar className="w-8 h-8 mx-auto mb-2 text-slate-300" />
            <p className="text-xs font-medium">Nenhum agendamento para este dia</p>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Todos os recursos multimídia estão livres.
            </p>
          </div>
        ) : (
          <div className="space-y-3 max-h-[500px] overflow-y-auto pr-1">
            {selectedDayBookings.map((b) => (
              <div
                key={b.id}
                onClick={() => openBookingModal(b)}
                className="p-3 rounded-xl border border-slate-200 hover:border-amber-400 hover:shadow-md bg-white space-y-2 text-xs transition-all cursor-pointer"
                title="Clique para editar este agendamento"
              >
                <div className="flex items-center justify-between">
                  <span className="font-extrabold text-slate-900 text-sm">{b.turma}</span>
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-indigo-50 text-indigo-800 border border-indigo-200 uppercase">
                    {SHIFT_LABELS[b.shift].title}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 text-slate-600">
                  <div className="flex items-center gap-1 truncate font-medium">
                    <User className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                    <span className="truncate">{b.professor}</span>
                  </div>
                  <div className="flex items-center gap-1 truncate font-medium">
                    <BookOpen className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                    <span className="truncate">{b.disciplina}</span>
                  </div>
                </div>

                <div className="flex items-center gap-1 text-[11px] text-slate-500 font-mono">
                  <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span>
                    {b.periods.map((p) => `${p}ª aula`).join(', ')}
                  </span>
                </div>

                <div className="flex flex-wrap gap-1 pt-0.5">
                  {b.resources.map((resId) => {
                    const r = RESOURCES_LIST.find((item) => item.id === resId);
                    return (
                      <span
                        key={resId}
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-medium bg-slate-100 text-slate-800 border border-slate-200"
                      >
                        <ResourceIcon id={resId} className="w-2.5 h-2.5" />
                        <span>{r?.name.split('/')[0]}</span>
                      </span>
                    );
                  })}
                </div>

                {/* Card Action Buttons: Edit, Duplicate, Delete */}
                <div className="flex items-center justify-between gap-1 pt-2 border-t border-slate-100">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      openBookingModal(b);
                    }}
                    title="Editar agendamento"
                    className="flex items-center gap-1 px-2.5 py-1 text-xs font-bold bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-300 rounded-lg transition-all cursor-pointer shadow-2xs hover:scale-105"
                  >
                    <Edit className="w-3.5 h-3.5 text-amber-700" />
                    <span>Editar</span>
                  </button>

                  <div className="flex items-center gap-0.5 text-slate-400">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        duplicateBooking(b.id);
                      }}
                      title="Duplicar agendamento"
                      className="p-1 hover:text-indigo-600 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        requestDeleteBooking(b);
                      }}
                      title="Excluir este agendamento"
                      className="p-1 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="pt-2 border-t border-slate-100">
          <button
            onClick={() => setActiveView('semanal')}
            className="w-full text-center text-xs font-semibold text-indigo-600 hover:text-indigo-800 transition-colors py-1 cursor-pointer"
          >
            Ver no Quadro Semanal &rarr;
          </button>
        </div>
      </div>
    </div>
  );
};
