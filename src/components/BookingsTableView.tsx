import React, { useState } from 'react';
import { useBookings } from '../context/BookingContext';
import { formatDatePT } from '../utils/dateUtils';
import { SHIFT_LABELS, RESOURCES_LIST } from '../constants/schoolData';
import { ResourceIcon } from './ResourceIcon';
import { Shift, Booking } from '../types';
import { Download, Edit, Copy, Trash2, Calendar, User, CheckSquare, Square } from 'lucide-react';

export const BookingsTableView: React.FC = () => {
  const {
    bookings,
    searchQuery,
    filterResource,
    openBookingModal,
    duplicateBooking,
    requestDeleteBooking,
    deleteMultipleBookings,
  } = useBookings();

  const [shiftFilter, setShiftFilter] = useState<Shift | 'todos'>('todos');
  const [sortField, setSortField] = useState<'date' | 'professor' | 'turma'>('date');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [showBulkConfirm, setShowBulkConfirm] = useState<boolean>(false);

  // Filter & sort
  const filteredBookings = bookings.filter((b) => {
    if (b.status === 'cancelado') return false;
    if (shiftFilter !== 'todos' && b.shift !== shiftFilter) return false;
    if (filterResource !== 'todos' && !b.resources.includes(filterResource)) return false;

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchProf = b.professor.toLowerCase().includes(q);
      const matchDisc = b.disciplina.toLowerCase().includes(q);
      const matchTurma = b.turma.toLowerCase().includes(q);
      const matchDesc = b.activityDescription.toLowerCase().includes(q);
      if (!matchProf && !matchDisc && !matchTurma && !matchDesc) return false;
    }
    return true;
  });

  filteredBookings.sort((a, b) => {
    if (sortField === 'date') {
      const cmp = a.date.localeCompare(b.date);
      return sortOrder === 'asc' ? cmp : -cmp;
    }
    if (sortField === 'professor') {
      const cmp = a.professor.localeCompare(b.professor);
      return sortOrder === 'asc' ? cmp : -cmp;
    }
    if (sortField === 'turma') {
      const cmp = a.turma.localeCompare(b.turma);
      return sortOrder === 'asc' ? cmp : -cmp;
    }
    return 0;
  });

  // Toggle selection
  const toggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const toggleSelectAll = () => {
    if (selectedIds.length === filteredBookings.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filteredBookings.map((b) => b.id));
    }
  };

  const handleBulkDelete = () => {
    deleteMultipleBookings(selectedIds);
    setSelectedIds([]);
    setShowBulkConfirm(false);
  };

  const exportCSV = () => {
    const headers = ['Data', 'Turno', 'Aulas', 'Turma', 'Disciplina', 'Professor', 'Recursos', 'Atividade'];
    const rows = filteredBookings.map((b) => [
      formatDatePT(b.date),
      SHIFT_LABELS[b.shift].title,
      b.periods.map((p) => `${p}ª aula`).join(', '),
      `"${b.turma}"`,
      `"${b.disciplina}"`,
      `"${b.professor}"`,
      `"${b.resources.map((r) => RESOURCES_LIST.find((item) => item.id === r)?.name || r).join(', ')}"`,
      `"${b.activityDescription.replace(/"/g, '""')}"`,
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,\uFEFF' + [headers.join(';'), ...rows.map((e) => e.join(';'))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `agendamento_multimidia_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const isAllSelected = filteredBookings.length > 0 && selectedIds.length === filteredBookings.length;

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden space-y-0">
      {/* Bulk Action Bar when items selected */}
      {selectedIds.length > 0 && (
        <div className="bg-rose-50 border-b border-rose-200 px-4 py-2.5 flex items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2 text-rose-900 font-semibold">
            <CheckSquare className="w-4 h-4 text-rose-600" />
            <span>
              {selectedIds.length} {selectedIds.length === 1 ? 'agendamento selecionado' : 'agendamentos selecionados'}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setSelectedIds([])}
              className="px-3 py-1 text-slate-600 hover:text-slate-800 hover:bg-rose-100 rounded text-xs font-medium cursor-pointer"
            >
              Desmarcar todos
            </button>

            {showBulkConfirm ? (
              <div className="flex items-center gap-2">
                <span className="text-rose-800 font-bold">Confirmar exclusão em massa?</span>
                <button
                  onClick={handleBulkDelete}
                  className="px-3 py-1 bg-rose-600 hover:bg-rose-700 text-white rounded font-bold text-xs cursor-pointer shadow-xs"
                >
                  Sim, Excluir
                </button>
                <button
                  onClick={() => setShowBulkConfirm(false)}
                  className="px-2 py-1 text-slate-600 hover:bg-slate-200 rounded text-xs cursor-pointer"
                >
                  Não
                </button>
              </div>
            ) : (
              <button
                onClick={() => setShowBulkConfirm(true)}
                className="px-3 py-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-lg font-semibold text-xs flex items-center gap-1.5 cursor-pointer shadow-xs transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Excluir Selecionados ({selectedIds.length})</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* Table Controls */}
      <div className="p-4 border-b border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {/* Shift Filter Dropdown */}
          <div className="flex items-center gap-1.5 text-xs text-slate-600">
            <span className="font-medium text-slate-500">Turno:</span>
            <select
              value={shiftFilter}
              onChange={(e) => setShiftFilter(e.target.value as any)}
              className="bg-slate-50 border border-slate-200 rounded-md py-1 px-2 text-xs font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="todos">Todos os Turnos</option>
              <option value="matutino">Matutino</option>
              <option value="vespertino">Vespertino</option>
              <option value="noturno">Noturno</option>
            </select>
          </div>

          {/* Sort By Dropdown */}
          <div className="flex items-center gap-1.5 text-xs text-slate-600">
            <span className="font-medium text-slate-500">Ordenar:</span>
            <select
              value={sortField}
              onChange={(e) => setSortField(e.target.value as any)}
              className="bg-slate-50 border border-slate-200 rounded-md py-1 px-2 text-xs font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="date">Data</option>
              <option value="professor">Professor</option>
              <option value="turma">Turma</option>
            </select>
            <button
              onClick={() => setSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'))}
              className="p-1 hover:bg-slate-100 rounded text-slate-600 text-xs font-bold px-1.5 border border-slate-200 cursor-pointer"
            >
              {sortOrder === 'asc' ? '↑ Crescente' : '↓ Decrescente'}
            </button>
          </div>
        </div>

        {/* Export Button */}
        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-500 tabular-nums">
            {filteredBookings.length} {filteredBookings.length === 1 ? 'registro' : 'registros'}
          </span>
          <button
            onClick={exportCSV}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors border border-slate-200 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-slate-500" />
            <span>Exportar CSV</span>
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left text-xs">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold">
              <th className="py-3 px-3 w-10 text-center">
                <input
                  type="checkbox"
                  checked={isAllSelected}
                  onChange={toggleSelectAll}
                  aria-label="Selecionar todos os agendamentos"
                  className="rounded text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                />
              </th>
              <th className="py-3 px-3">Data / Turno</th>
              <th className="py-3 px-3">Aulas</th>
              <th className="py-3 px-3">Turma & Disciplina</th>
              <th className="py-3 px-3">Professor</th>
              <th className="py-3 px-3">Recursos Reservados</th>
              <th className="py-3 px-4">Atividade Programada</th>
              <th className="py-3 px-3 text-right">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filteredBookings.length === 0 ? (
              <tr>
                <td colSpan={8} className="py-12 text-center text-slate-400">
                  <Calendar className="w-8 h-8 mx-auto mb-2 text-slate-300" />
                  <p className="text-xs font-medium">Nenhum agendamento encontrado</p>
                  <p className="text-[11px] text-slate-400">Tente ajustar os filtros ou busca.</p>
                </td>
              </tr>
            ) : (
              filteredBookings.map((b) => {
                const isSelected = selectedIds.includes(b.id);
                return (
                  <tr
                    key={b.id}
                    className={`transition-colors ${
                      isSelected ? 'bg-indigo-50/50' : 'hover:bg-slate-50/60'
                    }`}
                  >
                    {/* Checkbox */}
                    <td className="py-3 px-3 text-center">
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => toggleSelect(b.id)}
                        aria-label={`Selecionar agendamento de ${b.professor}`}
                        className="rounded text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                      />
                    </td>

                    {/* Date & Shift */}
                    <td className="py-3 px-3 whitespace-nowrap">
                      <div className="font-bold text-slate-900 tabular-nums">{formatDatePT(b.date)}</div>
                      <div className="text-[11px] font-semibold text-indigo-700 capitalize mt-0.5">
                        {SHIFT_LABELS[b.shift].title}
                      </div>
                    </td>

                    {/* Aulas (1ª a 5ª aula) */}
                    <td className="py-3 px-3 whitespace-nowrap">
                      <div className="flex flex-wrap gap-1">
                        {b.periods.map((p) => (
                          <span
                            key={p}
                            className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-700 border border-slate-200 tabular-nums"
                          >
                            {p}ª aula
                          </span>
                        ))}
                      </div>
                    </td>

                    {/* Turma & Disciplina */}
                    <td className="py-3 px-3">
                      <div className="font-bold text-slate-900">{b.turma}</div>
                      <div className="text-[11px] text-slate-500 font-medium">{b.disciplina}</div>
                    </td>

                    {/* Professor */}
                    <td className="py-3 px-3 whitespace-nowrap">
                      <div className="font-medium text-slate-800 flex items-center gap-1.5">
                        <User className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span>{b.professor}</span>
                      </div>
                    </td>

                    {/* Recursos */}
                    <td className="py-3 px-3">
                      <div className="flex flex-wrap gap-1">
                        {b.resources.map((resId) => {
                          const r = RESOURCES_LIST.find((item) => item.id === resId);
                          return (
                            <span
                              key={resId}
                              className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-medium bg-indigo-50 text-indigo-800 border border-indigo-100"
                            >
                              <ResourceIcon id={resId} className="w-3 h-3 text-indigo-600" />
                              <span>
                                {resId === 'chromebook' && b.chromebookCount
                                  ? `${b.chromebookCount} Chromebooks`
                                  : r?.name.split('/')[0]}
                              </span>
                            </span>
                          );
                        })}
                      </div>
                    </td>

                    {/* Atividade */}
                    <td className="py-3 px-4 max-w-[260px]">
                      <p className="text-slate-600 text-xs line-clamp-2" title={b.activityDescription}>
                        {b.activityDescription}
                      </p>
                      {b.notes && (
                        <p className="text-[10px] text-amber-700 italic mt-0.5">Obs: {b.notes}</p>
                      )}
                    </td>

                    {/* Actions */}
                    <td className="py-3 px-3 text-right whitespace-nowrap">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => openBookingModal(b)}
                          title="Editar agendamento"
                          className="flex items-center gap-1 px-2.5 py-1 text-xs font-bold bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-300 rounded-lg transition-all cursor-pointer shadow-2xs hover:scale-105"
                        >
                          <Edit className="w-3.5 h-3.5 text-amber-700" />
                          <span>Editar</span>
                        </button>
                        <button
                          onClick={() => duplicateBooking(b.id)}
                          title="Duplicar agendamento"
                          className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => requestDeleteBooking(b)}
                          title="Excluir agendamento"
                          className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
