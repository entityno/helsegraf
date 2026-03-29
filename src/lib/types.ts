export type NodeType =
  | "kategori"
  | "entitet"
  | "kroppsdel"
  | "rolle"
  | "person"
  | "institusjon"
  | "prosedyre"
  | "steg"
  | "stadium"
  | "ekstern_ressurs";

export type RelationshipType =
  | "har_underkategori"
  | "inneholder"
  | "har_steg"
  | "påvirker"
  | "behandler"
  | "har_virkning"
  | "har_bivirkning"
  | "diagnostiseres_med"
  | "relevant_i"
  | "utføres_av"
  | "utføres_ved"
  | "fyller_rolle"
  | "tilknyttet"
  | "referanseperson"
  | "ekstern_lenke"
  | "relatert_til";

export interface GraphNode {
  id: string;
  type: NodeType;
  navn: string;
  info: string | null;
  illustrasjon: string | null;
  synlighet: "offentlig" | "privat";
  extra: Record<string, unknown> | null;
  createdAt: string;
  updatedAt: string;
}

export interface GraphEdge {
  id: string;
  fromNodeId: string;
  toNodeId: string;
  relationshipType: RelationshipType;
  label: string | null;
  createdAt: string;
}

export interface TreeNode extends GraphNode {
  children: TreeNode[];
}

// Structural relationship types that form the tree hierarchy
export const STRUCTURAL_RELATIONS: RelationshipType[] = [
  "har_underkategori",
  "inneholder",
  "har_steg",
];

// Cross-reference relationship types shown in detail panel
export const CROSS_REF_RELATIONS: RelationshipType[] = [
  "påvirker",
  "behandler",
  "har_virkning",
  "har_bivirkning",
  "diagnostiseres_med",
  "relevant_i",
  "utføres_av",
  "utføres_ved",
  "fyller_rolle",
  "tilknyttet",
  "referanseperson",
  "ekstern_lenke",
  "relatert_til",
];

// Norwegian labels for node types
export const NODE_TYPE_LABELS: Record<NodeType, string> = {
  kategori: "Kategori",
  entitet: "Entitet",
  kroppsdel: "Kroppsdel",
  rolle: "Rolle",
  person: "Person",
  institusjon: "Institusjon",
  prosedyre: "Prosedyre",
  steg: "Steg",
  stadium: "Stadium",
  ekstern_ressurs: "Ekstern ressurs",
};

// Norwegian labels for relationship types
export const RELATION_LABELS: Record<RelationshipType, string> = {
  har_underkategori: "Underkategori",
  inneholder: "Inneholder",
  har_steg: "Steg",
  påvirker: "Påvirker",
  behandler: "Behandler",
  har_virkning: "Virkning",
  har_bivirkning: "Bivirkning",
  diagnostiseres_med: "Diagnostiseres med",
  relevant_i: "Relevant i",
  utføres_av: "Utføres av",
  utføres_ved: "Utføres ved",
  fyller_rolle: "Fyller rolle",
  tilknyttet: "Tilknyttet",
  referanseperson: "Referanseperson",
  ekstern_lenke: "Ekstern lenke",
  relatert_til: "Relatert til",
};
