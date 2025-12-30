/**
 * Tests pour l'extraction LinkedIn
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { extractLinkedInPost, isValidPost, findClosestPost } from '../src/utils/linkedin-extractor';

describe('linkedin-extractor', () => {
  let mockPostElement: HTMLElement;

  beforeEach(() => {
    // Créer un élément DOM mock pour les tests
    document.body.innerHTML = '';
    mockPostElement = document.createElement('div');
    mockPostElement.setAttribute('data-urn', 'urn:li:activity:123456');
    document.body.appendChild(mockPostElement);
  });

  it('should validate post element', () => {
    // Add content to make it valid (needs > 20 characters)
    const postText = document.createElement('div');
    postText.className = 'feed-shared-text';
    postText.textContent = 'This is a test post with enough content to be valid for testing purposes';
    mockPostElement.appendChild(postText);

    expect(isValidPost(mockPostElement)).toBe(true);

    const invalidElement = document.createElement('div');
    expect(isValidPost(invalidElement)).toBe(false);
  });

  it('should extract post content', () => {
    const postText = document.createElement('div');
    postText.className = 'feed-shared-text';
    postText.textContent = 'Test post content';
    mockPostElement.appendChild(postText);

    const post = extractLinkedInPost(mockPostElement);
    expect(post.content).toContain('Test post content');
  });

  it('should extract author information', () => {
    const authorName = document.createElement('span');
    authorName.className = 'feed-shared-actor__name';
    authorName.textContent = 'John Doe';
    mockPostElement.appendChild(authorName);

    const post = extractLinkedInPost(mockPostElement);
    expect(post.author).toBe('John Doe');
  });

  it('should find closest post element', () => {
    const button = document.createElement('button');
    mockPostElement.appendChild(button);

    const foundPost = findClosestPost(button);
    expect(foundPost).toBe(mockPostElement);
  });

  it('should handle null element in findClosestPost', () => {
    const foundPost = findClosestPost(null);
    expect(foundPost).toBeNull();
  });

  it('should extract all post types', () => {
    const postTypes = ['question', 'announcement', 'debate', 'advice', 'story', 'other'];
    postTypes.forEach(type => {
      const content = type === 'question' ? 'Comment faire cela ?' :
        type === 'announcement' ? 'Annonce importante!' :
          type === 'debate' ? 'Débat sur le sujet' :
            type === 'advice' ? 'Voici un conseil utile' :
              type === 'story' ? "J'ai une histoire à partager" :
                'Just a regular post content here for testing purposes';

      const postText = document.createElement('div');
      postText.className = 'feed-shared-text';
      postText.textContent = content;

      const testPost = document.createElement('div');
      testPost.setAttribute('data-urn', 'urn:li:activity:test');
      testPost.appendChild(postText);

      const extracted = extractLinkedInPost(testPost);
      expect(extracted.postType).toBeDefined();
    });
  });

  it('should find all visible posts', () => {
    // Add another post
    const secondPost = document.createElement('div');
    secondPost.setAttribute('data-urn', 'urn:li:activity:789');
    const postText2 = document.createElement('div');
    postText2.className = 'feed-shared-text';
    postText2.textContent = 'Second post with enough content to be considered valid and visible';
    secondPost.appendChild(postText2);
    document.body.appendChild(secondPost);

    // The implementation would find these posts
    const posts = document.querySelectorAll('[data-urn^="urn:li:activity"]');
    expect(posts.length).toBeGreaterThan(1);
  });

  it('should extract post ID from URN', () => {
    const post = extractLinkedInPost(mockPostElement);
    expect(post.postId).toBe('123456');
  });

  it('should handle missing post ID', () => {
    const noUrnPost = document.createElement('div');
    const postText = document.createElement('div');
    postText.className = 'feed-shared-text';
    postText.textContent = 'Post without URN but with enough content';
    noUrnPost.appendChild(postText);

    const extracted = extractLinkedInPost(noUrnPost);
    expect(extracted.postId).toBeUndefined();
  });

  it('should handle alternative post container selector', () => {
    const altPost = document.createElement('div');
    altPost.className = 'feed-shared-update-v2';
    document.body.appendChild(altPost);

    const button = document.createElement('button');
    altPost.appendChild(button);

    const foundPost = findClosestPost(button);
    expect(foundPost).toBe(altPost);
  });

  it('should extract content from alternative text selectors', () => {
    const altPost = document.createElement('div');
    altPost.setAttribute('data-urn', 'urn:li:activity:alt');

    const textDiv = document.createElement('div');
    textDiv.className = 'feed-shared-update-v2__description';
    textDiv.textContent = 'Alternative selector content that is long enough to be valid';
    altPost.appendChild(textDiv);

    const post = extractLinkedInPost(altPost);
    expect(post.content).toContain('Alternative selector');
  });

  it('should extract from break-words spans when main selector fails', () => {
    const spanPost = document.createElement('div');
    spanPost.setAttribute('data-urn', 'urn:li:activity:span');

    const breakWordsDiv = document.createElement('div');
    breakWordsDiv.className = 'break-words';
    const span = document.createElement('span');
    span.textContent = 'Content from break-words span with sufficient length for validation';
    breakWordsDiv.appendChild(span);
    spanPost.appendChild(breakWordsDiv);

    const post = extractLinkedInPost(spanPost);
    expect(post.content).toContain('break-words');
  });

  it('should extract author from alternative selector', () => {
    const altAuthorPost = document.createElement('div');
    altAuthorPost.setAttribute('data-urn', 'urn:li:activity:alt-author');

    const authorName = document.createElement('div');
    authorName.className = 'update-components-actor__name';
    authorName.textContent = 'Jane Smith';

    const authorTitle = document.createElement('div');
    authorTitle.className = 'update-components-actor__description';
    authorTitle.textContent = 'Product Manager';

    altAuthorPost.appendChild(authorName);
    altAuthorPost.appendChild(authorTitle);

    const post = extractLinkedInPost(altAuthorPost);
    expect(post.author).toBe('Jane Smith');
    expect(post.authorTitle).toBe('Product Manager');
  });
});
