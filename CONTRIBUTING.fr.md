# Guide de Contribution 🤝

Merci de votre intérêt pour contribuer à LinkedIn AI Commenter ! Ce document vous guidera dans le processus de contribution.

## 📋 Table des matières

- [Code de conduite](#code-de-conduite)
- [Comment contribuer](#comment-contribuer)
- [Processus de développement](#processus-de-développement)
- [Standards de code](#standards-de-code)
- [Tests](#tests)
- [Pull Requests](#pull-requests)

## 📜 Code de conduite

- Soyez respectueux et bienveillant
- Acceptez les critiques constructives
- Favorisez la collaboration
- Respectez les opinions et les points de vue différents

## 🚀 Comment contribuer

### Signaler un bug

1. Vérifiez que le bug n'a pas déjà été signalé dans les [Issues](https://github.com/clementg91/linkedin-ai-commenter/issues)
2. Créez une nouvelle issue avec :
   - Un titre clair et descriptif
   - Une description détaillée du problème
   - Les étapes pour reproduire le bug
   - Le comportement attendu vs le comportement actuel
   - Votre environnement (OS, version Chrome, etc.)

### Proposer une fonctionnalité

1. Vérifiez que la fonctionnalité n'a pas déjà été proposée
2. Créez une issue avec :
   - Un titre clair
   - Une description détaillée de la fonctionnalité
   - Le cas d'usage et la valeur ajoutée
   - Des exemples d'utilisation si possible

### Contribuer du code

1. **Fork** le projet
2. Créez une **branche** pour votre fonctionnalité (`git checkout -b feature/ma-fonctionnalite`)
3. **Committez** vos changements (`git commit -m 'Ajout de ma fonctionnalité'`)
4. **Push** vers la branche (`git push origin feature/ma-fonctionnalite`)
5. Ouvrez une **Pull Request**

## 🛠️ Processus de développement

### Prérequis

- Node.js 18+
- npm ou yarn
- Git

### Setup local

```bash
# Cloner votre fork
git clone https://github.com/clementg91/linkedin-ai-commenter.git
cd linkedin-ai-commenter

# Installer les dépendances
npm install

# Créer une branche pour votre travail
git checkout -b feature/nom-de-votre-fonctionnalite
```

### Workflow de développement

1. **Créer une branche** depuis `main`
   ```bash
   git checkout -b feature/nom-fonctionnalite
   ```

2. **Développer** votre fonctionnalité
   - Écrivez du code propre et commenté
   - Suivez les standards de code (voir ci-dessous)
   - Testez localement

3. **Build, lint et test**
   ```bash
   npm run lint          # Vérifier la qualité du code
   npm run build         # Compiler TypeScript
   npm run build:extension  # Builder l'extension
   npm test              # Lancer les tests
   ```

4. **Commit** vos changements
   ```bash
   git add .
   git commit -m "Description claire de vos changements"
   ```

5. **Push** vers votre fork
   ```bash
   git push origin feature/nom-fonctionnalite
   ```

6. **Ouvrir une Pull Request** sur GitHub

## 📝 Standards de code

### TypeScript

- Utilisez TypeScript strict (`"strict": true` dans tsconfig.json)
- Définissez des types explicites pour toutes les fonctions et variables
- **N'utilisez jamais `any`** - utilisez `unknown` si le type est vraiment inconnu, puis affinez-le
- Utilisez des interfaces pour les objets complexes
- Ajoutez des types de retour à toutes les fonctions

### React

- Utilisez des composants fonctionnels avec hooks
- Nommez les composants en PascalCase
- Utilisez `useState` et `useEffect` de manière appropriée
- Évitez les re-renders inutiles

### Nommage

- **Variables** : camelCase (`userProfile`, `apiKey`)
- **Composants** : PascalCase (`ProfileForm`, `ApiTab`)
- **Fichiers** : kebab-case (`profile-form.tsx`, `api-tab.tsx`)
- **Constantes** : UPPER_SNAKE_CASE (`STORAGE_KEYS`, `MISTRAL_API_URL`)

### Formatage

- Utilisez 2 espaces pour l'indentation
- Utilisez des guillemets simples pour les strings
- Ajoutez un point-virgule à la fin des instructions
- Suivez la configuration ESLint (exécutez `npm run lint` pour vérifier)

### Commentaires

- Commentez le "pourquoi", pas le "comment"
- Utilisez des commentaires JSDoc pour les fonctions publiques
- Gardez les commentaires à jour avec le code

### Exemple de code

```typescript
/**
 * Génère des commentaires LinkedIn personnalisés
 * @param post - Le post LinkedIn à commenter
 * @param profile - Le profil utilisateur
 * @param apiKey - La clé API Mistral
 * @param model - Le modèle d'IA à utiliser
 * @returns Promise avec les commentaires générés
 */
export async function generateComments(
  post: LinkedInPost,
  profile: UserProfile,
  apiKey: string,
  model: string = 'mistral-small-latest'
): Promise<GeneratedComment[]> {
  // Votre code ici
}
```

## ✅ Tests

Avant de soumettre une PR, assurez-vous que :

- [ ] Le code passe le linting (`npm run lint`) - **0 erreurs, 0 warnings requis**
- [ ] TypeScript compile sans erreurs (`npm run build`)
- [ ] Tous les tests passent (`npm test`)
- [ ] L'extension se build correctement (`npm run build:extension`)
- [ ] Vous avez testé manuellement dans Chrome
- [ ] Vous avez vérifié qu'il n'y a pas de régressions
- [ ] Le code respecte les standards de code
- [ ] Aucun commentaire `eslint-disable` (sauf absolument nécessaire et documenté)
- [ ] Aucun type `any` (utiliser des types TypeScript appropriés)

## 🔀 Pull Requests

### Processus

1. **Titre clair** : Décrivez brièvement ce que fait la PR
2. **Description** : Expliquez les changements et pourquoi
3. **Référencez les issues** : Utilisez `Fixes #123` ou `Closes #123`
4. **Screenshots** : Si applicable, ajoutez des captures d'écran
5. **Checklist** : Cochez les cases de la checklist PR

### Template de PR

```markdown
## Description
Brève description des changements

## Type de changement
- [ ] Bug fix
- [ ] Nouvelle fonctionnalité
- [ ] Refactoring
- [ ] Documentation
- [ ] Autre

## Comment tester
1. Étape 1
2. Étape 2
3. ...

## Checklist
- [ ] Mon code suit les standards du projet
- [ ] J'ai testé localement
- [ ] J'ai mis à jour la documentation si nécessaire
- [ ] Mes changements ne génèrent pas de warnings
```

### Review

- Les PRs seront reviewées par les mainteneurs
- Les commentaires doivent être adressés avant le merge
- Soyez ouvert aux suggestions d'amélioration

## 📚 Ressources

- [Documentation TypeScript](https://www.typescriptlang.org/docs/)
- [React Documentation](https://react.dev/)
- [Chrome Extensions API](https://developer.chrome.com/docs/extensions/)
- [Mistral AI Documentation](https://docs.mistral.ai/)

## ❓ Questions ?

Si vous avez des questions, n'hésitez pas à :
- Ouvrir une issue avec le tag `question`
- Contacter les mainteneurs
- Consulter la documentation du projet

Merci de contribuer à LinkedIn AI Commenter ! 🎉

