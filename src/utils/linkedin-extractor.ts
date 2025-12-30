import { LinkedInPost } from '../types';

// LinkedIn DOM selectors (may change, needs maintenance)
const SELECTORS = {
  // Main post container in feed
  POST_CONTAINER: '[data-urn^="urn:li:activity"]',
  POST_CONTAINER_ALT: '.feed-shared-update-v2',

  // Post text content
  POST_TEXT: '.feed-shared-update-v2__description, .feed-shared-text, .break-words',
  POST_TEXT_SPAN: '.feed-shared-text__text-view span[dir="ltr"]',

  // Author
  AUTHOR_NAME: '.feed-shared-actor__name, .update-components-actor__name',
  AUTHOR_TITLE: '.feed-shared-actor__description, .update-components-actor__description'
};

/**
 * Finds the closest LinkedIn post to an element
 */
export function findClosestPost(element: Element | null): Element | null {
  // Safety check: ensure element exists
  if (!element) {
    return null;
  }

  // Search for parent post container
  const postContainer = element.closest(SELECTORS.POST_CONTAINER) ?? element.closest(SELECTORS.POST_CONTAINER_ALT);

  return postContainer;
}

/**
 * Extracts text content from a post
 */
export function extractPostContent(postElement: Element): string {
  // Try main selector first
  const textElement = postElement.querySelector(SELECTORS.POST_TEXT_SPAN) ?? postElement.querySelector(SELECTORS.POST_TEXT);

  if (!textElement) {
    // Search in all spans with text
    const spans = postElement.querySelectorAll('.break-words span');
    const texts: string[] = [];
    spans.forEach(span => {
      const text = span.textContent?.trim();
      if (text && text.length > 20) {
        texts.push(text);
      }
    });
    return texts.join('\n').trim();
  }

  return textElement.textContent?.trim() || '';
}

/**
 * Extracts author information
 */
export function extractAuthorInfo(postElement: Element): { name: string; title: string } {
  const nameElement = postElement.querySelector(SELECTORS.AUTHOR_NAME);
  const titleElement = postElement.querySelector(SELECTORS.AUTHOR_TITLE);

  return {
    name: nameElement?.textContent?.trim() ?? '',
    title: titleElement?.textContent?.trim() ?? ''
  };
}

/**
 * Determines post type based on content
 */
export function detectPostType(content: string): LinkedInPost['postType'] {
  const lowerContent = content.toLowerCase();

  // Question
  if (content.includes('?') && (
    lowerContent.includes('comment') ||
    lowerContent.includes('pourquoi') ||
    lowerContent.includes('quoi') ||
    lowerContent.includes('quel')
  )) {
    return 'question';
  }

  // Announcement
  if (
    lowerContent.includes('annonce') ||
    lowerContent.includes('lancement') ||
    lowerContent.includes('nouveau') ||
    lowerContent.includes('rejoins') ||
    lowerContent.includes('recrute')
  ) {
    return 'announcement';
  }

  // Debate
  if (
    lowerContent.includes('débat') ||
    lowerContent.includes('avis') ||
    lowerContent.includes('controvers') ||
    lowerContent.includes('unpopular')
  ) {
    return 'debate';
  }

  // Advice
  if (
    lowerContent.includes('conseil') ||
    lowerContent.includes('astuce') ||
    lowerContent.includes('tip') ||
    lowerContent.includes('erreur') ||
    lowerContent.includes('apprendre')
  ) {
    return 'advice';
  }

  // Story (personal story)
  if (
    lowerContent.includes('il y a') ||
    lowerContent.includes("j'ai") ||
    lowerContent.includes('mon histoire') ||
    lowerContent.includes('témoignage')
  ) {
    return 'story';
  }

  return 'other';
}

/**
 * Extracts unique post ID from URN
 */
export function extractPostId(postElement: Element): string | undefined {
  const urn = postElement.getAttribute('data-urn');
  if (urn) {
    const match = urn.match(/urn:li:activity:(\d+)/);
    return match?.[1];
  }
  return undefined;
}

/**
 * Complete extraction of a LinkedIn post
 */
export function extractLinkedInPost(postElement: Element): LinkedInPost {
  const content = extractPostContent(postElement);
  const { name, title } = extractAuthorInfo(postElement);
  const postType = detectPostType(content);
  const postId = extractPostId(postElement);

  return {
    content,
    author: name,
    authorTitle: title,
    postType,
    postId
  };
}

/**
 * Checks if an element is a valid post with content
 */
export function isValidPost(postElement: Element | null): boolean {
  if (!postElement) {
    return false;
  }

  const content = extractPostContent(postElement);
  return content.length > 20; // At least 20 characters
}

/**
 * Finds all visible posts on the page
 */
export function findAllVisiblePosts(): Element[] {
  const posts: Element[] = [];

  document.querySelectorAll(SELECTORS.POST_CONTAINER).forEach(post => {
    if (isValidPost(post)) {
      posts.push(post);
    }
  });

  return posts;
}
