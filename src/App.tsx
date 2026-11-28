import React from 'react';
import { BookingProvider, useBookings } from './context/BookingContext';
import { Header } from './components/Header';
import { MonthSelector } from './components/MonthSelector';
import { WeeklyScheduleGrid } from './components/WeeklyScheduleGrid';
import { BookingsTableView } from './components/BookingsTableView';
import { BookingModal } from './components/BookingModal';
import { BatchBookingModal } from './components/BatchBookingModal';
import { MonthConfigModal } from './components/MonthConfigModal';
import { PrintScheduleModal } from './components/PrintScheduleModal';
import { DeleteConfirmModal } from './components/DeleteConfirmModal';
import { Toast } from './components/Toast';
import { RotateCcw } from 'lucide-react';

const AppContent: React.FC = () => {
  const { activeView, resetToSampleData } = useBookings();

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans">
      {/* 1. Header */}
      <Header />

      {/* 2. Month Navigation & Shift Bar */}
      <MonthSelector />

      {/* 3. Main Workspace: Schedule Timetable */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-5">
        {activeView === 'semanal' && <WeeklyScheduleGrid />}
        {activeView === 'tabela' && <BookingsTableView />}
      </main>

      {/* 4. Footer */}
      <footer className="border-t border-slate-200 bg-white py-3.5 px-4 sm:px-6 lg:px-8 mt-auto no-print">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-slate-700">MídiaEscola</span>
            <span>·</span>
            <span>Agendamento de Projetores, Equipamentos e Espaços Pedagógicos</span>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => resetToSampleData()}
              className="flex items-center gap-1 text-slate-400 hover:text-indigo-600 transition-colors cursor-pointer text-[11px]"
              title="Restaurar dados de demonstração da escola"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Restaurar Demonstração</span>
            </button>
          </div>
        </div>
      </footer>

      {/* 5. Modals & Alerts */}
      <BookingModal />
      <BatchBookingModal />
      <MonthConfigModal />
      <PrintScheduleModal />
      <DeleteConfirmModal />
      <Toast />
    </div>
  );
};

export default function App() {
  return (
    <BookingProvider>
      <AppContent />
    </BookingProvider>
  );
}
