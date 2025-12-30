import { LinkedInPost, UserProfile, GeneratedComment } from '../types';
import { sanitizeControlCharacters } from '../utils/errorHandler';

const MISTRAL_API_URL = 'https://api.mistral.ai/v1/chat/completions';

function buildPrompt(post: LinkedInPost, profile: UserProfile): string {
  const isEnglish = profile.language === 'en';

  // French translations
  const goalMapFr = {
    visibility: 'Augmenter ma visibilité',
    authority: 'Établir mon autorité',
    networking: 'Développer mon réseau',
    leads: 'Générer des leads'
  };

  const toneMapFr = {
    neutral: 'Neutre et équilibré',
    professional: 'Professionnel et posé',
    direct: 'Cash et direct',
    pedagogical: 'Pédagogique et explicatif',
    sarcastic: 'Légèrement sarcastique avec humour'
  };

  const expertiseMapFr = {
    beginner: 'Débutant - pose des questions, cherche à apprendre',
    intermediate: 'Intermédiaire - partage son expérience',
    expert: 'Expert - apporte une vision approfondie'
  };

  const emojiRuleFr = {
    never: 'Aucun emoji',
    light: 'Maximum 1 emoji par commentaire si pertinent',
    normal: '1-2 emojis si naturel'
  };

  // English translations
  const goalMapEn = {
    visibility: 'Increase my visibility',
    authority: 'Establish my authority',
    networking: 'Develop my network',
    leads: 'Generate leads'
  };

  const toneMapEn = {
    neutral: 'Neutral and balanced',
    professional: 'Professional and composed',
    direct: 'Direct and straightforward',
    pedagogical: 'Pedagogical and explanatory',
    sarcastic: 'Lightly sarcastic with humor'
  };

  const expertiseMapEn = {
    beginner: 'Beginner - asks questions, seeks to learn',
    intermediate: 'Intermediate - shares experience',
    expert: 'Expert - brings in-depth perspective'
  };

  const emojiRuleEn = {
    never: 'No emojis',
    light: 'Maximum 1 emoji per comment if relevant',
    normal: '1-2 emojis if natural'
  };

  // Select maps based on language
  const goalMap = isEnglish ? goalMapEn : goalMapFr;
  const toneMap = isEnglish ? toneMapEn : toneMapFr;
  const expertiseMap = isEnglish ? expertiseMapEn : expertiseMapFr;
  const emojiRule = isEnglish ? emojiRuleEn : emojiRuleFr;

  // Build style rules
  let formalityRule: string;
  if (isEnglish) {
    formalityRule = profile.formality === 'tu' ? 'Use a casual, friendly tone' : 'Use a formal, professional tone';
  } else {
    formalityRule = profile.formality === 'tu' ? 'Utiliser le tutoiement' : 'Utiliser le vouvoiement';
  }

  const expertiseLevelText = isEnglish
    ? `Expertise level: ${expertiseMap[profile.expertise]}`
    : `Niveau d'expertise : ${expertiseMap[profile.expertise]}`;

  let wordsToAvoidText = '';
  if (profile.wordsToAvoid.length > 0) {
    wordsToAvoidText = isEnglish
      ? `Words to absolutely avoid: ${profile.wordsToAvoid.join(', ')}`
      : `Mots à éviter absolument : ${profile.wordsToAvoid.join(', ')}`;
  }

  let favoriteExpressionsText = '';
  if (profile.favoriteExpressions.length > 0) {
    favoriteExpressionsText = isEnglish
      ? `Favorite expressions to naturally integrate: ${profile.favoriteExpressions.join(', ')}`
      : `Expressions favorites à intégrer naturellement : ${profile.favoriteExpressions.join(', ')}`;
  }

  const styleRules = [
    expertiseLevelText,
    formalityRule,
    emojiRule[profile.emojiUsage],
    wordsToAvoidText,
    favoriteExpressionsText
  ].filter(Boolean).join('\n- ');

  if (isEnglish) {
    return `You are an expert in LinkedIn copywriting. You MUST write all comments in ENGLISH only.

Here is the LinkedIn post:
"""
${post.content}
"""
${post.author ? `Author: ${post.author}` : ''}
${post.authorTitle ? `Title: ${post.authorTitle}` : ''}

Here is the profile of the person commenting:
- Job: ${profile.job || 'Not specified'}
- Who I am: ${profile.identity || 'Not specified'}
- LinkedIn goal: ${goalMap[profile.goal]}
- Tone: ${toneMap[profile.tone]}

Style rules:
- ${styleRules}

Strict instructions:
- ALL COMMENTS MUST BE IN ENGLISH - This is mandatory and non-negotiable
- Provide exactly 3 different comments
- Comment 1: SHORT (1-2 sentences max, impactful)
- Comment 2: ENGAGING (ask a question or share an experience, 2-3 sentences)
- Comment 3: EXPERT (bring a unique perspective or insight, 2-3 sentences)
- Natural, human, non-robotic
- No hashtags
- No generic formulas like "Great post", "Thanks for sharing", "Excellent article"
- No excessive flattery
- Maximum 3 sentences per comment
- Strictly respect the defined tone and expertise level
- Each comment must add value
- CRITICAL: Write everything in ENGLISH, never in French or any other language

Response format (strict JSON):
{
  "comments": [
    {"type": "short", "text": "..."},
    {"type": "engaging", "text": "..."},
    {"type": "expert", "text": "..."}
  ]
}`;
  }

  // French version
  return `Tu es un expert en copywriting LinkedIn francophone.

Voici le post LinkedIn :
"""
${post.content}
"""
${post.author ? `Auteur : ${post.author}` : ''}
${post.authorTitle ? `Titre : ${post.authorTitle}` : ''}

Voici le profil de la personne qui commente :
- Métier : ${profile.job || 'Non spécifié'}
- Qui je suis : ${profile.identity || 'Non spécifié'}
- Objectif LinkedIn : ${goalMap[profile.goal]}
- Ton : ${toneMap[profile.tone]}

Règles de style :
- ${styleRules}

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
}`;
}

export async function generateComments(
  post: LinkedInPost,
  profile: UserProfile,
  apiKey: string,
  model: string = 'mistral-small-latest'
): Promise<GeneratedComment[]> {
  if (!apiKey) {
    throw new Error('Mistral API key not configured');
  }

  const prompt = buildPrompt(post, profile);

  // Clean prompt from control characters and normalize
  let cleanPrompt = sanitizeControlCharacters(prompt)
    .replace(/\uFEFF/g, '') // Remove UTF-8 BOM
    .replace(/[\u200B-\u200D\uFEFF]/g, '') // Remove invisible characters
    .replace(/\uFFFD/g, ''); // Remove replacement characters

  // Normalize line breaks
  cleanPrompt = cleanPrompt.replace(/\r\n/g, '\n').replace(/\r/g, '\n');

  // Check prompt size (Mistral API limit)
  if (cleanPrompt.length > 32000) {
    cleanPrompt = cleanPrompt.substring(0, 32000);
  }

  // Ensure prompt is valid UTF-8
  try {
    // Test serialization of prompt alone
    JSON.stringify(cleanPrompt);
  } catch (error) {
    console.error('[LCG] Prompt serialization error:', error);
    // Try more aggressive cleaning
    cleanPrompt = cleanPrompt
      .split('')
      .filter(char => {
        try {
          JSON.stringify(char);
          return true;
        } catch {
          return false;
        }
      })
      .join('');
  }

  interface MistralRequestBody {
    model: string;
    messages: Array<{ role: string; content: string }>;
    maxTokens: number;
    temperature: number;
    responseFormat: { type: string };
  }

  const requestBody: MistralRequestBody = {
    model,
    messages: [
      {
        role: 'user',
        content: cleanPrompt
      }
    ],
    maxTokens: 1024,
    temperature: 0.7,
    responseFormat: { type: 'json_object' }
  };

  // Validate that JSON can be serialized
  let jsonBody: string;
  try {
    // Convert to API format (snake_case required by Mistral API)
    interface MistralAPIRequestBody {
      model: string;
      messages: Array<{ role: string; content: string }>;
      max_tokens: number;
      temperature: number;
      response_format: { type: string };
    }

    const apiBody: MistralAPIRequestBody = {
      model: requestBody.model,
      messages: requestBody.messages,
      max_tokens: requestBody.maxTokens,
      temperature: requestBody.temperature,
      response_format: requestBody.responseFormat
    };
    jsonBody = JSON.stringify(apiBody);
    // Verify JSON is valid by parsing it
    const parsed = JSON.parse(jsonBody) as typeof apiBody;

    // Verify message content is valid
    if (parsed.messages?.[0]?.content) {
      const contentStr = JSON.stringify(parsed.messages[0].content);
      if (contentStr.length > 100000) { // Safety limit
        throw new Error('Prompt too long after serialization');
      }
    }
  } catch (error) {
    console.error('[LCG] JSON serialization error:', error);
    throw new Error('Error preparing request. Prompt may contain invalid characters.');
  }

  const response = await fetch(MISTRAL_API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`
    },
    body: jsonBody
  });

  if (!response.ok) {
    interface ErrorResponse {
      message?: string;
      error?: {
        message?: string;
      };
    }

    let errorData: ErrorResponse = {};
    try {
      errorData = await response.json() as ErrorResponse;
    } catch {
      // If response is not JSON, continue with empty object
    }

    if (response.status === 401) {
      throw new Error('Invalid API key. Please check your configuration.');
    }
    if (response.status === 404) {
      throw new Error(`Model "${model}" not found. Please select a valid model.`);
    }
    if (response.status === 429) {
      throw new Error('Rate limit reached. Please try again in a few moments.');
    }

    const errorMessage = errorData.message ?? errorData.error?.message ?? `API Error: ${response.status}`;
    console.error('[Mistral API] Error details:', {
      status: response.status,
      statusText: response.statusText,
      error: errorData,
      model
    });
    throw new Error(errorMessage);
  }

  interface MistralResponse {
    choices?: Array<{
      message?: {
        content?: string;
      };
    }>;
  }

  const data = await response.json() as MistralResponse;

  const content = data.choices?.[0]?.message?.content;

  if (!content) {
    throw new Error('Empty API response');
  }

  interface ParsedResponse {
    comments?: Array<{
      type: string;
      text: string;
    }>;
  }

  try {
    const parsed = JSON.parse(content) as ParsedResponse;

    if (!parsed.comments || !Array.isArray(parsed.comments)) {
      throw new Error('Invalid response format');
    }

    return parsed.comments.map((comment, index) => ({
      id: `comment-${Date.now()}-${index}`,
      text: comment.text,
      type: comment.type as 'short' | 'engaging' | 'expert',
      copied: false
    }));
  } catch {
    // Fallback: try to extract comments from raw text
    const lines = content.split('\n').filter(line => line.trim());
    const comments: GeneratedComment[] = [];
    const types: Array<'short' | 'engaging' | 'expert'> = ['short', 'engaging', 'expert'];

    let currentIndex = 0;
    for (const line of lines) {
      // Remove leading numbers, dots, dashes, and asterisks
      const cleanLine = line.replace(/^[\d.\-*]+\s*/, '').trim();
      if (cleanLine && currentIndex < 3) {
        comments.push({
          id: `comment-${Date.now()}-${currentIndex}`,
          text: cleanLine,
          type: types[currentIndex],
          copied: false
        });
        currentIndex++;
      }
    }

    if (comments.length === 0) {
      throw new Error('Unable to parse response');
    }

    return comments;
  }
}

export { buildPrompt };
