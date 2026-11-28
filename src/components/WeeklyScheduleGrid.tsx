import React from 'react';
import { useBookings } from '../context/BookingContext';
import { getSchoolWeekDays, parseDateString, formatDateToISO, formatDatePT, formatDateLongPT, getWeekOfMonth } from '../utils/dateUtils';
import { SHIFT_PERIODS, SHIFT_LABELS, RESOURCES_LIST } from '../constants/schoolData';
import { Booking, ClassPeriodNumber } from '../types';
import { ResourceIcon } from './ResourceIcon';
import { Plus, ChevronLeft, ChevronRight, Clock, User, BookOpen, AlertCircle, Copy, Trash2, Edit } from 'lucide-react';

export const WeeklyScheduleGrid: React.FC = () => {
  const {
    bookings,
    selectedDate,
    setSelectedDate,
    activeShift,
    filterResource,
    searchQuery,
    openBookingModal,
    duplicateBooking,
    deleteBooking,
    requestDeleteBooking,
  } = useBookings();

  const referenceDate = parseDateString(selectedDate);
  const weekDays = getSchoolWeekDays(referenceDate);
  const periods = SHIFT_PERIODS[activeShift];
  const shiftInfo = SHIFT_LABELS[activeShift];
  const weekNumber = getWeekOfMonth(referenceDate);

  // Navigate week
  const handlePrevWeek = () => {
    const prev = new Date(referenceDate);
    prev.setDate(referenceDate.getDate() - 7);
    setSelectedDate(formatDateToISO(prev));
  };

  const handleNextWeek = () => {
    const next = new Date(referenceDate);
    next.setDate(referenceDate.getDate() + 7);
    setSelectedDate(formatDateToISO(next));
  };

  const handleToday = () => {
    setSelectedDate(formatDateToISO(new Date()));
  };

  // Find bookings for specific date, shift and period
  const getBookingsForCell = (dateStr: string, periodNumber: ClassPeriodNumber) => {
    return bookings.filter((b) => {
      if (b.status === 'cancelado') return false;
      if (b.date !== dateStr) return false;
      if (b.shift !== activeShift) return false;
      if (!b.periods.includes(periodNumber)) return false;

      // Filter by resource
      if (filterResource !== 'todos' && !b.resources.includes(filterResource)) {
        return false;
      }

      // Filter by search query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesProf = b.professor.toLowerCase().includes(q);
        const matchesDisc = b.disciplina.toLowerCase().includes(q);
        const matchesTurma = b.turma.toLowerCase().includes(q);
        const matchesDesc = b.activityDescription.toLowerCase().includes(q);
        if (!matchesProf && !matchesDisc && !matchesTurma && !matchesDesc) {
          return false;
        }
      }

      return true;
    });
  };

  return (
    <div className="space-y-4">
      {/* Sub-Header: Week Navigator & Shift Indicator */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-3 rounded-xl border border-slate-200">
        <div className="flex items-center gap-3">
          <div className="flex items-center bg-slate-100 rounded-lg p-0.5 border border-slate-200">
            <button
              onClick={handlePrevWeek}
              aria-label="Semana anterior"
              className="p-1.5 hover:bg-white text-slate-700 rounded-md transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="px-3 text-xs font-semibold text-slate-800">
              Semana {weekNumber} · {formatDatePT(weekDays[0].dateStr)} a {formatDatePT(weekDays[4].dateStr)}
            </span>
            <button
              onClick={handleNextWeek}
              aria-label="Próxima semana"
              className="p-1.5 hover:bg-white text-slate-700 rounded-md transition-colors cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <button
            onClick={handleToday}
            className="px-2.5 py-1 text-xs font-medium text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors cursor-pointer"
          >
            Hoje
          </button>
        </div>

        {/* Shift Badge & Quick Legend */}
        <div className="flex items-center flex-wrap gap-2 text-xs text-slate-600">
          <span className="font-bold text-indigo-700 bg-indigo-50 px-2.5 py-1 rounded-lg border border-indigo-200">
            Turno {shiftInfo.title} · 5 Aulas
          </span>
          <span className="tabular-nums font-medium text-slate-700 bg-slate-100 px-2 py-0.5 rounded">
            {shiftInfo.timeRange}
          </span>
          <span className="hidden sm:inline text-slate-400">·</span>
          <span className="text-slate-500 font-medium">
            💡 Toque em qualquer horário vago para agendar
          </span>
        </div>
      </div>

      {/* Timetable Grid */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse min-w-[900px] text-left">
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-200 text-xs font-semibold text-slate-600">
                <th className="py-3 px-4 w-32 border-r border-slate-200 uppercase tracking-wider text-slate-500">
                  Horário
                </th>
                {weekDays.map((col) => {
                  const isCurrentSelected = col.dateStr === selectedDate;
                  const isToday = col.dateStr === formatDateToISO(new Date());
                  return (
                    <th
                      key={col.dateStr}
                      onClick={() => setSelectedDate(col.dateStr)}
                      className={`py-3 px-3 border-r last:border-r-0 border-slate-200 cursor-pointer transition-colors ${
                        isCurrentSelected ? 'bg-indigo-50/60' : 'hover:bg-slate-100/50'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <span className="block text-slate-900 font-bold text-sm">
                            {col.weekdayFull}
                          </span>
                          <span className="text-[11px] text-slate-500 font-medium tabular-nums">
                            {formatDatePT(col.dateStr)}
                          </span>
                        </div>
                        {isToday && (
                          <span className="text-[10px] bg-indigo-600 text-white font-bold px-1.5 py-0.5 rounded uppercase">
                            Hoje
                          </span>
                        )}
                      </div>
                    </th>
                  );
                })}
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-200 text-xs">
              {periods.map((period) => (
                <tr key={period.period} className="hover:bg-slate-50/30 transition-colors">
                  {/* Period Time Column */}
                  <td className="py-3 px-3 bg-slate-50/40 border-r border-slate-200 align-top">
                    <div className="font-bold text-slate-900 text-sm">{period.label}</div>
                    <div className="text-[11px] font-mono text-slate-500 flex items-center gap-1 mt-0.5 tabular-nums">
                      <Clock className="w-3 h-3 text-slate-400" />
                      <span>
                        {period.startTime} - {period.endTime}
                      </span>
                    </div>
                  </td>

                  {/* Day Columns */}
                  {weekDays.map((col) => {
                    const cellBookings = getBookingsForCell(col.dateStr, period.period);
                    const isSelectedCol = col.dateStr === selectedDate;

                    return (
                      <td
                        key={`${col.dateStr}-${period.period}`}
                        className={`p-2 border-r last:border-r-0 border-slate-200 align-top transition-colors ${
                          isSelectedCol ? 'bg-indigo-50/20' : ''
                        }`}
                      >
                        <div className="min-h-[90px] flex flex-col justify-between gap-1.5">
                          {cellBookings.length > 0 ? (
                            <div className="space-y-1.5">
                              {cellBookings.map((b) => (
                                <div
                                  key={b.id}
                                  onClick={() => openBookingModal(b)}
                                  className="group bg-white rounded-xl p-2.5 border border-slate-200 hover:border-amber-400 hover:shadow-md shadow-xs transition-all cursor-pointer relative"
                                  title="Clique para editar este agendamento (Turma, Disciplina ou Professor)"
                                >
                                  {/* Header: Turma + Disciplina */}
                                  <div className="flex items-start justify-between gap-1">
                                    <span className="font-extrabold text-slate-900 text-xs truncate" title={b.turma}>
                                      {b.turma}
                                    </span>
                                    <span className="text-[10px] font-bold text-indigo-700 bg-indigo-50 border border-indigo-200/80 px-1.5 py-0.5 rounded-md whitespace-nowrap">
                                      {b.disciplina}
                                    </span>
                                  </div>

                                  {/* Professor */}
                                  <div className="flex items-center gap-1 text-[11px] font-medium text-slate-700 mt-1 truncate">
                                    <User className="w-3 h-3 text-indigo-500 shrink-0" />
                                    <span className="truncate" title={b.professor}>
                                      {b.professor}
                                    </span>
                                  </div>

                                  {/* Resources Icons / Labels */}
                                  <div className="flex flex-wrap items-center gap-1 mt-1.5 pt-1.5 border-t border-slate-100">
                                    {b.resources.map((resId) => {
                                      const res = RESOURCES_LIST.find((r) => r.id === resId);
                                      return (
                                        <span
                                          key={resId}
                                          title={res?.name}
                                          className="inline-flex items-center gap-1 px-1.5 py-0.5 text-[10px] font-medium rounded bg-slate-100 text-slate-700 hover:bg-slate-200 transition-colors"
                                        >
                                          <ResourceIcon id={resId} className="w-2.5 h-2.5 text-slate-600" />
                                          <span className="truncate max-w-[80px]">
                                            {resId === 'chromebook' && b.chromebookCount
                                              ? `${b.chromebookCount} un.`
                                              : res?.name.split('/')[0].trim()}
                                          </span>
                                        </span>
                                      );
                                    })}

                                    {b.periods.length > 1 && (
                                      <span className="text-[10px] font-medium text-amber-700 bg-amber-50 px-1 rounded ml-auto">
                                        {b.periods.length} aulas
                                      </span>
                                    )}
                                  </div>

                                  {/* Actions: Obvious Edit Button + Duplicate + Delete */}
                                  <div className="flex items-center justify-between gap-1 mt-2 pt-1.5 border-t border-slate-100">
                                    <button
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        openBookingModal(b);
                                      }}
                                      title="Editar agendamento"
                                      className="flex items-center gap-1 px-2 py-0.5 text-[11px] font-bold bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-300 rounded-md transition-all cursor-pointer shadow-2xs hover:scale-105"
                                    >
                                      <Edit className="w-3 h-3 text-amber-700" />
                                      <span>Editar</span>
                                    </button>

                                    <div className="flex items-center gap-0.5 text-slate-400">
                                      <button
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          duplicateBooking(b.id);
                                        }}
                                        title="Duplicar agendamento"
                                        className="p-1 hover:text-indigo-600 hover:bg-slate-100 rounded transition-colors cursor-pointer"
                                      >
                                        <Copy className="w-3.5 h-3.5" />
                                      </button>
                                      <button
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          requestDeleteBooking(b);
                                        }}
                                        title="Excluir agendamento"
                                        className="p-1 hover:text-rose-600 hover:bg-rose-50 rounded transition-colors cursor-pointer"
                                      >
                                        <Trash2 className="w-3.5 h-3.5" />
                                      </button>
                                    </div>
                                  </div>
                                </div>
                              ))}
                            </div>
                          ) : null}

                          {/* Empty Slot Button to quickly book */}
                          <button
                            onClick={() =>
                              openBookingModal({
                                date: col.dateStr,
                                shift: activeShift,
                                periods: [period.period],
                              })
                            }
                            className="w-full py-2.5 px-2 border border-dashed border-slate-200 hover:border-indigo-400 bg-slate-50/50 hover:bg-indigo-50/70 rounded-lg text-slate-500 hover:text-indigo-700 transition-all flex items-center justify-center gap-1.5 cursor-pointer mt-auto"
                            title={`Agendar na ${period.label} de ${col.weekdayFull}`}
                          >
                            <Plus className="w-3.5 h-3.5 text-slate-400 group-hover:text-indigo-600" />
                            <span className="text-[11px] font-semibold">
                              + Agendar
                            </span>
                          </button>
                        </div>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
