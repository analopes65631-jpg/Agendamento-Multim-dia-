import React from 'react';
import { useBookings } from '../context/BookingContext';
import { getSchoolWeekDays, parseDateString, formatDatePT } from '../utils/dateUtils';
import { SHIFT_PERIODS, SHIFT_LABELS, RESOURCES_LIST } from '../constants/schoolData';
import { X, Printer } from 'lucide-react';

export const PrintScheduleModal: React.FC = () => {
  const {
    isPrintModalOpen,
    closePrintModal,
    bookings,
    selectedDate,
    activeShift,
  } = useBookings();

  if (!isPrintModalOpen) return null;

  const referenceDate = parseDateString(selectedDate);
  const weekDays = getSchoolWeekDays(referenceDate);
  const periods = SHIFT_PERIODS[activeShift];
  const shiftInfo = SHIFT_LABELS[activeShift];

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="relative bg-white rounded-2xl max-w-5xl w-full shadow-2xl border border-slate-200 overflow-hidden my-6">
        {/* Modal Controls (Hidden in Print) */}
        <div className="no-print flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-slate-50">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Visualização para Impressão do Mural Escolar
            </h2>
            <p className="text-xs text-slate-500">
              Mapa semanal pronto para afixar no mural da Sala dos Professores
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={handlePrint}
              className="px-4 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs"
            >
              <Printer className="w-4 h-4" />
              <span>Imprimir Agora</span>
            </button>
            <button
              onClick={closePrintModal}
              className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-200/60 rounded-lg transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Paper Canvas */}
        <div className="p-8 bg-white text-slate-900 font-sans print:p-0">
          {/* Official School Header */}
          <div className="text-center border-b-2 border-slate-900 pb-4 mb-6">
            <h1 className="text-lg font-black tracking-wider uppercase">
              Mapa Semanal de Uso dos Recursos Multimídia & Ambientes Pedagógicos
            </h1>
            <div className="flex items-center justify-center gap-6 text-xs font-semibold mt-2 text-slate-700">
              <span>
                <strong>Turno:</strong> {shiftInfo.title.toUpperCase()} ({shiftInfo.timeRange})
              </span>
              <span>·</span>
              <span>
                <strong>Período:</strong> {formatDatePT(weekDays[0].dateStr)} a {formatDatePT(weekDays[4].dateStr)}
              </span>
              <span>·</span>
              <span>
                <strong>Data de Emissão:</strong> {formatDatePT(selectedDate)}
              </span>
            </div>
          </div>

          {/* Timetable Table */}
          <div className="border border-slate-900 rounded overflow-hidden">
            <table className="w-full border-collapse text-left text-[11px]">
              <thead>
                <tr className="bg-slate-100 border-b border-slate-900">
                  <th className="py-2 px-2 w-28 border-r border-slate-900 font-bold uppercase text-center">
                    Aula / Horário
                  </th>
                  {weekDays.map((col) => (
                    <th
                      key={col.dateStr}
                      className="py-2 px-2 border-r last:border-r-0 border-slate-900 font-bold text-center"
                    >
                      <div>{col.weekdayFull.toUpperCase()}</div>
                      <div className="text-[10px] font-normal text-slate-600">{formatDatePT(col.dateStr)}</div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-400">
                {periods.map((p) => (
                  <tr key={p.period} className="min-h-[90px]">
                    <td className="py-2 px-2 border-r border-slate-900 bg-slate-50 text-center font-bold align-middle">
                      <div>{p.label}</div>
                      <div className="text-[10px] font-normal text-slate-500 font-mono mt-0.5">
                        {p.startTime} - {p.endTime}
                      </div>
                    </td>

                    {weekDays.map((col) => {
                      const cellBookings = bookings.filter(
                        (b) =>
                          b.status !== 'cancelado' &&
                          b.date === col.dateStr &&
                          b.shift === activeShift &&
                          b.periods.includes(p.period)
                      );

                      return (
                        <td
                          key={col.dateStr}
                          className="py-2 px-2 border-r last:border-r-0 border-slate-900 align-top h-24"
                        >
                          {cellBookings.length > 0 ? (
                            <div className="space-y-1.5">
                              {cellBookings.map((b) => (
                                <div key={b.id} className="border-b last:border-b-0 border-slate-200 pb-1">
                                  <div className="font-bold text-slate-900 text-xs">
                                    {b.turma} · {b.disciplina}
                                  </div>
                                  <div className="text-[10px] text-slate-700">
                                    Prof(a): <strong>{b.professor}</strong>
                                  </div>
                                  <div className="text-[10px] text-slate-600 font-medium">
                                    Recursos:{' '}
                                    {b.resources
                                      .map((rId) => {
                                        const r = RESOURCES_LIST.find((item) => item.id === rId);
                                        return rId === 'chromebook' && b.chromebookCount
                                          ? `Chromebooks (${b.chromebookCount}un)`
                                          : r?.name.split('/')[0];
                                      })
                                      .join(', ')}
                                  </div>
                                </div>
                              ))}
                            </div>
                          ) : (
                            <div className="text-slate-300 text-center pt-8 text-[10px] italic">
                              — Livre —
                            </div>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Signatures & Notes */}
          <div className="grid grid-cols-2 gap-12 mt-12 pt-8 text-center text-xs">
            <div>
              <div className="border-t border-slate-900 w-48 mx-auto pt-1 font-bold">
                Coordenação Pedagógica
              </div>
              <div className="text-[10px] text-slate-500">Visto e Conferência</div>
            </div>

            <div>
              <div className="border-t border-slate-900 w-48 mx-auto pt-1 font-bold">
                Direção Escolar
              </div>
              <div className="text-[10px] text-slate-500">Homologação</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
