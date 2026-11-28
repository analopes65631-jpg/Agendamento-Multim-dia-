import React, { useState } from 'react';
import { useBookings } from '../context/BookingContext';
import { Shift, ClassPeriodNumber, ResourceId, Booking } from '../types';
import { SHIFT_PERIODS, RESOURCES_LIST } from '../constants/schoolData';
import { ResourceIcon } from './ResourceIcon';
import { X, Plus, Trash2, CalendarPlus, CheckCircle2, AlertTriangle } from 'lucide-react';

interface BatchDraftItem {
  id: string;
  date: string;
  shift: Shift;
  periods: ClassPeriodNumber[];
  turma: string;
  disciplina: string;
  professor: string;
  resources: ResourceId[];
  activityDescription: string;
}

export const BatchBookingModal: React.FC = () => {
  const {
    isBatchModalOpen,
    closeBatchModal,
    selectedDate,
    activeShift,
    batchAddBookings,
    checkConflicts,
  } = useBookings();

  // Shared teacher and subject for convenience
  const [commonTeacher, setCommonTeacher] = useState<string>('');
  const [commonSubject, setCommonSubject] = useState<string>('');

  // Items to book
  const [items, setItems] = useState<BatchDraftItem[]>([
    {
      id: 'item-1',
      date: selectedDate,
      shift: activeShift,
      periods: [1],
      turma: '',
      disciplina: '',
      professor: '',
      resources: ['datashow'],
      activityDescription: 'Atividade multimídia em sala.',
    },
    {
      id: 'item-2',
      date: selectedDate,
      shift: activeShift,
      periods: [2],
      turma: '',
      disciplina: '',
      professor: '',
      resources: ['datashow', 'caixa_som'],
      activityDescription: 'Atividade multimídia em sala.',
    },
  ]);

  const [resultSummary, setResultSummary] = useState<{ successCount: number; conflictCount: number } | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);

  if (!isBatchModalOpen) return null;

  const handleAddItem = () => {
    const newItem: BatchDraftItem = {
      id: `item-${Date.now()}`,
      date: items[items.length - 1]?.date || selectedDate,
      shift: items[items.length - 1]?.shift || activeShift,
      periods: [1],
      turma: '',
      disciplina: commonSubject,
      professor: commonTeacher,
      resources: ['datashow'],
      activityDescription: 'Atividade multimídia.',
    };
    setItems([...items, newItem]);
  };

  const handleRemoveItem = (id: string) => {
    if (items.length <= 1) return;
    setItems(items.filter((i) => i.id !== id));
  };

  const updateItem = (id: string, field: keyof BatchDraftItem, value: unknown) => {
    setItems(
      items.map((item) => (item.id === id ? { ...item, [field]: value } : item))
    );
  };

  const applyCommonToAll = () => {
    if (!commonTeacher && !commonSubject) return;
    setItems(
      items.map((item) => ({
        ...item,
        professor: commonTeacher || item.professor,
        disciplina: commonSubject || item.disciplina,
      }))
    );
  };

  const handleSubmitBatch = () => {
    setValidationError(null);
    const invalidItem = items.find(
      (item) => !item.date || !item.professor.trim() || !item.disciplina.trim() || !item.turma.trim()
    );

    if (invalidItem) {
      setValidationError('Por favor, digite Professor, Matéria, Turma e Data para todos os itens.');
      return;
    }

    const payload: Omit<Booking, 'id' | 'createdAt'>[] = items.map((i) => ({
      date: i.date,
      shift: i.shift,
      periods: i.periods,
      turma: i.turma.trim(),
      disciplina: i.disciplina.trim(),
      professor: i.professor.trim(),
      resources: i.resources,
      activityDescription: i.activityDescription || 'Agendamento em lote',
      status: 'confirmado',
    }));

    const res = batchAddBookings(payload);
    setResultSummary(res);

    if (res.conflictCount === 0) {
      setTimeout(() => {
        closeBatchModal();
        setResultSummary(null);
      }, 1200);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="relative bg-white rounded-2xl max-w-4xl w-full shadow-2xl border border-slate-200 overflow-hidden my-6">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-slate-50">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-indigo-100 text-indigo-700 flex items-center justify-center">
              <CalendarPlus className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Agendamento Múltiplo
              </h2>
              <p className="text-xs text-slate-500">
                Reserve vários horários e turmas de uma só vez
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={closeBatchModal}
            className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-200/60 rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-5 max-h-[75vh] overflow-y-auto">
          {resultSummary && (
            <div
              className={`p-3 rounded-lg text-xs flex items-center justify-between ${
                resultSummary.conflictCount === 0
                  ? 'bg-emerald-50 border border-emerald-200 text-emerald-900'
                  : 'bg-amber-50 border border-amber-200 text-amber-900'
              }`}
            >
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>
                  <strong>{resultSummary.successCount} agendamentos</strong> confirmados com sucesso!
                </span>
              </div>
              {resultSummary.conflictCount > 0 && (
                <span className="font-semibold text-amber-800">
                  {resultSummary.conflictCount} itens tiveram conflito de horário e não foram inseridos.
                </span>
              )}
            </div>
          )}

          {validationError && (
            <div className="p-3 bg-rose-50 border border-rose-200 text-rose-800 rounded-lg text-xs flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>{validationError}</span>
            </div>
          )}

          {/* Quick autofill helper */}
          <div className="p-3 bg-indigo-50/50 rounded-xl border border-indigo-100 flex flex-wrap items-center gap-3 text-xs">
            <span className="font-bold text-indigo-900">Preenchimento rápido:</span>
            <input
              type="text"
              placeholder="Digite o Professor padrão..."
              value={commonTeacher}
              onChange={(e) => setCommonTeacher(e.target.value)}
              className="bg-white border border-indigo-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-800"
            />

            <input
              type="text"
              placeholder="Digite a Matéria padrão..."
              value={commonSubject}
              onChange={(e) => setCommonSubject(e.target.value)}
              className="bg-white border border-indigo-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-800"
            />

            <button
              type="button"
              onClick={applyCommonToAll}
              className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-lg text-xs transition-colors cursor-pointer"
            >
              Aplicar a Todos os Itens
            </button>
          </div>

          {/* Batch items list */}
          <div className="space-y-3">
            {items.map((item, idx) => {
              const itemConflicts = checkConflicts({
                date: item.date,
                shift: item.shift,
                periods: item.periods,
                resources: item.resources,
              });

              return (
                <div
                  key={item.id}
                  className={`p-4 rounded-xl border transition-all text-xs space-y-3 ${
                    itemConflicts.length > 0
                      ? 'border-amber-300 bg-amber-50/30'
                      : 'border-slate-200 bg-white shadow-xs'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-900 text-xs flex items-center gap-2">
                      <span className="w-5 h-5 rounded-full bg-slate-900 text-white flex items-center justify-center text-[10px] tabular-nums">
                        {idx + 1}
                      </span>
                      Agendamento #{idx + 1}
                    </span>

                    <div className="flex items-center gap-2">
                      {itemConflicts.length > 0 && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-700 bg-amber-100 px-2 py-0.5 rounded">
                          <AlertTriangle className="w-3 h-3 text-amber-600" />
                          Conflito no horário
                        </span>
                      )}
                      {items.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleRemoveItem(item.id)}
                          className="p-1 text-slate-400 hover:text-rose-600 rounded cursor-pointer"
                          title="Remover este item"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Fields Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
                    {/* Date */}
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-0.5">Data</label>
                      <input
                        type="date"
                        value={item.date}
                        onChange={(e) => updateItem(item.id, 'date', e.target.value)}
                        className="w-full text-xs p-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900"
                      />
                    </div>

                    {/* Shift */}
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-0.5">Turno</label>
                      <select
                        value={item.shift}
                        onChange={(e) => updateItem(item.id, 'shift', e.target.value as Shift)}
                        className="w-full text-xs p-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 font-medium capitalize"
                      >
                        <option value="matutino">Matutino</option>
                        <option value="vespertino">Vespertino</option>
                        <option value="noturno">Noturno</option>
                      </select>
                    </div>

                    {/* Class Periods */}
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-0.5">Aulas (1ª a 5ª)</label>
                      <div className="flex gap-1">
                        {SHIFT_PERIODS[item.shift].map((sp) => {
                          const p = sp.period;
                          const isChecked = item.periods.includes(p);
                          return (
                            <button
                              key={p}
                              type="button"
                              title={`${sp.label}: ${sp.startTime} às ${sp.endTime}`}
                              onClick={() => {
                                const newP = isChecked
                                  ? item.periods.filter((x) => x !== p)
                                  : [...item.periods, p].sort((a, b) => a - b);
                                if (newP.length > 0) updateItem(item.id, 'periods', newP);
                              }}
                              className={`flex-1 py-1.5 text-[11px] font-bold rounded-lg border cursor-pointer ${
                                isChecked
                                  ? 'bg-indigo-600 text-white border-indigo-600'
                                  : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                              }`}
                            >
                              {p}ª
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Turma */}
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-0.5">Turma</label>
                      <input
                        type="text"
                        value={item.turma}
                        onChange={(e) => updateItem(item.id, 'turma', e.target.value)}
                        placeholder="Digite a turma..."
                        className="w-full text-xs p-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 font-medium"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {/* Professor */}
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-0.5">Professor</label>
                      <input
                        type="text"
                        value={item.professor}
                        onChange={(e) => updateItem(item.id, 'professor', e.target.value)}
                        placeholder="Digite o nome do professor..."
                        className="w-full text-xs p-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900"
                      />
                    </div>

                    {/* Disciplina */}
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-0.5">Matéria / Disciplina</label>
                      <input
                        type="text"
                        value={item.disciplina}
                        onChange={(e) => updateItem(item.id, 'disciplina', e.target.value)}
                        placeholder="Digite a matéria..."
                        className="w-full text-xs p-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900"
                      />
                    </div>

                    {/* Recursos */}
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-0.5">Recursos</label>
                      <div className="flex flex-wrap gap-1">
                        {RESOURCES_LIST.map((r) => {
                          const isSel = item.resources.includes(r.id);
                          return (
                            <button
                              key={r.id}
                              type="button"
                              onClick={() => {
                                const newR = isSel
                                  ? item.resources.filter((x) => x !== r.id)
                                  : [...item.resources, r.id];
                                if (newR.length > 0) updateItem(item.id, 'resources', newR);
                              }}
                              className={`px-2 py-1 rounded-md text-[10px] font-medium border flex items-center gap-1 cursor-pointer ${
                                isSel
                                  ? 'bg-indigo-50 border-indigo-300 text-indigo-800'
                                  : 'bg-white border-slate-200 text-slate-500'
                              }`}
                            >
                              <ResourceIcon id={r.id} className="w-2.5 h-2.5" />
                              <span>{r.name.split('/')[0]}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <button
            type="button"
            onClick={handleAddItem}
            className="w-full py-2.5 border border-dashed border-indigo-300 bg-indigo-50/40 hover:bg-indigo-50 text-indigo-700 font-semibold rounded-xl text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Adicionar Mais uma Atividade ao Lote</span>
          </button>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-6 py-4 border-t border-slate-200 bg-slate-50">
          <span className="text-xs text-slate-600">
            Total de <strong>{items.length}</strong> agendamentos no lote
          </span>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={closeBatchModal}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-800 hover:bg-slate-200/60 rounded-lg transition-colors cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={handleSubmitBatch}
              className="px-5 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 rounded-lg transition-colors shadow-xs cursor-pointer"
            >
              Confirmar Todos os {items.length} Agendamentos
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
