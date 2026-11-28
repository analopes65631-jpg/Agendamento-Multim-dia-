import React from 'react';
import { useBookings } from '../context/BookingContext';
import { RESOURCES_LIST, SHIFT_PERIODS, SHIFT_LABELS } from '../constants/schoolData';
import { ResourceIcon } from './ResourceIcon';
import { formatDateLongPT } from '../utils/dateUtils';
import { ResourceId, ClassPeriodNumber } from '../types';
import { CheckCircle2, Clock, User, Plus } from 'lucide-react';

export const ResourceAvailabilityView: React.FC = () => {
  const {
    bookings,
    selectedDate,
    activeShift,
    openBookingModal,
  } = useBookings();

  const periods = SHIFT_PERIODS[activeShift];
  const shiftInfo = SHIFT_LABELS[activeShift];

  // For the active date and shift, find all bookings
  const currentSlotBookings = bookings.filter(
    (b) => b.status !== 'cancelado' && b.date === selectedDate && b.shift === activeShift
  );

  return (
    <div className="space-y-6">
      {/* Overview Header */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-bold text-slate-900">
            Disponibilidade de Equipamentos e Espaços
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            {formatDateLongPT(selectedDate)} · Turno {shiftInfo.title} ({shiftInfo.timeRange})
          </p>
        </div>

        <div className="flex items-center gap-4 text-xs">
          <div className="flex items-center gap-1.5 text-emerald-700">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
            <span className="font-medium">Disponível</span>
          </div>
          <div className="flex items-center gap-1.5 text-indigo-700">
            <span className="w-2.5 h-2.5 rounded-full bg-indigo-600" />
            <span className="font-medium">Ocupado</span>
          </div>
        </div>
      </div>

      {/* Grid of Resources */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {RESOURCES_LIST.map((resource) => {
          // Count active usages across periods
          const usageCount = currentSlotBookings.filter((b) => b.resources.includes(resource.id)).length;

          return (
            <div
              key={resource.id}
              className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden flex flex-col justify-between"
            >
              <div className="p-4 border-b border-slate-100">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
                      <ResourceIcon id={resource.id} className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-900 text-sm">{resource.name}</h3>
                      <p className="text-[11px] text-slate-500">
                        Capacidade total: <span className="font-bold tabular-nums text-slate-700">{resource.totalUnits} {resource.category === 'equipamento' ? 'unidades' : 'espaço'}</span>
                      </p>
                    </div>
                  </div>

                  <span
                    className={`text-[10px] font-semibold px-2 py-0.5 rounded ${
                      resource.category === 'equipamento'
                        ? 'bg-slate-100 text-slate-700'
                        : 'bg-emerald-50 text-emerald-800'
                    }`}
                  >
                    {resource.category === 'equipamento' ? 'Equipamento' : 'Espaço Físico'}
                  </span>
                </div>

                <p className="text-xs text-slate-500 mt-2 line-clamp-2">
                  {resource.description}
                </p>
              </div>

              {/* Periods Status List (1ª a 5ª aula) */}
              <div className="p-3 bg-slate-50/50 divide-y divide-slate-100 text-xs">
                {periods.map((p) => {
                  // Bookings using this resource in this period
                  const bookingsForPeriod = currentSlotBookings.filter(
                    (b) => b.periods.includes(p.period) && b.resources.includes(resource.id)
                  );

                  const isOccupied = bookingsForPeriod.length >= resource.totalUnits;
                  const isPartiallyBooked = bookingsForPeriod.length > 0 && bookingsForPeriod.length < resource.totalUnits;

                  return (
                    <div key={p.period} className="py-2 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-[90px]">
                        <span className="font-semibold text-slate-800">{p.label}</span>
                        <span className="text-[10px] font-mono text-slate-400 tabular-nums">
                          {p.startTime}
                        </span>
                      </div>

                      {bookingsForPeriod.length > 0 ? (
                        <div className="flex-1 text-right truncate">
                          {bookingsForPeriod.map((b) => (
                            <div key={b.id} className="text-[11px] truncate" title={`${b.professor} - ${b.turma}`}>
                              <span className="font-semibold text-indigo-700">{b.turma}</span>
                              <span className="text-slate-500 mx-1">·</span>
                              <span className="text-slate-600">{b.professor}</span>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="flex-1 text-right">
                          <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-600">
                            <CheckCircle2 className="w-3 h-3" />
                            Livre
                          </span>
                        </div>
                      )}

                      {/* Quick reserve if not completely full */}
                      {!isOccupied && (
                        <button
                          onClick={() =>
                            openBookingModal({
                              date: selectedDate,
                              shift: activeShift,
                              periods: [p.period],
                              resources: [resource.id],
                            })
                          }
                          title={`Reservar ${resource.name} na ${p.label}`}
                          className="p-1 text-slate-400 hover:text-indigo-600 hover:bg-white rounded transition-colors cursor-pointer shrink-0"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Card Footer */}
              <div className="p-3 bg-white border-t border-slate-100 flex items-center justify-between">
                <span className="text-[11px] text-slate-500">
                  {usageCount > 0 ? `${usageCount} reservas hoje` : 'Totalmente livre hoje'}
                </span>
                <button
                  onClick={() =>
                    openBookingModal({
                      date: selectedDate,
                      shift: activeShift,
                      resources: [resource.id],
                    })
                  }
                  className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 transition-colors cursor-pointer"
                >
                  Reservar este recurso &rarr;
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
