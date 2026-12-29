# El Torneig de l'Anell

Joc de Reis per a la tele, amb els mòbils dels participants com a comandament.

- `public/` · la web: `index.html` (tele), `jugador.html` (mòbils), `musica/` (la teua música)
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

## 3. El dia de Reis

1. Obri l'adreça en l'iPhone, en horitzontal, i projecta'l a la tele.
2. La primera vegada, toca el cadenat, crea el PIN i tria etapes, música i regals.
3. Prem **Jugar amb mòbils**. Ix un QR i un codi de quatre lletres.
4. Cada participant escaneja el QR, tria el seu nom i el seu personatge i prem **Sóc jo!**
5. Prem **Començar el torneig**. A partir d'ací tu només prems **Continuar**.

- Tots responen alhora. Quan han respost tots, o s'acaba el temps, la tele mostra què ha dit cada u.
- Els mòbils no han d'estar en la mateixa wifi: poden usar dades. El teu iPhone també necessita internet.
- Si un mòbil es queda sense bateria, obri l'adreça en un altre i tria el mateix nom: conserva els punts.
- Si falla la connexió de la tele, el rellotge es para i continua en tornar.
- Pla B: **En esta pantalla** juga amb un sol dispositiu. I el fitxer `EL_TORNEIG_DE_L_ANELL.html` funciona sense internet.

## Provar-ho a l'ordinador

`npm install` i `npm run dev`.
