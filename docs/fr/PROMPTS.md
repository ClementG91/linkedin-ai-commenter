# Exemples de Prompts Mistral AI

## Prompt Principal (utilisé par l'extension)

```
Vous êtes un expert en rédaction LinkedIn française.

Voici le post LinkedIn :
"""
I just left my full-time job to launch my startup. 
After 10 years in a large company, I decided to take the leap.
The first 3 months were the hardest of my life.
But today, I have no regrets.
"""
Auteur : Marie Dupont
Titre : Founder @ TechStartup

Voici le profil de la personne qui commente :
- Job : Freelance CTO
- Qui je suis : Développeur passionné par l'entrepreneuriat, j'aide les startups à structurer leur tech
- Objectif LinkedIn : Augmenter ma visibilité
- Ton : Professionnel et posé

Règles de style :
- Niveau d'expertise : Expert - apporte une perspective approfondie
- Utiliser le vouvoiement (vous)
- Maximum 1 emoji par commentaire si pertinent
- Mots à absolument éviter : disruptive, game-changer, révolutionnaire

Instructions strictes :
- Fournir exactement 3 commentaires différents
- Commentaire 1 : COURT (1-2 phrases max, percutant)
- Commentaire 2 : ENGAGEANT (poser une question ou partager une expérience, 2-3 phrases)
- Commentaire 3 : EXPERT (apporter une perspective ou un insight unique, 2-3 phrases)
- Naturel, humain, non-robotique
- Pas de hashtags
- Pas de formules génériques comme "Excellent post", "Super article", "Merci pour ce partage"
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

## Réponse Attendue

```json
{
  "comments": [
    {
      "type": "short",
      "text": "Ces 3 premiers mois, c'est souvent là que tout se joue. Bravo pour la persévérance 💪"
    },
    {
      "type": "engaging",
      "text": "Votre parcours résonne beaucoup avec ce que j'observe chez mes clients startups. Qu'est-ce qui vous a le plus surpris dans cette transition ? Le décalage entre la théorie du grand groupe et la réalité terrain ?"
    },
    {
      "type": "expert",
      "text": "Après avoir accompagné plusieurs fondateurs dans cette transition, je constate que ceux qui réussissent le mieux sont ceux qui acceptent de \"désapprendre\" leurs réflexes corporate. La vélocité de décision change tout."
    }
  ]
}
```

---

## Variantes de Ton

### Ton Direct / Sans Détour

```
Instructions de ton :
- Ton : Direct et sans détour
- Style : Pas de langage corporate, aller droit au but
- Pas de formules de politesse excessives
```

**Exemple de sortie :**
```json
{
  "comments": [
    {
      "type": "short",
      "text": "10 ans en grand groupe puis startup. Couillu. C'est dans ces moments qu'on voit de quoi on est fait."
    },
    {
      "type": "engaging", 
      "text": "Les 3 premiers mois difficiles, ça me parle. Mais concrètement, c'était quoi le plus dur ? Le cashflow, la solitude, ou le syndrome de l'imposteur ?"
    },
    {
      "type": "expert",
      "text": "Le vrai test n'est pas de quitter son CDI. C'est de tenir quand les premiers mois sont pourris ET de pivoter si ça ne marche pas. Beaucoup s'accrochent trop longtemps à une mauvaise idée."
    }
  ]
}
```

### Ton Pédagogique

```
Instructions de ton :
- Ton : Pédagogique et explicatif
- Style : Apporter de la valeur éducative, expliquer les concepts
```

**Exemple de sortie :**
```json
{
  "comments": [
    {
      "type": "short",
      "text": "La transition CDI → entrepreneuriat suit souvent une courbe en J : ça descend avant de remonter. Vous êtes dans la remontée 📈"
    },
    {
      "type": "engaging",
      "text": "Votre témoignage illustre bien ce qu'on appelle le \"valley of despair\" en entrepreneuriat. Comment avez-vous géré cette période ? Avez-vous trouvé un mentor ou une communauté pour vous soutenir ?"
    },
    {
      "type": "expert",
      "text": "Après 10 ans en grand groupe, le plus difficile est souvent de passer d'une logique de moyens (budget, équipe) à une logique de résultat (client, revenue). C'est un changement de paradigme complet qui prend 6-12 mois."
    }
  ]
}
```

### Ton Légèrement Sarcastique

```
Instructions de ton :
- Ton : Légèrement sarcastique avec humour
- Style : Touche d'ironie bienveillante, ne pas être méchant
```

**Exemple de sortie :**
```json
{
  "comments": [
    {
      "type": "short",
      "text": "Quitter un CDI pour une startup. Tes anciens collègues doivent te trouver fou. Ils ont peut-être raison. Ou pas 😏"
    },
    {
      "type": "engaging",
      "text": "\"Les 3 premiers mois les plus difficiles\" - c'est une façon polie de dire que tu as pleuré dans ta douche au moins une fois par semaine, non ? (Question sérieuse, on est passé par là)"
    },
    {
      "type": "expert",
      "text": "Le grand groupe t'a appris à faire des slides de 40 pages. La startup t'apprend à vendre en 30 secondes. Spoiler : la deuxième compétence vaut 10x plus."
    }
  ]
}
```

---

## Types de Posts et Approches

### Post de Conseil / Astuces

```
Post : "5 erreurs que tous les devs juniors font..."

Approche recommandée :
- Court : Réagir à un point spécifique
- Engageant : Partager sa propre erreur de junior
- Expert : Ajouter une 6ème erreur ou nuancer un point
```

### Post Témoignage / Histoire

```
Post : "Il y a 5 ans, j'étais au RSA. Aujourd'hui je dirige une équipe de 20 personnes..."

Approche recommandée :
- Court : Reconnaissance sincère mais pas flagornerie
- Engageant : Question sur le moment charnière
- Expert : Analyse des facteurs de succès
```

### Post Débat / Opinion

```
Post : "Le télétravail tue la culture d'entreprise. Change my mind."

Approche recommandée :
- Court : Position claire et assumée
- Engageant : Contre-exemple ou nuance avec question
- Expert : Données ou étude pour appuyer
```

### Post Annonce / Actualité

```
Post : "Nous levons 5M€ pour accélérer notre développement..."

Approche recommandée :
- Court : Félicitations + projection future
- Engageant : Question sur les plans
- Expert : Contexte marché ou conseil
```

---

## Paramètres Mistral Recommandés

```javascript
{
  model: 'mistral-small-latest',  // Bon rapport qualité/coût
  max_tokens: 1024,               // Suffisant pour 3 commentaires
  temperature: 0.7,               // Créativité modérée
  response_format: { type: 'json_object' }  // Forcer un JSON valide
}
```

### Modèles Disponibles

| Modèle | Label | Type | Usage | Coût |
|--------|-------|------|-------|------|
| `mistral-small-latest` | Mistral Small 3.2 | Open Source | Production (recommandé) | Gratuit |
| `mistral-medium-latest` | Mistral Medium 3.1 | Premier | Meilleure qualité | Payant |
| `mistral-large-latest` | Mistral Large 3 | Open Source | Meilleure qualité | Gratuit |

---

## Anti-patterns à Éviter

### ❌ Ce qu'il NE faut PAS Générer

```
// Trop générique
"Super post ! Merci pour ce partage inspirant."

// Trop flagorneur
"Wow, quelle histoire incroyable ! Vous êtes vraiment un exemple pour nous tous."

// Auto-promotion déguisée
"J'adore votre approche. D'ailleurs, j'ai développé un outil qui pourrait vous aider..."

// Hashtags
"Très pertinent ! #startup #entrepreneuriat #motivation"

// Trop long
"Je trouve votre parcours vraiment fascinant. Il y a tellement de choses à dire sur ce sujet. 
En fait, je pense que la transition du monde corporate vers l'entrepreneuriat est l'un des 
défis les plus complexes de notre époque moderne. J'ai moi-même vécu cette expérience..."
(continue sur 10 phrases)
```

### ✅ Ce qu'il faut Générer

```
// Spécifique au contenu
"Les 3 premiers mois sont toujours les plus rudes. C'est là qu'on filtre ceux qui veulent vraiment."

// Valeur ajoutée
"Après avoir accompagné 50+ fondateurs, je constate que ceux qui documentent leurs échecs progressent 2x plus vite."

// Question pertinente
"Qu'est-ce qui a fait tilter pour sauter le pas après 10 ans ? Un événement précis ou une accumulation ?"

// Opinion assumée
"Le regret n'arrive jamais quand on a essayé. Il arrive quand on s'est retenu."
```

