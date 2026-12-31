export type OrdemServicoData = {
  clientName: string;
  clientDocument: string;
  clientContact: string;
  serviceDescription: string;
  materials: string;
  responsible: string;
  deadline: string;
  notes: string;
};

export const EMPTY_ORDEM_SERVICO: OrdemServicoData = {
  clientName: "",
  clientDocument: "",
  clientContact: "",
  serviceDescription: "",
  materials: "",
  responsible: "",
  deadline: "",
  notes: "",
};
