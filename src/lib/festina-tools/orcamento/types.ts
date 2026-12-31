export type OrcamentoItem = {
  id: string;
  description: string;
  quantity: number;
  unitPrice: number;
};

export type OrcamentoData = {
  clientName: string;
  clientDocument: string;
  clientContact: string;
  items: OrcamentoItem[];
  discountPercent: number;
  paymentTerms: string;
  validityDays: number;
  notes: string;
};

export const EMPTY_ORCAMENTO: OrcamentoData = {
  clientName: "",
  clientDocument: "",
  clientContact: "",
  items: [],
  discountPercent: 0,
  paymentTerms: "",
  validityDays: 15,
  notes: "",
};

export function orcamentoSubtotal(items: OrcamentoItem[]): number {
  return items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0);
}

export function orcamentoTotal(data: OrcamentoData): number {
  const subtotal = orcamentoSubtotal(data.items);
  const discount = subtotal * (Math.min(Math.max(data.discountPercent, 0), 100) / 100);
  return subtotal - discount;
}
