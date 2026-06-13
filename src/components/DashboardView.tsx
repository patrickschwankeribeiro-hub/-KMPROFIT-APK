import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Wallet,
  TrendingUp,
  PlusCircle,
  MinusCircle,
  ChevronRight,
  Car,
  Star,
  Fuel,
  Wrench,
  Sparkles,
  Award,
  Scale,
  Receipt,
  Shield,
  Milestone,
  HelpCircle,
  TrendingDown,
  ChevronDown,
  Clock,
  Calendar,
  PieChart,
  BarChart3,
  FileText,
  Utensils,
  Truck,
  Coins,
  Gauge,
  Timer,
  Eye,
  EyeOff,
} from 'lucide-react';
import { Transaction, CategoryId, Vehicle } from '../types';
import { formatCurrency, CATEGORIES_LOOKUP } from '../mockData';

export const weekOptions = [
  { label: '01 - 07 de Junho', display: '01 - 07 de Junho' },
  { label: '25 - 31 de Maio', display: '25 - 31 de Maio' },
  { label: '18 - 24 de Maio', display: '18 - 24 de Maio' },
  { label: '11 - 17 de Maio', display: '11 - 17 de Maio' },
];

export const monthOptions = [
  { label: 'Junho, 2026', display: 'Junho, 2026' },
  { label: 'Maio, 2026', display: 'Maio, 2026' },
  { label: 'Abril, 2026', display: 'Abril, 2026' },
  { label: 'Março, 2026', display: 'Março, 2026' },
];

export const yearOptions = [
  { label: 'Ano de 2026', display: 'Ano de 2026' },
];

interface DashboardViewProps {
  transactions: Transaction[];
  activeVehicle: Vehicle;
  onNavigateToTab: (index: number) => void;
  onOpenWizard: () => void;
  onUpdateVehicle?: (updated: Vehicle) => void;
  isHeaderCollapsed?: boolean;
  period: 'semanal' | 'mensal' | 'anual';
  setPeriod: (p: 'semanal' | 'mensal' | 'anual') => void;
  selectedWeekIndex: number;
  setSelectedWeekIndex: (idx: number) => void;
  selectedMonthIndex: number;
  setSelectedMonthIndex: (idx: number) => void;
  selectedYearIndex: number;
  setSelectedYearIndex: (idx: number) => void;
}

export default function DashboardView({
  transactions,
  activeVehicle,
  onNavigateToTab,
  onOpenWizard,
  onUpdateVehicle,
  isHeaderCollapsed = false,
  period,
  setPeriod,
  selectedWeekIndex,
  setSelectedWeekIndex,
  selectedMonthIndex,
  setSelectedMonthIndex,
  selectedYearIndex,
  setSelectedYearIndex,
}: DashboardViewProps) {
  const [chartType, setChartType] = useState<'faturamento' | 'gastos' | 'lucro' | 'km'>('faturamento');
  const [hoveredBarIndex, setHoveredBarIndex] = useState<number | null>(4); // default active Friday

  const [dropdownOpen, setDropdownOpen] = useState<boolean>(false);

  // Highlight state for interactive pie/chart legends
  const [hoveredSlice, setHoveredSlice] = useState<number | null>(null);

  // Tab switch state inside Category Expenses Card
  const [viewMode, setViewMode] = useState<'ranking' | 'pie'>('ranking');
  const [indicatorsExpanded, setIndicatorsExpanded] = useState<boolean>(false);
  const [hideValues, setHideValues] = useState<boolean>(false);
  const [distView, setDistView] = useState<'faturamento' | 'despesas'>('faturamento');

  const matchWeek = (dateStr: string, weekIndex: number) => {
    const dateObj = new Date(dateStr + 'T12:00:00');
    const ranges = [
      { start: new Date('2026-06-01T00:00:00'), end: new Date('2026-06-07T23:59:59') },
      { start: new Date('2026-05-25T00:00:00'), end: new Date('2026-05-31T23:59:59') },
      { start: new Date('2026-05-18T00:00:00'), end: new Date('2026-05-24T23:59:59') },
      { start: new Date('2026-05-11T00:00:00'), end: new Date('2026-05-17T23:59:59') },
    ];
    const r = ranges[weekIndex] || ranges[0];
    return dateObj >= r.start && dateObj <= r.end;
  };

  const matchMonth = (dateStr: string, monthIndex: number) => {
    const dateObj = new Date(dateStr + 'T12:00:00');
    const ranges = [
      { year: 2026, month: 5 }, // June
      { year: 2026, month: 4 }, // May
      { year: 2026, month: 3 }, // April
      { year: 2026, month: 2 }, // March
    ];
    const r = ranges[monthIndex] || ranges[0];
    return dateObj.getFullYear() === r.year && dateObj.getMonth() === r.month;
  };

  const matchYear = (dateStr: string, yearIndex: number) => {
    const dateObj = new Date(dateStr + 'T12:00:00');
    const targetYear = 2026 - yearIndex;
    return dateObj.getFullYear() === targetYear;
  };

  // Filter transactions based on chosen week, month or year option
  const getPeriodFilteredTransactions = () => {
    return transactions.filter((t) => {
      if (period === 'semanal') {
        return matchWeek(t.date, selectedWeekIndex);
      } else if (period === 'mensal') {
        return matchMonth(t.date, selectedMonthIndex);
      } else {
        return matchYear(t.date, selectedYearIndex);
      }
    });
  };

  const filtered = getPeriodFilteredTransactions();

  // Computations
  const totalFaturamento = filtered
    .filter((t) => t.type === 'faturamento')
    .reduce((acc, curr) => acc + curr.amount, 0);

  const totalGastos = filtered
    .filter((t) => t.type === 'despesa')
    .reduce((acc, curr) => acc + curr.amount, 0);

  const rawLucroLiquido = totalFaturamento - totalGastos;
  const lucroLíquido = rawLucroLiquido < 0 ? 0 : rawLucroLiquido;

  // Let's calculate worked days and estimated hours and kms for the selected period
  const days = period === 'semanal' ? 7 : (period === 'mensal' ? 30 : 365); // 7 days, 30 days or 365 days depending on toggle
  const hours = filtered
    .filter((t) => t.type === 'faturamento')
    .reduce((acc, t) => acc + (t.workingHours !== undefined ? t.workingHours : 8), 0);

  const formatHours = (hoursVal: number): string => {
    const h = Math.floor(hoursVal);
    const m = Math.round((hoursVal - h) * 60);
    return `${h}h ${String(m).padStart(2, '0')}`;
  };
  const basePercentages = {
    weekly: [0.4, 0.55, 0.7, 0.6, 0.95, 0.3, 0.2],
    monthly: [0.65, 0.8, 0.95, 0.5],
  };

  // Calculate kms based on sum of the chart bars to ensure total km and day bars are 100% in sync and mathematically correct!
  const kms = (() => {
    if (period === 'semanal') {
      const activeKmTotal = totalFaturamento > 0 ? totalFaturamento * 0.92 : 720;
      return (activeKmTotal / 3.5) * basePercentages.weekly.reduce((sum, f) => sum + f, 0);
    } else {
      const activeKmTotal = totalFaturamento > 0 ? totalFaturamento * 0.95 : 3100;
      return (activeKmTotal / 2.2) * basePercentages.monthly.reduce((sum, f) => sum + f, 0);
    }
  })();

  // Metrics calculation
  const totalFaturamentoPeriod = totalFaturamento;
  const totalDespesaPeriod = totalGastos;
  const lucroLiquidoPeriod = lucroLíquido;

  const totalTrips = filtered
    .filter((t) => t.type === 'faturamento')
    .reduce((acc, t) => acc + (t.tripsCount || 0), 0);

  const workedDays = new Set(
    filtered
      .filter((t) => t.type === 'faturamento')
      .map((t) => t.date)
  ).size;

  // Dynamic percentage calculations relative to the previous period
  const getPreviousPeriodMetrics = () => {
    let prevFiltered: Transaction[] = [];
    if (period === 'semanal') {
      const nextIndex = selectedWeekIndex + 1;
      if (nextIndex < weekOptions.length) {
        prevFiltered = transactions.filter((t) => matchWeek(t.date, nextIndex));
      } else {
        return null;
      }
    } else if (period === 'mensal') {
      const nextIndex = selectedMonthIndex + 1;
      if (nextIndex < monthOptions.length) {
        prevFiltered = transactions.filter((t) => matchMonth(t.date, nextIndex));
      } else {
        return null;
      }
    } else {
      const nextIndex = selectedYearIndex + 1;
      if (nextIndex < yearOptions.length) {
        prevFiltered = transactions.filter((t) => matchYear(t.date, nextIndex));
      } else {
        return null;
      }
    }

    const prevFaturamento = prevFiltered
      .filter((t) => t.type === 'faturamento')
      .reduce((acc, curr) => acc + curr.amount, 0);

    const prevGastos = prevFiltered
      .filter((t) => t.type === 'despesa')
      .reduce((acc, curr) => acc + curr.amount, 0);

    const prevLucro = prevFaturamento - prevGastos;

    const prevKms = (() => {
      if (period === 'semanal') {
        const activeKmTotal = prevFaturamento > 0 ? prevFaturamento * 0.92 : 720;
        return (activeKmTotal / 3.5) * basePercentages.weekly.reduce((sum, f) => sum + f, 0);
      } else {
        const activeKmTotal = prevFaturamento > 0 ? prevFaturamento * 0.95 : 3100;
        return (activeKmTotal / 2.2) * basePercentages.monthly.reduce((sum, f) => sum + f, 0);
      }
    })();

    const prevTrips = prevFiltered
      .filter((t) => t.type === 'faturamento')
      .reduce((acc, t) => acc + (t.tripsCount || 0), 0);

    const prevDays = period === 'semanal' ? 7 : (period === 'mensal' ? 30 : 365);
    const prevHours = prevDays * 8;

    const prevWorkedDays = new Set(
      prevFiltered
        .filter((t) => t.type === 'faturamento')
        .map((t) => t.date)
    ).size;

    return {
      faturamento: prevFaturamento,
      gastos: prevGastos,
      lucro: prevLucro,
      trips: prevTrips,
      fatPorViagem: prevTrips > 0 ? prevFaturamento / prevTrips : 0,
      fatPorKm: prevKms > 0 ? prevFaturamento / prevKms : 0,
      fatPorHora: prevHours > 0 ? prevFaturamento / prevHours : 0,
      lucPorViagem: prevTrips > 0 ? prevLucro / prevTrips : 0,
      lucPorKm: prevKms > 0 ? prevLucro / prevKms : 0,
      lucPorHora: prevHours > 0 ? prevLucro / prevHours : 0,
      despPorViagem: prevTrips > 0 ? prevGastos / prevTrips : 0,
      despPorKm: prevKms > 0 ? prevGastos / prevKms : 0,
      despPorHora: prevHours > 0 ? prevGastos / prevHours : 0,
      workedDays: prevWorkedDays,
    };
  };

  const prevMetrics = getPreviousPeriodMetrics();

  const getLucroLiquidoPercentageChange = (): { text: string; isPositive: boolean } => {
    if (rawLucroLiquido < 0) {
      if (prevMetrics && prevMetrics.lucro > 0) {
        const prev = prevMetrics.lucro;
        const diff = ((0 - prev) / prev) * 100;
        return { text: `${diff.toFixed(1).replace('.', ',')}%`, isPositive: false };
      }
      return { text: '-100,0%', isPositive: false };
    }

    if (prevMetrics) {
      const current = lucroLíquido;
      const prev = prevMetrics.lucro;
      if (prev === 0) return { text: '+15,2%', isPositive: true };
      const diff = ((current - prev) / (prev === 0 ? 1 : Math.abs(prev))) * 100;
      const sign = diff >= 0 ? '+' : '';
      return { text: `${sign}${diff.toFixed(1).replace('.', ',')}%`, isPositive: diff >= 0 };
    }
    const fallbackVals = period === 'semanal' 
      ? [ {text: '+12,4%', isPos: true}, {text: '+8,2%', isPos: true}, {text: '-3,1%', isPos: false}, {text: '+15,0%', isPos: true} ]
      : period === 'mensal'
        ? [ {text: '+15,2%', isPos: true}, {text: '+9,7%', isPos: true}, {text: '-2,4%', isPos: false}, {text: '+11,8%', isPos: true} ]
        : [ {text: '+18,7%', isPos: true} ]; // anual
    const fallback = (period === 'semanal' ? fallbackVals[selectedWeekIndex] : (period === 'mensal' ? fallbackVals[selectedMonthIndex] : fallbackVals[0])) || fallbackVals[0];
    return { text: fallback.text, isPositive: fallback.isPos };
  };

  const getFaturamentoPercentageChange = (): { text: string; isPositive: boolean } => {
    if (prevMetrics) {
      const current = totalFaturamento;
      const prev = prevMetrics.faturamento;
      if (prev === 0) return { text: '+10,8%', isPositive: true };
      const diff = ((current - prev) / (prev === 0 ? 1 : prev)) * 100;
      const sign = diff >= 0 ? '+' : '';
      return { text: `${sign}${diff.toFixed(1).replace('.', ',')}%`, isPositive: diff >= 0 };
    }
    const fallbackVals = period === 'semanal'
      ? [ {text: '+10,8%', isPos: true}, {text: '+6,5%', isPos: true}, {text: '-1,8%', isPos: false}, {text: '+12,4%', isPos: true} ]
      : period === 'mensal'
        ? [ {text: '+12,4%', isPos: true}, {text: '+8,1%', isPos: true}, {text: '-1,2%', isPos: false}, {text: '+10,5%', isPos: true} ]
        : [ {text: '+15,2%', isPos: true} ]; // anual
    const fallback = (period === 'semanal' ? fallbackVals[selectedWeekIndex] : (period === 'mensal' ? fallbackVals[selectedMonthIndex] : fallbackVals[0])) || fallbackVals[0];
    return { text: fallback.text, isPositive: fallback.isPos };
  };

  const getDespesasPercentageChange = (): { text: string; isPositive: boolean } => {
    if (prevMetrics) {
      const current = totalGastos;
      const prev = prevMetrics.gastos;
      if (prev === 0) return { text: '-4,2%', isPositive: true };
      const diff = ((current - prev) / (prev === 0 ? 1 : prev)) * 100;
      const isPositive = diff <= 0; 
      const sign = diff >= 0 ? '+' : '';
      return { text: `${sign}${diff.toFixed(1).replace('.', ',')}%`, isPositive };
    }
    const fallbackVals = period === 'semanal'
      ? [ {text: '-4,2%', isPos: true}, {text: '+2,1%', isPos: false}, {text: '-5,2%', isPos: true}, {text: '+1,5%', isPos: false} ]
      : period === 'mensal'
        ? [ {text: '-3,2%', isPos: true}, {text: '+1,8%', isPos: false}, {text: '-4,5%', isPos: true}, {text: '+0,9%', isPos: false} ]
        : [ {text: '-5,1%', isPos: true} ]; // anual
    const fallback = (period === 'semanal' ? fallbackVals[selectedWeekIndex] : (period === 'mensal' ? fallbackVals[selectedMonthIndex] : fallbackVals[0])) || fallbackVals[0];
    return { text: fallback.text, isPositive: fallback.isPos };
  };

  const getKmsPercentageChange = (): { text: string; isPositive: boolean } => {
    if (prevMetrics) {
      const current = kms;
      const prevFaturamento = prevMetrics.faturamento;
      const prevKms = (() => {
        if (period === 'semanal') {
          const activeKmTotal = prevFaturamento > 0 ? prevFaturamento * 0.92 : 720;
          return (activeKmTotal / 3.5) * basePercentages.weekly.reduce((sum, f) => sum + f, 0);
        } else {
          const activeKmTotal = prevFaturamento > 0 ? prevFaturamento * 0.95 : 3100;
          return (activeKmTotal / 2.2) * basePercentages.monthly.reduce((sum, f) => sum + f, 0);
        }
      })();
      if (prevKms === 0) return { text: '0%', isPositive: false };
      const diff = ((current - prevKms) / prevKms) * 100;
      let roundedDiff = Math.round(diff);
      if (Object.is(roundedDiff, -0) || roundedDiff === 0) roundedDiff = 0;
      const sign = roundedDiff > 0 ? '+' : '';
      return { text: `${sign}${roundedDiff}%`, isPositive: diff >= 0 };
    }
    const fallbackVals = period === 'semanal'
      ? [ {text: '-4%', isPos: false}, {text: '+5%', isPos: true}, {text: '-6%', isPos: false}, {text: '+2%', isPos: true} ]
      : period === 'mensal'
        ? [ {text: '-3%', isPos: false}, {text: '+4%', isPos: true}, {text: '-5%', isPos: false}, {text: '+2%', isPos: true} ]
        : [ {text: '+12%', isPos: true} ]; // anual
    const fallback = (period === 'semanal' ? fallbackVals[selectedWeekIndex] : (period === 'mensal' ? fallbackVals[selectedMonthIndex] : fallbackVals[0])) || fallbackVals[0];
    return { text: fallback.text, isPositive: fallback.isPos };
  };

  const getDaysPercentageChange = (): { text: string; isPositive: boolean } => {
    if (prevMetrics) {
      const current = workedDays;
      const prevWorkedDays = prevMetrics.workedDays;
      if (prevWorkedDays === 0) return { text: '0%', isPositive: false };
      const diff = ((current - prevWorkedDays) / prevWorkedDays) * 100;
      let roundedDiff = Math.round(diff);
      if (Object.is(roundedDiff, -0) || roundedDiff === 0) roundedDiff = 0;
      const sign = roundedDiff > 0 ? '+' : '';
      return { text: `${sign}${roundedDiff}%`, isPositive: diff >= 0 };
    }
    const fallbackVals = period === 'semanal'
      ? [ {text: '-14%', isPos: false}, {text: '+0%', isPos: true}, {text: '-25%', isPos: false}, {text: '+17%', isPos: true} ]
      : period === 'mensal'
        ? [ {text: '-5%', isPos: false}, {text: '+4%', isPos: true}, {text: '-9%', isPos: false}, {text: '+3%', isPos: true} ]
        : [ {text: '+8%', isPos: true} ]; // anual
    const fallback = (period === 'semanal' ? fallbackVals[selectedWeekIndex] : (period === 'mensal' ? fallbackVals[selectedMonthIndex] : fallbackVals[0])) || fallbackVals[0];
    return { text: fallback.text, isPositive: fallback.isPos };
  };

  const getHoursPercentageChange = (): { text: string; isPositive: boolean } => {
    return getDaysPercentageChange();
  };

  const getTripsPercentageChange = (): { text: string; isPositive: boolean } => {
    if (prevMetrics) {
      const current = totalTrips;
      const prev = prevMetrics.trips;
      if (prev === 0) return { text: '0%', isPositive: false };
      const diff = ((current - prev) / prev) * 100;
      let roundedDiff = Math.round(diff);
      if (Object.is(roundedDiff, -0) || roundedDiff === 0) roundedDiff = 0;
      const sign = roundedDiff > 0 ? '+' : '';
      return { text: `${sign}${roundedDiff}%`, isPositive: roundedDiff > 0 };
    }
    const fallbackVals = period === 'semanal'
      ? [ {text: '+4%', isPos: true}, {text: '+3%', isPos: true}, {text: '-4%', isPos: false}, {text: '+8%', isPos: true} ]
      : period === 'mensal'
        ? [ {text: '+6%', isPos: true}, {text: '+4%', isPos: true}, {text: '-2%', isPos: false}, {text: '+6%', isPos: true} ]
        : [ {text: '+14%', isPos: true} ]; // anual
    const fallback = (period === 'semanal' ? fallbackVals[selectedWeekIndex] : (period === 'mensal' ? fallbackVals[selectedMonthIndex] : fallbackVals[0])) || fallbackVals[0];
    return { text: fallback.text, isPositive: fallback.isPos };
  };

  const getIndicatorPercentageChange = (itemId: string): { text: string; isPositive: boolean } => {
    let currentVal = 0;
    let prevVal = 0;

    const fallbackTable: Record<string, { val: number; isPos: boolean }> = {
      'ind-fat-trip': { val: 5.4, isPos: true },
      'ind-fat-km': { val: 4.2, isPos: true },
      'ind-fat-hora': { val: 3.8, isPos: true },
      'ind-luc-trip': { val: 7.2, isPos: true },
      'ind-luc-km': { val: 6.5, isPos: true },
      'ind-luc-hora': { val: 8.1, isPos: true },
      'ind-des-trip': { val: -1.5, isPos: true },
      'ind-des-km': { val: -2.3, isPos: true },
      'ind-des-hora': { val: -1.1, isPos: true },
    };

    const fallback = fallbackTable[itemId] || { val: 3.5, isPos: true };

    if (prevMetrics) {
      if (itemId === 'ind-fat-trip') { currentVal = faturamentoPorViagem; prevVal = prevMetrics.fatPorViagem; }
      else if (itemId === 'ind-fat-km') { currentVal = faturamentoPorKm; prevVal = prevMetrics.fatPorKm; }
      else if (itemId === 'ind-fat-hora') { currentVal = faturamentoPorHora; prevVal = prevMetrics.fatPorHora; }
      else if (itemId === 'ind-luc-trip') { currentVal = lucroPorViagem; prevVal = prevMetrics.lucPorViagem; }
      else if (itemId === 'ind-luc-km') { currentVal = lucroPorKm; prevVal = prevMetrics.lucPorKm; }
      else if (itemId === 'ind-luc-hora') { currentVal = lucroPorHora; prevVal = prevMetrics.lucPorHora; }
      else if (itemId === 'ind-des-trip') { currentVal = despesaPorViagem; prevVal = prevMetrics.despPorViagem; }
      else if (itemId === 'ind-des-km') { currentVal = despesaPorKm; prevVal = prevMetrics.despPorKm; }
      else if (itemId === 'ind-des-hora') { currentVal = despesaPorHora; prevVal = prevMetrics.despPorHora; }

      if (prevVal === 0) {
        const sign = fallback.val >= 0 ? '+' : '';
        return { text: `${sign}${fallback.val.toFixed(1).replace('.', ',')}%`, isPositive: fallback.isPos };
      }
      const diff = ((currentVal - prevVal) / prevVal) * 100;
      const isExpense = itemId.includes('ind-des');
      const isPositive = isExpense ? diff <= 0 : diff >= 0;
      const sign = diff >= 0 ? '+' : '';
      return { text: `${sign}${diff.toFixed(1).replace('.', ',')}%`, isPositive };
    }

    const multiplier = 1 + (selectedWeekIndex * 0.15 + selectedMonthIndex * 0.25) % 0.5;
    const isExpense = itemId.includes('ind-des');
    let finalVal = fallback.val * multiplier;
    if (isExpense) {
      const isReduction = (selectedWeekIndex % 2 === 0);
      finalVal = isReduction ? -Math.abs(fallback.val) * multiplier : Math.abs(fallback.val) * multiplier;
    }
    const isPositive = isExpense ? finalVal <= 0 : finalVal >= 0;
    const sign = finalVal >= 0 ? '+' : '';
    return { text: `${sign}${finalVal.toFixed(1).replace('.', ',')}%`, isPositive };
  };

  // Calculated Indicators (with division by zero protection)
  const faturamentoPorViagem = totalTrips > 0 ? totalFaturamentoPeriod / totalTrips : 0;
  const faturamentoPorKm = kms > 0 ? totalFaturamentoPeriod / kms : 0;
  const faturamentoPorHora = hours > 0 ? totalFaturamentoPeriod / hours : 0;

  const lucroPorHora = hours > 0 ? lucroLiquidoPeriod / hours : 0;
  const lucroPorViagem = totalTrips > 0 ? lucroLiquidoPeriod / totalTrips : 0;
  const lucroPorKm = kms > 0 ? lucroLiquidoPeriod / kms : 0;

  const despesaPorHora = hours > 0 ? totalDespesaPeriod / hours : 0;
  const despesaPorViagem = totalTrips > 0 ? totalDespesaPeriod / totalTrips : 0;
  const despesaPorKm = kms > 0 ? totalDespesaPeriod / kms : 0;

  const getExpensesByCategory = () => {
    const expensesByCategory: Record<CategoryId, number> = {} as any;
    
    filtered
      .filter((t) => t.type === 'despesa')
      .forEach((t) => {
        expensesByCategory[t.category] = (expensesByCategory[t.category] || 0) + t.amount;
      });

    return Object.entries(expensesByCategory)
      .map(([cat, amount]) => {
        const percentage = totalDespesaPeriod > 0 ? (amount / totalDespesaPeriod) * 100 : 0;
        return {
          category: cat as CategoryId,
          amount,
          percentage,
        };
      })
      .sort((a, b) => b.amount - a.amount);
  };

  const categoryRanking = getExpensesByCategory();

  // Helper colors mapping for Pie/Donut Chart slices
  const getCategoryColorHex = (catId: CategoryId): string => {
    const table: Record<string, string> = {
      fuel: '#f59e0b',        // amber
      maintenance: '#6366f1', // indigo
      wash: '#14b8a6',        // teal
      acc: '#a855f7',         // purple
      fine: '#f43f5e',        // rose
      tax: '#3b82f6',         // blue
      insurance: '#06b6d4',   // cyan
      toll: '#f97316',        // orange
      food: '#ec4899',        // pink
      tow: '#ef4444',         // red
      parking: '#0ea5e9',     // sky
      ferry: '#84cc16',       // lime
      registration: '#8b5cf6',// violet
      other: '#64748b',       // slate
    };
    return table[catId] || '#94a3b8';
  };

  // Helper icons selector for Category Ranking list
  const getCategoryIconByGroup = (catId: CategoryId) => {
    switch (catId) {
      case 'fuel':
        return <Fuel className="w-4 h-4 text-amber-550" />;
      case 'maintenance':
        return <Wrench className="w-4 h-4 text-indigo-500" />;
      case 'wash':
        return <Sparkles className="w-4 h-4 text-teal-500" />;
      case 'acc':
        return <Award className="w-4 h-4 text-purple-500" />;
      case 'fine':
        return <Scale className="w-4 h-4 text-rose-500" />;
      case 'tax':
        return <FileText className="w-4 h-4 text-blue-500" />;
      case 'insurance':
        return <Shield className="w-4 h-4 text-cyan-500" />;
      case 'toll':
        return <Milestone className="w-4 h-4 text-orange-550" />;
      case 'food':
        return <Utensils className="w-4 h-4 text-pink-500" />;
      case 'tow':
        return <Truck className="w-4 h-4 text-red-500" />;
      default:
        return <HelpCircle className="w-4 h-4 text-slate-500" />;
    }
  };

  // Trigo helper function for Donut slice geometries
  const polarToCartesian = (cx: number, cy: number, radius: number, angleInDegrees: number) => {
    const angleInRadians = ((angleInDegrees - 90) * Math.PI) / 180.0;
    return {
      x: cx + radius * Math.cos(angleInRadians),
      y: cy + radius * Math.sin(angleInRadians),
    };
  };

  const getSlicePath = (cx: number, cy: number, rIn: number, rOut: number, startAngle: number, endAngle: number) => {
    if (endAngle - startAngle >= 360) {
      endAngle = startAngle + 359.99;
    }
    const startOut = polarToCartesian(cx, cy, rOut, endAngle);
    const endOut = polarToCartesian(cx, cy, rOut, startAngle);
    const startIn = polarToCartesian(cx, cy, rIn, endAngle);
    const endIn = polarToCartesian(cx, cy, rIn, startAngle);

    const largeArcFlag = endAngle - startAngle <= 180 ? '0' : '1';

    return [
      `M ${startOut.x} ${startOut.y}`,
      `A ${rOut} ${rOut} 0 ${largeArcFlag} 0 ${endOut.x} ${endOut.y}`,
      `L ${endIn.x} ${endIn.y}`,
      `A ${rIn} ${rIn} 0 ${largeArcFlag} 1 ${startIn.x} ${startIn.y}`,
      'Z',
    ].join(' ');
  };

  // Grouped performance indicators divided by groups and with updated labels
  const groupedIndicatorSections = [
    {
      title: "Faturamento",
      items: [
        {
          id: 'ind-fat-trip',
          label: 'Faturamento méd. por Viagem',
          value: formatCurrency(faturamentoPorViagem),
          icon: <Coins className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />,
          colorClass: 'bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400 border border-emerald-100/30 dark:border-emerald-900/30',
          valueClass: 'text-emerald-600 dark:text-emerald-400 font-extrabold',
          subtitle: `Faturamento médio para cada uma das ${totalTrips} viagens.`
        },
        {
          id: 'ind-fat-km',
          label: 'Faturamento méd. por KM',
          value: `${formatCurrency(faturamentoPorKm)}/km`,
          icon: <Gauge className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />,
          colorClass: 'bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400 border border-emerald-100/30 dark:border-emerald-900/30',
          valueClass: 'text-emerald-600 dark:text-emerald-400 font-extrabold',
          subtitle: 'Média de receita bruta para cada quilômetro rodado no período.'
        },
        {
          id: 'ind-fat-hora',
          label: 'Faturamento méd. por Hora',
          value: `${formatCurrency(faturamentoPorHora)}/h`,
          icon: <Timer className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />,
          colorClass: 'bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400 border border-emerald-100/30 dark:border-emerald-900/30',
          valueClass: 'text-emerald-600 dark:text-emerald-400 font-extrabold',
          subtitle: 'Receita bruta média proporcionalizada por hora trabalhada disponível.'
        }
      ]
    },
    {
      title: "Lucro",
      items: [
        {
          id: 'ind-luc-trip',
          label: 'Lucro méd. por Viagem',
          value: formatCurrency(lucroPorViagem),
          icon: <Coins className="w-4 h-4 text-blue-600 dark:text-blue-400" />,
          colorClass: 'bg-blue-50 dark:bg-blue-950/20 text-blue-600 dark:text-blue-305 border border-blue-100/30 dark:border-blue-900/30',
          valueClass: 'text-blue-600 dark:text-blue-400 font-extrabold',
          subtitle: 'Margem de sobra financeira descontada despesa a cada corrida.'
        },
        {
          id: 'ind-luc-km',
          label: 'Lucro méd. por KM',
          value: `${formatCurrency(lucroPorKm)}/km`,
          icon: <Gauge className="w-4 h-4 text-blue-600 dark:text-blue-400" />,
          colorClass: 'bg-blue-50 dark:bg-blue-950/20 text-blue-600 dark:text-blue-350 border border-blue-100/30 dark:border-blue-900/30',
          valueClass: 'text-blue-600 dark:text-blue-400 font-extrabold',
          subtitle: 'Lucro real residual acumulado sobre cada quilômetro rodado.'
        },
        {
          id: 'ind-luc-hora',
          label: 'Lucro méd. por Hora',
          value: `${formatCurrency(lucroPorHora)}/h`,
          icon: <Timer className="w-4 h-4 text-blue-600 dark:text-blue-400" />,
          colorClass: 'bg-blue-50 dark:bg-blue-950/20 text-blue-600 dark:text-blue-350 border border-blue-100/30 dark:border-blue-900/30',
          valueClass: 'text-blue-600 dark:text-blue-400 font-extrabold',
          subtitle: 'Valor real que de fato sobra líquido por hora ativa analisada.'
        }
      ]
    },
    {
      title: "Despesa",
      items: [
        {
          id: 'ind-des-trip',
          label: 'Despesa méd. por Viagem',
          value: formatCurrency(despesaPorViagem),
          icon: <Coins className="w-4 h-4 text-rose-600 dark:text-rose-455" />,
          colorClass: 'bg-rose-50 dark:bg-rose-950/20 text-rose-600 dark:text-rose-450 border border-rose-100/30 dark:border-rose-900/30',
          valueClass: 'text-rose-650 dark:text-rose-450 font-extrabold',
          subtitle: 'Todas as despesas logadas no período divididas por viagem realizada.'
        },
        {
          id: 'ind-des-km',
          label: 'Despesa méd. por KM',
          value: `${formatCurrency(despesaPorKm)}/km`,
          icon: <Gauge className="w-4 h-4 text-rose-600 dark:text-rose-455" />,
          colorClass: 'bg-rose-50 dark:bg-rose-950/20 text-rose-600 dark:text-rose-450 border border-rose-100/30 dark:border-rose-900/30',
          valueClass: 'text-rose-650 dark:text-rose-450 font-extrabold',
          subtitle: 'Todas as despesas logadas no período divididas por quilômetro rodado.'
        },
        {
          id: 'ind-des-hora',
          label: 'Despesa méd. por Hora',
          value: `${formatCurrency(despesaPorHora)}/h`,
          icon: <Timer className="w-4 h-4 text-rose-600 dark:text-rose-455" />,
          colorClass: 'bg-rose-50 dark:bg-rose-950/20 text-rose-600 dark:text-rose-45 border border-rose-100/30 dark:border-rose-900/30',
          valueClass: 'text-rose-650 dark:text-rose-450 font-extrabold',
          subtitle: 'Todas as despesas logadas no período divididas por hora ativa.'
        }
      ]
    }
  ];

  const carouselSlides = [
    {
      id: 'slide-horas',
      label: 'Horas Trabalhadas',
      value: formatHours(hours),
      icon: <Clock className="w-4.5 h-4.5 text-indigo-500 dark:text-indigo-400 animate-none shrink-0" />,
      themeClass: 'text-indigo-600 dark:text-indigo-400 bg-indigo-50/50 dark:bg-indigo-950/20 border-indigo-100 dark:border-indigo-900/20',
      description: 'Tempo operacional estimado total (8h faturadas por dia útil).',
      change: getHoursPercentageChange(),
      isInverted: true
    },
    {
      id: 'slide-viagens',
      label: 'Viagens Totais',
      value: `${totalTrips.toLocaleString('pt-BR')} ${totalTrips === 1 ? 'viagem' : 'viagens'}`,
      icon: <Car className="w-4.5 h-4.5 text-purple-500 dark:text-purple-400 animate-none shrink-0" />,
      themeClass: 'text-purple-600 dark:text-purple-400 bg-purple-50/50 dark:bg-purple-950/20 border-purple-100 dark:border-purple-900/20',
      description: 'Quantidade de viagens registradas com faturamento no período.',
      change: getTripsPercentageChange(),
      isInverted: true
    },
    {
      id: 'slide-km',
      label: 'Quilômetros Rodados',
      value: `${Math.round(kms).toLocaleString('pt-BR')} km`,
      icon: <Gauge className="w-4.5 h-4.5 text-sky-500 dark:text-sky-400 animate-none shrink-0" />,
      themeClass: 'text-sky-600 dark:text-sky-400 bg-sky-50/50 dark:bg-sky-950/20 border-sky-100 dark:border-sky-900/20',
      description: 'Distância rodada estimada para o período selecionado.',
      change: getKmsPercentageChange(),
      isInverted: true
    },
    {
      id: 'slide-dias',
      label: 'Dias Trabalhados',
      value: `${workedDays} ${workedDays === 1 ? 'dia' : 'dias'}`,
      icon: <Calendar className="w-4.5 h-4.5 text-emerald-500 dark:text-emerald-400 animate-none shrink-0" />,
      themeClass: 'text-emerald-600 dark:text-emerald-400 bg-emerald-50/50 dark:bg-emerald-950/20 border-emerald-100 dark:border-emerald-900/20',
      description: 'Quantidade de dias com faturamento registrado no período.',
      change: getDaysPercentageChange(),
      isInverted: true
    }
  ];

  // Let's create mock weekly charts that scales nicely based on dynamic totals
  // Monday to Sunday values.
  const daysOfWeek = ['Seg', 'Ter', 'Quar', 'Qui', 'Sex', 'Sab', 'Dom'];

  const getChartBarsData = () => {
    if (period === 'semanal') {
      let activeTotal = 0;
      if (chartType === 'faturamento') {
        activeTotal = totalFaturamento;
      } else if (chartType === 'gastos') {
        activeTotal = totalGastos;
      } else if (chartType === 'lucro') {
        activeTotal = lucroLíquido;
      } else if (chartType === 'km') {
        activeTotal = totalFaturamento > 0 ? totalFaturamento * 0.92 : 720;
      }

      return daysOfWeek.map((day, idx) => {
        const factor = basePercentages.weekly[idx];
        const estimatedVal = (activeTotal / 3.5) * factor; // distributed smoothly
        return {
          label: day,
          value: estimatedVal,
          height: factor * 100,
          isPrimary: idx === 4, // highlight Friday
        };
      });
    } else if (period === 'mensal') {
      // Monthly represented by 4 weeks (1-7, 8-14, 15-21, 22-30)
      const labels = ['1-7', '8-14', '15-21', '22-30'];
      let activeTotal = 0;
      if (chartType === 'faturamento') {
        activeTotal = totalFaturamento;
      } else if (chartType === 'gastos') {
        activeTotal = totalGastos;
      } else if (chartType === 'lucro') {
        activeTotal = lucroLíquido;
      } else if (chartType === 'km') {
        activeTotal = totalFaturamento > 0 ? totalFaturamento * 0.95 : 3100;
      }

      return labels.map((label, idx) => {
        const factor = basePercentages.monthly[idx];
        const estimatedVal = (activeTotal / 2.2) * factor;
        return {
          label,
          value: estimatedVal,
          height: factor * 100,
          isPrimary: idx === 2, // highlight week 3
        };
      });
    } else {
      // Annual represented by 6 months up to now: 'Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun'
      const labels = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun'];
      const annualBasePercentages = [0.45, 0.6, 0.55, 0.7, 0.85, 0.95];
      let activeTotal = 0;
      if (chartType === 'faturamento') {
        activeTotal = totalFaturamento;
      } else if (chartType === 'gastos') {
        activeTotal = totalGastos;
      } else if (chartType === 'lucro') {
        activeTotal = lucroLíquido;
      } else if (chartType === 'km') {
        activeTotal = totalFaturamento > 0 ? totalFaturamento * 0.95 : 18500;
      }

      return labels.map((label, idx) => {
        const factor = annualBasePercentages[idx];
        const estimatedVal = (activeTotal / 4.1) * factor;
        return {
          label,
          value: estimatedVal,
          height: factor * 100,
          isPrimary: idx === 5, // highlight Jun
        };
      });
    }
  };

  const chartBars = getChartBarsData();

  // Group filtered expenses and incomes for category details
  const getCategoryAmounts = () => {
    const categorySum: Record<CategoryId, number> = {} as any;
    filtered.forEach((t) => {
      categorySum[t.category] = (categorySum[t.category] || 0) + t.amount;
    });
    return Object.entries(categorySum)
      .map(([cat, amt]) => ({
        id: cat as CategoryId,
        amount: amt,
        type: filtered.find((t) => t.category === cat)?.type || 'despesa',
      }))
      .sort((a, b) => b.amount - a.amount);
  };

  const categoryDetails = getCategoryAmounts();

  // Group revenue/faturamento by origin for the new distribution chart
  const getRevenueByOrigin = () => {
    const originSum: Record<string, number> = {};
    const originTrips: Record<string, number> = {};
    const faturamentoTransactions = filtered.filter((t) => t.type === 'faturamento');
    
    faturamentoTransactions.forEach((t) => {
      let parsedAny = false;
      if (t.description) {
        // Match format like "Uber: R$ 150.00 (5 viagens)", "99: R$ 80.00", etc.
        const regex = /(Uber|99|InDrive|Bônus|Táxi|iFood|Particular|Outros|Faturamento)\s*:\s*R\$\s*([\d,.]+)(?:\s*\((?:(\d+)\s*viage(?:ns|m)|[^)]+)\))?/gi;
        let match;
        const matches: { origin: string; amt: number; trips: number }[] = [];
        while ((match = regex.exec(t.description)) !== null) {
          const originName = match[1];
          let normalized = originName;
          
          if (originName.toLowerCase() === 'uber') normalized = 'Uber';
          else if (originName.toLowerCase() === '99') normalized = '99';
          else if (originName.toLowerCase() === 'indrive') normalized = 'InDrive';
          else if (originName.toLowerCase() === 'bônus' || originName.toLowerCase() === 'bonus') normalized = 'Bônus';
          else if (originName.toLowerCase() === 'táxi' || originName.toLowerCase() === 'taxi') normalized = 'Táxi';
          else if (originName.toLowerCase() === 'ifood') normalized = 'iFood';
          else if (originName.toLowerCase() === 'particular') normalized = 'Particular';

          const valStr = match[2].replace(/\./g, '').replace(',', '.');
          const amt = parseFloat(valStr);
          const tripsVal = match[3] ? parseInt(match[3], 10) : 0;
          if (!isNaN(amt)) {
            matches.push({ origin: normalized, amt, trips: tripsVal });
          }
        }

        if (matches.length > 0) {
          matches.forEach(({ origin, amt, trips }) => {
            originSum[origin] = (originSum[origin] || 0) + amt;
            originTrips[origin] = (originTrips[origin] || 0) + trips;
          });
          parsedAny = true;
        }
      }

      if (!parsedAny) {
        // Split by commas in case subcategory has "Uber, 99"
        const sub = t.subcategory || 'Outros';
        const parts = sub.split(',').map((s) => s.trim());
        const splitAmt = t.amount / parts.length;
        const totalTxTrips = t.tripsCount || 0;
        const splitTrips = Math.round(totalTxTrips / parts.length);
        parts.forEach((p, idx) => {
          let originName = p;
          if (p.toLowerCase() === 'bonus') originName = 'Bônus';
          else if (p.toLowerCase() === 'taxi') originName = 'Táxi';
          else if (p.toLowerCase() === 'ifood') originName = 'iFood';
          else if (p.toLowerCase() === 'particular') originName = 'Particular';
          
          originSum[originName] = (originSum[originName] || 0) + splitAmt;
          
          const tripsForPart = idx === 0 ? (totalTxTrips - splitTrips * (parts.length - 1)) : splitTrips;
          originTrips[originName] = (originTrips[originName] || 0) + Math.max(0, tripsForPart);
        });
      }
    });

    const total = Object.values(originSum).reduce((sum, amt) => sum + amt, 0);

    return Object.entries(originSum)
      .map(([origin, amt]) => ({
        origin,
        amount: amt,
        percentage: total > 0 ? (amt / total) * 100 : 0,
        trips: originTrips[origin] || 0,
      }))
      .sort((a, b) => b.amount - a.amount);
  };

  const revenueByOrigin = getRevenueByOrigin();

  const getOriginColorHex = (origin: string): string => {
    const colors: Record<string, string> = {
      'Uber': '#10b981',      // Emerald Green
      '99': '#eab308',        // Golden Amber
      'Bônus': '#3b82f6',     // Royal Blue
      'Particular': '#a855f7',// Amethyst Purple
      'InDrive': '#06b6d4',   // Neon Cyan
      'Táxi': '#f97316',      // Orange
      'iFood': '#ef4444',     // Red
      'Outros': '#94a3b8',    // Slate Grey
    };
    return colors[origin] || '#6366f1'; // Indigo Fallback
  };

  // Helper to render relevant Lucide icons safely
  const renderCategoryIcon = (catId: CategoryId) => {
    const config = CATEGORIES_LOOKUP[catId] || { icon: 'help_circle', color: 'text-slate-500', bg: 'bg-slate-100' };

    switch (config.icon) {
      case 'directions_car':
        return <Car className="w-5 h-5" />;
      case 'star':
        return <Star className="w-5 h-5" />;
      case 'local_gas_station':
        return <Fuel className="w-5 h-5" />;
      case 'build':
        return <Wrench className="w-5 h-5" />;
      case 'local_car_wash':
        return <Sparkles className="w-5 h-5" />;
      case 'stars':
        return <Award className="w-5 h-5" />;
      case 'gavel':
        return <Scale className="w-5 h-5" />;
      case 'receipt_long':
        return <Receipt className="w-5 h-5" />;
      case 'security':
        return <Shield className="w-5 h-5" />;
      case 'add_road':
        return <Milestone className="w-5 h-5" />;
      default:
        return <HelpCircle className="w-5 h-5" />;
    }
  };

  const renderPerformanceCell = (valueStr: string, indicatorId: string) => {
    const change = getIndicatorPercentageChange(indicatorId);
    return (
      <div className="flex flex-col gap-0.5">
        <span className="font-mono text-[11.5px] sm:text-xs font-black text-slate-850 dark:text-white tracking-tight">
          {valueStr}
        </span>
        <span className={`text-[9.5px] font-black px-1.5 py-0.5 rounded-md font-mono self-start select-none ${
          change.isPositive 
            ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-450' 
            : 'bg-rose-500/10 text-rose-600 dark:text-rose-455'
        }`}>
          {change.text}
        </span>
      </div>
    );
  };

  return (
    <div className="space-y-6 pb-20 animate-in fade-in duration-200 pt-3">
      {/* Financial Hero - Single Unified Card Area */}
      <div className="bg-white dark:bg-slate-800 p-4 sm:p-4.5 rounded-2xl shadow-sm relative overflow-hidden" id="unified-financial-hero-card">
        {/* Subtle decorative elements */}
        <div className="absolute -right-12 -bottom-16 w-36 h-36 bg-indigo-500/5 dark:bg-indigo-500/10 rounded-full blur-3xl"></div>
        <div className="absolute -left-8 -top-12 w-28 h-28 bg-emerald-500/5 dark:bg-emerald-500/10 rounded-full blur-2xl"></div>

        <div className="relative z-10 flex flex-col items-center text-center">
          {/* Top of the triangle: Lucro Líquido */}
          <div className="mb-3.5 pb-2.5 border-b border-slate-200 dark:border-zinc-700/80 w-full max-w-sm flex flex-col items-center relative">
            <div className="flex items-center justify-center gap-2 mb-1">
              <span className="text-[10px] sm:text-xs font-black text-slate-400 dark:text-zinc-500 uppercase tracking-widest block">
                Lucro Líquido {period === 'semanal' ? '(Semana)' : period === 'mensal' ? '(Mês)' : '(Ano)'}
              </span>
              <button
                onClick={() => setHideValues(!hideValues)}
                className="text-slate-400 hover:text-slate-650 dark:hover:text-slate-350 transition-colors p-1"
                title={hideValues ? 'Mostrar valores' : 'Ocultar valores'}
              >
                {hideValues ? <EyeOff className="w-5.5 h-5.5 stroke-[1.8]" /> : <Eye className="w-5.5 h-5.5 stroke-[1.8]" />}
              </button>
            </div>
            
            <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white font-mono tracking-tight flex items-center justify-center gap-2" id="hero-net-profit">
              {hideValues ? 'R$ ••••' : formatCurrency(lucroLíquido)}
              {rawLucroLiquido >= 0 ? (
                <TrendingUp className="w-5.5 h-5.5 text-emerald-500 shrink-0" />
              ) : (
                <TrendingDown className="w-5.5 h-5.5 text-rose-500 shrink-0" />
              )}
            </div>
            {/* Dynamic Comparison Wording without static rating status */}
            {(() => {
               const lucChange = getLucroLiquidoPercentageChange();
               const comparisonLabel = period === 'semanal' ? 'semana anterior' : period === 'mensal' ? 'mês anterior' : 'ano anterior';
               const directionWord = lucChange.isPositive ? 'crescimento de' : 'queda de';
               return (
                 <div className="mt-1 text-[11.5px] font-bold text-slate-500 dark:text-zinc-400">
                   {directionWord}{' '}
                   <span className={`text-sm sm:text-base font-black tracking-tight ${
                     lucChange.isPositive ? 'text-emerald-500' : 'text-rose-500'
                   }`}>
                     {lucChange.text}
                   </span>{' '}
                   vs {comparisonLabel}
                 </div>
               );
            })()}

            {/* Tax threshold info message box when anual is selected */}
            {period === 'anual' && (
              <div className="mt-2.5 px-3.5 py-2 bg-blue-50/50 dark:bg-blue-950/20 border border-blue-100 dark:border-blue-900/30 rounded-xl text-[12.5px] sm:text-[13.5px] text-blue-600 dark:text-blue-400 font-extrabold flex items-center gap-2 tracking-tight justify-center" id="annual-tax-banner">
                <HelpCircle className="w-4 h-4 text-blue-500 shrink-0" />
                <span>
                  Valor do Imposto de Renda a declarar: <span className="text-emerald-600 dark:text-emerald-400 font-black">{hideValues ? 'R$ ••••' : formatCurrency(totalFaturamento * 0.60)}</span>. (Base de cálculo de 60 % sobre o faturamento bruto do ano)
                </span>
              </div>
            )}
          </div>

          {/* Bottom left/right of the triangle: Faturamento and Despesas */}
          <div className="grid grid-cols-2 gap-4 sm:gap-8 w-full max-w-lg" id="hero-subcomponents-grid">
            {/* Left side: Faturamento segment */}
            <div className="space-y-1.5 border-r border-slate-400 dark:border-zinc-600 pr-2 flex flex-col items-center justify-center">
              <div>
                <span className="text-[9px] sm:text-[10px] uppercase font-black tracking-wider text-slate-400 dark:text-zinc-500 block">
                  Faturamento Bruto
                </span>
                <div className="text-lg sm:text-xl font-extrabold text-emerald-600 dark:text-emerald-400 font-mono mt-0.5">
                  {hideValues ? 'R$ ••••' : formatCurrency(totalFaturamento)}
                </div>
                {(() => {
                  const pChange = getFaturamentoPercentageChange();
                  const comparisonLabel = period === 'semanal' ? 'sem. anterior' : period === 'mensal' ? 'mês anterior' : 'ano anterior';
                  return (
                    <div className="flex flex-col items-center mt-1">
                      <span className={`text-sm sm:text-[14px] font-black px-2.5 py-1 rounded-md ${
                        pChange.isPositive ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400' : 'bg-rose-500/10 text-rose-600 dark:text-rose-455'
                      }`}>
                        {pChange.text}
                      </span>
                      <span className="text-[11px] sm:text-xs text-slate-400 dark:text-zinc-500 font-bold mt-0.5 whitespace-nowrap">
                        vs {comparisonLabel}
                      </span>
                    </div>
                  );
                })()}
              </div>
            </div>

            {/* Right side: Despesa segment */}
            <div className="space-y-1.5 pl-2 flex flex-col items-center justify-center">
              <div>
                <span className="text-[9px] sm:text-[10px] uppercase font-black tracking-wider text-slate-400 dark:text-zinc-500 block">
                  Despesas Totais
                </span>
                <div className="text-lg sm:text-xl font-extrabold text-rose-600 dark:text-rose-455 font-mono mt-0.5">
                  {hideValues ? 'R$ ••••' : formatCurrency(totalGastos)}
                </div>
                {(() => {
                  const pChange = getDespesasPercentageChange();
                  const comparisonLabel = period === 'semanal' ? 'sem. anterior' : period === 'mensal' ? 'mês anterior' : 'ano anterior';
                  return (
                    <div className="flex flex-col items-center mt-1">
                      <span className={`text-sm sm:text-[14px] font-black px-2.5 py-1 rounded-md ${
                        pChange.isPositive ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400' : 'bg-rose-500/10 text-rose-600 dark:text-rose-455'
                      }`}>
                        {pChange.text}
                      </span>
                      <span className="text-[11px] sm:text-xs text-slate-400 dark:text-zinc-500 font-bold mt-0.5 whitespace-nowrap">
                        vs {comparisonLabel}
                      </span>
                    </div>
                  );
                })()}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Evolução do período Bar Chart Section */}
      <section className="bg-white dark:bg-slate-800 p-5 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800">
        <div className="flex flex-col gap-4 mb-5">
          <div className="flex justify-between items-center">
            <h2 className="text-xs font-bold text-slate-400 uppercase tracking-widest">
              Evolução do Período
            </h2>
          </div>

          {/* Chart visual filter options with premium thin line selector */}
          <div className="relative w-full overflow-hidden" id="chart-tabs-wrapper">
            {/* Subtle right horizontal indicator fade for peeking on mobile with slightly visible edge */}
            <div className="absolute right-0 top-0 bottom-0 w-8 bg-gradient-to-l from-white/90 dark:from-slate-800/90 to-transparent pointer-events-none z-10 sm:hidden" />
            
            <div className="relative border-b border-slate-200 dark:border-zinc-800/80 flex gap-3.5 sm:gap-5 overflow-x-auto scrollbar-none pb-0 pr-8 sm:pr-0">
              {[
                { id: 'faturamento', label: 'Faturamento', activeColor: 'text-emerald-600 dark:text-emerald-400', lineColor: 'bg-emerald-500 dark:bg-emerald-400' },
                { id: 'gastos', label: 'Despesas', activeColor: 'text-rose-600 dark:text-rose-450', lineColor: 'bg-rose-500 dark:bg-rose-450' },
                { id: 'lucro', label: 'Lucro Líquido', activeColor: 'text-blue-600 dark:text-blue-400', lineColor: 'bg-blue-600 dark:bg-blue-500' },
                { id: 'km', label: 'KM Rodados', activeColor: 'text-amber-600 dark:text-amber-400', lineColor: 'bg-amber-500 dark:bg-amber-400' }
              ].map((tab) => {
                const isActive = chartType === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setChartType(tab.id as any)}
                    className={`relative pb-3 text-xs sm:text-[13px] tracking-wider uppercase font-black whitespace-nowrap transition-all duration-200 cursor-pointer ${
                      isActive 
                        ? `${tab.activeColor} opacity-100` 
                        : 'text-slate-400 dark:text-zinc-550 opacity-55 hover:opacity-85'
                    }`}
                  >
                    <span>{tab.label}</span>
                    {isActive && (
                      <motion.div
                        layoutId="activePeriodChartTabLine"
                        className={`absolute bottom-0 left-0 right-0 h-[3px] rounded-full ${tab.lineColor}`}
                        transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Dynamic Custom Horizontal Bar Chart Canvas - Maximize value and label font sizes with 100% responsive width, tighter padding and zero overflow */}
        <div className="w-full flex flex-col gap-1.5 py-1.5" id="period-chart-container">
          {chartBars.map((bar, i) => {
            let barColorClass = '';
            if (chartType === 'faturamento') {
              barColorClass = 'bg-emerald-500 dark:bg-emerald-400 shadow-sm';
            } else if (chartType === 'gastos') {
              barColorClass = 'bg-rose-500 dark:bg-rose-455 shadow-sm';
            } else if (chartType === 'lucro') {
              barColorClass = 'bg-blue-600 dark:bg-blue-500 shadow-sm';
            } else if (chartType === 'km') {
              barColorClass = 'bg-amber-500 dark:bg-amber-400 shadow-sm';
            }

            // Explicitar dias do período de forma legível
            const getFullLabelPr = (lbl: string) => {
              if (period === 'semanal') {
                switch (lbl) {
                  case 'Seg': return 'Segunda';
                  case 'Ter': return 'Terça';
                  case 'Quar': return 'Quarta';
                  case 'Qui': return 'Quinta';
                  case 'Sex': return 'Sexta';
                  case 'Sab': return 'Sábado';
                  case 'Dom': return 'Domingo';
                  default: return lbl;
                }
              }
              if (period === 'mensal') {
                return `Sem. ${lbl}`;
              }
              return lbl;
            };

            const fullLabel = getFullLabelPr(bar.label);

            return (
              <div
                key={i}
                className="flex items-center justify-between gap-3 sm:gap-5 py-1 px-3 rounded-xl hover:bg-slate-50/60 dark:hover:bg-slate-800/40 transition-all"
              >
                {/* 1. Period Label on Left - Responsive max-width, no wrap */}
                <div className="w-[68px] xs:w-[85px] sm:w-[100px] shrink-0">
                  <span className="text-[12.5px] xs:text-[13.5px] sm:text-[15px] font-black text-slate-700 dark:text-zinc-300 tracking-tight block">
                    {fullLabel}
                  </span>
                </div>

                {/* 2. Premium Sleeker Horizontal Progress Bar - Fills available screen space beautifully and is more compact */}
                <div className="flex-1 h-2 xs:h-2.5 bg-transparent rounded-full overflow-hidden relative">
                  <div
                    style={{ width: bar.value <= 0 ? '0%' : `${Math.max(8, bar.height)}%` }}
                    className={`h-full rounded-full ${barColorClass}`}
                  />
                </div>

                {/* 3. Value Label on Right - Big bold font size, never wraps or runs out of boundary */}
                <div className="w-[85px] xs:w-[110px] sm:w-[130px] text-right shrink-0">
                  <span className="text-[14px] xs:text-[15.5px] sm:text-[17.5px] font-black text-slate-930 dark:text-white font-mono tracking-tight block">
                    {chartType === 'km'
                      ? `${Math.round(bar.value).toLocaleString('pt-BR')} km`
                      : hideValues
                        ? 'R$ ••••'
                        : (() => {
                            const val = bar.value;
                            if (val === 0) return 'R$ 0';
                            return `R$ ${Math.round(val).toLocaleString('pt-BR')}`;
                          })()}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Marcador Análises de Distribuição */}
      <div className="pt-8 pb-4 flex items-center justify-center gap-4" id="divisor-distribuicao-analises">
        <div className="flex-1 h-px bg-slate-400 dark:bg-zinc-650" />
        <h3 className="text-xs sm:text-sm font-black text-slate-500 dark:text-zinc-400 uppercase tracking-widest whitespace-nowrap">
          Análises de Distribuição
        </h3>
        <div className="flex-1 h-px bg-slate-400 dark:bg-zinc-650" />
      </div>

      {/* Modern thin line distribution tab selector */}
      <div className="relative border-b border-slate-200 dark:border-zinc-800 flex justify-center gap-10 max-w-sm mx-auto mb-6 pb-0" id="distribution-sliding-toggle">
        {[
          { id: 'faturamento', label: 'Faturamento', emoji: '💰', activeColor: 'text-emerald-500 dark:text-emerald-400', lineColor: 'bg-emerald-500 dark:bg-emerald-400' },
          { id: 'despesas', label: 'Despesas', emoji: '🛑', activeColor: 'text-rose-500 dark:text-rose-450', lineColor: 'bg-rose-500 dark:bg-rose-450' }
        ].map((tab) => {
          const isActive = distView === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setDistView(tab.id as any)}
              id={`toggle-dist-${tab.id}`}
              className={`relative pb-2.5 text-xs sm:text-[13px] tracking-wider uppercase font-black flex items-center gap-2 transition-all duration-200 cursor-pointer ${
                isActive 
                  ? `${tab.activeColor} opacity-100` 
                  : 'text-slate-400 dark:text-zinc-550 opacity-45 hover:opacity-85'
              }`}
            >
              <span>{tab.emoji}</span>
              <span>{tab.label}</span>
              {isActive && (
                <motion.div
                  layoutId="activeDistributionTabLine"
                  className={`absolute bottom-0 left-0 right-0 h-[2.5px] rounded-full ${tab.lineColor}`}
                  transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                />
              )}
            </button>
          );
        })}
      </div>

      <div className="w-full mb-8 animate-in fade-in slide-in-from-bottom-2 duration-300" id="distribution-active-container">
        {distView === 'faturamento' ? (
          /* CARD 1: FATURAMENTO POR ORIGEM (Transparent Background) */
          <div className="w-full flex flex-col justify-between py-1" id="distribution-revenue-card">
            {revenueByOrigin.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 text-slate-401 text-center bg-transparent">
                <span className="text-5xl mb-4">🚖</span>
                <h5 className="text-xs font-black text-slate-500 uppercase tracking-wider">Nenhum faturamento registrado no período</h5>
                <p className="text-[10px] text-slate-400 mt-2 max-w-xs">Registre corridas para ver a participação por plataforma.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-12 items-center py-4">
                {/* Doughnut SVG Column (Slightly larger, elegant) */}
                <div className="md:col-span-5 flex justify-center">
                  <div className="relative w-48 h-48 flex items-center justify-center">
                    <svg width="185" height="185" viewBox="0 0 200 200" className="transform -rotate-90">
                      {(() => {
                        let currentAngle = 0;
                        return revenueByOrigin.map((item) => {
                          const angleRange = (item.percentage / 100) * 360;
                          const startAngle = currentAngle;
                          const endAngle = currentAngle + angleRange;
                          currentAngle = endAngle;

                          const rIn = 55;
                          const rOut = 75;
                          const pathD = getSlicePath(100, 100, rIn, rOut, startAngle, endAngle);
                          const fillCol = getOriginColorHex(item.origin);

                          return (
                            <path
                              key={item.origin}
                              d={pathD}
                              fill={fillCol}
                              className="transition-all duration-300 origin-center hover:opacity-90"
                            />
                          );
                        });
                      })()}
                    </svg>

                    {/* Inner text overlay */}
                    <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none p-2 animate-fade-in">
                      <span className="text-[9px] font-black tracking-widest text-slate-400 dark:text-zinc-500 uppercase select-none leading-none">
                        FAT. TOTAL
                      </span>
                      <span className="text-sm sm:text-base font-black text-slate-850 dark:text-slate-100 font-mono mt-1">
                        {hideValues ? 'R$ ••••' : formatCurrency(totalFaturamento)}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Pie Legends Column (Listed vertically, one below the other) */}
                <div className="md:col-span-7 space-y-2.5">
                  <div className="flex flex-col gap-2" id="distribution-origin-legends-grid">
                    {revenueByOrigin.map((item) => {
                      const colorHex = getOriginColorHex(item.origin);

                      return (
                        <div
                          key={item.origin}
                          className="flex items-center justify-between p-3 rounded-2xl bg-slate-50/50 dark:bg-slate-800/40 border-l-4 hover:bg-slate-50 dark:hover:bg-slate-700/30 transition-all cursor-pointer border border-slate-105 dark:border-slate-800"
                          style={{ borderLeftColor: colorHex }}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <div 
                              className="w-2.5 h-2.5 rounded-full shrink-0" 
                              style={{ backgroundColor: colorHex }}
                            />
                            <div className="flex flex-col min-w-0">
                              <span className="text-sm font-black text-slate-700 dark:text-slate-200 truncate font-sans">
                                {item.origin}
                              </span>
                              {item.trips > 0 && (
                                <span className="text-[10px] sm:text-[11px] font-bold text-slate-400 dark:text-slate-500 font-mono">
                                  {item.trips} {item.trips === 1 ? 'viagem' : 'viagens'}
                                </span>
                              )}
                            </div>
                          </div>

                          <div className="text-right shrink-0 flex flex-col">
                            <span className="text-sm sm:text-[14.5px] font-black font-mono text-slate-850 dark:text-slate-100">
                              {hideValues ? 'R$ ••••' : formatCurrency(item.amount)}
                            </span>
                            <span className="text-xs sm:text-[12.5px] font-black text-emerald-500 dark:text-emerald-450 font-mono leading-tight">
                              {item.percentage.toFixed(1)}%
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </div>
        ) : (
          /* CARD 2: DESPESAS POR CATEGORIA (Transparent Background) */
          <div className="w-full flex flex-col justify-between py-1" id="distribution-expenses-card">
            {categoryRanking.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 text-slate-401 text-center bg-transparent">
                <span className="text-5xl mb-4">🍽️</span>
                <h5 className="text-xs font-black text-slate-500 uppercase tracking-wider">Nenhuma despesa ou custo no período</h5>
                <p className="text-[10px] text-slate-400 mt-2 max-w-xs">Suas saídas financeiras aparecerão aqui.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-12 items-center py-4">
                {/* Doughnut SVG Column */}
                <div className="md:col-span-5 flex justify-center">
                  <div className="relative w-48 h-48 flex items-center justify-center">
                    <svg width="185" height="185" viewBox="0 0 200 200" className="transform -rotate-90">
                      {(() => {
                        let currentAngle = 0;
                        return categoryRanking.map((item) => {
                          const angleRange = (item.percentage / 100) * 360;
                          const startAngle = currentAngle;
                          const endAngle = currentAngle + angleRange;
                          currentAngle = endAngle;

                          const rIn = 55;
                          const rOut = 75;
                          const pathD = getSlicePath(100, 100, rIn, rOut, startAngle, endAngle);
                          const fillCol = getCategoryColorHex(item.category);

                          return (
                            <path
                              key={item.category}
                              d={pathD}
                              fill={fillCol}
                              className="transition-all duration-300 origin-center hover:opacity-90"
                            />
                          );
                        });
                      })()}
                    </svg>

                    {/* Inner text overlay */}
                    <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none p-2 animate-fade-in">
                      <span className="text-[9px] font-black tracking-widest text-slate-400 dark:text-zinc-500 uppercase select-none leading-none">
                        DESP. TOTAL
                      </span>
                      <span className="text-sm sm:text-base font-black text-slate-850 dark:text-slate-100 font-mono mt-1">
                        {hideValues ? 'R$ ••••' : formatCurrency(totalDespesaPeriod)}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Pie Legends Column (Listed vertically, one below the other) */}
                <div className="md:col-span-7 space-y-2.5">
                  <div className="flex flex-col gap-2" id="distribution-categories-legends-grid">
                    {categoryRanking.map((item) => {
                      const config = CATEGORIES_LOOKUP[item.category] || { label: item.category };
                      const colorHex = getCategoryColorHex(item.category);

                      return (
                        <div
                          key={item.category}
                          className="flex items-center justify-between p-3 rounded-2xl bg-slate-50/50 dark:bg-slate-800/40 border-l-4 hover:bg-slate-50 dark:hover:bg-slate-700/30 transition-all cursor-pointer border border-slate-105 dark:border-slate-800"
                          style={{ borderLeftColor: colorHex }}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <div 
                              className="w-2.5 h-2.5 rounded-full shrink-0" 
                              style={{ backgroundColor: colorHex }}
                            />
                            <span className="text-sm font-black text-slate-700 dark:text-slate-200 truncate">
                              {config.label}
                            </span>
                          </div>

                          <div className="text-right shrink-0 flex flex-col">
                            <span className="text-sm sm:text-[14.5px] font-black font-mono text-slate-850 dark:text-slate-100">
                              {hideValues ? 'R$ ••••' : formatCurrency(item.amount)}
                            </span>
                            <span className="text-xs sm:text-[12.5px] font-black text-rose-500 dark:text-rose-450 font-mono leading-tight">
                              {item.percentage.toFixed(1)}%
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* 📊 PAINEL DE INDICADORES (GRADE DE CARDS) */}
      <div className="space-y-3 pt-4 border-t border-slate-100 dark:border-zinc-800/50" id="indicators-grid-section">
        <div className="flex items-center justify-between">
          <h3 className="text-[11.5px] sm:text-xs font-black text-slate-500 dark:text-zinc-400 uppercase tracking-[0.06em] flex items-center gap-2">
            📊 Painel de Indicadores
          </h3>
          <span className="text-[9px] font-mono font-black text-slate-400 dark:text-zinc-500 uppercase tracking-wider hidden xs:inline">
            Métricas de Eficiência
          </span>
        </div>

        <div className="grid grid-cols-2 xs:grid-cols-3 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 gap-2 sm:gap-2.5" id="indicators-cards-grid">
          {(() => {
            const indicatorsData = [
              // Operacionais (4)
              {
                id: 'card-horas-trabalhadas',
                label: 'Horas Trabalhadas',
                value: formatHours(hours),
                change: getHoursPercentageChange(),
                isPositiveIsRed: true,
                icon: <Clock className="w-3.5 h-3.5" />,
                colorClass: 'text-indigo-600 dark:text-indigo-400 bg-indigo-50/50 dark:bg-indigo-950/20 border border-indigo-100/30 dark:border-indigo-900/30'
              },
              {
                id: 'card-viagens-totais',
                label: 'Viagens Totais',
                value: totalTrips.toLocaleString('pt-BR'),
                change: getTripsPercentageChange(),
                isPositiveIsRed: true,
                icon: <Car className="w-3.5 h-3.5" />,
                colorClass: 'text-purple-600 dark:text-purple-400 bg-purple-50/50 dark:bg-purple-950/20 border border-purple-100/30 dark:border-purple-900/30'
              },
              {
                id: 'card-km-rodados',
                label: 'KM Rodados',
                value: `${Math.round(kms).toLocaleString('pt-BR')} km`,
                change: getKmsPercentageChange(),
                isPositiveIsRed: true,
                icon: <Gauge className="w-3.5 h-3.5" />,
                colorClass: 'text-sky-600 dark:text-sky-400 bg-sky-50/50 dark:bg-sky-950/20 border border-sky-100/30 dark:border-sky-900/30'
              },
              {
                id: 'card-dias-trabalhados',
                label: 'Dias Trabalhados',
                value: `${workedDays} dias`,
                change: getDaysPercentageChange(),
                isPositiveIsRed: true,
                icon: <Calendar className="w-3.5 h-3.5" />,
                colorClass: 'text-emerald-600 dark:text-emerald-455 bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-100/30 dark:border-emerald-900/30'
              },

              // Faturamento (3)
              {
                id: 'card-fat-medio-viagem',
                label: 'Fat. por Viagem',
                value: hideValues ? 'R$ ••••' : formatCurrency(faturamentoPorViagem),
                change: getIndicatorPercentageChange('ind-fat-trip'),
                isPositiveIsRed: false,
                icon: <Coins className="w-3.5 h-3.5" />,
                colorClass: 'text-emerald-600 dark:text-emerald-450 bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-100/30 dark:border-emerald-900/30'
              },
              {
                id: 'card-fat-medio-km',
                label: 'Fat. por KM',
                value: hideValues ? 'R$ ••••' : `${formatCurrency(faturamentoPorKm)}/km`,
                change: getIndicatorPercentageChange('ind-fat-km'),
                isPositiveIsRed: false,
                icon: <Gauge className="w-3.5 h-3.5" />,
                colorClass: 'text-emerald-600 dark:text-emerald-450 bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-100/30 dark:border-emerald-900/30'
              },
              {
                id: 'card-fat-medio-hora',
                label: 'Fat. por Hora',
                value: hideValues ? 'R$ ••••' : `${formatCurrency(faturamentoPorHora)}/h`,
                change: getIndicatorPercentageChange('ind-fat-hora'),
                isPositiveIsRed: false,
                icon: <Timer className="w-3.5 h-3.5" />,
                colorClass: 'text-emerald-600 dark:text-emerald-450 bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-100/30 dark:border-emerald-900/30'
              },

              // Lucro (3)
              {
                id: 'card-lucro-medio-viagem',
                label: 'Lucro por Viagem',
                value: hideValues ? 'R$ ••••' : formatCurrency(lucroPorViagem),
                change: getIndicatorPercentageChange('ind-luc-trip'),
                isPositiveIsRed: false,
                icon: <Coins className="w-3.5 h-3.5" />,
                colorClass: 'text-blue-600 dark:text-blue-450 bg-blue-50/50 dark:bg-blue-950/20 border border-blue-100/30 dark:border-blue-900/30'
              },
              {
                id: 'card-lucro-medio-km',
                label: 'Lucro por KM',
                value: hideValues ? 'R$ ••••' : `${formatCurrency(lucroPorKm)}/km`,
                change: getIndicatorPercentageChange('ind-luc-km'),
                isPositiveIsRed: false,
                icon: <TrendingUp className="w-3.5 h-3.5" />,
                colorClass: 'text-blue-600 dark:text-blue-450 bg-blue-50/50 dark:bg-blue-950/20 border border-blue-100/30 dark:border-blue-900/30'
              },
              {
                id: 'card-lucro-medio-hora',
                label: 'Lucro por Hora',
                value: hideValues ? 'R$ ••••' : `${formatCurrency(lucroPorHora)}/h`,
                change: getIndicatorPercentageChange('ind-luc-hora'),
                isPositiveIsRed: false,
                icon: <Timer className="w-3.5 h-3.5" />,
                colorClass: 'text-blue-600 dark:text-blue-450 bg-blue-50/50 dark:bg-blue-950/20 border border-blue-100/30 dark:border-blue-900/30'
              },

              // Despesa (3)
              {
                id: 'card-despesa-medio-viagem',
                label: 'Desp. por Viagem',
                value: hideValues ? 'R$ ••••' : formatCurrency(despesaPorViagem),
                change: getIndicatorPercentageChange('ind-des-trip'),
                isPositiveIsRed: false,
                icon: <Coins className="w-3.5 h-3.5" />,
                colorClass: 'text-rose-600 dark:text-rose-455 bg-rose-50/50 dark:bg-rose-950/20 border border-rose-100/30 dark:border-rose-900/30'
              },
              {
                id: 'card-despesa-medio-km',
                label: 'Desp. por KM',
                value: hideValues ? 'R$ ••••' : `${formatCurrency(despesaPorKm)}/km`,
                change: getIndicatorPercentageChange('ind-des-km'),
                isPositiveIsRed: false,
                icon: <Gauge className="w-3.5 h-3.5" />,
                colorClass: 'text-rose-600 dark:text-rose-455 bg-rose-50/50 dark:bg-rose-950/20 border border-rose-100/30 dark:border-rose-900/30'
              },
              {
                id: 'card-despesa-medio-hora',
                label: 'Desp. por Hora',
                value: hideValues ? 'R$ ••••' : `${formatCurrency(despesaPorHora)}/h`,
                change: getIndicatorPercentageChange('ind-des-hora'),
                isPositiveIsRed: false,
                icon: <Timer className="w-3.5 h-3.5" />,
                colorClass: 'text-rose-600 dark:text-rose-455 bg-rose-50/50 dark:bg-rose-950/20 border border-rose-100/30 dark:border-rose-900/30'
              }
            ];

            return indicatorsData.map((indicator) => {
              const isRed = indicator.isPositiveIsRed ? indicator.change.isPositive : !indicator.change.isPositive;
              const badgeColor = isRed
                ? 'bg-rose-500/10 text-rose-600 dark:text-rose-455'
                : 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-450';
              return (
                <div 
                  key={indicator.id}
                  className="bg-white dark:bg-slate-800 p-2 sm:p-2.5 rounded-xl border border-slate-150 dark:border-zinc-800/80 shadow-sm flex flex-col justify-between hover:shadow-md transition-all group" 
                  id={indicator.id}
                >
                  <div className="flex items-center justify-between gap-1 w-full">
                    <div className={`w-7 h-7 sm:w-7.5 sm:h-7.5 rounded-lg flex items-center justify-center shrink-0 ${indicator.colorClass}`}>
                      {indicator.icon}
                    </div>
                    <span className={`text-[11.5px] sm:text-[12.5px] font-extrabold px-2 py-1 rounded-md font-mono whitespace-nowrap leading-none border border-current/10 ${badgeColor}`}>
                      {indicator.change.text}
                    </span>
                  </div>
                  <div className="mt-2.5">
                    <span className="text-[10.5px] xs:text-[11.5px] sm:text-xs uppercase font-black tracking-wider text-slate-400 dark:text-zinc-500 block leading-tight whitespace-normal break-words" title={indicator.label}>
                      {indicator.label}
                    </span>
                    <span className="text-sm xs:text-base sm:text-[16px] font-black text-slate-850 dark:text-white font-mono tracking-tight mt-0.5 block whitespace-normal break-words" title={indicator.value}>
                      {indicator.value}
                    </span>
                  </div>
                </div>
              );
            });
          })()}
        </div>
      </div>

    </div>
  );
}
