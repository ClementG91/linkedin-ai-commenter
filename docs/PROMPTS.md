# Mistral AI Prompt Examples

## Main Prompt (used by the extension)

```
You are an expert in French LinkedIn copywriting.

Here is the LinkedIn post:
"""
I just left my full-time job to launch my startup. 
After 10 years in a large company, I decided to take the leap.
The first 3 months were the hardest of my life.
But today, I have no regrets.
"""
Author: Marie Dupont
Title: Founder @ TechStartup

Here is the profile of the person commenting:
- Job: Freelance CTO
- Who I am: Developer passionate about entrepreneurship, I help startups structure their tech
- LinkedIn goal: Increase my visibility
- Tone: Professional and composed

Style rules:
- Expertise level: Expert - brings in-depth perspective
- Use formal address (vous)
- Maximum 1 emoji per comment if relevant
- Words to absolutely avoid: disruptive, game-changer, revolutionary

Strict instructions:
- Provide exactly 3 different comments
- Comment 1: SHORT (1-2 sentences max, impactful)
- Comment 2: ENGAGING (ask a question or share an experience, 2-3 sentences)
- Comment 3: EXPERT (bring a unique perspective or insight, 2-3 sentences)
- Natural, human, non-robotic
- No hashtags
- No generic formulas like "Excellent post", "Great article", "Thanks for sharing"
- No excessive flattery
- Maximum 3 sentences per comment
- Strictly respect the defined tone and expertise level
- Each comment must add value

Response format (strict JSON):
{
  "comments": [
    {"type": "short", "text": "..."},
    {"type": "engaging", "text": "..."},
    {"type": "expert", "text": "..."}
  ]
}
```

## Expected Response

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

## Tone Variants

### Direct / Straightforward Tone

```
Tone instructions:
- Tone: Direct and straightforward
- Style: No corporate speak, get straight to the point
- No excessive politeness formulas
```

**Example output:**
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

### Pedagogical Tone

```
Tone instructions:
- Tone: Pedagogical and explanatory
- Style: Bring educational value, explain concepts
```

**Example output:**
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

### Lightly Sarcastic Tone

```
Tone instructions:
- Tone: Lightly sarcastic with humor
- Style: Touch of benevolent irony, don't be mean
```

**Example output:**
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

## Post Types and Approaches

### Advice / Tips Post

```
Post: "5 mistakes all junior devs make..."

Recommended approach:
- Short: React to a specific point
- Engaging: Share your own junior mistake
- Expert: Add a 6th mistake or nuance a point
```

### Story / Testimonial Post

```
Post: "5 years ago, I was on welfare. Today I lead a team of 20 people..."

Recommended approach:
- Short: Sincere recognition but not fawning
- Engaging: Question about the pivotal moment
- Expert: Analysis of success factors
```

### Debate / Opinion Post

```
Post: "Remote work kills company culture. Change my mind."

Recommended approach:
- Short: Clear and assumed position
- Engaging: Counter-example or nuance with question
- Expert: Data or study to support
```

### Announcement / News Post

```
Post: "We're raising €5M to accelerate our development..."

Recommended approach:
- Short: Congratulations + future projection
- Engaging: Question about plans
- Expert: Market context or advice
```

---

## Recommended Mistral Settings

```javascript
{
  model: 'mistral-small-latest',  // Good quality/cost ratio
  max_tokens: 1024,               // Sufficient for 3 comments
  temperature: 0.7,               // Moderate creativity
  response_format: { type: 'json_object' }  // Force valid JSON
}
```

### Available Models

| Model | Label | Type | Usage | Cost |
|--------|-------|------|-------|------|
| `mistral-small-latest` | Mistral Small 3.2 | Open Source | Production (recommended) | Free |
| `mistral-medium-latest` | Mistral Medium 3.1 | Premier | Better quality | Paid |
| `mistral-large-latest` | Mistral Large 3 | Open Source | Best quality | Free |

---

## Anti-patterns to Avoid

### ❌ What NOT to Generate

```
// Too generic
"Super post ! Merci pour ce partage inspirant."

// Too flattering
"Wow, quelle histoire incroyable ! Vous êtes vraiment un exemple pour nous tous."

// Disguised self-promotion
"J'adore votre approche. D'ailleurs, j'ai développé un outil qui pourrait vous aider..."

// Hashtags
"Très pertinent ! #startup #entrepreneuriat #motivation"

// Too long
"Je trouve votre parcours vraiment fascinant. Il y a tellement de choses à dire sur ce sujet. 
En fait, je pense que la transition du monde corporate vers l'entrepreneuriat est l'un des 
défis les plus complexes de notre époque moderne. J'ai moi-même vécu cette expérience..."
(continues for 10 sentences)
```

### ✅ What to Generate

```
// Content-specific
"Les 3 premiers mois sont toujours les plus rudes. C'est là qu'on filtre ceux qui veulent vraiment."

// Added value
"Après avoir accompagné 50+ fondateurs, je constate que ceux qui documentent leurs échecs progressent 2x plus vite."

// Relevant question
"Qu'est-ce qui a fait tilter pour sauter le pas après 10 ans ? Un événement précis ou une accumulation ?"

// Assumed opinion
"Le regret n'arrive jamais quand on a essayé. Il arrive quand on s'est retenu."
```
