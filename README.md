# Simulateur d'investissement crypto

Simulateur qui estime ce qu'aurait donné un investissement en cryptoactifs (BTC, ETH, SOL, BNB, XRP), soit en achat unique, soit en versements programmés (DCA). Il reprend la logique du simulateur crypto de sinvestir.fr et l'habille au design de simulateurs.sinvestir.fr, pour rejoindre leur suite d'outils.

## Prérequis

Node.js version 20.9 ou plus (imposé par Next.js 16).

## Lancer le projet

```bash
npm install
npm run dev
```

Le serveur démarre sur http://localhost:3000 et redirige vers `/simulateur-crypto`.

Autres commandes :

```bash
npm run build       # build de production
npm run start       # sert le build de production (après un build)
npm run test        # tests du moteur de calcul (Vitest)
npm run fetch-data  # régénère les données depuis Binance et la BCE
```

Deux routes sont exposées :

* `/simulateur-crypto` : la page complète, avec habillage S'investir.
* `/embed/simulateur-crypto` : une version nue, pensée pour l'intégration en iframe.

## Partis pris techniques

**Stack alignée sur S'investir.** Next.js (App Router) avec TypeScript et Tailwind, déployé sur Vercel. C'est la stack interne de S'investir, donc aucune raison de s'en écarter : l'intégration est directe. Pas de backend ni de base de données pour ce périmètre.

**Logique métier isolée et pure.** Tout le calcul vit dans le dossier `lib`, sans dépendance à React, donc testable seul (`npm run test`). L'achat unique et le DCA ne sont pas deux algorithmes distincts : les deux produisent une liste de transactions (date, montant, unités), puis une seule fonction déroule le temps. Le composant `CryptoSimulator` est autoporté ; tout l'état passe par le hook `useSimulation`, et les composants ne font que câbler.

**La devise vit dans la couche données.** Les prix sont stockés en dollars, et la conversion vers l'euro est appliquée à la date de chaque achat, via le taux du jour. Le moteur reste agnostique à la devise : il manipule des prix, pas des euros. Ajouter une devise revient à brancher une série de change, sans toucher au calcul. L'euro est la valeur par défaut (audience S'investir) et le dollar est une bascule offerte.

**Tailwind version 3 plutôt que 4.** Tailwind 4 existe mais change le modèle de configuration (config en CSS, plus de fichier de config TypeScript). Migrer une base qui fonctionne juste pour la version majeure serait du risque sans bénéfice ici : la ligne 3 reste à jour et supportée. La migration vers la 4 reste possible plus tard.

**Un graphe unique, plutôt que deux.** Le simulateur d'origine présente deux graphes séparés (Historique, puis Gains et Pertes). Je les ai réunis en un seul graphe à axe unique en euros, où chaque série s'active ou se masque depuis la légende : la valeur du portefeuille, l'investi cumulé, et le gain ou la perte (aire verte au-dessus de l'investi, rouge en dessous). Les deux graphes d'origine partageaient les mêmes données ; une légende cliquable donne la même information de façon plus compacte, plus lisible sur mobile, et plus simple à maintenir (un seul composant). C'est un écart assumé par rapport à l'existant, motivé par l'ergonomie, et réversible si vous préférez coller au format actuel.

**Le cours et les unités vivent dans l'infobulle, pas sur le graphe.** Une première version traçait aussi le cours de l'actif et la quantité d'unités accumulées. Les deux ont été retirés du tracé pour une raison mathématique, pas esthétique. La quantité détenue multipliée par le cours du jour égale, par construction, la valeur du portefeuille : la courbe des unités et celle du cours redessinent donc une forme déjà portée par la valeur, sans rien apprendre de neuf. En prime, une quantité en BTC (de l'ordre de 0,07) n'a aucun sens sur un axe en euros, elle s'écrase à zéro ; et le cours réclamait un second axe qui, partant de zéro et changeant d'échelle à chaque actif, balayait tout le graphe et écrasait la lisibilité des autres séries. En les sortant du tracé, on retrouve un seul axe en euros où valeur, investi et gain ou perte sont enfin directement comparables. Le cours du jour et la quantité acquise restent affichés dans l'infobulle au survol, là où ils ont la bonne forme : un chiffre, pas une courbe.

## Stratégie de données

Les données sont des prix de clôture quotidiens, plus une série de change quotidien du dollar vers l'euro, le tout dans le dossier `data`.

Source des prix : les klines publiques de Binance, sans clé API.

Source du change : les taux de référence quotidiens de la Banque Centrale Européenne, via Frankfurter, sans clé. C'est une caution naturelle pour un cabinet régulé. La BCE ne publie pas les jours non ouvrés, donc on retient le dernier taux connu valide, exactement comme pour les prix.

En production, les prix viendraient de CoinGecko ou d'un service de prix interne, avec un cache via Supabase, et la liste des actifs serait dynamique. Le snapshot embarqué évite simplement de dépendre d'une clé et d'un quota pour un test.

Pour régénérer les vraies données : `npm run fetch-data`. Cinq actifs sont fournis : BTC, ETH, SOL, BNB et XRP. SOL ne cote que depuis la mi-2020, donc sa série démarre plus tard, ce que le bornage des dates par actif gère.

## Mode embed (iframe sur sinvestir.fr)

La route `/embed/simulateur-crypto` rend le composant nu, sans header ni footer, et reporte sa hauteur à la page parente via `postMessage`, pour dimensionner l'iframe automatiquement. Côté WordPress :

```html
<iframe id="simCrypto"
        src="https://votreprojet.vercel.app/embed/simulateur-crypto"
        style="width:100%;border:0" loading="lazy"></iframe>
<script>
  window.addEventListener("message", (e) => {
    if (e.data?.type === "sinvestir:simulator-height") {
      document.getElementById("simCrypto").style.height = e.data.height + "px";
    }
  });
</script>
```

La directive de sécurité définie dans `next.config.mjs` limite l'intégration aux domaines sinvestir.fr.

## Logique de calcul

Achat unique : les unités valent le montant divisé par le prix au début, et la valeur finale vaut les unités multipliées par le prix de fin.

DCA : à chaque date d'intervalle, on ajoute aux unités le montant divisé par le prix du jour ; l'investi total vaut le montant multiplié par le nombre de versements.

Sorties : total investi, valeur finale, plus ou moins-value en devise et en pourcentage, et un graphe unique à axe en euros. Ce graphe réunit trois séries que l'on active ou masque au choix : la valeur du portefeuille, l'investi cumulé, et le gain ou la perte (aire verte au-dessus de l'investi, rouge en dessous). Le cours de l'actif et la quantité acquise ne sont pas tracés : ils apparaissent dans l'infobulle au survol. Voir les partis pris pour le détail de ce choix.

## Comportement responsive

Sur grand écran, le formulaire est à gauche et le graphe à droite, avec la légende complète et un curseur de zoom. Sur mobile, le même graphe s'affiche avec une légende plus compacte pour rester lisible, et le curseur de zoom est retiré. Le basculement se fait en CSS, donc sans écart de rendu entre le serveur et le navigateur.

## Limites assumées (périmètre volontairement court)

Cinq actifs, données embarquées plutôt qu'en direct (choix volontaire, voir la stratégie de données). Le catalogue complet et dynamique est laissé à la version production. Le snapshot est importé côté client : pratique pour un test, mais en production on passerait par un cache. Pas de frais, de fiscalité ni de slippage : c'est un simulateur pédagogique.

## Suggestions d'amélioration

Couche assistant IA : une saisie en langage naturel (« 200 € par mois sur le Bitcoin depuis 2020 ») qui parse la phrase et préremplit les paramètres, puis une lecture des résultats en français clair générée par Claude. Le simulateur devient conversationnel et pédagogique. C'est l'extension la plus directe vers la mission agents IA.

Capture de lead en fin de simulation : le scénario et un email partent vers HubSpot via n8n, avec scoring et segmentation automatiques. Le simulateur cesse d'être un outil isolé et alimente le CRM, donc le pipeline du cabinet.

Moteur mutualisé : le cœur du dossier `lib` et une couche de données Supabase partagée pourraient servir toute la suite (intérêts composés, crédit immobilier, etc.) au lieu d'outils en silo. Un moteur, des données, plusieurs interfaces.

Devises étendues : Frankfurter expose plus de trente devises de la BCE ; l'architecture actuelle permet d'ajouter la livre, le franc suisse, etc. sans toucher au moteur de calcul, seule la couche de change bouge.

## Structure du projet

Le dossier `app` contient les pages (page habillée et version embed) et le layout. Le dossier `components` contient l'interface, avec un sous-dossier `ui` pour les primitives. Le dossier `hooks` regroupe la gestion d'état et les utilitaires (`useSimulation`, `useElementSize`, `useIframeAutoResize`, `useMediaQuery`). Le dossier `lib` contient la logique pure (types, prix, change, périodes, simulation, formats) et ses tests. Le dossier `data` contient le snapshot de prix, la série de change et les métadonnées des actifs. Le dossier `scripts` contient le script de récupération des vraies données.
