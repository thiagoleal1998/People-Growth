export type PhotoGroup = "antes" | "depois" | "geral";

export type PhotoEntry = {
  id: string;
  dataUrl: string;
  caption: string;
  group: PhotoGroup;
};

export type RelatorioFotograficoData = {
  clientName: string;
  siteLocation: string;
  reportDate: string;
  photos: PhotoEntry[];
  notes: string;
};

export const EMPTY_RELATORIO_FOTOGRAFICO: RelatorioFotograficoData = {
  clientName: "",
  siteLocation: "",
  reportDate: "",
  photos: [],
  notes: "",
};

export const PHOTO_GROUP_LABELS: Record<PhotoGroup, string> = {
  antes: "Antes",
  depois: "Depois",
  geral: "Geral",
};
