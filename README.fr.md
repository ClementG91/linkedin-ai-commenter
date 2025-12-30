# LinkedIn AI Commenter 💬

[![License: AGPL-3.0](https://img.shields.io/badge/License-AGPL%203.0-blue.svg)](https://opensource.org/licenses/AGPL-3.0)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-blue)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-18.2-61dafb)](https://reactjs.org/)
[![Tests](https://img.shields.io/badge/tests-146%20passing-brightgreen)](./TESTING.md)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](./CONTRIBUTING.fr.md)

Extension Chrome pour générer des commentaires LinkedIn pertinents et personnalisés avec Mistral AI.

## 🎯 Fonctionnalités

- **Génération IA** : 3 suggestions de commentaires (court, engageant, expert)
- **Personnalisation** : Configurez votre ton, style, objectifs LinkedIn
- **Support bilingue** : Interface et génération de commentaires en français et anglais
- **Sélection de langue** : Choisissez la langue de l'interface (FR/EN) et la langue des commentaires indépendamment
- **UX rapide** : Utilisable en 5 secondes, directement dans le feed
- **Respect vie privée** : Données locales, aucun scraping, RGPD compliant
- **Action utilisateur** : Jamais d'automatisation, toujours sur action volontaire

## 🏗️ Architecture

```
linkedin-ai-commenter/
├── public/
│   ├── manifest.json          # Config extension Manifest V3
│   └── icons/                  # Icônes extension (16, 32, 48, 128px)
├── _locales/                   # Traductions Chrome i18n
│   ├── fr/messages.json       # Traductions françaises
│   └── en/messages.json       # Traductions anglaises
├── src/
│   ├── components/
│   │   ├── Popup.tsx          # Interface principale popup (4 onglets)
│   │   ├── ProfileForm.tsx    # Formulaire "Mon Style" avec auto-save
│   │   └── ErrorBoundary.tsx  # Gestion erreurs React
│   ├── services/
│   │   ├── mistral.ts         # Intégration API Mistral AI
│   │   └── storage.ts         # Wrapper Chrome storage
│   ├── utils/
│   │   ├── linkedin-extractor.ts  # Extraction DOM LinkedIn
│   │   └── errorHandler.ts   # Utilitaires gestion erreurs
│   ├── types/
│   │   └── index.ts           # Interfaces & types TypeScript
│   ├── styles/
│   │   ├── content.css        # Styles injectés LinkedIn
│   │   └── popup.css          # Styles popup (Tailwind)
│   ├── content.ts             # Content script (injecté dans LinkedIn)
│   ├── background.ts          # Service worker (gestion messages)
│   └── popup.tsx              # Point d'entrée popup
├── tests/                      # Tests unitaires (Vitest)
│   ├── *.test.ts              # Fichiers de tests
│   └── components/            # Tests composants
├── e2e/                        # Tests end-to-end (Playwright)
│   ├── build-validation.spec.ts
│   └── functional.spec.ts
├── scripts/
│   └── build-extension.js     # Script post-build
└── dist/                       # Extension compilée (gitignored)
```

## 🔄 Flux de données

```
┌─────────────────────────────────────────────────────────────────┐
│                         LinkedIn Feed                            │
│  ┌─────────────────────────────────────────────────────────┐    │
│  │  Post LinkedIn                                           │    │
│  │  ┌─────────────────────────────────────────────────────┐│    │
│  │  │ Contenu du post...                                  ││    │
│  │  └─────────────────────────────────────────────────────┘│    │
│  │  [👍 Like] [💬 Comment] [🔁 Repost]                     │    │
│  │                                                          │    │
│  │  ┌──────────────────────────────────────┐               │    │
│  │  │ 💬 Générer des commentaires          │  ← Bouton    │    │
│  │  └──────────────────────────────────────┘    injecté    │    │
│  └─────────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼ Click
┌─────────────────────────────────────────────────────────────────┐
│                      Content Script                              │
│  1. Extraire contenu post (texte, auteur, type)                 │
│  2. Envoyer au Background Service Worker                         │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼ chrome.runtime.sendMessage
┌─────────────────────────────────────────────────────────────────┐
│                   Background Service Worker                      │
│  1. Récupérer profil utilisateur (chrome.storage)               │
│  2. Récupérer clé API Mistral                                   │
│  3. Construire prompt personnalisé                              │
│  4. Appeler Mistral AI API                                      │
│  5. Parser réponse → 3 commentaires                             │
│  6. Renvoyer au Content Script                                  │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼ Response
┌─────────────────────────────────────────────────────────────────┐
│                      Content Script                              │
│  Afficher panneau avec 3 commentaires                           │
│  ┌─────────────────────────────────────────────────────────┐    │
│  │ ⚡ Court                                                 │    │
│  │ "Super insight ! J'ai vécu exactement ça."             │    │
│  │ [📋 Copier] [✏️ Éditer]                                │    │
│  ├─────────────────────────────────────────────────────────┤    │
│  │ 💬 Engageant                                            │    │
│  │ "Question intéressante ! Comment as-tu..."             │    │
│  │ [📋 Copier] [✏️ Éditer]                                │    │
│  ├─────────────────────────────────────────────────────────┤    │
│  │ 🎯 Expert                                               │    │
│  │ "Dans mon expérience de CTO, j'ai constaté que..."     │    │
│  │ [📋 Copier] [✏️ Éditer]                                │    │
│  └─────────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────────┘
```

## 🚀 Installation

### Prérequis

- Node.js 18+
- npm ou yarn
- Compte Mistral AI avec clé API

### Build

```bash
# Cloner le projet
git clone https://github.com/clementg91/linkedin-ai-commenter.git
cd linkedin-ai-commenter

# Installer les dépendances
npm install

# Build l'extension
npm run build:extension
```

### Charger dans Chrome

1. Ouvrez `chrome://extensions`
2. Activez **Mode développeur** (toggle en haut à droite)
3. Cliquez **Charger l'extension non empaquetée**
4. Sélectionnez le dossier `dist/`

### Configuration

1. Cliquez sur l'icône de l'extension
2. **Langue de l'interface** : Choisissez la langue de l'interface (🇫🇷 Français / 🇬🇧 English) dans l'onglet **Accueil**
3. Allez dans l'onglet **API** :
   - Entrez votre clé API Mistral ([console.mistral.ai](https://console.mistral.ai))
   - Sélectionnez votre modèle d'IA préféré :
     - **Mistral Small 3.2** (recommandé, open source, gratuit)
     - **Mistral Medium 3.1** (meilleure qualité, Premier/payant)
     - **Mistral Large 3** (meilleure qualité, open source, gratuit)
4. Allez dans l'onglet **Mon Style** pour personnaliser vos préférences :
   - Votre identité et métier
   - Niveau d'expertise (Débutant / Intermédiaire / Expert)
   - Objectifs LinkedIn (Visibilité / Autorité / Networking / Leads)
   - Ton d'écriture (Neutre / Professionnel / Direct / Pédagogique / Sarcastique léger)
   - Formule de politesse :
     - Pour le français : tu/vous (tutoiement/vouvoiement)
     - Pour l'anglais : Ton formel / Ton décontracté
   - **Langue des commentaires** (FR/EN) - indépendante de la langue de l'interface
   - Utilisation des emojis (Jamais / Léger / Normal)
   - Mots à éviter (séparés par des virgules)
   - Expressions favorites (séparées par des virgules)

## 🌍 Internationalisation

L'extension supporte un fonctionnement bilingue complet :

- **Langue de l'interface** : Choisissez entre Français (🇫🇷) et Anglais (🇬🇧) dans l'onglet Accueil
- **Langue des commentaires** : Choisissez indépendamment la langue des commentaires générés dans l'onglet Mon Style
- **Prompts dynamiques** : Les prompts IA sont générés dans la langue des commentaires sélectionnée
- **Gestion de la formalité** :
  - Français : Utilise tu/vous (tutoiement/vouvoiement)
  - Anglais : Utilise ton formel/décontracté (pas de distinction tu/vous)

## 📝 Structure du Prompt Mistral

Le prompt est généré dynamiquement en français ou en anglais selon la langue des commentaires sélectionnée.

**Exemple (Français) :**
```
Tu es un expert en copywriting LinkedIn francophone.

Voici le post LinkedIn :
"""
{{POST_CONTENT}}
"""
Auteur : {{AUTHOR}}
Titre : {{AUTHOR_TITLE}}

Voici le profil de la personne qui commente :
- Métier : {{USER_JOB}}
- Qui je suis : {{USER_DESCRIPTION}}
- Objectif LinkedIn : {{USER_GOAL}}
- Ton : {{USER_TONE}}

Règles de style :
- Niveau d'expertise : {{EXPERTISE_LEVEL}}
- Utiliser le {{FORMALITY}}
- {{EMOJI_RULE}}
- Mots à éviter absolument : {{WORDS_TO_AVOID}}
- Expressions favorites à intégrer naturellement : {{FAVORITE_EXPRESSIONS}}

Consignes strictes :
- Proposer exactement 3 commentaires différents
- Commentaire 1 : COURT (1-2 phrases max, percutant)
- Commentaire 2 : ENGAGEANT (pose une question ou partage une expérience, 2-3 phrases)
- Commentaire 3 : EXPERT (apporte une perspective unique ou un insight, 2-3 phrases)
- Naturels, humains, non robotiques
- Pas de hashtags
- Pas de formules génériques type "Excellent post", "Super article", "Merci pour ce partage"
- Pas de flatterie excessive
- Maximum 3 phrases par commentaire
- Respecter strictement le ton et le niveau d'expertise définis
- Chaque commentaire doit apporter de la valeur

Format de réponse (JSON strict) :
{
  "comments": [
    {"type": "short", "text": "..."},
    {"type": "engaging", "text": "..."},
    {"type": "expert", "text": "..."}
  ]
}
```

## ✅ Bonnes pratiques LinkedIn

1. **Timing** : Commenter dans les 2h après publication
2. **Valeur** : Toujours apporter quelque chose (insight, question, expérience)
3. **Authenticité** : Pas de flatterie excessive
4. **Engagement** : Poser des questions ouvertes
5. **Longueur** : 2-4 phrases suffisent
6. **Éviter** :
   - "Super post !"
   - Hashtags dans les commentaires
   - Copier-coller générique
   - Auto-promotion excessive

## 🔒 Sécurité & Conformité

- ✅ **Pas de scraping** : Extraction uniquement sur action utilisateur
- ✅ **Données locales** : Tout stocké dans `chrome.storage.sync`
- ✅ **RGPD** : Export et suppression des données disponibles
- ✅ **Pas d'automatisation** : Jamais de clic ou post automatique
- ✅ **TOS LinkedIn** : Respect des conditions d'utilisation

**Contact sécurité** : Pour signaler des vulnérabilités de sécurité, veuillez envoyer un email à **contact@edeveloppe.com** (méthode préférée) ou ouvrir une [Security Advisory](https://github.com/clementg91/linkedin-ai-commenter/security/advisories) sur GitHub.

## 📚 Documentation

- **[Documentation Technique](docs/fr/TECHNICAL.md)** 🇫🇷 : Architecture technique complète et détails d'implémentation ([Version anglaise](docs/TECHNICAL.md))
- **[Changelog](docs/fr/CHANGELOG.md)** 🇫🇷 : Liste de tous les changements et améliorations ([Version anglaise](docs/CHANGELOG.md))
- **[Exemples de Prompts](docs/fr/PROMPTS.md)** 🇫🇷 : Exemples de prompts Mistral AI et bonnes pratiques ([Version anglaise](docs/PROMPTS.md))
- **[Politique de Confidentialité](PRIVACY.fr.md)** 🇫🇷 : Comment nous collectons, utilisons et protégeons vos données ([Version anglaise](PRIVACY.md))
- **[Politique de Sécurité](SECURITY.fr.md)** 🇫🇷 : Comment signaler des vulnérabilités de sécurité ([Version anglaise](SECURITY.md))
- **[Guide de Contribution](CONTRIBUTING.fr.md)** 🇫🇷 : Comment contribuer au projet ([Version anglaise](CONTRIBUTING.md))
- **[Guide des Tests](TESTING.md)** : Comment lancer et écrire des tests pour le projet

**Versions anglaises** : [Documentation en anglais](README.md#-documentation)

## 🔮 Évolutions futures (non MVP)

- [ ] **Choix du niveau d'audace** : Ajuster le niveau de directivité ou de diplomatie de vos commentaires
- [ ] **Historique local des commentaires** : Sauvegarder et gérer vos commentaires précédemment générés pour les réutiliser ou les consulter
- [ ] **Analyse d'images** : Récupérer et analyser les images des posts pour générer des commentaires mieux contextualisés
- [ ] **Analyse des commentaires existants** : Analyser les commentaires déjà présents sur les posts pour éviter de générer des commentaires identiques ou similaires. *Note : Défis techniques incluent la récupération complète des commentaires depuis le DOM dynamique de LinkedIn et l'optimisation de la taille du prompt pour éviter la surcharge.*
- [ ] **Support Firefox** : Étendre la compatibilité au navigateur Firefox

## 📄 License

Ce projet est sous licence **GNU Affero General Public License v3.0 (AGPL-3.0)** avec des restrictions d'utilisation commerciale.

### ⚠️ Restrictions importantes

**L'utilisation commerciale est strictement interdite** sans autorisation explicite. Cela inclut :
- Vendre le logiciel ou des produits dérivés
- Utiliser le logiciel pour fournir des services payants
- Intégrer le logiciel dans des produits commerciaux
- Monétiser le logiciel de quelque manière que ce soit

### ✅ Utilisations autorisées

- Usage personnel et non-commercial
- Usage éducatif
- Contribution au projet open-source
- Fork et modification pour usage personnel

### 📧 Licence commerciale

Si vous souhaitez utiliser ce logiciel à des fins commerciales, veuillez ouvrir une issue sur GitHub pour discuter des options de licence.

Voir le fichier [LICENSE](LICENSE) pour les détails complets.

## 🛠️ Développement

### Qualité du code

Le projet maintient des standards stricts de qualité de code :

- **ESLint** : 0 erreurs, 0 warnings requis (`npm run lint`)
- **TypeScript** : Mode strict activé, aucun type `any` autorisé
- **Tests** : Tous les tests doivent passer (`npm test`)
- **Pas d'eslint-disable** : Le code doit suivre toutes les règles sans exceptions

### Scripts disponibles

```bash
npm run lint          # Vérifier la qualité du code (0 erreurs, 0 warnings)
npm run lint:fix      # Corriger automatiquement les problèmes de linting
npm run build         # Compiler TypeScript
npm run build:extension  # Builder l'extension
npm test              # Lancer les tests
npm test:ui           # Lancer les tests avec UI
npm test:coverage     # Lancer les tests avec couverture
```

## 🤝 Contribution

Les contributions sont les bienvenues ! Veuillez lire le [Guide de Contribution](CONTRIBUTING.fr.md) pour plus d'informations.

**🇬🇧 [English version](README.md)**

---

Fait avec ❤️ par [edeveloppe](https://github.com/clementg91) pour les créateurs et solopreneurs sérieux.

