# Politique de Sécurité 🔒

## 🛡️ Signalement de Vulnérabilités

Si vous découvrez une vulnérabilité de sécurité, **NE créez PAS** d'issue publique. Veuillez plutôt :

1. **Envoyer un email à** : contact@edeveloppe.com (méthode préférée)
2. Ou ouvrir une [Security Advisory](https://github.com/clementg91/linkedin-ai-commenter/security/advisories) sur GitHub (si disponible)
3. Ou ouvrir une issue privée avec le label `security`

Nous répondrons dans les 48 heures et vous tiendrons informé de la résolution.

## 🔐 Bonnes Pratiques de Sécurité

### Pour les Contributeurs

- **Ne jamais** commiter de clés API ou secrets
- Utiliser des variables d'environnement pour les configurations sensibles
- Vérifier que `.gitignore` exclut les fichiers sensibles
- Signaler immédiatement toute clé API exposée par erreur

### Pour les Utilisateurs

- Ne jamais partager votre clé API Mistral
- Utiliser des clés API avec des permissions limitées
- Révoquer immédiatement toute clé API compromise
- Maintenir l'extension à jour

## 📋 Checklist de Sécurité

Avant de soumettre une PR, vérifier :

- [ ] Aucune clé API ou secret dans le code
- [ ] Aucune clé API dans les commits Git
- [ ] Les variables d'environnement sont dans `.gitignore`
- [ ] Les dépendances sont à jour
- [ ] Aucune vulnérabilité connue dans les dépendances

## 🔍 Audit de Sécurité

Nous effectuons régulièrement :

- Audit des dépendances avec `npm audit`
- Vérification des secrets exposés
- Revue de code pour les vulnérabilités courantes
- Tests de sécurité de l'extension

## 📧 Contact

Pour toute question de sécurité ou pour signaler des vulnérabilités, veuillez :

- **Email** (préféré) : contact@edeveloppe.com
- **GitHub** (alternative) : Ouvrir une [Security Advisory](https://github.com/clementg91/linkedin-ai-commenter/security/advisories) sur GitHub (si le dépôt est disponible)

Nous répondrons dans les 48 heures et vous tiendrons informé de la résolution.

