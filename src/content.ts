import { LinkedInPost, GeneratedComment } from './types';
import { findClosestPost, extractLinkedInPost, isValidPost, findAllVisiblePosts } from './utils/linkedin-extractor';

// Global state for content script
interface ContentState {
  activePanel: HTMLElement | null;
  currentPost: LinkedInPost | null;
  isLoading: boolean;
}

const state: ContentState = {
  activePanel: null,
  currentPost: null,
  isLoading: false
};

// Unique identifier for injected elements
const EXTENSION_PREFIX = 'lcg';

// Note: Language is now handled by Chrome's i18n system via _locales

/**
 * Escapes HTML to prevent injection
 */
function escapeHtml(text: string): string {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

/**
 * Closes the active panel
 */
function closePanel(): void {
  if (state.activePanel) {
    state.activePanel.remove();
    state.activePanel = null;
  }
}

/**
 * Checks if extension is still valid
 */
function isExtensionContextValid(): boolean {
  try {
    // Test if chrome.runtime is available and valid
    return typeof chrome !== 'undefined' &&
           chrome.runtime?.id !== undefined;
  } catch {
    return false;
  }
}

/**
 * Handles click on Copy button
 */
async function handleCopyClick(event: Event): Promise<void> {
  event.preventDefault();
  event.stopPropagation();

  const button = event.currentTarget as HTMLElement;
  const commentDiv = button.closest(`.${EXTENSION_PREFIX}-comment`);
  const text = commentDiv?.querySelector(`.${EXTENSION_PREFIX}-comment-text`)?.textContent;

  if (text) {
    try {
      await navigator.clipboard.writeText(text);

      // Visual feedback
      const originalContent = button.innerHTML;
      button.innerHTML = `
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M20 6L9 17l-5-5"></path>
        </svg>
        ${chrome.i18n.getMessage('content_copied')}
      `;
      button.classList.add(`${EXTENSION_PREFIX}-copied`);

      setTimeout(() => {
        button.innerHTML = originalContent;
        button.classList.remove(`${EXTENSION_PREFIX}-copied`);
      }, 2000);
    } catch {
      console.error('[LCG] Copy error');
    }
  }
}

/**
 * Handles click on Edit button
 */
function handleEditClick(event: Event): void {
  event.preventDefault();
  event.stopPropagation();

  const button = event.currentTarget as HTMLElement;
  const commentDiv = button.closest(`.${EXTENSION_PREFIX}-comment`);
  const textEl = commentDiv?.querySelector(`.${EXTENSION_PREFIX}-comment-text`);

  if (!textEl || !commentDiv) {
    return;
  }

  const currentText = textEl.textContent ?? '';

  // Replace with textarea
  const editContainer = document.createElement('div');
  editContainer.className = `${EXTENSION_PREFIX}-edit-container`;
  editContainer.innerHTML = `
    <textarea class="${EXTENSION_PREFIX}-edit-textarea">${escapeHtml(currentText)}</textarea>
    <div class="${EXTENSION_PREFIX}-edit-actions">
      <button class="${EXTENSION_PREFIX}-save-btn">${chrome.i18n.getMessage('common_copy')}</button>
      <button class="${EXTENSION_PREFIX}-cancel-btn">${chrome.i18n.getMessage('common_cancel')}</button>
    </div>
  `;

  textEl.replaceWith(editContainer);

  const textarea = editContainer.querySelector('textarea');
  textarea?.focus();
  textarea?.select();

  // Event handlers
  const saveBtn = editContainer.querySelector(`.${EXTENSION_PREFIX}-save-btn`);
  if (saveBtn) {
    saveBtn.addEventListener('click', (e: Event): void => {
      e.preventDefault();
      e.stopPropagation();

      const newText = textarea?.value ?? '';
      void navigator.clipboard.writeText(newText).then(() => {
        const newTextEl = document.createElement('p');
        newTextEl.className = `${EXTENSION_PREFIX}-comment-text`;
        newTextEl.textContent = newText;
        editContainer.replaceWith(newTextEl);

        // Visual feedback
        const copyBtn = commentDiv.querySelector(`.${EXTENSION_PREFIX}-copy-btn`);
        if (copyBtn) {
          copyBtn.classList.add(`${EXTENSION_PREFIX}-copied`);
          setTimeout(() => copyBtn.classList.remove(`${EXTENSION_PREFIX}-copied`), 2000);
        }
      }).catch(error => {
        console.error('[LCG] Copy error:', error);
      });
    });
  }

  const cancelBtn = editContainer.querySelector(`.${EXTENSION_PREFIX}-cancel-btn`);
  if (cancelBtn) {
    cancelBtn.addEventListener('click', (e: Event): void => {
      e.preventDefault();
      e.stopPropagation();

      const newTextEl = document.createElement('p');
      newTextEl.className = `${EXTENSION_PREFIX}-comment-text`;
      newTextEl.textContent = currentText;
      editContainer.replaceWith(newTextEl);
    });
  }
}

/**
 * Displays an error message in the panel
 */
function displayError(message: string): void {
  if (!state.activePanel) {
    return;
  }

  const content = state.activePanel.querySelector(`.${EXTENSION_PREFIX}-panel-content`);
  if (!content) {
    return;
  }

  content.innerHTML = `
    <div class="${EXTENSION_PREFIX}-error">
      <p>${escapeHtml(message)}</p>
    </div>
  `;
}

/**
 * Displays generated comments in the panel
 */
function displayComments(comments: GeneratedComment[]): void {
  if (!state.activePanel) {
    return;
  }

  const content = state.activePanel.querySelector(`.${EXTENSION_PREFIX}-panel-content`);
  if (!content) {
    return;
  }

  const typeLabels = {
    short: chrome.i18n.getMessage('content_commentShort'),
    engaging: chrome.i18n.getMessage('content_commentEngaging'),
    expert: chrome.i18n.getMessage('content_commentExpert')
  };

  content.innerHTML = comments.map(comment => `
    <div class="${EXTENSION_PREFIX}-comment" data-comment-id="${comment.id}">
      <span class="${EXTENSION_PREFIX}-comment-type">${typeLabels[comment.type]}</span>
      <p class="${EXTENSION_PREFIX}-comment-text">${escapeHtml(comment.text)}</p>
      <div class="${EXTENSION_PREFIX}-comment-actions">
        <button class="${EXTENSION_PREFIX}-copy-btn" data-action="copy">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
            <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
          </svg>
          ${chrome.i18n.getMessage('common_copy')}
        </button>
        <button class="${EXTENSION_PREFIX}-edit-btn" data-action="edit">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
            <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
          </svg>
          ${chrome.i18n.getMessage('common_edit')}
        </button>
      </div>
    </div>
  `).join('');

  // Add event listeners
  content.querySelectorAll(`.${EXTENSION_PREFIX}-copy-btn`).forEach((btn): void => {
    btn.addEventListener('click', (e: Event): void => {
      void handleCopyClick(e);
    });
  });

  content.querySelectorAll(`.${EXTENSION_PREFIX}-edit-btn`).forEach((btn): void => {
    btn.addEventListener('click', (e: Event): void => {
      handleEditClick(e);
    });
  });
}

/**
 * Creates the results panel
 */
function createResultsPanel(): HTMLElement {
  const panel = document.createElement('div');
  panel.className = `${EXTENSION_PREFIX}-panel`;

  panel.innerHTML = `
    <div class="${EXTENSION_PREFIX}-panel-header">
      <h3>${chrome.i18n.getMessage('content_suggestionsTitle')}</h3>
      <button class="${EXTENSION_PREFIX}-close-btn" aria-label="${chrome.i18n.getMessage('common_close')}">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M18 6L6 18M6 6l12 12"></path>
        </svg>
      </button>
    </div>
    <div class="${EXTENSION_PREFIX}-panel-content">
      <div class="${EXTENSION_PREFIX}-loading">
        <div class="${EXTENSION_PREFIX}-spinner"></div>
        <p>${chrome.i18n.getMessage('content_loading')}</p>
      </div>
    </div>
    <div class="${EXTENSION_PREFIX}-panel-footer">
      <span class="${EXTENSION_PREFIX}-disclaimer">${chrome.i18n.getMessage('content_disclaimer')}</span>
    </div>
  `;

  // Event listener to close
  const closeBtn = panel.querySelector(`.${EXTENSION_PREFIX}-close-btn`);
  if (closeBtn) {
    closeBtn.addEventListener('click', closePanel);
  }

  return panel;
}

/**
 * Generates comments via API
 */
async function generateComments(post: LinkedInPost): Promise<void> {
  state.isLoading = true;

  try {
    // Load language before showing UI

    // Check that extension context is valid
    if (!isExtensionContextValid()) {
      displayError(chrome.i18n.getMessage('content_errorExtensionReloaded'));
      return;
    }

    // Send message to background script
    interface MessageResponse {
      comments?: GeneratedComment[];
      error?: string;
    }

    const response: unknown = await chrome.runtime.sendMessage({
      type: 'GENERATE_COMMENTS',
      payload: { post }
    });

    const typedResponse: MessageResponse | undefined = response as MessageResponse | undefined;

    // Check if response is valid (can be undefined if context is invalid)
    if (!typedResponse) {
      displayError(chrome.i18n.getMessage('content_errorExtensionReloaded'));
      return;
    }

    if (typedResponse.error) {
      displayError(typedResponse.error);
    } else if (typedResponse.comments) {
      displayComments(typedResponse.comments);
    }
  } catch (apiError: unknown) {
    console.error('[LCG] Error:', apiError);
    const errorMessage = apiError instanceof Error ? apiError.message : 'Connection error';

    // Load language for error messages

    // Handle "Extension context invalidated" error specifically
    if (errorMessage.includes('Extension context invalidated') ||
        errorMessage.includes('message port closed') ||
        errorMessage.includes('Could not establish connection')) {
      displayError(chrome.i18n.getMessage('content_errorExtensionReloaded'));
      // Clean state
      state.activePanel = null;
      state.currentPost = null;
    } else if (errorMessage.includes('API key') || errorMessage.includes('clé API')) {
      displayError(chrome.i18n.getMessage('content_errorApiKey'));
    } else if (errorMessage.includes('Model') || errorMessage.includes('model')) {
      displayError(chrome.i18n.getMessage('content_errorModel'));
    } else {
      // Fallback error message
      displayError(`${chrome.i18n.getMessage('content_error')}: ${errorMessage}`);
    }
  } finally {
    state.isLoading = false;
  }
}

/**
 * Handles click on Generate button
 */
async function handleGenerateClick(event: Event): Promise<void> {
  event.preventDefault();
  event.stopPropagation();

  try {
    // Load language before showing UI

    // Check that extension context is valid before continuing
    if (!isExtensionContextValid()) {
      console.error('[LCG] Extension context invalid');
      return;
    }

    // Try to get button from currentTarget, fallback to target
    let button = event.currentTarget as HTMLElement | null;
    if (!button) {
      button = event.target as HTMLElement | null;
      // If target is not the button, try to find the button in the path
      if (button && !button.classList.contains(`${EXTENSION_PREFIX}-generate-btn`)) {
        button = button.closest(`.${EXTENSION_PREFIX}-generate-btn`);
      }
    }

    // Safety check: ensure button exists and is in the DOM
    if (!button || !document.contains(button)) {
      console.error('[LCG] Button is null or not in DOM');
      return;
    }

    const postElement = findClosestPost(button);

    if (!postElement) {
      console.error('[LCG] Post element not found');
      return;
    }

    if (!isValidPost(postElement)) {
      console.error('[LCG] Post is not valid');
      return;
    }

    // Extract post
    const post = extractLinkedInPost(postElement);
    state.currentPost = post;

    // Close any existing panel
    closePanel();

    // Create and display panel
    const panel = createResultsPanel();
    state.activePanel = panel;

    // Insert panel in button container for better positioning
    const container = button.closest(`.${EXTENSION_PREFIX}-button-container`);
    if (container) {
      const containerEl = container as HTMLElement;
      containerEl.style.position = 'relative';
      containerEl.style.zIndex = '2147483647';
      containerEl.appendChild(panel);
    } else {
      // If no container, append to body to ensure it's on top
      document.body.appendChild(panel);
      // Position it relative to the button
      const rect = button.getBoundingClientRect();
      panel.style.position = 'fixed';
      panel.style.top = `${rect.bottom + window.scrollY + 12}px`;
      panel.style.left = `${rect.left + window.scrollX}px`;
      panel.style.maxWidth = '512px';
    }

    // Generate comments
    await generateComments(post);
  } catch (generateError: unknown) {
    console.error('[LCG] Error in handleGenerateClick:', generateError);
    const errorStack = generateError instanceof Error ? generateError.stack : 'No stack';
    console.error('[LCG] Error stack:', errorStack);
    // Show error to user
    if (state.activePanel) {
      const errorMessage = generateError instanceof Error ? generateError.message : 'An error occurred';
      displayError(errorMessage);
    }
  }
}

/**
 * Creates the "Generate comments" button
 */
function createGenerateButton(): HTMLElement {
  const button = document.createElement('button');
  button.className = `${EXTENSION_PREFIX}-generate-btn`;
  button.innerHTML = `
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
      <path d="M12 7v6M9 10h6"></path>
    </svg>
    <span>${chrome.i18n.getMessage('content_generateButton')}</span>
  `;
  button.setAttribute('data-lcg-button', 'true');

  button.addEventListener('click', (e: Event): void => {
    void handleGenerateClick(e);
  });

  return button;
}

/**
 * Injects the button into a post
 */
function injectButtonInPost(postElement: Element): void {
  // Check if button already exists
  if (postElement.querySelector(`[data-${EXTENSION_PREFIX}-button]`)) {
    return;
  }

  // Find social actions area (likes, comments, etc.)
  const actionsBar = postElement.querySelector('.social-details-social-counts') ??
                     postElement.querySelector('.feed-shared-social-action-bar') ??
                     postElement.querySelector('.social-details-social-activity');

  if (actionsBar) {
    const button = createGenerateButton();
    const container = document.createElement('div');
    container.className = `${EXTENSION_PREFIX}-button-container`;
    container.appendChild(button);

    // Insert after actions bar
    actionsBar.parentElement?.insertBefore(container, actionsBar.nextSibling);
  }
}

/**
 * Observes new posts added dynamically
 */
function observeFeed(): void {
  const observer = new MutationObserver(mutations => {
    mutations.forEach(mutation => {
      mutation.addedNodes.forEach(node => {
        if (node instanceof Element) {
          // Check if it's a post
          if (node.matches('[data-urn^="urn:li:activity"]')) {
            injectButtonInPost(node);
          }
          // Check child posts
          node.querySelectorAll('[data-urn^="urn:li:activity"]').forEach(post => {
            injectButtonInPost(post);
          });
        }
      });
    });
  });

  observer.observe(document.body, {
    childList: true,
    subtree: true
  });
}

/**
 * Initializes the content script
 */
function init(): void {
  // Check that extension context is valid
  if (!isExtensionContextValid()) {
    return;
  }

  // Load language

  // Inject into existing posts
  const posts = findAllVisiblePosts();
  posts.forEach(post => injectButtonInPost(post));

  // Observe new posts
  observeFeed();

  // Close panel if clicking elsewhere
  document.addEventListener('click', event => {
    const target = event.target as HTMLElement;
    if (state.activePanel &&
        !state.activePanel.contains(target) &&
        !target.closest(`.${EXTENSION_PREFIX}-generate-btn`)) {
      closePanel();
    }
  });
}

// Wait for DOM to be ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    void init();
  });
} else {
  void init();
}

// Reinitialize on SPA navigation
let lastUrl = location.href;
new MutationObserver(() => {
  const url = location.href;
  if (url !== lastUrl) {
    lastUrl = url;
    setTimeout(() => {
      void init();
    }, 1000); // Wait for content to load
  }
}).observe(document, { subtree: true, childList: true });
