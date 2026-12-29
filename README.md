# El Torneig de l'Anell (Reis 2027)

Joc de Reis per a la tele, amb els mòbils dels participants com a comandament.

- `public/` · la web: `index.html` (tele), `admin.html` (PC), `jugador.html` (mòbils), `antic/` (versió per a teles amb navegador antic), `musica/` (la teua música)
- `src/worker.js` · el servidor que connecta els mòbils amb la tele
- `wrangler.jsonc` · la configuració de Cloudflare. No canvies el nom `torneig-anell`, o canvia'l també en Cloudflare

## 1. Pujar-ho a GitHub

La web de GitHub només admet 100 fitxers de colp i ací n'hi ha més. Fes-ho amb **GitHub Desktop**:

1. Descomprimix el zip i copia els teus mp3 dins de `public/musica/`, amb els noms de `POSA_ACI_LA_MUSICA.txt` (màxim 25 MB cada un).
2. En GitHub Desktop: *File → Add local repository* i tria la carpeta `torneig-anell`.
3. T'avisarà que encara no és un repositori: prem *create a repository* i després *Create repository*.
4. Prem *Publish repository*, deixa marcat *Keep this code private* i confirma.

O amb Claude Code, dins de la carpeta: «crea un repositori privat torneig-anell en el meu GitHub i puja-ho tot».

## 2. Connectar-ho amb Cloudflare

1. En el tauler de Cloudflare: *Workers & Pages → Create application*.
2. Al costat d'*Import a repository*, prem *Get started*.
3. Tria el teu compte de GitHub i el repositori `torneig-anell`. Si no ix, dona-li permís a Cloudflare per a eixe repositori.
4. Nom: `torneig-anell`. Build command: buit. Deploy command: `npx wrangler deploy`.
5. *Save and Deploy*. En acabar tindràs una adreça com `https://torneig-anell.EL-TEU-NOM.workers.dev`.

Ha de ser un **Worker**, no un projecte de Pages: amb Pages no funcionen els mòbils.
Comprovació: `…/api/salut` ha de respondre `{"ok":true,…}`.

Després, cada canvi que puges a GitHub es publica sol.

## 3. Tres entrades

| Qui | On | Què fa |
|---|---|---|
| Admin | PC, `/admin` | Tot: noms, etapes, rondes, preguntes, punts, regals, música. També dirigix la partida |
| Tele | navegador de la tele, `/` | Mostra el joc. En «Ajustos»: participants, etapes i regals |
| Participants | mòbil, amb el QR | Trien nom i personatge, i responen |

La primera vegada, entra en `/admin` i **crea el PIN**: és el mateix per a la tele. Fes-ho de seguida després de publicar, perquè el crea qui entra primer.
Si l'oblides, canvia el número de `REINICIA_PIN` en `wrangler.jsonc` i puja-ho.

## 4. El dia de Reis

1. En la tele: obri l'adreça, prem **Entrar** i escriu el PIN. Després, **Obrir la partida**.
2. Cada participant escaneja el QR i crea el seu personatge.
3. Prem **Començar el torneig** i, a partir d'ací, **Continuar**. Es pot fer amb el comandament o des de l'Admin.

- Si un mòbil es queda sense bateria, entra des d'un altre i tria el mateix nom: conserva els punts.
- Si falla la connexió de la tele, el rellotge es para i continua en tornar.
- Un mòbil que obri `/` va a l'entrada de participants. Per a projectar des d'un mòbil: `/?tele`.

## Provar-ho a l'ordinador

`npm install` i `npm run dev`.

Si canvies `js/` o `css/`, torna a generar la versió per a teles antigues (`public/antic/`): `npx --yes esbuild --version && node eines/antic.mjs public` (cal `npm i esbuild`).
