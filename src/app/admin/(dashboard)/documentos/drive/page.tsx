import { ExternalLink, FolderOpen } from "lucide-react";
import { PageHeader, Card } from "@/components/admin/ui";
import { DocumentosNav } from "../DocumentosNav";

const DRIVE_FOLDER_URL = "https://drive.google.com/drive/u/0/folders/1yXo2Fe2nFToLd6szwOFMYYONefIdvhzl";

export default function DocumentosDrivePage() {
  return (
    <div>
      <DocumentosNav active="drive" />
      <PageHeader title="Drive" subtitle="Pasta do Google Drive com os arquivos institucionais — visível só para C-level." />

      <Card>
        <div style={{ padding: "2rem", display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center", gap: "1rem" }}>
          <div style={{ width: "3rem", height: "3rem", borderRadius: "0.75rem", backgroundColor: "rgba(49, 94, 156,0.1)", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <FolderOpen size={22} color="#315E9C" />
          </div>
          <div>
            <h2 style={{ fontSize: "1.0625rem", fontWeight: 800, color: "var(--admin-text)", marginBottom: "0.25rem" }}>Pasta no Google Drive</h2>
            <p style={{ fontSize: "0.875rem", color: "var(--admin-muted)" }}>Abre em uma nova aba, com o login do Google já usado no navegador.</p>
          </div>
          <a
            href={DRIVE_FOLDER_URL}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "0.5rem",
              backgroundColor: "#315E9C",
              color: "white",
              textDecoration: "none",
              fontWeight: 700,
              fontSize: "0.875rem",
              padding: "0.625rem 1.25rem",
              borderRadius: "0.5rem",
            }}
          >
            Abrir no Google Drive <ExternalLink size={15} />
          </a>
        </div>
      </Card>
    </div>
  );
}
