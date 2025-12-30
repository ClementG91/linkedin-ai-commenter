# Documentation Technique

## Vue d'Ensemble de l'Architecture

LinkedIn AI Commenter est une extension Chrome construite avec TypeScript, React et Vite. Elle utilise Manifest V3 et s'intègre avec l'API Mistral AI pour générer des commentaires LinkedIn personnalisés.

## Structure du Projet

```
linkedin-ai-commenter/
├── public/
│   ├── manifest.json          # Configuration Extension Manifest V3
│   └── icons/                  # Icônes de l'extension (16x16 à 128x128)
├── src/
│   ├── components/
│   │   ├── Popup.tsx          # Interface popup principale (React)
│   │   └── ProfileForm.tsx    # Formulaire de configuration du profil utilisateur
│   ├── services/
│   │   ├── mistral.ts         # Intégration API Mistral AI
│   │   └── storage.ts         # Abstraction du stockage Chrome
│   ├── utils/
│   │   ├── linkedin-extractor.ts  # Utilitaires d'extraction DOM LinkedIn
│   │   └── i18n.ts            # Système d'internationalisation
│   ├── types/
│   │   └── index.ts           # Définitions de types TypeScript
│   ├── styles/
│   │   ├── content.css        # Styles pour l'UI LinkedIn injectée
│   │   └── popup.css          # Styles popup (Tailwind CSS)
│   ├── content.ts             # Content script (s'exécute sur les pages LinkedIn)
│   ├── background.ts          # Service worker (script d'arrière-plan)
│   └── popup.tsx              # Point d'entrée popup
├── scripts/
│   ├── build-extension.js     # Script post-build (inlining des dépendances)
│   └── generate-icons.js     # Script de génération d'icônes
├── dist/                      # Sortie de l'extension compilée
└── vite.config.ts            # Configuration de build Vite
```

## Système de Build

### Processus de Build

1. **Compilation TypeScript** : `tsc` compile TypeScript en JavaScript
2. **Bundling Vite** : Vite bundle le code avec tree-shaking et minification
3. **Traitement Post-Build** : `build-extension.js` :
   - Inline `i18n.js` et `storage.js` dans `content.js`
   - Expose les fonctions sur l'objet `window` pour éviter les conflits de minification
   - Remplace les noms de fonctions minifiées par des références globales
   - Copie le manifest et les assets vers `dist/`

### Inlining du Content Script

Le content script (`content.js`) ne peut pas utiliser les imports ES6 directement. Le processus de build :

1. Bundle `i18n.ts` et `storage.ts` séparément
2. Les enveloppe dans des IIFEs (Immediately Invoked Function Expressions)
3. Expose les fonctions sur `window` avec des noms préfixés :
   - `window._i18n_setLang`, `window._i18n_t`, `window._i18n_translate`
   - `window._storage_getUserProfile`
4. Inline le code dans `content.js`
5. Remplace les appels de fonctions minifiées par des références globales

### Gestion de la Minification

Vite minifie le code, ce qui peut causer des conflits de noms de variables. Le script de build :

- Détecte les noms de fonctions minifiées (ex. `t()` pour `translate()`)
- Les remplace par des références directes à `window`
- Gère les cas spéciaux :
  - `getUserProfile()` minifié en `M()` → `window._storage_getUserProfile()`
  - `setLanguage()` minifié en `y()` → `window._i18n_setLang()`
  - `translate()` minifié en `k()` → `window._i18n_translate()`

## Internationalisation (i18n)

### Vue d'Ensemble du Système

L'extension supporte une interface bilingue (français/anglais) et une génération de commentaires bilingue.

### Fichiers

- **`src/utils/i18n.ts`** : Système i18n principal
  - `setLanguage(lang)` : Définir la langue active
  - `t()` : Obtenir l'objet de traductions
  - `translate(key, params)` : Traduire avec paramètres

### Configuration de Langue

Les utilisateurs peuvent configurer :
- **Langue de l'Interface** (`uiLanguage`) : Langue de l'interface (FR/EN) - définie dans l'onglet Accueil
- **Langue des Commentaires** (`language`) : Langue pour les commentaires générés (FR/EN) - définie dans l'onglet Mon Style

### Clés de Traduction

Les traductions sont organisées en objets imbriqués :
```typescript
{
  common: { save, cancel, close, ... },
  profile: { title, identity, job, ... },
  popup: { home, profile, api, ... },
  content: { generateButton, loading, error, ... }
}
```

### Utilisation dans le Code

```typescript
// En TypeScript/React
import { t, translate } from './utils/i18n';
const text = t().content.generateButton;
const error = translate('content.errorGeneric', { error: 'message' });

// Dans le content script (après build)
const text = window._i18n_t().content.generateButton;
const error = window._i18n_translate('content.errorGeneric', { error: 'message' });
```

## Content Script

### Injection

Le content script est injecté sur les pages LinkedIn :
- Feed : `https://www.linkedin.com/feed*`
- Profil : `https://www.linkedin.com/in/*`
- Post : `https://www.linkedin.com/posts/*`

### Fonctions Clés

- **`init()`** : Initialise l'extension au chargement de la page
- **`injectButtonInPost()`** : Injecte le bouton "Générer des commentaires" dans les posts
- **`handleGenerateClick()`** : Gère le clic sur le bouton, extrait le post, génère les commentaires
- **`generateComments()`** : Communique avec le script d'arrière-plan pour générer les commentaires
- **`displayComments()`** : Affiche les commentaires générés dans un panneau
- **`displayError()`** : Affiche les messages d'erreur

### Extraction DOM

Le module `linkedin-extractor.ts` extrait :
- Contenu du post (texte)
- Nom et titre de l'auteur
- Type de post (question, annonce, débat, conseil, histoire, autre)
- ID du post (depuis l'attribut data-urn)

### Positionnement du Panneau

Le panneau de suggestions :
- Utilise `position: absolute` relative au conteneur du bouton
- Retombe sur `position: fixed` si le conteneur n'est pas trouvé
- A un z-index maximum (`2147483647`) pour rester au-dessus
- Utilise `isolation: isolate` pour le contexte d'empilement

## Background Service Worker

### Responsabilités

1. **Gestion des Messages** : Écoute les messages `GENERATE_COMMENTS`
2. **Récupération du Profil** : Obtient le profil utilisateur depuis `chrome.storage.sync`
3. **Gestion de la Clé API** : Récupère et valide la clé API Mistral
4. **Construction du Prompt** : Construit des prompts personnalisés basés sur :
   - Contenu du post et métadonnées
   - Profil utilisateur (identité, job, expertise, objectifs, ton, formalité)
   - Préférence de langue (FR/EN)
5. **Appels API** : Effectue des requêtes vers l'API Mistral AI
6. **Parsing de la Réponse** : Parse la réponse JSON et valide la structure

### Génération de Prompt

Les prompts sont générés dynamiquement en français ou anglais selon `profile.language` :

- **Français** : Utilise vouvoiement/tutoiement selon `formality`
- **Anglais** : Utilise ton formel/décontracté (pas de distinction tu/vous)

## Système de Stockage

### Structure de Données

```typescript
interface UserProfile {
  identity: string;
  job: string;
  expertise: 'beginner' | 'intermediate' | 'expert';
  goal: 'visibility' | 'authority' | 'networking' | 'leads';
  tone: 'neutral' | 'professional' | 'direct' | 'pedagogical' | 'sarcastic';
  formality: 'tu' | 'vous';
  emojiUsage: 'never' | 'light' | 'normal';
  wordsToAvoid: string[];
  favoriteExpressions: string[];
  language: 'fr' | 'en';      // Langue des commentaires
  uiLanguage: 'fr' | 'en';    // Langue de l'interface
}
```

### Clés de Stockage

- `userProfile` : Données du profil utilisateur
- `mistralApiKey` : Clé API Mistral
- `mistralModel` : Modèle d'IA sélectionné

### Abstraction du Stockage

`storage.ts` fournit une interface unifiée :
- Utilise `chrome.storage.sync` en production
- Retombe sur `localStorage` pour le développement
- Toutes les opérations sont asynchrones et retournent des Promises

## Styles

### Styles Content (`content.css`)

Styles pour les éléments injectés dans LinkedIn :
- Styles de bouton (correspond au design LinkedIn)
- Styles de panneau (affichage des suggestions)
- Cartes de commentaires
- États de chargement
- États d'erreur

Caractéristiques clés :
- Z-index maximum pour la visibilité du panneau
- Schéma de couleurs compatible LinkedIn
- Design responsive
- Animations fluides

### Styles Popup (`popup.css`)

Tailwind CSS pour la popup de l'extension :
- Interface moderne et épurée
- Layout responsive
- Composants accessibles

## Gestion d'Erreurs

### Erreurs Content Script

- Validation du contexte d'extension
- Validation de l'élément bouton
- Erreurs d'extraction de post
- Erreurs de communication API
- Messages d'erreur de fallback avec i18n

### Erreurs Background Script

- Validation de la clé API
- Validation du modèle
- Erreurs de requête API (401, 404, 429, etc.)
- Erreurs de parsing JSON
- Messages d'erreur détaillés renvoyés au content script

## Développement

### Prérequis

- Node.js 18+
- npm ou yarn

### Installation

```bash
npm install
```

### Build

```bash
# Build complet (icônes + TypeScript + Vite + post-traitement)
npm run build:extension

# Compilation TypeScript uniquement
npm run build

# Générer les icônes
npm run generate:icons
```

### Mode Développement

```bash
npm run dev
```

## Problèmes Connus & Solutions

### Problème : "Cannot use import statement outside a module"

**Solution** : Les content scripts sont configurés comme modules ES6 dans `manifest.json`, et les dépendances sont inlinées pendant le build.

### Problème : "Identifier 'X' has already been declared"

**Solution** : Le script de build remplace les noms de fonctions minifiées par des références globales à `window` pour éviter les conflits.

### Problème : Erreur "Button is null"

**Solution** : Gestion d'événements améliorée avec fallback vers `event.target` et validation DOM.

### Problème : Panneau caché derrière les éléments LinkedIn

**Solution** : Z-index maximum (`2147483647`) et `isolation: isolate` pour le contexte d'empilement.

## Tests

### Checklist de Tests Manuels

1. **Chargement de l'Extension**
   - [ ] L'extension se charge sans erreurs
   - [ ] La popup s'ouvre correctement
   - [ ] Le content script s'injecte sur les pages LinkedIn

2. **Sélection de Langue**
   - [ ] La langue de l'interface change immédiatement
   - [ ] La langue des commentaires affecte les commentaires générés
   - [ ] Les deux langues fonctionnent indépendamment

3. **Génération de Commentaires**
   - [ ] Le bouton apparaît sur les posts
   - [ ] Cliquer sur le bouton affiche l'état de chargement
   - [ ] Les commentaires sont générés correctement
   - [ ] Les commentaires correspondent à la langue sélectionnée
   - [ ] Les boutons copier et éditer fonctionnent

4. **Gestion d'Erreurs**
   - [ ] Clé API manquante affiche l'erreur appropriée
   - [ ] Clé API invalide affiche une erreur
   - [ ] Les erreurs réseau sont gérées gracieusement

## Considérations de Performance

- Le content script utilise `MutationObserver` pour une surveillance efficace du DOM
- Auto-save avec debounce dans le formulaire de profil (800ms)
- Chargement paresseux des traductions
- Requêtes DOM minimales avec cache

## Sécurité

- Clés API stockées localement dans `chrome.storage.sync`
- Aucune donnée envoyée à des serveurs tiers (sauf API Mistral)
- Aucune action automatisée sur LinkedIn
- L'utilisateur doit copier/coller manuellement les commentaires
- Conforme RGPD (export/suppression de données disponibles)

**Contact sécurité** : Pour signaler des vulnérabilités de sécurité, veuillez envoyer un email à **contact@edeveloppe.com** (préféré) ou ouvrir une [Security Advisory](https://github.com/clementg91/linkedin-ai-commenter/security/advisories) sur GitHub.

## Compatibilité Navigateurs

- **Chrome** : ✅ Entièrement supporté
- **Brave** : ✅ Entièrement supporté (basé sur Chromium)
- **Edge** : ✅ Devrait fonctionner (basé sur Chromium)
- **Firefox** : ❌ Pas encore supporté (différences Manifest V3)

## Améliorations Futures

- [ ] Support Firefox
- [ ] Historique des commentaires
- [ ] Analyse d'images : Extraire et analyser les images des posts LinkedIn pour fournir des commentaires mieux contextualisés
- [ ] Analyse des commentaires existants : Analyser les commentaires existants sur les posts pour éviter de générer des commentaires dupliqués ou similaires. **Défis techniques :**
  - Extraction complète de tous les commentaires depuis le DOM dynamique de LinkedIn (les commentaires peuvent se charger paresseusement ou être cachés)
  - Optimisation de la taille du prompt pour éviter la surcharge de limite de tokens tout en incluant le contexte pertinent
  - Trouver une approche efficace pour résumer ou filtrer les commentaires sans perdre le contexte important
  - Gestion des threads de commentaires et des réponses imbriquées
- [ ] Tests A/B des styles de commentaires
- [ ] Mode commentaire thread
- [ ] Réécriture des commentaires existants
- [ ] Support de plus de langues

