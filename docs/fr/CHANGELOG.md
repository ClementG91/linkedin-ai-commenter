# Changelog

Tous les changements notables de LinkedIn AI Commenter seront documentés dans ce fichier.

## [Non publié]

### Ajouté
- **Support Bilingue** : Interface complète et génération de commentaires en français et anglais
- **Sélection de Langue** : 
  - Sélecteur de langue de l'interface dans l'onglet Accueil (FR/EN)
  - Sélecteur de langue des commentaires dans l'onglet Mon Style (FR/EN)
  - Paramètres de langue indépendants pour l'interface et les commentaires
- **Système d'Internationalisation** : Système i18n complet avec clés de traduction
- **Gestion d'Erreurs Améliorée** : Meilleurs messages d'erreur avec fallbacks
- **Positionnement du Panneau Amélioré** : Z-index maximum pour garantir que le panneau reste au-dessus
- **Améliorations du Système de Build** : 
  - Inlining des dépendances pour les content scripts
  - Résolution des conflits de minification
  - Exposition des fonctions globales pour éviter les conflits de noms de variables

### Modifié
- **Options de Formalité pour l'Anglais** : Changé de "tu/vous" à "Ton formel/Ton décontracté" (pas de distinction tu/vous en anglais)
- **Emplacement du Sélecteur de Langue** : Déplacé de l'onglet Mon Style vers l'onglet Accueil pour un accès plus facile
- **Z-Index du Panneau** : Augmenté à la valeur maximum (2147483647) pour rester au-dessus de tous les éléments LinkedIn
- **Gestion des Événements** : Amélioration de la gestion des clics sur les boutons avec fallback vers `event.target`

### Corrigé
- **Erreur d'Import Statement** : Corrigé "Cannot use import statement outside a module" en inlinant les dépendances
- **Conflits de Noms de Variables** : Résolu les erreurs "Identifier 'X' has already been declared"
- **Erreur Button Null** : Corrigé l'erreur "Button is null" avec une meilleure gestion des événements
- **Visibilité du Panneau** : Corrigé le panneau caché derrière les images et éléments LinkedIn
- **Appels de Fonctions de Traduction** : Corrigé les remplacements de noms de fonctions minifiées dans le script de build

### Technique
- Ajout de `src/utils/i18n.ts` pour l'internationalisation
- Modification de `scripts/build-extension.js` pour l'inlining des dépendances
- Mise à jour de `vite.config.ts` pour le bundling correct des content scripts
- Amélioration de la gestion d'erreurs dans le content script
- Amélioration de la robustesse de l'extraction DOM

## [1.0.0] - Version Initiale

### Fonctionnalités
- Génération de commentaires alimentée par l'IA (3 suggestions : court, engageant, expert)
- Personnalisation du profil utilisateur
- Intégration Mistral AI
- Extension Chrome (Manifest V3)
- Axée sur la confidentialité (stockage local, pas de scraping)

