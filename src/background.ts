import { LinkedInPost, GeneratedComment, UserProfile } from './types';
import { generateComments } from './services/mistral';
import { getUserProfile, getApiKey, hasApiKey, getAiModel } from './services/storage';
import { sanitizeControlCharacters } from './utils/errorHandler';

async function handleMessage(message: { type: string; payload?: unknown }): Promise<{
  comments?: GeneratedComment[];
  error?: string;
  profile?: UserProfile;
  hasKey?: boolean;
}> {
  try {
    switch (message.type) {
      case 'GENERATE_COMMENTS': {
        const { post } = message.payload as { post: LinkedInPost };

        // Check API key
        const apiKey = await getApiKey();
        if (!apiKey) {
          return {
            error: 'Mistral API key not configured. Click on the extension icon to configure it.'
          };
        }

        // Get user profile and model
        const [profile, model] = await Promise.all([
          getUserProfile(),
          getAiModel()
        ]);

        // Generate comments
        const comments = await generateComments(post, profile, apiKey, model);

        return { comments };
      }

      case 'GET_PROFILE': {
        const profile = await getUserProfile();
        return { profile };
      }

      case 'CHECK_API_KEY': {
        const hasKey = await hasApiKey();
        return { hasKey };
      }

      default:
        return { error: 'Unknown message type' };
    }
  } catch (error) {
    console.error('[LCG Background] Error:', error);
    let errorMessage = 'An error occurred';

    if (error instanceof Error) {
      // Clean error message from control characters
      errorMessage = sanitizeControlCharacters(error.message).substring(0, 500);
    } else if (typeof error === 'string') {
      errorMessage = sanitizeControlCharacters(error).substring(0, 500);
    }

    // Ensure response can be serialized
    try {
      const testResponse = { error: errorMessage };
      JSON.stringify(testResponse);
      return testResponse;
    } catch (serializationError) {
      console.error('[LCG Background] Response serialization error:', serializationError);
      return {
        error: 'Error processing request'
      };
    }
  }
}

// Listener for messages from content script
chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  handleMessage(message as { type: string; payload?: unknown })
    .then(sendResponse)
    .catch(error => {
      console.error('[LCG Background] Error in message handler:', error);
      sendResponse({ error: 'An error occurred' });
    });
  return true; // Indicates async response
});

// Installation event
chrome.runtime.onInstalled.addListener(details => {
  if (details.reason === chrome.runtime.OnInstalledReason.INSTALL) {
    // Open configuration page on installation
    void chrome.tabs.create({
      url: chrome.runtime.getURL('popup.html#/settings')
    });
  }
});
