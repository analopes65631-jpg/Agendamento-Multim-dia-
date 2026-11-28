import React from 'react';
import { useBookings } from '../context/BookingContext';
import { MONTH_NAMES_PT, parseDateString, formatDateToISO, getWeekOfMonth } from '../utils/dateUtils';
import { RESOURCES_LIST } from '../constants/schoolData';
import { Shift, ResourceId } from '../types';
import { ChevronLeft, ChevronRight, Edit3, Sun, Sunset, Moon, Search, Calendar as CalendarIcon, Info, User } from 'lucide-react';
import { ResourceIcon } from './ResourceIcon';

export const MonthSelector: React.FC = () => {
  const {
    selectedMonth,
    selectedYear,
    setSelectedMonthYear,
    selectedDate,
    setSelectedDate,
    activeShift,
    setActiveShift,
    filterResource,
    setFilterResource,
    searchQuery,
    setSearchQuery,
    openMonthModal,
    currentMonthConfig,
    currentTeacher,
    setCurrentTeacher,
  } = useBookings();

  const handlePrevMonth = () => {
    if (selectedMonth === 0) {
      setSelectedMonthYear(11, selectedYear - 1);
    } else {
      setSelectedMonthYear(selectedMonth - 1, selectedYear);
    }
  };

  const handleNextMonth = () => {
    if (selectedMonth === 11) {
      setSelectedMonthYear(0, selectedYear + 1);
    } else {
      setSelectedMonthYear(selectedMonth + 1, selectedYear);
    }
  };

  const currentDateObj = parseDateString(selectedDate);
  const weekNumber = getWeekOfMonth(currentDateObj);

  const shifts: { id: Shift; label: string; icon: React.ReactNode; time: string }[] = [
    { id: 'matutino', label: 'Matutino', icon: <Sun className="w-3.5 h-3.5" />, time: '07h15 - 11h40' },
    { id: 'vespertino', label: 'Vespertino', icon: <Sunset className="w-3.5 h-3.5" />, time: '13h00 - 17h25' },
    { id: 'noturno', label: 'Noturno', icon: <Moon className="w-3.5 h-3.5" />, time: '19h00 - 22h55' },
  ];

  return (
    <div className="bg-white border-b border-slate-200 py-3 px-4 sm:px-6 lg:px-8 space-y-3 no-print">
      {/* Top Row: Month Navigation + Edit Month + Shift Switcher */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        {/* Month Navigation */}
        <div className="flex items-center flex-wrap gap-2">
          <div className="flex items-center bg-slate-100 rounded-lg p-0.5 border border-slate-200">
            <button
              onClick={handlePrevMonth}
              aria-label="Mês anterior"
              className="p-1.5 hover:bg-white text-slate-700 rounded-md transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <div className="px-3 py-1 flex items-center gap-2">
              <CalendarIcon className="w-4 h-4 text-indigo-600" />
              <span className="font-bold text-slate-900 text-sm">
                {MONTH_NAMES_PT[selectedMonth]} {selectedYear}
              </span>
            </div>

            <button
              onClick={handleNextMonth}
              aria-label="Próximo mês"
              className="p-1.5 hover:bg-white text-slate-700 rounded-md transition-colors cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {/* Quick jump dropdowns */}
          <select
            value={selectedMonth}
            onChange={(e) => setSelectedMonthYear(Number(e.target.value), selectedYear)}
            aria-label="Selecionar Mês"
            className="text-xs font-medium bg-slate-50 border border-slate-200 rounded-lg py-1.5 px-2 text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer"
          >
            {MONTH_NAMES_PT.map((name, index) => (
              <option key={name} value={index}>
                {name}
              </option>
            ))}
          </select>

          <select
            value={selectedYear}
            onChange={(e) => setSelectedMonthYear(selectedMonth, Number(e.target.value))}
            aria-label="Selecionar Ano"
            className="text-xs font-medium bg-slate-50 border border-slate-200 rounded-lg py-1.5 px-2 text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer"
          >
            {[2025, 2026, 2027, 2028].map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>

          {/* Edit Month Button */}
          <button
            onClick={openMonthModal}
            className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold text-slate-700 bg-amber-50 hover:bg-amber-100 border border-amber-200 rounded-lg transition-colors cursor-pointer"
            title="Configurar dias letivos, tema e observações do mês"
          >
            <Edit3 className="w-3.5 h-3.5 text-amber-600" />
            <span>Editar Mês</span>
          </button>

          {/* Week tag */}
          <div className="hidden sm:flex items-center gap-1 text-xs text-slate-500 pl-1">
            <span>Semana {weekNumber}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{currentMonthConfig.diasLetivos || 20} dias letivos</span>
          </div>
        </div>

        {/* Turnos: Matutino, Vespertino, Noturno */}
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider hidden sm:inline">
            Turno:
          </span>
          <div className="inline-flex p-1 bg-slate-100 rounded-lg border border-slate-200 w-full sm:w-auto">
            {shifts.map((s) => {
              const active = activeShift === s.id;
              return (
                <button
                  key={s.id}
                  onClick={() => setActiveShift(s.id)}
                  className={`flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-all cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-white text-indigo-700 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {s.icon}
                  <span>{s.label}</span>
                  <span className="hidden md:inline text-[11px] font-normal opacity-70">
                    ({s.time})
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Second Row: Resource Filters + Search Input */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pt-2 border-t border-slate-100">
        {/* Resource filters */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0 text-xs">
          <span className="text-xs font-medium text-slate-500 shrink-0 mr-1">
            Filtrar:
          </span>

          <button
            onClick={() => setFilterResource('todos')}
            className={`px-2.5 py-1 rounded-md font-medium whitespace-nowrap transition-colors cursor-pointer ${
              filterResource === 'todos'
                ? 'bg-slate-900 text-white'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            Todos os Recursos
          </button>

          {RESOURCES_LIST.map((res) => {
            const isSelected = filterResource === res.id;
            return (
              <button
                key={res.id}
                onClick={() => setFilterResource(isSelected ? 'todos' : res.id)}
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md font-medium whitespace-nowrap transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                <ResourceIcon id={res.id} className="w-3.5 h-3.5" />
                <span>{res.name}</span>
              </button>
            );
          })}
        </div>

        {/* Right side: Teacher shortcut + Search */}
        <div className="flex items-center gap-2 flex-wrap">
          {/* Teacher Profile input (type directly) */}
          <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1 text-xs focus-within:ring-2 focus-within:ring-indigo-500 focus-within:bg-white">
            <User className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
            <input
              type="text"
              value={currentTeacher}
              onChange={(e) => {
                const val = e.target.value;
                setCurrentTeacher(val);
              }}
              placeholder="Seu nome (professor)..."
              aria-label="Nome do professor para preenchimento automático"
              className="bg-transparent text-slate-800 placeholder:text-slate-400 font-medium text-xs focus:outline-none w-[145px]"
              title="Digite seu nome para preencher automaticamente ao agendar"
            />
          </div>

          {/* Minhas Aulas quick button */}
          {currentTeacher.trim() && (
            <button
              onClick={() => {
                if (searchQuery === currentTeacher.trim()) {
                  setSearchQuery('');
                } else {
                  setSearchQuery(currentTeacher.trim());
                }
              }}
              className={`px-2.5 py-1 text-xs font-semibold rounded-lg transition-colors cursor-pointer border whitespace-nowrap ${
                searchQuery === currentTeacher.trim()
                  ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                  : 'bg-indigo-50 text-indigo-700 border-indigo-200 hover:bg-indigo-100'
              }`}
              title="Exibir apenas os meus agendamentos na grade"
            >
              {searchQuery === currentTeacher.trim() ? '✓ Minhas Aulas' : 'Ver Minhas Aulas'}
            </button>
          )}

          {/* Search */}
          <div className="relative min-w-[180px]">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar..."
              className="w-full text-xs pl-8 pr-3 py-1 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white"
            />
          </div>
        </div>
      </div>

      {/* Month Pedagogical Notice / Theme banner if exists */}
      {currentMonthConfig.observacoes && (
        <div className="flex items-center gap-2 bg-indigo-50/70 border border-indigo-100 rounded-lg px-3 py-1.5 text-xs text-indigo-900">
          <Info className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
          <span className="font-semibold text-indigo-800">
            {currentMonthConfig.theme ? `${currentMonthConfig.theme}: ` : 'Foco do Mês: '}
          </span>
          <span className="truncate">{currentMonthConfig.observacoes}</span>
        </div>
      )}
    </div>
  );
};
