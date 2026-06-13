import React, { useState } from 'react';
import { Bell, ChevronRight, Car, ChevronDown } from 'lucide-react';
import { Vehicle } from '../types';
import { weekOptions, monthOptions, yearOptions } from './DashboardView';

interface HeaderProps {
  activeVehicle: Vehicle;
  vehicles: Vehicle[];
  onSelectVehicle: (v: Vehicle) => void;
  onOpenNotifications?: () => void;
  
  // Dashboard filter states
  isDashboard: boolean;
  period?: 'semanal' | 'mensal' | 'anual';
  setPeriod?: (p: 'semanal' | 'mensal' | 'anual') => void;
  selectedWeekIndex?: number;
  setSelectedWeekIndex?: (idx: number) => void;
  selectedMonthIndex?: number;
  setSelectedMonthIndex?: (idx: number) => void;
  selectedYearIndex?: number;
  setSelectedYearIndex?: (idx: number) => void;
  
  // Collapse control
  isHeaderCollapsed: boolean;
  setIsHeaderCollapsed: (collapsed: boolean) => void;
}

export default function Header({
  activeVehicle,
  vehicles,
  onSelectVehicle,
  isDashboard,
  period = 'semanal',
  setPeriod,
  selectedWeekIndex = 0,
  setSelectedWeekIndex,
  selectedMonthIndex = 0,
  setSelectedMonthIndex,
  selectedYearIndex = 0,
  setSelectedYearIndex,
  isHeaderCollapsed,
  setIsHeaderCollapsed,
}: HeaderProps) {
  const [vehicleDropdownOpen, setVehicleDropdownOpen] = useState(false);
  const [periodDropdownOpen, setPeriodDropdownOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState([
    { id: 1, text: 'Lembrete: Troca de óleo daqui a 500 km', read: false, time: 'Hoje' },
    { id: 2, text: 'Faturamento de R$ 420.00 importado com sucesso!', read: true, time: 'Ontem' },
    { id: 3, text: 'Gasolina subiu na sua região (Média R$ 5,89/L)', read: true, time: '2 dias atrás' },
  ]);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const handleMarkAsRead = (id: number) => {
    setNotifications(
      notifications.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  };

  return (
    <header className={`relative w-full bg-white dark:bg-[#0e0e12] border-b border-slate-200/80 dark:border-slate-800 shadow-md flex flex-col transition-transform duration-300 ${
      isHeaderCollapsed ? '-translate-y-full' : 'translate-y-0'
    }`}>
      
      {/* Row 1: Vehicle selection and notifications bell */}
      <div className="px-5 h-16 flex items-center justify-between">
        {/* Vehicle Selector */}
        <div className="flex items-center gap-3 flex-1 min-w-0">
          <div className="relative flex-1 max-w-[300px]">
            <button
              onClick={() => setVehicleDropdownOpen(!vehicleDropdownOpen)}
              id="vehicle-selector-btn"
              className="flex items-center gap-2.5 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors px-3 py-1.5 rounded-full border border-slate-200/50 dark:border-slate-700/50 w-full text-left cursor-pointer"
            >
              <Car className="text-blue-600 dark:text-blue-400 w-5 h-5 shrink-0" />
              <div className="flex flex-col min-w-0 flex-1">
                <span className="text-xs font-bold text-slate-800 dark:text-slate-100 truncate leading-tight">
                  {activeVehicle.name}
                </span>
                <div className="flex items-center gap-1 text-[9.5px] text-slate-500 dark:text-slate-400 font-bold uppercase leading-none mt-0.5 whitespace-nowrap">
                  <span>{activeVehicle.plate}</span>
                  <span className="w-1 h-1 rounded-full bg-slate-300 dark:bg-slate-600"></span>
                  <span>{activeVehicle.mileage.toLocaleString('pt-BR')} km</span>
                </div>
              </div>
              <ChevronRight className={`text-slate-400 w-4.5 h-4.5 shrink-0 transition-transform ${vehicleDropdownOpen ? 'rotate-90' : 'rotate-0'}`} />
            </button>

            {vehicleDropdownOpen && (
              <>
                <div
                  className="fixed inset-0 z-10"
                  onClick={() => setVehicleDropdownOpen(false)}
                ></div>
                <div className="absolute top-full left-0 right-0 mt-2 bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 rounded-2xl shadow-xl z-20 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-150">
                  <div className="px-3 py-2 text-[10px] font-bold text-slate-400 uppercase tracking-wider bg-slate-50 dark:bg-slate-900 border-b border-slate-100 dark:border-slate-800">
                    Seus Veículos
                  </div>
                  <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-48 overflow-y-auto">
                    {vehicles.map((v) => (
                      <button
                        key={v.id}
                        onClick={() => {
                          onSelectVehicle(v);
                          setVehicleDropdownOpen(false);
                        }}
                        className={`flex flex-col items-start w-full px-4 py-2.5 hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors cursor-pointer ${
                          v.id === activeVehicle.id
                            ? 'bg-blue-50/50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 font-medium'
                            : 'text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        <span className="text-xs font-semibold">{v.name}</span>
                        <span className="text-[10px] text-slate-500 dark:text-slate-400">
                          {v.plate} • {v.mileage.toLocaleString('pt-BR')} km
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Notifications Bell */}
        <div className="flex items-center gap-1 bg-slate-50/50 dark:bg-slate-800/20 p-1 rounded-full border border-slate-200/50 dark:border-slate-700/50 mr-1 sm:mr-3">
          <div className="relative">
            <button
              onClick={() => setNotifOpen(!notifOpen)}
              id="notifications-btn"
              className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-blue-600 dark:text-blue-400 relative transition-colors focus:outline-none cursor-pointer"
            >
              <Bell className="w-4 h-4 pointer-events-none" />
              {unreadCount > 0 && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full animate-pulse"></span>
              )}
            </button>

            {notifOpen && (
              <>
                <div
                  className="fixed inset-0 z-10"
                  onClick={() => setNotifOpen(false)}
                ></div>
                <div className="absolute right-0 mt-2 w-72 bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 rounded-2xl shadow-2xl z-20 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-150">
                  <div className="px-4 py-3 flex items-center justify-between border-b border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-900">
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-100">
                      Notificações
                    </span>
                    {unreadCount > 0 && (
                      <span className="text-[10px] bg-red-100 text-red-600 px-1.5 py-0.5 rounded-full font-semibold">
                        {unreadCount} novas
                      </span>
                    )}
                  </div>
                  <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-64 overflow-y-auto">
                    {notifications.length === 0 ? (
                      <div className="px-4 py-6 text-center text-xs text-slate-400">
                        Nenhuma notificação nova.
                      </div>
                    ) : (
                      notifications.map((notif) => (
                        <div
                          key={notif.id}
                          className={`p-3 text-left transition-colors cursor-pointer ${
                            notif.read
                              ? 'opacity-70 bg-white dark:bg-slate-800'
                              : 'bg-blue-50/20 dark:bg-blue-900/10'
                          }`}
                          onClick={() => handleMarkAsRead(notif.id)}
                        >
                          <p className="text-xs text-slate-700 dark:text-slate-300">
                            {notif.text}
                          </p>
                          <span className="text-[9px] text-slate-400 block mt-1 font-semibold">
                            {notif.time}
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Row 2: Shared Period toggles & drop-down selects (ONLY shown on DashboardView) */}
      {isDashboard && (
        <div className="px-5 pb-4 pt-1 flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4 border-t border-slate-100 dark:border-slate-800/80 bg-slate-50/30 dark:bg-slate-950/20 shadow-inner">
          {/* Segmented Period Control */}
          <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-xl w-full max-w-[280px] shadow-sm shrink-0">
            <button
              onClick={() => {
                setPeriod?.('semanal');
                setPeriodDropdownOpen(false);
              }}
              className={`flex-1 py-1.5 text-[12px] sm:text-[13px] font-black rounded-lg transition-all cursor-pointer ${
                period === 'semanal'
                  ? 'bg-white dark:bg-slate-700 text-blue-600 dark:text-blue-400 shadow-sm'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-100'
              }`}
            >
              Semanal
            </button>
            <button
              onClick={() => {
                setPeriod?.('mensal');
                setPeriodDropdownOpen(false);
              }}
              className={`flex-1 py-1.5 text-[12px] sm:text-[13px] font-black rounded-lg transition-all cursor-pointer ${
                period === 'mensal'
                  ? 'bg-white dark:bg-slate-700 text-blue-600 dark:text-blue-400 shadow-sm'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-100'
              }`}
            >
              Mensal
            </button>
            <button
              onClick={() => {
                setPeriod?.('anual');
                setPeriodDropdownOpen(false);
              }}
              className={`flex-1 py-1.5 text-[12px] sm:text-[13px] font-black rounded-lg transition-all cursor-pointer ${
                period === 'anual'
                  ? 'bg-white dark:bg-slate-700 text-blue-600 dark:text-blue-400 shadow-sm'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-100'
              }`}
            >
              Anual
            </button>
          </div>

          {/* Period Selection Dropdown Options */}
          <div className="relative w-full max-w-[240px] shrink-0">
            <button
              type="button"
              onClick={() => setPeriodDropdownOpen(!periodDropdownOpen)}
              className="w-full h-8 px-3 flex items-center justify-between bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-[12px] sm:text-[13px] font-black text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700/60 transition-all shadow-sm cursor-pointer"
            >
              <span className="flex items-center gap-1.5 truncate">
                <span className="w-1.5 h-1.5 rounded-full bg-blue-500 shrink-0 select-none animate-pulse"></span>
                {period === 'semanal'
                  ? (weekOptions[selectedWeekIndex]?.display || '')
                  : period === 'mensal'
                  ? (monthOptions[selectedMonthIndex]?.display || '')
                  : (yearOptions[selectedYearIndex]?.display || '')}
              </span>
              <ChevronDown className={`w-3.5 h-3.5 text-slate-400 shrink-0 transition-transform duration-200 ${periodDropdownOpen ? 'rotate-180' : 'rotate-0'}`} />
            </button>

            {periodDropdownOpen && (
              <>
                <div className="fixed inset-0 z-30" onClick={() => setPeriodDropdownOpen(false)}></div>
                <div className="absolute top-full left-0 right-0 mt-1 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl shadow-2xl z-40 overflow-hidden py-1 animate-in fade-in slide-in-from-top-1 duration-150">
                  {period === 'semanal' &&
                    weekOptions.map((opt, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => {
                          setSelectedWeekIndex?.(idx);
                          setPeriodDropdownOpen(false);
                        }}
                        className={`w-full text-left px-3 py-2 text-[11.5px] sm:text-[12px] font-black hover:bg-slate-50 dark:hover:bg-slate-705 flex items-center justify-between transition-colors cursor-pointer ${
                          selectedWeekIndex === idx ? 'text-blue-600 dark:text-blue-400 bg-blue-50/50 dark:bg-blue-900/10' : 'text-slate-600 dark:text-slate-350'
                        }`}
                      >
                        <span className="truncate">{opt.label}</span>
                        {selectedWeekIndex === idx && <span className="w-1.5 h-1.5 rounded-full bg-blue-600 dark:bg-blue-400 shrink-0 animate-pulse"></span>}
                      </button>
                    ))}

                  {period === 'mensal' &&
                    monthOptions.map((opt, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => {
                          setSelectedMonthIndex?.(idx);
                          setPeriodDropdownOpen(false);
                        }}
                        className={`w-full text-left px-3 py-2 text-[11.5px] sm:text-[12px] font-black hover:bg-slate-50 dark:hover:bg-slate-705 flex items-center justify-between transition-colors cursor-pointer ${
                          selectedMonthIndex === idx ? 'text-blue-600 dark:text-blue-400 bg-blue-50/50 dark:bg-blue-900/10' : 'text-slate-600 dark:text-slate-355'
                        }`}
                      >
                        <span className="truncate">{opt.label}</span>
                        {selectedMonthIndex === idx && <span className="w-1.5 h-1.5 rounded-full bg-blue-600 dark:bg-blue-400 shrink-0 animate-pulse"></span>}
                      </button>
                    ))}

                  {period === 'anual' &&
                    yearOptions.map((opt, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => {
                          setSelectedYearIndex?.(idx);
                          setPeriodDropdownOpen(false);
                        }}
                        className={`w-full text-left px-3 py-2 text-[11.5px] sm:text-[12px] font-black hover:bg-slate-50 dark:hover:bg-slate-705 flex items-center justify-between transition-colors cursor-pointer ${
                          selectedYearIndex === idx ? 'text-blue-600 dark:text-blue-400 bg-blue-50/50 dark:bg-blue-900/10' : 'text-slate-600 dark:text-slate-355'
                        }`}
                      >
                        <span className="truncate">{opt.label}</span>
                        {selectedYearIndex === idx && <span className="w-1.5 h-1.5 rounded-full bg-blue-600 dark:bg-blue-400 shrink-0 animate-pulse"></span>}
                      </button>
                    ))}
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* Drawer slide-handle with stylish Arrow/Setas below filters */}
      <button
        type="button"
        onClick={() => setIsHeaderCollapsed(!isHeaderCollapsed)}
        className={`absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-[calc(100%-1px)] transition-all duration-300 flex items-center justify-center cursor-pointer shadow-md active:scale-95 group overflow-hidden border border-t-0 border-slate-200/60 dark:border-slate-800/85 rounded-b-xl ${
          isHeaderCollapsed
            ? 'w-24 h-6.5 bg-indigo-600 hover:bg-indigo-700 text-white shadow-indigo-600/15'
            : 'w-16 h-5 bg-white dark:bg-[#0e0e12] text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'
        }`}
        title={isHeaderCollapsed ? "Mostrar menu completo" : "Ocultar menu para economizar espaço"}
      >
        {/* Left and Right physical grip notch indicators */}
        <span className={`absolute w-1 h-1.5 rounded-full left-2.5 transition-colors duration-300 ${isHeaderCollapsed ? 'bg-indigo-300/40' : 'bg-slate-300 dark:bg-slate-700'}`} />
        <span className={`absolute w-1 h-1.5 rounded-full right-2.5 transition-colors duration-300 ${isHeaderCollapsed ? 'bg-indigo-300/40' : 'bg-slate-300 dark:bg-slate-700'}`} />

        <div className="flex items-center justify-center">
          <ChevronDown
            className={`w-4.5 h-4.5 transition-transform duration-500 ease-out ${
              isHeaderCollapsed ? 'rotate-0 animate-pulse' : 'rotate-180'
            }`}
          />
        </div>
      </button>
    </header>
  );
}
