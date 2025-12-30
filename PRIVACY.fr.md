# Politique de Confidentialité 🔒

**Dernière mise à jour** : Décembre 2024

## Introduction

LinkedIn AI Commenter ("nous", "notre", ou "l'extension") s'engage à protéger votre vie privée. Cette Politique de Confidentialité explique comment nous collectons, utilisons, stockons et protégeons vos informations lorsque vous utilisez notre extension Chrome.

## Collecte de Données

### Données que Nous Collectons

L'extension collecte et stocke les données suivantes **localement sur votre appareil** :

1. **Données de Profil Utilisateur** (stockées dans `chrome.storage.sync`) :
   - Votre identité et description de poste
   - Niveau d'expertise
   - Objectifs LinkedIn
   - Préférences de ton d'écriture
   - Préférences de formalité (tu/vous pour le français, formel/décontracté pour l'anglais)
   - Langue des commentaires
   - Préférences d'utilisation des emojis
   - Mots à éviter
   - Expressions favorites
   - Langue de l'interface

2. **Configuration API** (stockée dans `chrome.storage.sync`) :
   - Votre clé API Mistral AI (chiffrée par Chrome)
   - Préférence de modèle d'IA sélectionné

3. **Données Temporaires** (non stockées) :
   - Contenu des posts LinkedIn (extrait uniquement lorsque vous cliquez sur "Générer des commentaires")
   - Commentaires générés (affichés temporairement, non stockés)

### Données que Nous NE Collectons PAS

- ❌ **Aucune information personnelle** au-delà de ce que vous configurez explicitement
- ❌ **Aucun historique de navigation** ou données d'activité LinkedIn
- ❌ **Aucune donnée de localisation**
- ❌ **Aucune information sur l'appareil**
- ❌ **Aucune donnée d'analyse ou de suivi**
- ❌ **Aucune statistique d'utilisation**
- ❌ **Aucun cookie ou technologie de suivi**

## Stockage des Données

### Stockage Local

Toutes vos données sont stockées **localement sur votre appareil** en utilisant l'API `chrome.storage.sync` de Chrome :

- **Emplacement** : Stockage de synchronisation de votre navigateur Chrome (chiffré par Chrome)
- **Accès** : Accessible uniquement par l'extension elle-même
- **Synchronisation** : Les données sont synchronisées sur vos appareils Chrome si vous avez la synchronisation activée
- **Rétention** : Les données persistent jusqu'à ce que vous les supprimiez ou désinstalliez l'extension

### Services Tiers

**API Mistral AI** :
- Lorsque vous générez des commentaires, l'extension envoie :
  - Le contenu du post LinkedIn que vous avez sélectionné
  - Vos préférences de profil configurées
  - Votre clé API Mistral (pour l'authentification)
- Ces données sont envoyées **directement depuis votre navigateur** vers les serveurs de Mistral AI
- Nous n'interceptons pas, ne stockons pas et n'avons pas accès à ces données
- La politique de confidentialité de Mistral AI s'applique aux données envoyées à leur service : [Politique de Confidentialité Mistral AI](https://mistral.ai/legal/privacy-policy/)

## Utilisation des Données

### Comment Nous Utilisons Vos Données

1. **Données de Profil** : Utilisées pour personnaliser les commentaires générés par l'IA selon vos préférences
2. **Clé API** : Utilisée pour authentifier les requêtes vers l'API Mistral AI
3. **Contenu du Post** : Envoyé à l'API Mistral AI uniquement lorsque vous cliquez explicitement sur "Générer des commentaires"

### Partage de Données

- ✅ **Nous ne partageons PAS vos données** avec des tiers
- ✅ **Nous ne vendons PAS vos données**
- ✅ **Nous n'utilisons PAS vos données pour la publicité**
- ✅ **Nous n'avons PAS accès à vos données** - elles sont stockées localement dans votre navigateur

La seule transmission de données se produit lorsque :
- Vous cliquez sur "Générer des commentaires" → Le contenu du post et vos préférences de profil sont envoyés à l'API Mistral AI
- Cette transmission se fait **directement depuis votre navigateur** vers Mistral AI

## Sécurité des Données

### Mesures de Sécurité

- **Chiffrement** : Toutes les données stockées dans `chrome.storage.sync` sont chiffrées par Chrome
- **Stockage Local** : Aucune donnée n'est stockée sur nos serveurs
- **Sécurité de la Clé API** : Votre clé API Mistral est stockée localement et chiffrée par Chrome
- **Pas de Backend** : L'extension n'a pas de serveurs backend, réduisant la surface d'attaque

### Vos Responsabilités

- **Protégez Votre Clé API** : Ne partagez jamais votre clé API Mistral
- **Maintenez l'Extension à Jour** : Les mises à jour peuvent inclure des améliorations de sécurité
- **Révoquez les Clés Compromises** : Si votre clé API est compromise, révoquez-la immédiatement dans la console Mistral AI

## Vos Droits (Conformité RGPD)

### Accès aux Données

Vous pouvez exporter toutes vos données stockées à tout moment :
1. Ouvrez la popup de l'extension
2. Allez dans l'onglet **Données**
3. Cliquez sur **Exporter les Données**
4. Un fichier JSON sera téléchargé avec toutes vos données

### Suppression des Données

Vous pouvez supprimer toutes vos données à tout moment :
1. Ouvrez la popup de l'extension
2. Allez dans l'onglet **Données**
3. Cliquez sur **Supprimer Toutes les Données**
4. Toutes les données stockées seront définitivement supprimées

### Droit de Retirer le Consentement

Vous pouvez arrêter d'utiliser l'extension à tout moment en :
- Désinstallant l'extension (ce qui supprime toutes les données locales)
- Ou en utilisant la fonctionnalité "Supprimer Toutes les Données"

## Confidentialité des Enfants

Cette extension n'est pas destinée aux utilisateurs de moins de 13 ans. Nous ne collectons pas sciemment de données auprès d'enfants.

## Modifications de Cette Politique de Confidentialité

Nous pouvons mettre à jour cette Politique de Confidentialité de temps à autre. Nous vous informerons de tout changement en :
- Mettant à jour la date "Dernière mise à jour" en haut de cette politique
- Publiant un avis dans l'extension (si des changements importants se produisent)

## Contact

Pour toute question ou préoccupation liée à la confidentialité, veuillez contacter :

**Email** : contact@edeveloppe.com

## Conformité

Cette extension est conforme à :
- ✅ **RGPD** (Règlement Général sur la Protection des Données)
- ✅ **CCPA** (California Consumer Privacy Act) - principes
- ✅ **Exigences de Confidentialité du Chrome Web Store**

---

**Note** : Cette extension fonctionne entièrement localement sur votre appareil. Nous n'opérons aucun serveur et ne collectons aucune donnée au-delà de ce qui est nécessaire au fonctionnement de l'extension.

