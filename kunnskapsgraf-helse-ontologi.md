# Kunnskapsgraf Helse — Revidert Ontologi (v2)

## 1. Nodetyper

### Grunntyper

| Type | Beskrivelse | Eksempler |
|------|-------------|-----------|
| **Kategori** | Gruppering/klassifisering | Symptomer, Behandlinger, Hjelpere |
| **Entitet** | Konkret ting, tilstand eller konsept | Levodopa, Svak stemme, DaTScan |
| **Kroppsdel** | Anatomisk område eller kroppsfunksjon | Stemme, Hjerne, Svelg, Øyne, Søvn |
| **Rolle** | Yrkestittel eller funksjon | Nevrolog, Fysioterapeut, Logoped |
| **Person** | Navngitt individ | Dr. Ola Hansen, min fastlege |
| **Institusjon** | Sykehus, organisasjon, etat | OUS Rikshospitalet, Nav |
| **Prosedyre** | Flertrinns prosess med ordnede steg | Logopedbehandling, DBS-operasjon |
| **Steg** | Enkelttrinn i en prosedyre | Steg 1: Forberedelse, Steg 2: Inngrep |
| **Stadium** | Fase i sykdomsforløp | Tidlig, Moderat, Avansert |
| **Ekstern ressurs** | URL/lenke til ekstern kilde | parkinson.net, helsenorge.no |

### Egenskaper (felles for alle noder)

| Egenskap | Type | Beskrivelse |
|----------|------|-------------|
| `id` | uuid | Unik identifikator |
| `navn` | tekst | Visningsnavn |
| `info` | rik tekst | Fritekst beskrivelse/forklaring |
| `illustrasjon` | bilde (url/fil) | Valgfri illustrasjon |
| `ja_nei` | boolean | Personlig avkryssing ("gjelder meg") — propagerer opp hvis et barn er krysset |
| `synlighet` | enum | `offentlig` / `privat` |
| `opprettet` | datetime | Når noden ble opprettet |
| `oppdatert` | datetime | Sist endret |

### Tilleggsegenskaper per type

| Type | Ekstra egenskaper |
|------|-------------------|
| **Person** | `kontaktinfo` (navn, tlf, e-post, adresse), `aktiv_passiv` (enum) |
| **Rolle** | `behandler_henviser` (enum: behandler / henviser / begge) |
| **Steg** | `rekkefølge` (heltall), `instruksjon` (rik tekst) |
| **Stadium** | `rekkefølge` (heltall), `typisk_varighet` (tekst) |
| **Ekstern ressurs** | `url` (tekst), `kildetype` (enum: nettside / video / pdf / app) |
| **Entitet** | `alvorlighetsgrad` (enum: mild / moderat / alvorlig, valgfri) |

---

## 2. Relasjonstyper

### Strukturelle relasjoner

| Relasjon | Fra → Til | Beskrivelse |
|----------|-----------|-------------|
| **har_underkategori** | Kategori → Kategori | Hierarkisk gruppering |
| **inneholder** | Kategori → Entitet | Entitet klassifisert under kategori |
| **har_steg** | Prosedyre → Steg | Ordnede trinn (bruker `rekkefølge`) |

### Medisinske relasjoner

| Relasjon | Fra → Til | Beskrivelse |
|----------|-----------|-------------|
| **påvirker** | Entitet → Kroppsdel | Symptom rammer kroppsdel |
| **behandler** | Entitet → Entitet | Behandling retter seg mot symptom/tilstand |
| **har_virkning** | Entitet → Entitet | Medisin → terapeutisk effekt |
| **har_bivirkning** | Entitet → Entitet | Medisin → uønsket effekt |
| **diagnostiseres_med** | Entitet → Entitet | Tilstand → diagnostisk verktøy |
| **relevant_i** | Entitet → Stadium | Når i forløpet noe er aktuelt |

### Person- og organisasjonsrelasjoner

| Relasjon | Fra → Til | Beskrivelse |
|----------|-----------|-------------|
| **utføres_av** | Prosedyre/Entitet → Rolle | Hvem som gjennomfører |
| **utføres_ved** | Prosedyre/Entitet → Institusjon | Hvor det gjøres |
| **fyller_rolle** | Person → Rolle | Navngitt person i en yrkesrolle |
| **tilknyttet** | Person/Rolle → Institusjon | Arbeidssted |
| **referanseperson** | enhver node → Person | Kontaktperson, med `aktiv_passiv`-merke |

### Generelle relasjoner

| Relasjon | Fra → Til | Beskrivelse |
|----------|-----------|-------------|
| **ekstern_lenke** | enhver node → Ekstern ressurs | Peker til ekstern info |
| **relatert_til** | enhver node → enhver node | Fri kobling (med valgfri label) |

---

## 3. Grafstruktur — Parkinson

```
Parkinson [Entitet]
│
├── Sykdomsforløp [Kategori]
│   ├── Tidlig [Stadium]          rekkefølge: 1
│   ├── Moderat [Stadium]         rekkefølge: 2
│   └── Avansert [Stadium]        rekkefølge: 3
│
├── Symptomer [Kategori]
│   │
│   ├── Stemme [Kroppsdel]
│   │   └── Svak stemme [Entitet]
│   │       ├──påvirker──→ Stemme
│   │       ├──behandler──← Logopedi
│   │       └──relevant_i──→ Tidlig, Moderat
│   │
│   ├── Munn [Kroppsdel]
│   │   └── Sikler [Entitet]
│   │       └──påvirker──→ Munn
│   │
│   ├── Svelg [Kroppsdel]
│   │   └── Svelger feil [Entitet]
│   │       ├──påvirker──→ Svelg
│   │       └──behandler──← Logopedi
│   │
│   ├── Øyne [Kroppsdel]
│   │   └── Lite tårevæske [Entitet]
│   │       └──påvirker──→ Øyne
│   │
│   ├── Bein [Kroppsdel]
│   │
│   ├── Hjerne [Kroppsdel]
│   │   └── Få dopaminreseptorer [Entitet]
│   │       ├──påvirker──→ Hjerne
│   │       ├──behandler──← Levodopa
│   │       ├──behandler──← DBS
│   │       ├──diagnostiseres_med──→ DaTScan
│   │       └──relevant_i──→ Alle stadier
│   │
│   ├── Lunger [Kroppsdel]
│   ├── Hjerte [Kroppsdel]
│   └── Søvn [Kroppsdel]
│
├── Hjelpere [Kategori]
│   │
│   ├── Leger [Kategori]
│   │   ├── Nevrolog [Rolle]
│   │   │   ├──utføres_av──← DaTScan
│   │   │   └──tilknyttet──→ OUS Rikshospitalet
│   │   │
│   │   └── Nevrokirurg [Rolle]
│   │       ├──utføres_av──← DBS
│   │       └──tilknyttet──→ OUS Rikshospitalet
│   │
│   ├── Fysioterapeut [Rolle]
│   │   └──utføres_av──← Fysioterapi
│   │
│   └── Logoped [Rolle]
│       ├──utføres_av──← Logopedi
│       └──ekstern_lenke──→ parkinson.net (finn logoped)
│
├── Behandlinger [Kategori]
│   │
│   ├── Medisiner [Kategori]
│   │   └── Levodopa [Entitet]
│   │       ├──behandler──→ Få dopaminreseptorer
│   │       ├──har_virkning──→ (effekter)
│   │       ├──har_bivirkning──→ (bivirkninger)
│   │       └──relevant_i──→ Moderat, Avansert
│   │
│   ├── Supplementer [Kategori]
│   │
│   ├── Operasjoner [Kategori]
│   │   └── DBS [Prosedyre]
│   │       ├──har_steg──→ Steg 1 (forberedelse)
│   │       ├──har_steg──→ Steg 2 (inngrep)
│   │       ├──utføres_av──→ Nevrokirurg
│   │       ├──utføres_ved──→ OUS Rikshospitalet
│   │       ├──behandler──→ Få dopaminreseptorer
│   │       └──relevant_i──→ Avansert
│   │
│   ├── Terapi [Kategori]
│   │   └── Logopedi [Prosedyre]
│   │       ├──har_steg──→ Steg 1, Steg 2, Steg 3
│   │       ├──utføres_av──→ Logoped
│   │       ├──behandler──→ Svak stemme
│   │       ├──behandler──→ Svelger feil
│   │       └──ekstern_lenke──→ parkinson.net
│   │
│   └── Fysioterapi [Prosedyre]
│       └──utføres_av──→ Fysioterapeut
│
├── Diagnostikk [Kategori]
│   └── DaTScan [Prosedyre]
│       ├──har_steg──→ Steg 1
│       ├──utføres_av──→ Nevrolog
│       ├──diagnostiseres_med──← Få dopaminreseptorer
│       └──utføres_ved──→ OUS Rikshospitalet
│
├── Arbeidsliv [Kategori]
│   ├── Støtteordninger [Kategori]
│   ├── Nav [Institusjon]
│   └── Rettigheter [Kategori]
│
└── Institusjoner [Kategori]
    └── OUS Rikshospitalet [Institusjon]
        ├──tilknyttet──← Nevrolog
        ├──tilknyttet──← Nevrokirurg
        └──utføres_ved──← DBS, DaTScan
```

---

## 4. Brukerinteraksjon

### Personalisering via `ja_nei`
- Brukeren krysser av symptomer, behandlinger og hjelpere som er relevante for seg
- Kryss propagerer oppover: hvis "Svak stemme" er krysset, får "Stemme" og "Symptomer" også markering
- Muliggjør filtrert visning: "Vis bare det som gjelder meg"

### Kommentarer
- Alle noder har et personlig kommentarfelt
- Kommentarer er alltid **private** med mindre brukeren deler eksplisitt

### Referansepersoner
- En bruker kan knytte en **Person** til enhver node
- Merket med `aktiv` (jeg kontakter dem) eller `passiv` (de kontakter meg)
- Merket med `offentlig` eller `privat`

---

## 5. Crowdsourcing & innholdsmodell

### Brukerroller

| Rolle | Beskrivelse | Rettigheter |
|-------|-------------|-------------|
| **Anonym** | Ikke innlogget | Kan lese offentlig innhold |
| **Bruker** | Innlogget, verifisert e-post | Kan lese, foreslå endringer, kommentere, personalisere (`ja_nei`) |
| **Admin** | Systemeier | Godkjenne/avvise forslag, redigere direkte, moderere kommentarer, administrere brukere og systeminnstillinger |

### Forslagsflyt (suggestion workflow)

```
Bruker foreslår endring
        │
        ▼
  ┌─────────────┐
  │  FORESLÅTT   │  ← Synlig for forslagsstiller + alle admins
  │  (pending)   │
  └──────┬──────┘
         │
    Admin vurderer
         │
    ┌────┴────┐
    ▼         ▼
┌────────┐ ┌────────┐
│GODKJENT│ │AVVIST  │
│        │ │        │
└───┬────┘ └───┬────┘
    │          │
    ▼          ▼
 Publisert   Forslagsstiller
 i grafen    får beskjed
             med begrunnelse
```

### Forslag (Suggestion) — datamodell

| Felt | Type | Beskrivelse |
|------|------|-------------|
| `id` | uuid | Unik identifikator |
| `type` | enum | `opprett_node`, `endre_node`, `slett_node`, `opprett_relasjon`, `endre_relasjon`, `slett_relasjon` |
| `mål_id` | uuid / null | ID-en til noden/relasjonen som endres (null ved opprettelse) |
| `data_før` | json / null | Snapshot av nåværende tilstand |
| `data_etter` | json | Foreslått ny tilstand |
| `status` | enum | `foreslått` → `godkjent` / `avvist` |
| `forslagsstiller` | bruker-id | Hvem som foreslo |
| `admin` | bruker-id / null | Hvem som behandlet |
| `begrunnelse` | tekst | Forslagsstillers begrunnelse |
| `admin_kommentar` | tekst / null | Admins tilbakemelding (påkrevd ved avvisning) |
| `opprettet` | datetime | Når forslaget ble sendt |
| `behandlet` | datetime / null | Når det ble godkjent/avvist |

### Regler

1. **Alle brukerforslag må godkjennes av admin** — ingenting går live uten admin-godkjenning
2. **Admins kan redigere direkte** — uten forslagsflyten, men endringene logges i endringshistorikk
3. **Alt logges** — full audit trail: hvem endret hva, når, og hvorfor
4. **Avvisning krever begrunnelse** — admin må skrive hvorfor
5. **Forslagsstiller varsles** — ved godkjenning og avvisning (e-post / in-app)

### Endringshistorikk (audit log)

| Felt | Type | Beskrivelse |
|------|------|-------------|
| `id` | uuid | |
| `node_id` | uuid | Hvilken node/relasjon |
| `bruker_id` | uuid | Hvem som utførte endringen |
| `hendelse` | enum | `opprettet`, `endret`, `slettet`, `forslag_godkjent`, `forslag_avvist` |
| `data_før` | json / null | Tilstand før |
| `data_etter` | json / null | Tilstand etter |
| `tidspunkt` | datetime | |

### Moderering av kommentarer

- Brukerkommentarer på **offentlige** noder er synlige for alle innloggede
- Admin kan skjule eller slette upassende kommentarer
- Slettet kommentar erstattes med "[Fjernet av admin]" — slettes ikke fra databasen

---

## 6. Endringer fra original skisse

| # | Endring | Begrunnelse |
|---|---------|-------------|
| 1 | **Ja/Nei** → egenskap, ikke nodetype | Det er en boolean property, ikke en ting i grafen |
| 2 | **Rolle / Person** splittet | En rolle (nevrolog) eksisterer uavhengig av en navngitt person |
| 3 | **Kroppsdel** som egen type | Kobler symptomer og behandlinger til anatomi |
| 4 | **Institusjon** som egen type | Var implisitt under Hjelpere — nå gjenbrukbar |
| 5 | **Stadium** lagt til | Parkinsons er progressivt — behandlinger og symptomer varierer per fase |
| 6 | **Diagnostikk** lagt til som kategori | DaTScan var koblet til Nevrolog uten kontekst — nå eksplisitt |
| 7 | **Navngitte relasjoner** | Erstatter implisitte foreldre→barn med semantiske koblinger |
| 8 | **Ekstern ressurs** utvidet | Lagt til `kildetype` for å skille nettside/video/pdf/app |
| 9 | **Fysioterapi ↔ Fysioterapeut** eksplisitt koblet | Var separert i original uten kobling |
