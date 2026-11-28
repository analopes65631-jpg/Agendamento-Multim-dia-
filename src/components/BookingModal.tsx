import React, { useState, useEffect } from 'react';
import { useBookings } from '../context/BookingContext';
import { Shift, ClassPeriodNumber, ResourceId, Booking, ConflictAlert } from '../types';
import { SHIFT_LABELS, SHIFT_PERIODS, RESOURCES_LIST } from '../constants/schoolData';
import { ResourceIcon } from './ResourceIcon';
import {
  X,
  AlertTriangle,
  Check,
  Trash2,
  ChevronDown,
  ChevronUp,
  User,
  GraduationCap,
  BookOpen,
  Calendar,
  Clock,
  Edit3,
  Laptop,
} from 'lucide-react';
import { parseDateString, formatDateToISO, formatDatePT } from '../utils/dateUtils';

export const BookingModal: React.FC = () => {
  const {
    isBookingModalOpen,
    closeBookingModal,
    editingBooking,
    addBooking,
    updateBooking,
    requestDeleteBooking,
    checkConflicts,
    batchAddBookings,
    currentTeacher,
    setCurrentTeacher,
  } = useBookings();

  const isEditing = Boolean(editingBooking?.id);

  // Form State
  const [date, setDate] = useState<string>('');
  const [shift, setShift] = useState<Shift>('matutino');
  const [periods, setPeriods] = useState<ClassPeriodNumber[]>([1]);
  const [turma, setTurma] = useState<string>('');
  const [disciplina, setDisciplina] = useState<string>('');
  const [professor, setProfessor] = useState<string>('');
  const [selectedResources, setSelectedResources] = useState<ResourceId[]>(['datashow']);
  const [chromebookCount, setChromebookCount] = useState<number>(30);
  const [notes, setNotes] = useState<string>('');
  const [repeatWeeks, setRepeatWeeks] = useState<number>(1);
  const [showExtras, setShowExtras] = useState<boolean>(false);

  // Live conflicts & errors
  const [conflicts, setConflicts] = useState<ConflictAlert[]>([]);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Sync form when modal opens
  useEffect(() => {
    if (editingBooking) {
      setDate(editingBooking.date || '');
      setShift(editingBooking.shift || 'matutino');
      const validPeriods: ClassPeriodNumber[] = (editingBooking.periods || []).filter(
        (p): p is ClassPeriodNumber => p >= 1 && p <= 5
      );
      setPeriods(validPeriods.length > 0 ? validPeriods : [1]);
      setTurma(editingBooking.turma || '');
      setDisciplina(editingBooking.disciplina || '');
      setProfessor(editingBooking.professor || currentTeacher || '');
      setSelectedResources(
        editingBooking.resources && editingBooking.resources.length > 0
          ? editingBooking.resources
          : ['datashow']
      );
      setChromebookCount(editingBooking.chromebookCount || 30);
      setNotes(editingBooking.notes || '');
      setRepeatWeeks(1);
      setShowExtras(Boolean(editingBooking.notes));
      setErrorMessage(null);
    }
  }, [editingBooking, currentTeacher]);

  // Check conflicts in real time
  useEffect(() => {
    if (!date || periods.length === 0 || selectedResources.length === 0) {
      setConflicts([]);
      return;
    }

    const detected = checkConflicts(
      {
        date,
        shift,
        periods,
        resources: selectedResources,
      },
      editingBooking?.id
    );
    setConflicts(detected);
  }, [date, shift, periods, selectedResources, editingBooking]);

  if (!isBookingModalOpen) return null;

  const togglePeriod = (p: ClassPeriodNumber) => {
    if (periods.includes(p)) {
      if (periods.length === 1) return; // Keep at least one period
      setPeriods(periods.filter((item) => item !== p));
    } else {
      setPeriods([...periods, p].sort((a, b) => a - b));
    }
  };

  const toggleResource = (rId: ResourceId) => {
    if (selectedResources.includes(rId)) {
      if (selectedResources.length === 1) return; // Keep at least one
      setSelectedResources(selectedResources.filter((item) => item !== rId));
    } else {
      setSelectedResources([...selectedResources, rId]);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    const teacherName = professor.trim();
    if (!teacherName) {
      setErrorMessage('Por favor, digite o nome do professor.');
      return;
    }
    if (!turma.trim()) {
      setErrorMessage('Por favor, digite a turma.');
      return;
    }
    if (!disciplina.trim()) {
      setErrorMessage('Por favor, digite a matéria / disciplina.');
      return;
    }
    if (selectedResources.length === 0) {
      setErrorMessage('Selecione ao menos um equipamento ou espaço para reservar.');
      return;
    }

    setCurrentTeacher(teacherName);

    const baseData: Omit<Booking, 'id' | 'createdAt'> = {
      date,
      shift,
      periods,
      turma: turma.trim(),
      disciplina: disciplina.trim(),
      professor: teacherName,
      resources: selectedResources,
      chromebookCount: selectedResources.includes('chromebook') ? chromebookCount : undefined,
      activityDescription: 'Aula com uso de recursos multimídia',
      notes: notes.trim(),
      status: 'confirmado',
    };

    if (isEditing && editingBooking?.id) {
      const res = updateBooking(editingBooking.id, baseData);
      if (!res.success) {
        setErrorMessage(
          'Horário ocupado para o equipamento escolhido. Por favor, escolha outro horário ou recurso.'
        );
        return;
      }
      closeBookingModal();
    } else {
      if (repeatWeeks > 1) {
        const batchItems: Omit<Booking, 'id' | 'createdAt'>[] = [];
        const baseDate = parseDateString(date);

        for (let i = 0; i < repeatWeeks; i++) {
          const recurDate = new Date(baseDate);
          recurDate.setDate(baseDate.getDate() + i * 7);
          batchItems.push({
            ...baseData,
            date: formatDateToISO(recurDate),
          });
        }

        const res = batchAddBookings(batchItems);
        if (res.conflictCount > 0 && res.successCount === 0) {
          setErrorMessage('Todas as datas selecionadas possuem conflitos de recursos.');
          return;
        }
        closeBookingModal();
      } else {
        const res = addBooking(baseData);
        if (!res.success) {
          setErrorMessage('Equipamento já ocupado neste horário por outro professor.');
          return;
        }
        closeBookingModal();
      }
    }
  };

  const periodList = SHIFT_PERIODS[shift];

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
      <div className="relative bg-white rounded-2xl max-w-2xl w-full shadow-2xl border border-slate-200 overflow-hidden my-4">
        {/* Header */}
        <div
          className={`px-5 py-4 border-b border-slate-200 ${
            isEditing ? 'bg-amber-50/70' : 'bg-slate-50'
          } flex items-center justify-between gap-3`}
        >
          <div className="flex items-center gap-3">
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                isEditing ? 'bg-amber-500 text-white' : 'bg-indigo-600 text-white'
              }`}
            >
              {isEditing ? <Edit3 className="w-5 h-5" /> : <Calendar className="w-5 h-5" />}
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight">
                {isEditing ? 'Editar Agendamento' : 'Novo Agendamento'}
              </h2>
              <p className="text-xs text-slate-600">
                {isEditing
                  ? 'Edite os dados abaixo e clique em Salvar.'
                  : 'Digite seus dados, marque a aula e escolha o equipamento.'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={closeBookingModal}
            className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 rounded-xl transition-colors cursor-pointer"
            title="Fechar"
            aria-label="Fechar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-5 max-h-[82vh] overflow-y-auto">
          {errorMessage && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-300 text-rose-900 text-xs sm:text-sm font-medium flex items-center gap-2.5">
              <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Conflict Warning */}
          {conflicts.length > 0 && (
            <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-300 text-amber-950 text-xs space-y-1.5">
              <div className="flex items-center gap-2 font-bold text-amber-800 text-sm">
                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                <span>Atenção: Horário já reservado por outro professor</span>
              </div>
              <ul className="text-xs space-y-1 font-medium pl-6 list-disc">
                {conflicts.map((c, idx) => (
                  <li key={idx}>
                    <strong>{RESOURCES_LIST.find((r) => r.id === c.resource)?.name.split('/')[0]}</strong>{' '}
                    na <strong>{c.period}ª aula</strong> com{' '}
                    <strong>{c.conflictingBooking.professor}</strong> (Turma {c.conflictingBooking.turma})
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* PASSO 1: Dados do Professor, Turma e Matéria (Apenas digitação direta e fácil) */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              1. Dados da Aula
            </h3>

            {/* Professor */}
            <div>
              <label
                htmlFor="booking-professor"
                className="flex items-center justify-between text-xs sm:text-sm font-bold text-slate-800 mb-1.5"
              >
                <span className="flex items-center gap-1.5">
                  <User className="w-4 h-4 text-indigo-600" />
                  Nome do Professor(a)
                </span>
                {professor && (
                  <button
                    type="button"
                    onClick={() => setProfessor('')}
                    className="text-[11px] font-medium text-slate-400 hover:text-rose-600 cursor-pointer"
                  >
                    Limpar
                  </button>
                )}
              </label>
              <input
                id="booking-professor"
                type="text"
                value={professor}
                onChange={(e) => setProfessor(e.target.value)}
                placeholder="Digite seu nome completo..."
                required
                autoFocus={!professor}
                className="w-full text-sm px-3.5 py-2.5 bg-white border border-slate-300 rounded-xl text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 font-medium"
              />
            </div>

            {/* Turma e Matéria lado a lado */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="booking-turma"
                  className="flex items-center gap-1.5 text-xs sm:text-sm font-bold text-slate-800 mb-1.5"
                >
                  <GraduationCap className="w-4 h-4 text-indigo-600" />
                  Turma
                </label>
                <input
                  id="booking-turma"
                  type="text"
                  value={turma}
                  onChange={(e) => setTurma(e.target.value)}
                  placeholder="Digite a turma (ex: 13.01, 62.01)..."
                  required
                  className="w-full text-sm px-3.5 py-2.5 bg-white border border-slate-300 rounded-xl text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 font-medium"
                />
              </div>

              <div>
                <label
                  htmlFor="booking-disciplina"
                  className="flex items-center gap-1.5 text-xs sm:text-sm font-bold text-slate-800 mb-1.5"
                >
                  <BookOpen className="w-4 h-4 text-indigo-600" />
                  Matéria / Disciplina
                </label>
                <input
                  id="booking-disciplina"
                  type="text"
                  value={disciplina}
                  onChange={(e) => setDisciplina(e.target.value)}
                  placeholder="Digite a matéria (ex: Matemática)..."
                  required
                  className="w-full text-sm px-3.5 py-2.5 bg-white border border-slate-300 rounded-xl text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 font-medium"
                />
              </div>
            </div>
          </div>

          <hr className="border-slate-100" />

          {/* PASSO 2: Data, Turno e Aulas (5 aulas) */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              2. Dia e Horário (5 Aulas por Turno)
            </h3>

            {/* Data e Turno */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 bg-slate-50 rounded-xl border border-slate-200">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-indigo-600 shrink-0" />
                <label htmlFor="booking-date" className="text-xs font-bold text-slate-700">
                  Data:
                </label>
                <input
                  id="booking-date"
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  required
                  className="text-xs sm:text-sm font-semibold px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer"
                />
                <span className="text-xs text-slate-500 font-medium hidden md:inline tabular-nums">
                  ({formatDatePT(date)})
                </span>
              </div>

              <div className="flex items-center gap-1.5">
                <span className="text-xs font-bold text-slate-700 mr-1">Turno:</span>
                {(['matutino', 'vespertino', 'noturno'] as Shift[]).map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setShift(s)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                      shift === s
                        ? 'bg-indigo-600 text-white'
                        : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    {SHIFT_LABELS[s]?.title}
                  </button>
                ))}
              </div>
            </div>

            {/* 5 Aulas */}
            <div>
              <span className="flex items-center gap-1.5 text-xs sm:text-sm font-bold text-slate-800 mb-2">
                <Clock className="w-4 h-4 text-indigo-600" />
                Toque para escolher as aulas (1ª a 5ª aula):
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                {periodList.map((p) => {
                  const isSelected = periods.includes(p.period);
                  return (
                    <button
                      key={p.period}
                      type="button"
                      onClick={() => togglePeriod(p.period)}
                      className={`py-2.5 px-2 rounded-xl border text-center transition-all cursor-pointer flex flex-col items-center justify-center min-h-[60px] ${
                        isSelected
                          ? 'border-indigo-600 bg-indigo-600 text-white shadow-sm ring-2 ring-indigo-200'
                          : 'border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-800'
                      }`}
                    >
                      <span className="text-xs sm:text-sm font-bold">{p.label}</span>
                      <span
                        className={`text-[11px] tabular-nums mt-0.5 ${
                          isSelected ? 'text-indigo-100' : 'text-slate-500'
                        }`}
                      >
                        {p.startTime} - {p.endTime}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <hr className="border-slate-100" />

          {/* PASSO 3: Equipamentos ou Espaços */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              3. O que você vai usar?
            </h3>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {RESOURCES_LIST.map((r) => {
                const isSelected = selectedResources.includes(r.id);
                return (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => toggleResource(r.id)}
                    className={`p-3 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between min-h-[64px] ${
                      isSelected
                        ? 'border-indigo-600 bg-indigo-50 text-indigo-950 ring-2 ring-indigo-200 font-bold'
                        : 'border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between w-full">
                      <ResourceIcon
                        id={r.id}
                        className={`w-5 h-5 ${isSelected ? 'text-indigo-600' : 'text-slate-500'}`}
                      />
                      {isSelected && <Check className="w-4 h-4 text-indigo-600 stroke-[3]" />}
                    </div>
                    <span className="text-xs font-bold truncate mt-1.5">
                      {r.name.split('/')[0].trim()}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Quantidade de Chromebooks se selecionado */}
            {selectedResources.includes('chromebook') && (
              <div className="p-3 bg-indigo-50/70 rounded-xl border border-indigo-200 flex items-center justify-between text-xs">
                <span className="font-bold text-indigo-950 flex items-center gap-1.5">
                  <Laptop className="w-4 h-4 text-indigo-600" />
                  Quantos Chromebooks?
                </span>
                <div className="flex gap-1.5">
                  {[15, 25, 30].map((un) => (
                    <button
                      key={un}
                      type="button"
                      onClick={() => setChromebookCount(un)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                        chromebookCount === un
                          ? 'bg-indigo-600 text-white'
                          : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      {un} un.
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Opcional: Observação ou repetir */}
          <div>
            <button
              type="button"
              onClick={() => setShowExtras(!showExtras)}
              className="flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-indigo-600 transition-colors cursor-pointer"
            >
              {showExtras ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              <span>
                {showExtras
                  ? 'Ocultar opções extras'
                  : 'Adicionar observação ou repetir por mais semanas (opcional)'}
              </span>
            </button>

            {showExtras && (
              <div className="mt-2.5 p-3.5 bg-slate-50 rounded-xl border border-slate-200 space-y-3 text-xs">
                {!isEditing && (
                  <div className="flex items-center justify-between gap-2">
                    <label htmlFor="repeat-weeks" className="text-slate-700 font-semibold">
                      Repetir toda semana:
                    </label>
                    <select
                      id="repeat-weeks"
                      value={repeatWeeks}
                      onChange={(e) => setRepeatWeeks(Number(e.target.value))}
                      className="bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs text-slate-800 font-medium cursor-pointer"
                    >
                      <option value={1}>Apenas nesta data</option>
                      <option value={2}>Por 2 semanas seguidas</option>
                      <option value={3}>Por 3 semanas seguidas</option>
                      <option value={4}>Por 4 semanas seguidas</option>
                    </select>
                  </div>
                )}

                <div>
                  <label htmlFor="booking-notes" className="block font-semibold text-slate-700 mb-1">
                    Observação (opcional):
                  </label>
                  <input
                    id="booking-notes"
                    type="text"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Ex: Preciso de cabo HDMI ou extensão..."
                    className="w-full text-xs sm:text-sm px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Footer Buttons */}
          <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-4 border-t border-slate-200">
            {isEditing && editingBooking ? (
              <button
                type="button"
                onClick={() => {
                  requestDeleteBooking(editingBooking);
                  closeBookingModal();
                }}
                className="px-4 py-2.5 text-xs sm:text-sm font-bold text-rose-600 hover:bg-rose-50 border border-rose-300 rounded-xl transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Trash2 className="w-4 h-4 text-rose-600" />
                <span>Excluir</span>
              </button>
            ) : (
              <div />
            )}

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={closeBookingModal}
                className="flex-1 sm:flex-none px-4 py-2.5 text-xs sm:text-sm font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
              >
                Cancelar
              </button>

              <button
                type="submit"
                className="flex-1 sm:flex-none px-6 py-2.5 text-xs sm:text-sm font-bold text-white bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 rounded-xl transition-colors shadow-sm cursor-pointer flex items-center justify-center gap-2"
              >
                <Check className="w-4 h-4 stroke-[3]" />
                <span>{isEditing ? 'Salvar Alterações' : 'Confirmar Agendamento'}</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
