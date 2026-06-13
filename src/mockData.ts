import { Transaction, Vehicle, CategoryId } from './types';

export const INITIAL_VEHICLES: Vehicle[] = [
  { id: '1', name: 'Volkswagen Polo', plate: 'ABC-1234', mileage: 45000 },
  { id: '2', name: 'Chevrolet Onix', plate: 'XYZ-9876', mileage: 38200 },
  { id: '3', name: 'Toyota Corolla', plate: 'KPT-4321', mileage: 62100 },
];

// Helper to get formatted date relative to today
const getRelativeDateStr = (daysAgo: number): string => {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return d.toISOString().split('T')[0];
};

export const INITIAL_TRANSACTIONS: Transaction[] = [
  // Current Week Transactions (for exact dashboard metrics correlation)
  {
    id: 'tx-1',
    title: 'Faturamento',
    amount: 1857.34,
    type: 'faturamento',
    category: 'faturamento',
    subcategory: 'Uber',
    tripsCount: 104,
    date: getRelativeDateStr(1), // Yesterday
    description: 'Faturamento Uber: R$ 1.857,34',
  },
  {
    id: 'tx-2',
    title: 'Faturamento',
    amount: 180.00,
    type: 'faturamento',
    category: 'faturamento',
    subcategory: 'Bônus',
    tripsCount: 0,
    date: getRelativeDateStr(2),
    description: 'Bônus de Incentivo (Uber)',
  },
  {
    id: 'tx-3',
    title: 'Faturamento',
    amount: 420.00,
    type: 'faturamento',
    category: 'faturamento',
    subcategory: '99',
    tripsCount: 22,
    date: getRelativeDateStr(3),
    description: 'Ganhos Extras (99)',
  },
  {
    id: 'tx-4',
    title: 'Troca de Óleo',
    amount: 250.00,
    type: 'despesa',
    category: 'maintenance',
    date: getRelativeDateStr(2),
  },
  {
    id: 'tx-5',
    title: 'Posto Shell - Matriz',
    amount: 184.50,
    type: 'despesa',
    category: 'fuel',
    date: getRelativeDateStr(0), // Today
    mileageAtFuelling: 44920,
    litersFilled: 32.5,
  },
  {
    id: 'tx-6',
    title: 'Pedágio Viagem',
    amount: 127.25,
    type: 'despesa',
    category: 'toll',
    date: getRelativeDateStr(4),
  },

  // Older Transactions (will appear under "Monthly" view)
  {
    id: 'tx-7',
    title: 'Posto Ipiranga',
    amount: 155.00,
    type: 'despesa',
    category: 'fuel',
    date: getRelativeDateStr(8),
    mileageAtFuelling: 44100,
    litersFilled: 28.0,
  },
  {
    id: 'tx-8',
    title: 'Faturamento',
    amount: 2150.00,
    type: 'faturamento',
    category: 'faturamento',
    subcategory: 'Uber',
    tripsCount: 110,
    date: getRelativeDateStr(10),
    description: 'Ganhos Semanais (Uber)',
  },
  {
    id: 'tx-9',
    title: 'Lavagem Completa',
    amount: 80.00,
    type: 'despesa',
    category: 'wash',
    date: getRelativeDateStr(12),
  },
  {
    id: 'tx-10',
    title: 'Faturamento',
    amount: 350.00,
    type: 'faturamento',
    category: 'faturamento',
    subcategory: 'Particular',
    tripsCount: 8,
    date: getRelativeDateStr(14),
    description: 'Ganhos Particular',
  },
  {
    id: 'tx-11',
    title: 'Manutenção Direção',
    amount: 450.00,
    type: 'despesa',
    category: 'maintenance',
    date: getRelativeDateStr(15),
  },
  {
    id: 'tx-12',
    title: 'Mensalidade Seguro',
    amount: 220.00,
    type: 'despesa',
    category: 'insurance',
    date: getRelativeDateStr(20),
  },
];

export const CATEGORIES_LOOKUP: Record<
  CategoryId,
  { label: string; icon: string; color: string; bg: string }
> = {
  faturamento: {
    label: 'Faturamento',
    icon: 'payments',
    color: 'text-emerald-600',
    bg: 'bg-emerald-100',
  },
  fuel: {
    label: 'Abastecimento',
    icon: 'local_gas_station',
    color: 'text-amber-600',
    bg: 'bg-amber-100',
  },
  maintenance: {
    label: 'Manutenção',
    icon: 'build',
    color: 'text-indigo-600',
    bg: 'bg-indigo-100',
  },
  wash: {
    label: 'Lavagem',
    icon: 'local_car_wash',
    color: 'text-teal-600',
    bg: 'bg-teal-100',
  },
  acc: {
    label: 'Acessórios',
    icon: 'stars',
    color: 'text-purple-600',
    bg: 'bg-purple-100',
  },
  fine: {
    label: 'Multa',
    icon: 'gavel',
    color: 'text-rose-600',
    bg: 'bg-rose-100',
  },
  tax: {
    label: 'IPVA',
    icon: 'receipt_long',
    color: 'text-blue-600',
    bg: 'bg-blue-100',
  },
  insurance: {
    label: 'Seguro',
    icon: 'security',
    color: 'text-cyan-600',
    bg: 'bg-cyan-100',
  },
  toll: {
    label: 'Pedágio',
    icon: 'add_road',
    color: 'text-orange-600',
    bg: 'bg-orange-100',
  },
  food: {
    label: 'Alimentação',
    icon: 'utensils',
    color: 'text-pink-600',
    bg: 'bg-pink-100',
  },
  tow: {
    label: 'Guincho',
    icon: 'truck',
    color: 'text-red-600',
    bg: 'bg-red-100',
  },
  parking: {
    label: 'Estacionamento',
    icon: 'parking_circle',
    color: 'text-sky-600',
    bg: 'bg-sky-100',
  },
  ferry: {
    label: 'Balsa',
    icon: 'ship',
    color: 'text-lime-600',
    bg: 'bg-lime-100',
  },
  registration: {
    label: 'Emplacamento',
    icon: 'file_text',
    color: 'text-violet-600',
    bg: 'bg-violet-100',
  },
  other: {
    label: 'Outro',
    icon: 'more_horizontal',
    color: 'text-slate-600',
    bg: 'bg-slate-100',
  },
  // Incomes
  uber: {
    label: 'Uber',
    icon: 'directions_car',
    color: 'text-blue-600',
    bg: 'bg-blue-100',
  },
  nineNine: {
    label: 'Ganhos 99',
    icon: 'payments',
    color: 'text-yellow-600',
    bg: 'bg-yellow-100',
  },
  private: {
    label: 'Corrida Particular',
    icon: 'person',
    color: 'text-green-600',
    bg: 'bg-green-100',
  },
  bonus: {
    label: 'Bônus',
    icon: 'star',
    color: 'text-red-500',
    bg: 'bg-red-100',
  },
};

export const formatCurrency = (val: number): string => {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(val);
};

export const formatDatePortuguese = (dateStr: string): string => {
  try {
    const [year, month, day] = dateStr.split('-');
    const date = new Date(Number(year), Number(month) - 1, Number(day));
    
    const today = new Date();
    const yesterday = new Date();
    yesterday.setDate(today.getDate() - 1);

    if (date.toDateString() === today.toDateString()) {
      return 'Hoje';
    } else if (date.toDateString() === yesterday.toDateString()) {
      return 'Ontem';
    }

    const months = [
      'Jan',
      'Fev',
      'Mar',
      'Abr',
      'Mai',
      'Jun',
      'Jul',
      'Ago',
      'Set',
      'Out',
      'Nov',
      'Dez',
    ];
    return `${day} ${months[date.getMonth()]}`;
  } catch {
    return dateStr;
  }
};
