# Whimcast

Application météo avec des prévisions expliquées par IA, pour planifier sa journée.

Le projet est en cours de développement : la page d'accueil et son champ de recherche sont en place, mais les données météo ne sont pas encore branchées.

## Stack

- [Next.js](https://nextjs.org) 16 (App Router)
- React 19 et TypeScript
- Tailwind CSS 4
- Icônes [lucide-react](https://lucide.dev)

## Lancer le projet

Prérequis : Node.js et npm.

```bash
npm install
npm run dev
```

L'application est ensuite disponible sur [http://localhost:3000](http://localhost:3000).

## Commandes

| Commande | Rôle |
|---|---|
| `npm run dev` | Lance le serveur de développement |
| `npm run build` | Crée la version de production |
| `npm run start` | Lance la version de production |
| `npm run lint` | Vérifie le code avec ESLint |

## Structure

```
app/[lang]/   Pages et mise en page racine, une version par langue (/fr-ca, /en-ca, /en-us)
app/api/      Routes API (sans langue)
components/   Composants d'interface
dictionaries/ Textes de l'interface, un fichier JSON par langue
lib/format/   Formatage des dates, heures et mesures (par langue et par unités)
lib/i18n/     Langues et unités prises en charge
lib/units/    Conversions du métrique vers l'impérial
lib/weather/  Client météo (serveur) et types de la réponse normalisée
public/       Fichiers statiques
```

## Langues et unités

`lib/i18n/config.ts` est la source unique des langues et des unités de l'application (épopée E8, WMC-44). Le formatage, les conversions, le routage et les dictionnaires s'appuient dessus.

| Langue (`Locale`) | Segment d'URL | Unités par défaut | Langue courte |
|---|---|---|---|
| `fr-CA` (par défaut) | `fr-ca` | `metric` | `fr` |
| `en-CA` | `en-ca` | `metric` | `en` |
| `en-US` | `en-us` | `imperial` | `en` |

| Export | Rôle |
|---|---|
| `LOCALES`, `Locale`, `DEFAULT_LOCALE` | Langues prises en charge et langue par défaut |
| `UNITS`, `Units`, `DEFAULT_UNITS` | Systèmes d'unités (`metric`, `imperial`) et unités par défaut de chaque langue |
| `isLocale(value)` | Valide une valeur reçue (URL, cookie, en-tête). La casse doit être exacte : `"fr-ca"` est refusé |
| `localeToSegment(locale)` / `segmentToLocale(segment)` | Conversion langue ↔ segment d'URL ; `segmentToLocale` renvoie `null` pour un segment inconnu |
| `getShortLanguage(locale)` | Langue courte (`fr`, `en`) pour les services externes : géocodage et IA |

Pour ajouter une langue : l'ajouter à `LOCALES`, puis compléter `DEFAULT_UNITS`, `LOCALE_SEGMENTS` et la langue courte. TypeScript signale tout oubli.

### Langue dans l'URL

Chaque page existe dans les trois langues : `/fr-ca`, `/en-ca/previsions?lat=…`, `/en-us/…`. Une URL partagée garde donc sa langue. Les pages sont dans `app/[lang]/`, d'après le [guide d'internationalisation de Next](node_modules/next/dist/docs/app/guides/internationalization.md). La mise en page racine (`app/[lang]/layout.tsx`) génère les trois versions (`generateStaticParams`) et écrit la langue dans `<html lang>` (`fr-CA`, `en-CA`, `en-US`).

`proxy.ts` gère les redirections :

| Requête | Résultat |
|---|---|
| URL sans langue (`/`, `/previsions?lat=…`) | Redirection vers la même page, paramètres compris, dans la langue choisie par l'utilisateur (cookie `whimcast-langue`), sinon celle du navigateur (Accept-Language), sinon fr-CA |
| `/{langue}/previsions` sans ville valide | Redirection vers la dernière ville consultée, sinon Montréal |
| Langue inconnue (`/de-de`) | Traitée comme une URL sans langue (`/fr-ca/de-de`) : page 404 |
| `/api/…`, `/_next/…`, fichiers statiques (chemin avec un point) | Pas de redirection |

Langue du navigateur (`negotiateLocale` dans `lib/i18n/routing.ts`) : la première langue prise en charge dans l'ordre de préférence. Correspondance exacte d'abord (`en-US`, `en-CA`, `fr-CA`). Sinon, le français de toute région donne fr-CA, `en` seul donne en-US et l'anglais d'une autre région (`en-GB`) donne en-CA. Une langue non prise en charge donne fr-CA.

Liens internes : écrire le chemin sans langue. Le composant `LienLocal` (ou `ButtonLink`) ajoute la langue de la page : `<LienLocal href="/">` mène à `/en-us` sur une page en-US. Dans un composant client, utiliser `localizePath(useLocale(), chemin)` pour `router.push`.

Le cookie `whimcast-langue` est posé par le sélecteur de langue (WMC-51).

### Choix de la langue et des unités

Composants dans `components/preferences/`.

- **Langue**, dans l'en-tête : un bouton « FR-CA » en desktop, un bouton rond avec un globe en mobile, qui ouvrent la liste des langues. Chaque option est un lien vers la même page dans l'autre langue, avec les mêmes paramètres (la ville consultée). Des liens plutôt qu'un `<select>`, dont les flèches changeraient de page à chaque option.
- **Unités**, dans la carte Météo actuelle : sous le degré de la grande température, la même valeur en petit dans l'autre unité (« −1° » avec « 31°F » dessous). Un clic sur cette valeur (`BoutonAutreUnite`) passe toutes les mesures du site dans cette unité (température, vent, pression, visibilité). Le choix est enregistré dans un cookie, puis la page est régénérée côté serveur (`router.refresh()`) ; la météo vient du cache, sans nouvel appel à Open-Meteo.
- Côté serveur, `getUnits()` (`lib/units/server.ts`) donne les unités de la page : celles du cookie, sinon celles de la langue (`DEFAULT_UNITS` : °F en anglais, en-CA et en-US ; °C en français). La page arrive directement dans les bonnes unités, sans saut à l'affichage.
- Changer de langue avec le sélecteur efface le choix d'unités : la page prend les unités de la nouvelle langue (passer en anglais affiche des °F, revenir en français des °C).
- Lire un cookie rend dynamiques les pages qui affichent des mesures : elles sont générées à chaque visite.

### Cookies

Uniquement des cookies fonctionnels, sans suivi, valables un an, posés par le navigateur (`SameSite=Lax`, `Secure` en HTTPS).

| Cookie | Valeur | Rôle |
|---|---|---|
| `whimcast-langue` | `fr-CA`, `en-CA` ou `en-US` | Langue choisie ; utilisée par `proxy.ts` pour les URL sans langue |
| `whimcast-unites` | `metric` ou `imperial` | Unités choisies ; lues côté serveur pour afficher la page dans ces unités |
| `whimcast-derniere-ville` | Paramètres de la ville (`lat=…&lon=…&nom=…`) | Dernière ville consultée ; le lien « Prévisions » du menu y mène |

Une URL inconnue sous une langue (`/en-us/inconnue`) affiche la page 404 de cette langue (`app/[lang]/not-found.tsx`), grâce à la route attrape-tout `app/[lang]/[...introuvable]`.

### Textes de l'interface (dictionnaires)

Aucun texte de l'interface n'est écrit dans les composants : ils sont dans `dictionaries/`, un fichier JSON par langue, d'après le guide de Next.

| Fichier | Contenu |
|---|---|
| `fr-CA.json` | Tous les textes en français. Fichier de référence : le type `Dictionary` en est tiré |
| `en.json` | Tous les textes en anglais, base commune de en-CA et en-US |
| `en-CA.json`, `en-US.json` | Seulement les différences avec `en.json` (ex. « favourites » en en-CA, « favorites » dans la base) |

- **Composant serveur** : `const { accueil } = await getDictionary()` (`lib/i18n/server.ts`). La langue est lue dans l'URL avec `next/root-params`, sans la passer en prop ; `getLocale()` la donne aussi.
- **Composant client** : `const { recherche } = useDictionary()` (`components/i18n/DictionaryProvider.tsx`). La mise en page racine charge le dictionnaire côté serveur et le transmet à ses composants client.
- **Variables** : `interpoler("Retirer {nom} des favoris", { nom })` (`lib/i18n/dictionary.ts`).
- Les textes d'accessibilité (`aria-label`, `title`, textes `sr-only`) et les métadonnées (titre, description) sont aussi dans les dictionnaires.

**Ajouter un texte** : l'ajouter dans `fr-CA.json` et `en.json` (même clé), puis, si l'orthographe diffère, dans `en-CA.json` ou `en-US.json`. Une clé absente de `en.json` fait échouer la compilation.

**Ajouter une langue** : créer son fichier dans `dictionaries/` et l'ajouter à `DICTIONARIES` dans `lib/i18n/server.ts`, en plus des étapes de la section précédente.

Les autres libellés ont chacun leur fichier par langue, en TypeScript parce qu'ils servent aussi côté client ou contiennent des fonctions :

| Libellés | Où |
|---|---|
| Jours, mois, « Aujourd'hui », formats d'heure et de date | `lib/format/locales/` |
| Conditions météo (« Pluie modérée ») | `lib/weather/conditions/` |
| Libellés dérivés (« Stable », « Excellente ») | `lib/weather/derived.ts` (fr et en) |

Non traduits pour l'instant :
- **Textes de l'IA** : le Résumé IA et les Conseils sont générés en français seulement (`LANGUES` de `lib/conseils/types.ts`). Sur une page anglaise, ils sont marqués `lang="fr-CA"` ; les titres des blocs, eux, sont traduits.
- **Messages d'erreur des routes API** : ils restent en français. L'interface ne les affiche pas : elle utilise ses propres textes.
- **Noms de villes saisis** : le nom passé dans l'URL (`nom=`) est affiché tel quel, dans la langue de la personne qui a créé le lien.

### Référencement multilingue (SEO)

Pour que les moteurs de recherche montrent la version de la bonne langue, sans voir les trois versions comme du contenu dupliqué (WMC-52) :

- **Titre et description** traduits : `meta` dans les dictionnaires ; la page Prévisions a les siens, avec le nom de la ville.
- **Versions et canonique** : `alternatesPour(locale, chemin)` (`lib/i18n/seo.ts`), à appeler dans le `generateMetadata` de chaque page. Elle déclare la canonique dans la langue de la page, les balises `hreflang` `fr-CA`, `en-CA` et `en-US`, et `x-default` vers fr-CA. Pour la page Prévisions, les paramètres de la ville sont gardés, normalisés par `lienPrevisions()` (coordonnées à 4 décimales).
- **Page 404** : ni canonique ni `hreflang` ; Next y ajoute déjà `noindex`.
- **Sitemap** (`app/sitemap.ts`, servi à `/sitemap.xml`) : l'accueil et la page Prévisions de chaque ville populaire, dans les trois langues, avec leurs versions. Le nom d'une ville américaine dépend de la langue (« New York, États-Unis ») : chaque page déclare ses versions avec son propre nom, ce qui garde des liens réciproques. Next n'échappe pas les URL du sitemap : le `&` des paramètres est échappé dans `app/sitemap.ts`.
- **URL du site** : les balises `hreflang` et le sitemap exigent des URL absolues, construites avec `SITE_URL`.

| Variable d'environnement | Obligatoire | Rôle |
|---|---|---|
| `SITE_URL` | En production | Adresse publique du site, ex. `https://whimcast.app`. Par défaut `http://localhost:3000`. À définir au déploiement (WMC-39). |

## Formatage

`lib/format/` regroupe les formats de la maquette, utilisables côté serveur comme côté client, en fr-CA, en-CA et en-US. Le point d'entrée est `createFormatter()` : il fixe une fois la langue, les unités et le fuseau, et les composants n'ont plus qu'à appeler ses fonctions.

```ts
const f = createFormatter({ locale: "en-US", units: "imperial", timeZone: "America/New_York" });
f.longDateTime("2026-11-07T14:55"); // « Saturday, November 7 · 2:55 PM »
f.decimal(101.94);                  // « 101.9 »
```

| Fonction du formateur | fr-CA | en-CA | en-US |
|---|---|---|---|
| `time(date)` | « 14 h 55 », « 16 h » | « 2:55 p.m. », « 4 p.m. » | « 2:55 PM », « 4 PM » |
| `time(date)` à minuit / midi | « 0 h », « 12 h » | « 12 a.m. », « 12 p.m. » | « 12 AM », « 12 PM » |
| `hourLabel(date)` (heure en cours) | « Maint. » | « Now » | « Now » |
| `longDateTime(date)` | « Samedi 7 novembre · 14 h 55 » | « Saturday, November 7 · 2:55 p.m. » | « Saturday, November 7 · 2:55 PM » |
| `shortDateTime(date)` | « Sam. 7 nov. · 14 h 55 » | « Sat., Nov. 7 · 2:55 p.m. » | « Sat, Nov 7 · 2:55 PM » |
| `dayName(date)` | « Aujourd'hui », « Dimanche » | « Today », « Sunday » | « Today », « Sunday » |
| `dayNameShort(date)` | « Auj. », « Dim. » | « Today », « Sun. » | « Today », « Sun » |
| `decimal(nombre)` | « 101,9 » | « 101.9 » | « 101.9 » |

- Le formateur expose aussi les mesures (`temperature`, `windSpeed`, `pressure`, `distance`, `precipitation`, `percent`), affichées selon `units` : voir « Unités et arrondis » ci-dessous.
- Les fonctions isolées (`formatTime(date, { locale, timeZone })`, `formatLongDateTime`, etc.) restent disponibles.
- Un fichier par langue dans `lib/format/locales/` (`fr-CA.ts`, `en-CA.ts`, `en-US.ts`) : noms des jours et des mois, « Aujourd'hui », « Maint. », formats d'heure et de date, séparateur décimal. `en-US.ts` reprend `en-CA.ts` et ne redéfinit que ses différences. Pour ajouter une langue, créer son fichier et l'ajouter à `LOCALE_DATA` dans `index.ts` : une langue manquante est une erreur de compilation. Ces fichiers sont en TypeScript, et non en JSON comme les dictionnaires de l'interface (WMC-50), parce que les formats sont des fonctions et qu'ils servent aussi côté client.
- Les formats anglais restent à valider sur la maquette anglaise (WMC-36). « Today » sert aussi de forme courte, faute d'abréviation courante en anglais.
- Le fuseau est celui de la ville consultée (`location.timezone` de `WeatherData`), pas celui de l'utilisateur.
- Les dates d'Open-Meteo (« 2026-11-07T14:55 », sans fuseau) sont déjà à l'heure de la ville et ne sont pas converties. Un `Date` ou une chaîne avec fuseau (« …Z ») est converti dans le fuseau donné.
- Pour éviter un écart d'hydratation, passer la même option `now` au rendu serveur et au rendu client.

### Unités et arrondis

Les données (`WeatherData`) et le cache restent en métrique : une seule entrée par ville, quelles que soient les unités. Seul l'affichage convertit, avec les fonctions de `lib/units/` (°C → °F, km/h → mph, mètres → milles, hPa → inHg, mm → pouces). L'arrondi est fait une seule fois, au formatage, avec la même règle dans tous les blocs.

| Mesure | Métrique (`metric`) | Impérial (`imperial`) | Arrondi |
|---|---|---|---|
| Température | « 12° » | « 54° » | Degré entier, la moitié s'éloignant de zéro |
| Vent | « 15 km/h » | « 9 mph » | Entier |
| Visibilité | « 20 km », « 2,5 km », « 800 m » | « 12 mi », « 1.6 mi », « 0.5 mi » | Entier à partir de 10 ; dixième de 1 à 10 ; sous 1 : centaine de mètres ou dixième de mille |
| Pression | « 1016 hPa » | « 30.00 inHg » | hPa entier (maquette, décision WMC-21) ; deux décimales en inHg |
| Précipitations | « 2 mm », « 0,4 mm » | « 0.08 in » | Dixième de mm sans zéro inutile ; deux décimales en pouces |
| Pourcentage | « 72 % » | « 72 % » | Entier, sans conversion |

- Aucune mesure n'affiche « -0 » (-17,9 °C donne « 0° » en °F).
- Le séparateur décimal suit la langue : « 30,09 inHg » en fr-CA, « 30.09 inHg » en anglais.
- Une valeur non numérique (`NaN`, `Infinity`, texte) lève une `RangeError` qui nomme la mesure.
- Les fonctions isolées prennent les unités en option : `formatTemperature(°C, "imperial")`, `formatPressure(hPa, { units, locale })`. Sans option, l'affichage est en métrique et en fr-CA.
- Les composants affichent encore le métrique : ils passeront aux unités choisies avec le sélecteur (WMC-51).
- Les espaces à l'intérieur d'une heure sont insécables (`NBSP`), y compris avant « p.m. » ou « PM ».

## Données météo

Les prévisions viennent de l'API [Open-Meteo](https://open-meteo.com), appelée uniquement côté serveur par `getWeather()` dans `lib/weather/`. Le client renvoie les conditions actuelles, les 12 prochaines heures et les 7 prochains jours dans un format propre à Whimcast (`WeatherData`), indépendant de celui d'Open-Meteo. Les réponses sont mises en cache 10 minutes par Next.js.

### Conditions d'usage d'Open-Meteo

Vérifiées le 21 novembre 2026 sur les pages [Terms](https://open-meteo.com/en/terms), [Pricing](https://open-meteo.com/en/pricing) et [Licence](https://open-meteo.com/en/licence).

- **API gratuite** : réservée à un usage non commercial, sans clé. Limites : 600 appels par minute, 5 000 par heure, 10 000 par jour et 300 000 par mois. Les limites s'appliquent par adresse IP ; les hébergeurs partagés (Vercel, Netlify, Render) peuvent les atteindre plus tôt. Aucune garantie de disponibilité.
- **Usage commercial** : une application avec abonnement ou publicité est commerciale et nécessite un abonnement payant. Il fournit une clé pour l'API client (`customer-api.open-meteo.com`), de même syntaxe. Pour l'activer, définir la variable d'environnement `OPEN_METEO_API_KEY` : le client bascule alors automatiquement sur cette API.
- **Attribution obligatoire** : les données sont sous licence [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), gratuite ou payante. Un lien vers Open-Meteo doit figurer partout où les données sont affichées, par exemple « Weather data by Open-Meteo.com » pointant vers https://open-meteo.com/.

| Variable d'environnement | Obligatoire | Rôle |
|---|---|---|
| `OPEN_METEO_API_KEY` | Non | Clé de l'abonnement commercial Open-Meteo. Sans clé, l'API gratuite est utilisée. |

### Route `GET /api/weather`

Point d'entrée des données météo pour l'interface : `app/api/weather/route.ts`. Le contrat (types d'erreur, statuts, lecture des paramètres) est dans `lib/weather/api.ts`, importable côté client.

```
GET /api/weather?lat=45.5017&lon=-73.5673
```

- `lat` et `lon` : nombres décimaux (« 45.5017 », « -73.5673 »), entre -90 et 90 pour la latitude et entre -180 et 180 pour la longitude. Ils sont arrondis à 4 décimales (environ 11 m) pour que des recherches voisines partagent le même cache.
- **200** : un objet `WeatherData`, avec l'en-tête `Cache-Control: public, max-age=300, stale-while-revalidate=300`.
- **Erreur** : `{ "error": { "code": "…", "message": "…" } }`, avec l'en-tête `Cache-Control: no-store`. Le message est en français et peut être affiché tel quel.

| Code | Statut | Cas |
|---|---|---|
| `INVALID_PARAMS` | 400 | `lat` ou `lon` absent ou non numérique |
| `INVALID_COORDINATES` | 400 | Coordonnées hors limites |
| `NETWORK` | 502 | Open-Meteo injoignable ou délai dépassé (8 s) |
| `PROVIDER` | 502 | Open-Meteo a répondu avec une erreur |
| `INVALID_RESPONSE` | 502 | Réponse d'Open-Meteo dans un format inattendu |
| `INTERNAL` | 500 | Erreur inattendue |

Pour les erreurs 502, le détail technique est écrit dans les journaux du serveur, pas dans la réponse.

Côté serveur, un même point n'est demandé à Open-Meteo qu'une fois toutes les 10 minutes : les appels suivants sont servis par le cache de Next.js.

### Conditions météo

Les données (`WeatherData`) et la réponse de `GET /api/weather` ne contiennent aucun texte. Elles sont donc identiques dans toutes les langues, et chaque ville n'a qu'une entrée en cache. Chaque condition (`WeatherCondition`) n'a que le code WMO et l'icône : `{ "code": 63, "icon": "pluie" }`. De nuit, le soleil de l'icône devient une lune.

Le libellé s'obtient à l'affichage, dans la langue de l'utilisateur :

```ts
getConditionLabel(63, "fr-CA"); // « Pluie modérée »
getConditionLabel(63, "en-US"); // « Moderate rain »
getConditionLabel(42, "fr-CA"); // « Conditions inconnues » (code absent de la table)
```

- Icônes des 28 codes WMO : `lib/weather/wmo.ts`.
- Libellés : un fichier par langue dans `lib/weather/conditions/` (`fr-CA.ts`, `en-CA.ts`, `en-US.ts`), chacun avec les 28 codes et un libellé par défaut pour un code inconnu. `en-US.ts` reprend `en-CA.ts` (aucune différence pour l'instant).
- Un code ou une langue manquant est une erreur de compilation. Pour ajouter une langue, créer son fichier et l'ajouter à `CONDITION_LABELS` dans `index.ts`.
- `lib/weather/conditions` ne contient aucun code serveur : un composant client peut l'importer directement.

### Libellés dérivés

Le bloc « Détails du moment » affiche sous certaines valeurs un libellé que l'API ne fournit pas. `lib/weather/derived.ts` le calcule : `getDerivedStats(data)` renvoie un code pour chacun (ou `null` si les données manquent), et `getDerivedLabels(codes, "fr" | "en")` donne le texte. Les seuils s'appliquent aux données d'origine, en métrique.

| Libellé | Règle | Codes et textes (fr) |
|---|---|---|
| Tendance de pression | Pression de l'heure en cours comparée à celle dans 3 heures ; hausse ou baisse à partir de 1 hPa (0,1 kPa, seuil d'Environnement Canada) | `rising` En hausse, `steady` Stable, `falling` En baisse |
| Visibilité | 10 km et plus, 5 km, 2 km, 1 km, moins de 1 km | `excellent` Excellente, `good` Bonne, `moderate` Moyenne, `poor` Faible, `very-poor` Très faible |
| Ressenti | Écart de moins de 2 °C : proche. Plus froid : dû au vent dès 10 km/h. Plus chaud : dû à l'humidité dès 60 % | `similar`, `wind-chill` Le vent refroidit l'air, `colder`, `humid` L'humidité réchauffe l'air, `warmer` |

« Stable », « Excellente » et « Le vent refroidit l'air » viennent de la maquette ; les autres textes sont à valider.

## Avant de contribuer

Cette version de Next.js comporte des changements importants. Consulte le guide concerné dans `node_modules/next/dist/docs/` avant d'écrire du code (voir `AGENTS.md`).
