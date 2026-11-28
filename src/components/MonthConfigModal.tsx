import React, { useState, useEffect } from 'react';
import { useBookings } from '../context/BookingContext';
import { MONTH_NAMES_PT } from '../utils/dateUtils';
import { X, Calendar, Save, Check } from 'lucide-react';

export const MonthConfigModal: React.FC = () => {
  const {
    isMonthModalOpen,
    closeMonthModal,
    selectedMonth,
    selectedYear,
    currentMonthConfig,
    updateMonthConfig,
  } = useBookings();

  const [diasLetivos, setDiasLetivos] = useState<number>(20);
  const [theme, setTheme] = useState<string>('');
  const [observacoes, setObservacoes] = useState<string>('');
  const [savedSuccess, setSavedSuccess] = useState<boolean>(false);

  useEffect(() => {
    if (isMonthModalOpen) {
      setDiasLetivos(currentMonthConfig.diasLetivos || 20);
      setTheme(currentMonthConfig.theme || '');
      setObservacoes(currentMonthConfig.observacoes || '');
      setSavedSuccess(false);
    }
  }, [isMonthModalOpen, currentMonthConfig]);

  if (!isMonthModalOpen) return null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateMonthConfig(selectedYear, selectedMonth, {
      diasLetivos,
      theme: theme.trim(),
      observacoes: observacoes.trim(),
    });

    setSavedSuccess(true);
    setTimeout(() => {
      closeMonthModal();
    }, 800);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="relative bg-white rounded-2xl max-w-lg w-full shadow-2xl border border-slate-200 overflow-hidden my-6">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-slate-50">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-amber-100 text-amber-800 flex items-center justify-center">
              <Calendar className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Editar Mês Letivo
              </h2>
              <p className="text-xs text-slate-500">
                {MONTH_NAMES_PT[selectedMonth]} de {selectedYear}
              </p>
            </div>
          </div>
          <button
            onClick={closeMonthModal}
            className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-200/60 rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSave} className="p-6 space-y-4 text-xs">
          {savedSuccess && (
            <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-lg flex items-center gap-2">
              <Check className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>Configurações do mês salvas com sucesso!</span>
            </div>
          )}

          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              Dias Letivos Previstos no Mês
            </label>
            <input
              type="number"
              min={0}
              max={31}
              value={diasLetivos}
              onChange={(e) => setDiasLetivos(Number(e.target.value))}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 font-semibold"
            />
            <p className="text-[11px] text-slate-400 mt-1">
              Utilizado no cálculo de metas e relatórios de uso dos recursos.
            </p>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              Tema Pedagógico / Foco Curricular
            </label>
            <input
              type="text"
              value={theme}
              onChange={(e) => setTheme(e.target.value)}
              placeholder="Ex: Semana da Ciência e Inovação, Mostra Cultural, Prova Brasil..."
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              Observações e Eventos Especiais da Escola
            </label>
            <textarea
              rows={3}
              value={observacoes}
              onChange={(e) => setObservacoes(e.target.value)}
              placeholder="Ex: Não agendar o laboratório na sexta-feira dia 23 devido à manutenção técnica. Conselho de classe nos dias 14 e 15."
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          {/* Footer */}
          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-200">
            <button
              type="button"
              onClick={closeMonthModal}
              className="px-4 py-2 font-semibold text-slate-600 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-5 py-2 font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors shadow-xs flex items-center gap-1.5 cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Salvar Alterações do Mês</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
