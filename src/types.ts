export type TransactionType = 'faturamento' | 'despesa';

export interface Vehicle {
  id: string;
  name: string;
  plate: string;
  mileage: number; // in km
}

export type CategoryId =
  | 'faturamento'  // Faturamento Geral
  | 'fuel'         // Abastecimento
  | 'maintenance'  // Manutenção
  | 'wash'         // Lavagem
  | 'acc'          // Acessórios
  | 'fine'         // Multa
  | 'toll'         // Pedágio
  | 'food'         // Alimentação
  | 'tow'          // Guincho
  | 'parking'      // Estacionamento
  | 'ferry'        // Balsa
  | 'registration' // Emplacamento
  | 'other'        // Outro
  | 'tax'          // IPVA
  | 'insurance'    // Seguro
  | 'uber'         // Corrida Uber
  | 'nineNine'     // Corrida 99
  | 'private'      // Particular
  | 'bonus';       // Bônus

export interface Transaction {
  id: string;
  title: string;
  amount: number;
  type: TransactionType;
  category: CategoryId;
  date: string; // YYYY-MM-DD
  // Conditional fuel fields
  mileageAtFuelling?: number;
  litersFilled?: number;
  pricePerLiter?: number;
  fuelType?: string;
  // Subcategory for Maintenance / Accessories / Faturamento Source
  subcategory?: string;
  description?: string;
  attachmentName?: string;
  tripsCount?: number;
  workingHours?: number;
}

export interface JourneyRecord {
  id: string;
  date: string; // YYYY-MM-DD
  startTime: number;
  endTime: number;
  elapsedMs: number;
  startKm: number;
  endKm: number;
  kmTraveled: number;
}

