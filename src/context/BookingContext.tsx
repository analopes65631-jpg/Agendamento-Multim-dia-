import React, { createContext, useContext, useState, useEffect } from 'react';
import { Booking, Shift, ResourceId, ClassPeriodNumber, MonthInfo, ConflictAlert } from '../types';
import { INITIAL_MOCK_BOOKINGS, RESOURCES_LIST } from '../constants/schoolData';
import { formatDateToISO, MONTH_NAMES_PT } from '../utils/dateUtils';

interface BookingContextType {
  bookings: Booking[];
  selectedDate: string; // YYYY-MM-DD
  setSelectedDate: (date: string) => void;
  selectedMonth: number; // 0-11
  selectedYear: number;
  setSelectedMonthYear: (month: number, year: number) => void;
  activeShift: Shift;
  setActiveShift: (shift: Shift) => void;
  activeView: 'semanal' | 'mensal' | 'recursos' | 'tabela';
  setActiveView: (view: 'semanal' | 'mensal' | 'recursos' | 'tabela') => void;
  filterResource: ResourceId | 'todos';
  setFilterResource: (r: ResourceId | 'todos') => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  currentTeacher: string;
  setCurrentTeacher: (teacher: string) => void;
  
  // Month custom configuration ("editar o mês")
  monthsConfig: Record<string, MonthInfo>; // Key "YYYY-M"
  updateMonthConfig: (year: number, month: number, config: Partial<MonthInfo>) => void;
  currentMonthConfig: MonthInfo;

  // Actions
  addBooking: (booking: Omit<Booking, 'id' | 'createdAt'>) => { success: boolean; conflicts: ConflictAlert[] };
  batchAddBookings: (bookingsData: Omit<Booking, 'id' | 'createdAt'>[]) => { successCount: number; conflictCount: number };
  updateBooking: (id: string, updated: Partial<Booking>) => { success: boolean; conflicts: ConflictAlert[] };
  deleteBooking: (id: string) => void;
  deleteMultipleBookings: (ids: string[]) => void;
  duplicateBooking: (id: string, newDate?: string, newShift?: Shift) => void;
  checkConflicts: (candidate: { date: string; shift: Shift; periods: ClassPeriodNumber[]; resources: ResourceId[] }, ignoreBookingId?: string) => ConflictAlert[];
  resetToSampleData: () => void;

  // In-app Delete Confirmation Modal
  bookingToDelete: Booking | null;
  requestDeleteBooking: (booking: Booking) => void;
  confirmDeleteBooking: () => void;
  cancelDeleteBooking: () => void;

  // In-app Toast message
  toastMessage: string | null;
  showToast: (msg: string) => void;
  closeToast: () => void;

  // Modal controls
  isBookingModalOpen: boolean;
  openBookingModal: (prefill?: Partial<Booking>) => void;
  closeBookingModal: () => void;
  editingBooking: Booking | null;

  isBatchModalOpen: boolean;
  openBatchModal: () => void;
  closeBatchModal: () => void;

  isMonthModalOpen: boolean;
  openMonthModal: () => void;
  closeMonthModal: () => void;

  isPrintModalOpen: boolean;
  openPrintModal: () => void;
  closePrintModal: () => void;
}

const STORAGE_KEY_BOOKINGS = 'midiaescola_bookings_v2';
const STORAGE_KEY_MONTHS = 'midiaescola_months_v2';

const BookingContext = createContext<BookingContextType | undefined>(undefined);

export const BookingProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Initialize with current date
  const [selectedDate, setSelectedDate] = useState<string>(() => {
    try {
      return formatDateToISO(new Date());
    } catch {
      return '2026-10-28';
    }
  });
  const [selectedMonth, setSelectedMonth] = useState<number>(() => new Date().getMonth());
  const [selectedYear, setSelectedYear] = useState<number>(() => new Date().getFullYear());
  const [activeShift, setActiveShift] = useState<Shift>('matutino');
  const [activeView, setActiveView] = useState<'semanal' | 'mensal' | 'recursos' | 'tabela'>('semanal');
  const [filterResource, setFilterResource] = useState<ResourceId | 'todos'>('todos');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const [currentTeacher, setCurrentTeacherState] = useState<string>(() => {
    try {
      return localStorage.getItem('midiaescola_current_teacher') || '';
    } catch {
      return '';
    }
  });

  const setCurrentTeacher = (t: string) => {
    setCurrentTeacherState(t);
    try {
      localStorage.setItem('midiaescola_current_teacher', t);
    } catch {}
  };

  // Modals state
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);
  const [editingBooking, setEditingBooking] = useState<Booking | null>(null);
  const [isBatchModalOpen, setIsBatchModalOpen] = useState(false);
  const [isMonthModalOpen, setIsMonthModalOpen] = useState(false);
  const [isPrintModalOpen, setIsPrintModalOpen] = useState(false);

  // In-app Delete Confirmation state
  const [bookingToDelete, setBookingToDelete] = useState<Booking | null>(null);

  // In-app Toast message state
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
  };

  const closeToast = () => {
    setToastMessage(null);
  };

  // Load Bookings from localStorage or use Mock
  const [bookings, setBookings] = useState<Booking[]>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY_BOOKINGS);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed.map((b: any) => ({
            ...b,
            periods: Array.isArray(b.periods)
              ? (b.periods.filter((p: number) => p >= 1 && p <= 5) as ClassPeriodNumber[])
              : [1],
          }));
        }
      }
    } catch {
      // ignore
    }
    return INITIAL_MOCK_BOOKINGS;
  });

  // Load Months config
  const [monthsConfig, setMonthsConfig] = useState<Record<string, MonthInfo>>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY_MONTHS);
      if (stored) return JSON.parse(stored);
    } catch {
      // ignore
    }
    return {
      '2026-9': {
        year: 2026,
        month: 9,
        diasLetivos: 21,
        observacoes: 'Mês das Avaliações Bimestrais e Semana de Ciência & Tecnologia.',
        theme: 'Inovação e Pesquisa Científica',
      },
      '2026-10': {
        year: 2026,
        month: 10,
        diasLetivos: 19,
        observacoes: 'Feira Cultural Escolar e Mostra de Talentos.',
        theme: 'Diversidade Cultural e Artes',
      },
    };
  });

  // Save to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_BOOKINGS, JSON.stringify(bookings));
    } catch (e) {
      console.error('Failed to save bookings', e);
    }
  }, [bookings]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_MONTHS, JSON.stringify(monthsConfig));
    } catch (e) {
      console.error('Failed to save months', e);
    }
  }, [monthsConfig]);

  // Sync selectedMonth and selectedYear when selectedDate changes
  const handleSetSelectedDate = (date: string) => {
    setSelectedDate(date);
    const [y, m] = date.split('-').map(Number);
    setSelectedYear(y);
    setSelectedMonth(m - 1);
  };

  const setSelectedMonthYear = (month: number, year: number) => {
    setSelectedMonth(month);
    setSelectedYear(year);
    // keep selectedDate within that month
    const currentDate = new Date(year, month, 15);
    setSelectedDate(formatDateToISO(currentDate));
  };

  const currentMonthKey = `${selectedYear}-${selectedMonth}`;
  const currentMonthConfig: MonthInfo = monthsConfig[currentMonthKey] || {
    year: selectedYear,
    month: selectedMonth,
    diasLetivos: 20,
    observacoes: `Planejamento letivo de ${MONTH_NAMES_PT[selectedMonth]} de ${selectedYear}.`,
    theme: 'Projetos Pedagógicos Integradores',
  };

  const updateMonthConfig = (year: number, month: number, config: Partial<MonthInfo>) => {
    const key = `${year}-${month}`;
    setMonthsConfig((prev) => ({
      ...prev,
      [key]: {
        ...(prev[key] || { year, month, diasLetivos: 20, observacoes: '', theme: '' }),
        ...config,
      },
    }));
  };

  /**
   * Conflict Detection Engine:
   * Checks if candidate resources are already booked for the same Date + Shift + Period.
   * Takes into account total available units (e.g. if we have 4 Datashows, up to 4 can be booked simultaneously;
   * spaces like Biblioteca or Patio only have 1 unit so only 1 can be booked).
   */
  const checkConflicts = (
    candidate: { date: string; shift: Shift; periods: ClassPeriodNumber[]; resources: ResourceId[] },
    ignoreBookingId?: string
  ): ConflictAlert[] => {
    const conflicts: ConflictAlert[] = [];

    // Filter relevant existing bookings
    const sameSlotBookings = bookings.filter((b) => {
      if (ignoreBookingId && b.id === ignoreBookingId) return false;
      if (b.status === 'cancelado') return false;
      return b.date === candidate.date && b.shift === candidate.shift;
    });

    candidate.periods.forEach((period) => {
      candidate.resources.forEach((resourceId) => {
        const resourceDef = RESOURCES_LIST.find((r) => r.id === resourceId);
        const maxCapacity = resourceDef?.totalUnits || 1;

        // Find how many bookings are using this resource in this period
        const overlapping = sameSlotBookings.filter(
          (b) => b.periods.includes(period) && b.resources.includes(resourceId)
        );

        if (overlapping.length >= maxCapacity) {
          overlapping.forEach((conflictingBooking) => {
            conflicts.push({
              resource: resourceId,
              period,
              conflictingBooking,
            });
          });
        }
      });
    });

    return conflicts;
  };

  const addBooking = (bookingData: Omit<Booking, 'id' | 'createdAt'>): { success: boolean; conflicts: ConflictAlert[] } => {
    const conflicts = checkConflicts(bookingData);
    if (conflicts.length > 0) {
      return { success: false, conflicts };
    }

    const newBooking: Booking = {
      ...bookingData,
      id: `book-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      createdAt: new Date().toISOString(),
      status: 'confirmado',
    };

    setBookings((prev) => [newBooking, ...prev]);
    showToast(`✅ Agendamento salvo! (${newBooking.turma} · ${newBooking.disciplina} · ${newBooking.professor})`);
    return { success: true, conflicts: [] };
  };

  const batchAddBookings = (
    bookingsData: Omit<Booking, 'id' | 'createdAt'>[]
  ): { successCount: number; conflictCount: number } => {
    let successCount = 0;
    let conflictCount = 0;
    const newItems: Booking[] = [];

    // We simulate step by step to avoid intra-batch conflicts
    const currentBookings = [...bookings];

    bookingsData.forEach((item) => {
      // Check conflict against current + newly added
      const overlapping = currentBookings.filter(
        (b) =>
          b.status !== 'cancelado' &&
          b.date === item.date &&
          b.shift === item.shift &&
          item.periods.some((p) => b.periods.includes(p)) &&
          item.resources.some((r) => b.resources.includes(r))
      );

      // Check max capacity for each resource
      let hasConflict = false;
      for (const resId of item.resources) {
        const resDef = RESOURCES_LIST.find((r) => r.id === resId);
        const maxUnits = resDef?.totalUnits || 1;
        for (const p of item.periods) {
          const usedCount = overlapping.filter((b) => b.periods.includes(p) && b.resources.includes(resId)).length;
          if (usedCount >= maxUnits) {
            hasConflict = true;
            break;
          }
        }
        if (hasConflict) break;
      }

      if (hasConflict) {
        conflictCount++;
      } else {
        const newBooking: Booking = {
          ...item,
          id: `book-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`,
          createdAt: new Date().toISOString(),
          status: 'confirmado',
        };
        newItems.push(newBooking);
        currentBookings.push(newBooking);
        successCount++;
      }
    });

    if (newItems.length > 0) {
      setBookings((prev) => [...newItems, ...prev]);
      showToast(`✅ ${newItems.length} agendamentos criados com sucesso!`);
    }

    return { successCount, conflictCount };
  };

  const updateBooking = (id: string, updated: Partial<Booking>): { success: boolean; conflicts: ConflictAlert[] } => {
    const existing = bookings.find((b) => b.id === id);
    if (!existing) return { success: false, conflicts: [] };

    const merged = { ...existing, ...updated };
    const conflicts = checkConflicts(
      {
        date: merged.date,
        shift: merged.shift,
        periods: merged.periods,
        resources: merged.resources,
      },
      id
    );

    if (conflicts.length > 0) {
      return { success: false, conflicts };
    }

    setBookings((prev) => prev.map((b) => (b.id === id ? merged : b)));
    showToast(`✅ Agendamento alterado! (${merged.turma} · ${merged.disciplina} · ${merged.professor})`);
    return { success: true, conflicts: [] };
  };

  const deleteBooking = (id: string) => {
    setBookings((prev) => prev.filter((b) => b.id !== id));
    showToast('Agendamento excluído com sucesso.');
  };

  const deleteMultipleBookings = (ids: string[]) => {
    if (ids.length === 0) return;
    setBookings((prev) => prev.filter((b) => !ids.includes(b.id)));
    showToast(`${ids.length} ${ids.length === 1 ? 'agendamento excluído' : 'agendamentos excluídos'} com sucesso.`);
  };

  const requestDeleteBooking = (booking: Booking) => {
    setBookingToDelete(booking);
  };

  const confirmDeleteBooking = () => {
    if (bookingToDelete) {
      deleteBooking(bookingToDelete.id);
      setBookingToDelete(null);
    }
  };

  const cancelDeleteBooking = () => {
    setBookingToDelete(null);
  };

  const duplicateBooking = (id: string, newDate?: string, newShift?: Shift) => {
    const original = bookings.find((b) => b.id === id);
    if (!original) return;

    const copyData: Omit<Booking, 'id' | 'createdAt'> = {
      ...original,
      date: newDate || original.date,
      shift: newShift || original.shift,
      activityDescription: `${original.activityDescription} (Cópia)`,
    };

    addBooking(copyData);
  };

  const resetToSampleData = () => {
    setBookings(INITIAL_MOCK_BOOKINGS);
    setSelectedDate('2026-10-26');
    setSelectedMonth(9);
    setSelectedYear(2026);
    setActiveShift('matutino');
  };

  const openBookingModal = (prefill?: Partial<Booking>) => {
    if (prefill && prefill.id) {
      setEditingBooking(prefill as Booking);
    } else if (prefill) {
      setEditingBooking({
        id: '',
        date: prefill.date || selectedDate,
        shift: prefill.shift || activeShift,
        periods: prefill.periods || [1],
        turma: prefill.turma || '',
        disciplina: prefill.disciplina || '',
        professor: prefill.professor || currentTeacher || '',
        resources: prefill.resources || ['datashow'],
        activityDescription: prefill.activityDescription || '',
        createdAt: '',
        status: 'confirmado',
        ...prefill,
      } as Booking);
    } else {
      setEditingBooking({
        id: '',
        date: selectedDate,
        shift: activeShift,
        periods: [1],
        turma: '',
        disciplina: '',
        professor: currentTeacher || '',
        resources: ['datashow'],
        activityDescription: '',
        createdAt: '',
        status: 'confirmado',
      } as Booking);
    }
    setIsBookingModalOpen(true);
  };

  const closeBookingModal = () => {
    setIsBookingModalOpen(false);
    setEditingBooking(null);
  };

  const openBatchModal = () => setIsBatchModalOpen(true);
  const closeBatchModal = () => setIsBatchModalOpen(false);

  const openMonthModal = () => setIsMonthModalOpen(true);
  const closeMonthModal = () => setIsMonthModalOpen(false);

  const openPrintModal = () => setIsPrintModalOpen(true);
  const closePrintModal = () => setIsPrintModalOpen(false);

  return (
    <BookingContext.Provider
      value={{
        bookings,
        selectedDate,
        setSelectedDate: handleSetSelectedDate,
        selectedMonth,
        selectedYear,
        setSelectedMonthYear,
        activeShift,
        setActiveShift,
        activeView,
        setActiveView,
        filterResource,
        setFilterResource,
        searchQuery,
        setSearchQuery,
        currentTeacher,
        setCurrentTeacher,
        monthsConfig,
        updateMonthConfig,
        currentMonthConfig,
        addBooking,
        batchAddBookings,
        updateBooking,
        deleteBooking,
        deleteMultipleBookings,
        duplicateBooking,
        checkConflicts,
        resetToSampleData,
        bookingToDelete,
        requestDeleteBooking,
        confirmDeleteBooking,
        cancelDeleteBooking,
        toastMessage,
        showToast,
        closeToast,
        isBookingModalOpen,
        openBookingModal,
        closeBookingModal,
        editingBooking,
        isBatchModalOpen,
        openBatchModal,
        closeBatchModal,
        isMonthModalOpen,
        openMonthModal,
        closeMonthModal,
        isPrintModalOpen,
        openPrintModal,
        closePrintModal,
      }}
    >
      {children}
    </BookingContext.Provider>
  );
};

export const useBookings = () => {
  const context = useContext(BookingContext);
  if (!context) {
    throw new Error('useBookings must be used within a BookingProvider');
  }
  return context;
};
