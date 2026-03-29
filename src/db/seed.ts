import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import "dotenv/config";
import { nodes, edges } from "./schema";

const sql = neon(process.env.DATABASE_URL!);
const db = drizzle(sql);

type NodeInsert = typeof nodes.$inferInsert;
type EdgeInsert = typeof edges.$inferInsert;

async function seed() {
  console.log("Seeding database...");

  // Clear existing data
  await db.delete(edges);
  await db.delete(nodes);

  // --- Nodes ---

  const nodeData: NodeInsert[] = [
    // Root
    { id: "00000000-0000-0000-0000-000000000001", type: "entitet", navn: "Parkinson", info: "Parkinsons sykdom" },

    // Sykdomsforløp
    { id: "00000000-0000-0000-0000-000000000010", type: "kategori", navn: "Sykdomsforløp" },
    { id: "00000000-0000-0000-0000-000000000011", type: "stadium", navn: "Tidlig", extra: { rekkefølge: 1 } },
    { id: "00000000-0000-0000-0000-000000000012", type: "stadium", navn: "Moderat", extra: { rekkefølge: 2 } },
    { id: "00000000-0000-0000-0000-000000000013", type: "stadium", navn: "Avansert", extra: { rekkefølge: 3 } },

    // Symptomer
    { id: "00000000-0000-0000-0000-000000000020", type: "kategori", navn: "Symptomer" },
    { id: "00000000-0000-0000-0000-000000000021", type: "kroppsdel", navn: "Stemme" },
    { id: "00000000-0000-0000-0000-000000000022", type: "entitet", navn: "Svak stemme", info: "Redusert stemmestyrke og tydelighet" },
    { id: "00000000-0000-0000-0000-000000000023", type: "kroppsdel", navn: "Munn" },
    { id: "00000000-0000-0000-0000-000000000024", type: "entitet", navn: "Sikler", info: "Økt spyttproduksjon eller redusert svelging av spytt" },
    { id: "00000000-0000-0000-0000-000000000025", type: "kroppsdel", navn: "Svelg" },
    { id: "00000000-0000-0000-0000-000000000026", type: "entitet", navn: "Svelger feil", info: "Vanskeligheter med å svelge mat og drikke" },
    { id: "00000000-0000-0000-0000-000000000027", type: "kroppsdel", navn: "Øyne" },
    { id: "00000000-0000-0000-0000-000000000028", type: "entitet", navn: "Lite tårevæske", info: "Redusert tåreproduksjon" },
    { id: "00000000-0000-0000-0000-000000000029", type: "kroppsdel", navn: "Bein" },
    { id: "00000000-0000-0000-0000-00000000002a", type: "kroppsdel", navn: "Hjerne" },
    { id: "00000000-0000-0000-0000-00000000002b", type: "entitet", navn: "Få dopaminreseptorer", info: "Redusert antall dopaminproduserende nerveceller" },
    { id: "00000000-0000-0000-0000-00000000002c", type: "kroppsdel", navn: "Lunger" },
    { id: "00000000-0000-0000-0000-00000000002d", type: "kroppsdel", navn: "Hjerte" },
    { id: "00000000-0000-0000-0000-00000000002e", type: "kroppsdel", navn: "Søvn" },

    // Hjelpere
    { id: "00000000-0000-0000-0000-000000000030", type: "kategori", navn: "Hjelpere" },
    { id: "00000000-0000-0000-0000-000000000031", type: "kategori", navn: "Leger" },
    { id: "00000000-0000-0000-0000-000000000032", type: "rolle", navn: "Nevrolog", extra: { behandler_henviser: "behandler" } },
    { id: "00000000-0000-0000-0000-000000000033", type: "rolle", navn: "Nevrokirurg", extra: { behandler_henviser: "behandler" } },
    { id: "00000000-0000-0000-0000-000000000034", type: "rolle", navn: "Fysioterapeut", extra: { behandler_henviser: "behandler" } },
    { id: "00000000-0000-0000-0000-000000000035", type: "rolle", navn: "Logoped", extra: { behandler_henviser: "behandler" } },

    // Behandlinger
    { id: "00000000-0000-0000-0000-000000000040", type: "kategori", navn: "Behandlinger" },
    { id: "00000000-0000-0000-0000-000000000041", type: "kategori", navn: "Medisiner" },
    { id: "00000000-0000-0000-0000-000000000042", type: "entitet", navn: "Levodopa", info: "Medikament som omdannes til dopamin i hjernen" },
    { id: "00000000-0000-0000-0000-000000000043", type: "kategori", navn: "Supplementer" },
    { id: "00000000-0000-0000-0000-000000000044", type: "kategori", navn: "Operasjoner" },
    { id: "00000000-0000-0000-0000-000000000045", type: "prosedyre", navn: "DBS", info: "Deep Brain Stimulation — elektroder implanteres i hjernen" },
    { id: "00000000-0000-0000-0000-000000000046", type: "steg", navn: "DBS Steg 1: Forberedelse", extra: { rekkefølge: 1 } },
    { id: "00000000-0000-0000-0000-000000000047", type: "steg", navn: "DBS Steg 2: Inngrep", extra: { rekkefølge: 2 } },
    { id: "00000000-0000-0000-0000-000000000048", type: "kategori", navn: "Terapi" },
    { id: "00000000-0000-0000-0000-000000000049", type: "prosedyre", navn: "Logopedi", info: "Behandling for tale- og svelgvansker" },
    { id: "00000000-0000-0000-0000-00000000004a", type: "steg", navn: "Logopedi Steg 1", extra: { rekkefølge: 1 } },
    { id: "00000000-0000-0000-0000-00000000004b", type: "steg", navn: "Logopedi Steg 2", extra: { rekkefølge: 2 } },
    { id: "00000000-0000-0000-0000-00000000004c", type: "steg", navn: "Logopedi Steg 3", extra: { rekkefølge: 3 } },
    { id: "00000000-0000-0000-0000-00000000004d", type: "prosedyre", navn: "Fysioterapi", info: "Trening og øvelser for å opprettholde bevegelighet" },

    // Diagnostikk
    { id: "00000000-0000-0000-0000-000000000050", type: "kategori", navn: "Diagnostikk" },
    { id: "00000000-0000-0000-0000-000000000051", type: "prosedyre", navn: "DaTScan", info: "Bildediagnostikk som viser dopamintransportører i hjernen" },
    { id: "00000000-0000-0000-0000-000000000052", type: "steg", navn: "DaTScan Steg 1", extra: { rekkefølge: 1 } },

    // Arbeidsliv
    { id: "00000000-0000-0000-0000-000000000060", type: "kategori", navn: "Arbeidsliv" },
    { id: "00000000-0000-0000-0000-000000000061", type: "kategori", navn: "Støtteordninger" },
    { id: "00000000-0000-0000-0000-000000000062", type: "institusjon", navn: "Nav", info: "Arbeids- og velferdsforvaltningen" },
    { id: "00000000-0000-0000-0000-000000000063", type: "kategori", navn: "Rettigheter" },

    // Institusjoner
    { id: "00000000-0000-0000-0000-000000000070", type: "kategori", navn: "Institusjoner" },
    { id: "00000000-0000-0000-0000-000000000071", type: "institusjon", navn: "OUS Rikshospitalet", info: "Oslo universitetssykehus, Rikshospitalet" },

    // Ekstern ressurs
    { id: "00000000-0000-0000-0000-000000000080", type: "ekstern_ressurs", navn: "parkinson.net", info: "Finn logoped", extra: { url: "https://www.parkinson.net", kildetype: "nettside" } },
  ];

  await db.insert(nodes).values(nodeData);
  console.log(`Inserted ${nodeData.length} nodes`);

  // --- Edges ---

  const edgeData: EdgeInsert[] = [
    // Parkinson → top-level categories
    { fromNodeId: "00000000-0000-0000-0000-000000000001", toNodeId: "00000000-0000-0000-0000-000000000010", relationshipType: "inneholder" }, // → Sykdomsforløp
    { fromNodeId: "00000000-0000-0000-0000-000000000001", toNodeId: "00000000-0000-0000-0000-000000000020", relationshipType: "inneholder" }, // → Symptomer
    { fromNodeId: "00000000-0000-0000-0000-000000000001", toNodeId: "00000000-0000-0000-0000-000000000030", relationshipType: "inneholder" }, // → Hjelpere
    { fromNodeId: "00000000-0000-0000-0000-000000000001", toNodeId: "00000000-0000-0000-0000-000000000040", relationshipType: "inneholder" }, // → Behandlinger
    { fromNodeId: "00000000-0000-0000-0000-000000000001", toNodeId: "00000000-0000-0000-0000-000000000050", relationshipType: "inneholder" }, // → Diagnostikk
    { fromNodeId: "00000000-0000-0000-0000-000000000001", toNodeId: "00000000-0000-0000-0000-000000000060", relationshipType: "inneholder" }, // → Arbeidsliv
    { fromNodeId: "00000000-0000-0000-0000-000000000001", toNodeId: "00000000-0000-0000-0000-000000000070", relationshipType: "inneholder" }, // → Institusjoner

    // Sykdomsforløp → stadier
    { fromNodeId: "00000000-0000-0000-0000-000000000010", toNodeId: "00000000-0000-0000-0000-000000000011", relationshipType: "inneholder" },
    { fromNodeId: "00000000-0000-0000-0000-000000000010", toNodeId: "00000000-0000-0000-0000-000000000012", relationshipType: "inneholder" },
    { fromNodeId: "00000000-0000-0000-0000-000000000010", toNodeId: "00000000-0000-0000-0000-000000000013", relationshipType: "inneholder" },

    // Symptomer → kroppsdeler
    { fromNodeId: "00000000-0000-0000-0000-000000000020", toNodeId: "00000000-0000-0000-0000-000000000021", relationshipType: "inneholder" }, // Stemme
    { fromNodeId: "00000000-0000-0000-0000-000000000020", toNodeId: "00000000-0000-0000-0000-000000000023", relationshipType: "inneholder" }, // Munn
    { fromNodeId: "00000000-0000-0000-0000-000000000020", toNodeId: "00000000-0000-0000-0000-000000000025", relationshipType: "inneholder" }, // Svelg
    { fromNodeId: "00000000-0000-0000-0000-000000000020", toNodeId: "00000000-0000-0000-0000-000000000027", relationshipType: "inneholder" }, // Øyne
    { fromNodeId: "00000000-0000-0000-0000-000000000020", toNodeId: "00000000-0000-0000-0000-000000000029", relationshipType: "inneholder" }, // Bein
    { fromNodeId: "00000000-0000-0000-0000-000000000020", toNodeId: "00000000-0000-0000-0000-00000000002a", relationshipType: "inneholder" }, // Hjerne
    { fromNodeId: "00000000-0000-0000-0000-000000000020", toNodeId: "00000000-0000-0000-0000-00000000002c", relationshipType: "inneholder" }, // Lunger
    { fromNodeId: "00000000-0000-0000-0000-000000000020", toNodeId: "00000000-0000-0000-0000-00000000002d", relationshipType: "inneholder" }, // Hjerte
    { fromNodeId: "00000000-0000-0000-0000-000000000020", toNodeId: "00000000-0000-0000-0000-00000000002e", relationshipType: "inneholder" }, // Søvn

    // Kroppsdel → symptom-entiteter
    { fromNodeId: "00000000-0000-0000-0000-000000000021", toNodeId: "00000000-0000-0000-0000-000000000022", relationshipType: "inneholder" }, // Stemme → Svak stemme
    { fromNodeId: "00000000-0000-0000-0000-000000000023", toNodeId: "00000000-0000-0000-0000-000000000024", relationshipType: "inneholder" }, // Munn → Sikler
    { fromNodeId: "00000000-0000-0000-0000-000000000025", toNodeId: "00000000-0000-0000-0000-000000000026", relationshipType: "inneholder" }, // Svelg → Svelger feil
    { fromNodeId: "00000000-0000-0000-0000-000000000027", toNodeId: "00000000-0000-0000-0000-000000000028", relationshipType: "inneholder" }, // Øyne → Lite tårevæske
    { fromNodeId: "00000000-0000-0000-0000-00000000002a", toNodeId: "00000000-0000-0000-0000-00000000002b", relationshipType: "inneholder" }, // Hjerne → Få dopaminreseptorer

    // Symptom → påvirker kroppsdel
    { fromNodeId: "00000000-0000-0000-0000-000000000022", toNodeId: "00000000-0000-0000-0000-000000000021", relationshipType: "påvirker" }, // Svak stemme → Stemme
    { fromNodeId: "00000000-0000-0000-0000-000000000024", toNodeId: "00000000-0000-0000-0000-000000000023", relationshipType: "påvirker" }, // Sikler → Munn
    { fromNodeId: "00000000-0000-0000-0000-000000000026", toNodeId: "00000000-0000-0000-0000-000000000025", relationshipType: "påvirker" }, // Svelger feil → Svelg
    { fromNodeId: "00000000-0000-0000-0000-000000000028", toNodeId: "00000000-0000-0000-0000-000000000027", relationshipType: "påvirker" }, // Lite tårevæske → Øyne
    { fromNodeId: "00000000-0000-0000-0000-00000000002b", toNodeId: "00000000-0000-0000-0000-00000000002a", relationshipType: "påvirker" }, // Få dopaminreseptorer → Hjerne

    // Hjelpere
    { fromNodeId: "00000000-0000-0000-0000-000000000030", toNodeId: "00000000-0000-0000-0000-000000000031", relationshipType: "har_underkategori" }, // → Leger
    { fromNodeId: "00000000-0000-0000-0000-000000000031", toNodeId: "00000000-0000-0000-0000-000000000032", relationshipType: "inneholder" }, // Leger → Nevrolog
    { fromNodeId: "00000000-0000-0000-0000-000000000031", toNodeId: "00000000-0000-0000-0000-000000000033", relationshipType: "inneholder" }, // Leger → Nevrokirurg
    { fromNodeId: "00000000-0000-0000-0000-000000000030", toNodeId: "00000000-0000-0000-0000-000000000034", relationshipType: "inneholder" }, // → Fysioterapeut
    { fromNodeId: "00000000-0000-0000-0000-000000000030", toNodeId: "00000000-0000-0000-0000-000000000035", relationshipType: "inneholder" }, // → Logoped

    // Behandlinger hierarchy
    { fromNodeId: "00000000-0000-0000-0000-000000000040", toNodeId: "00000000-0000-0000-0000-000000000041", relationshipType: "har_underkategori" }, // → Medisiner
    { fromNodeId: "00000000-0000-0000-0000-000000000040", toNodeId: "00000000-0000-0000-0000-000000000043", relationshipType: "har_underkategori" }, // → Supplementer
    { fromNodeId: "00000000-0000-0000-0000-000000000040", toNodeId: "00000000-0000-0000-0000-000000000044", relationshipType: "har_underkategori" }, // → Operasjoner
    { fromNodeId: "00000000-0000-0000-0000-000000000040", toNodeId: "00000000-0000-0000-0000-000000000048", relationshipType: "har_underkategori" }, // → Terapi
    { fromNodeId: "00000000-0000-0000-0000-000000000041", toNodeId: "00000000-0000-0000-0000-000000000042", relationshipType: "inneholder" }, // Medisiner → Levodopa
    { fromNodeId: "00000000-0000-0000-0000-000000000044", toNodeId: "00000000-0000-0000-0000-000000000045", relationshipType: "inneholder" }, // Operasjoner → DBS
    { fromNodeId: "00000000-0000-0000-0000-000000000048", toNodeId: "00000000-0000-0000-0000-000000000049", relationshipType: "inneholder" }, // Terapi → Logopedi
    { fromNodeId: "00000000-0000-0000-0000-000000000040", toNodeId: "00000000-0000-0000-0000-00000000004d", relationshipType: "inneholder" }, // → Fysioterapi

    // Prosedyre → steg
    { fromNodeId: "00000000-0000-0000-0000-000000000045", toNodeId: "00000000-0000-0000-0000-000000000046", relationshipType: "har_steg" }, // DBS → Steg 1
    { fromNodeId: "00000000-0000-0000-0000-000000000045", toNodeId: "00000000-0000-0000-0000-000000000047", relationshipType: "har_steg" }, // DBS → Steg 2
    { fromNodeId: "00000000-0000-0000-0000-000000000049", toNodeId: "00000000-0000-0000-0000-00000000004a", relationshipType: "har_steg" }, // Logopedi → Steg 1
    { fromNodeId: "00000000-0000-0000-0000-000000000049", toNodeId: "00000000-0000-0000-0000-00000000004b", relationshipType: "har_steg" }, // Logopedi → Steg 2
    { fromNodeId: "00000000-0000-0000-0000-000000000049", toNodeId: "00000000-0000-0000-0000-00000000004c", relationshipType: "har_steg" }, // Logopedi → Steg 3
    { fromNodeId: "00000000-0000-0000-0000-000000000051", toNodeId: "00000000-0000-0000-0000-000000000052", relationshipType: "har_steg" }, // DaTScan → Steg 1

    // Diagnostikk
    { fromNodeId: "00000000-0000-0000-0000-000000000050", toNodeId: "00000000-0000-0000-0000-000000000051", relationshipType: "inneholder" }, // → DaTScan

    // Behandler-relasjoner (cross-links)
    { fromNodeId: "00000000-0000-0000-0000-000000000042", toNodeId: "00000000-0000-0000-0000-00000000002b", relationshipType: "behandler" }, // Levodopa → Få dopaminreseptorer
    { fromNodeId: "00000000-0000-0000-0000-000000000045", toNodeId: "00000000-0000-0000-0000-00000000002b", relationshipType: "behandler" }, // DBS → Få dopaminreseptorer
    { fromNodeId: "00000000-0000-0000-0000-000000000049", toNodeId: "00000000-0000-0000-0000-000000000022", relationshipType: "behandler" }, // Logopedi → Svak stemme
    { fromNodeId: "00000000-0000-0000-0000-000000000049", toNodeId: "00000000-0000-0000-0000-000000000026", relationshipType: "behandler" }, // Logopedi → Svelger feil

    // Utføres av (prosedyre → rolle)
    { fromNodeId: "00000000-0000-0000-0000-000000000045", toNodeId: "00000000-0000-0000-0000-000000000033", relationshipType: "utføres_av" }, // DBS → Nevrokirurg
    { fromNodeId: "00000000-0000-0000-0000-000000000049", toNodeId: "00000000-0000-0000-0000-000000000035", relationshipType: "utføres_av" }, // Logopedi → Logoped
    { fromNodeId: "00000000-0000-0000-0000-00000000004d", toNodeId: "00000000-0000-0000-0000-000000000034", relationshipType: "utføres_av" }, // Fysioterapi → Fysioterapeut
    { fromNodeId: "00000000-0000-0000-0000-000000000051", toNodeId: "00000000-0000-0000-0000-000000000032", relationshipType: "utføres_av" }, // DaTScan → Nevrolog

    // Utføres ved (prosedyre → institusjon)
    { fromNodeId: "00000000-0000-0000-0000-000000000045", toNodeId: "00000000-0000-0000-0000-000000000071", relationshipType: "utføres_ved" }, // DBS → OUS
    { fromNodeId: "00000000-0000-0000-0000-000000000051", toNodeId: "00000000-0000-0000-0000-000000000071", relationshipType: "utføres_ved" }, // DaTScan → OUS

    // Tilknyttet (rolle → institusjon)
    { fromNodeId: "00000000-0000-0000-0000-000000000032", toNodeId: "00000000-0000-0000-0000-000000000071", relationshipType: "tilknyttet" }, // Nevrolog → OUS
    { fromNodeId: "00000000-0000-0000-0000-000000000033", toNodeId: "00000000-0000-0000-0000-000000000071", relationshipType: "tilknyttet" }, // Nevrokirurg → OUS

    // Diagnostiseres med
    { fromNodeId: "00000000-0000-0000-0000-00000000002b", toNodeId: "00000000-0000-0000-0000-000000000051", relationshipType: "diagnostiseres_med" }, // Få dopaminreseptorer → DaTScan

    // Relevant i stadium
    { fromNodeId: "00000000-0000-0000-0000-000000000022", toNodeId: "00000000-0000-0000-0000-000000000011", relationshipType: "relevant_i" }, // Svak stemme → Tidlig
    { fromNodeId: "00000000-0000-0000-0000-000000000022", toNodeId: "00000000-0000-0000-0000-000000000012", relationshipType: "relevant_i" }, // Svak stemme → Moderat
    { fromNodeId: "00000000-0000-0000-0000-000000000042", toNodeId: "00000000-0000-0000-0000-000000000012", relationshipType: "relevant_i" }, // Levodopa → Moderat
    { fromNodeId: "00000000-0000-0000-0000-000000000042", toNodeId: "00000000-0000-0000-0000-000000000013", relationshipType: "relevant_i" }, // Levodopa → Avansert
    { fromNodeId: "00000000-0000-0000-0000-000000000045", toNodeId: "00000000-0000-0000-0000-000000000013", relationshipType: "relevant_i" }, // DBS → Avansert

    // Institusjoner
    { fromNodeId: "00000000-0000-0000-0000-000000000070", toNodeId: "00000000-0000-0000-0000-000000000071", relationshipType: "inneholder" }, // → OUS

    // Arbeidsliv
    { fromNodeId: "00000000-0000-0000-0000-000000000060", toNodeId: "00000000-0000-0000-0000-000000000061", relationshipType: "har_underkategori" }, // → Støtteordninger
    { fromNodeId: "00000000-0000-0000-0000-000000000060", toNodeId: "00000000-0000-0000-0000-000000000062", relationshipType: "inneholder" }, // → Nav
    { fromNodeId: "00000000-0000-0000-0000-000000000060", toNodeId: "00000000-0000-0000-0000-000000000063", relationshipType: "har_underkategori" }, // → Rettigheter

    // Ekstern lenke
    { fromNodeId: "00000000-0000-0000-0000-000000000035", toNodeId: "00000000-0000-0000-0000-000000000080", relationshipType: "ekstern_lenke" }, // Logoped → parkinson.net
    { fromNodeId: "00000000-0000-0000-0000-000000000049", toNodeId: "00000000-0000-0000-0000-000000000080", relationshipType: "ekstern_lenke" }, // Logopedi → parkinson.net
  ];

  await db.insert(edges).values(edgeData);
  console.log(`Inserted ${edgeData.length} edges`);

  console.log("Seed complete!");
}

seed().catch(console.error);
