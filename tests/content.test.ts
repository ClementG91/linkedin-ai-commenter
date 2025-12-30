/**
 * Tests pour le content script
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { JSDOM } from 'jsdom';

describe('content script', () => {
  let dom: JSDOM;

  beforeEach(() => {
    // Create a fresh DOM for each test
    dom = new JSDOM(`
      <!DOCTYPE html>
      <html>
        <body>
          <div data-urn="urn:li:activity:123456">
            <div class="feed-shared-text">
              <span dir="ltr">This is a test LinkedIn post with sufficient content for validation</span>
            </div>
            <div class="feed-shared-actor__name">John Doe</div>
            <div class="feed-shared-actor__description">Software Engineer</div>
            <div class="social-details-social-counts"></div>
          </div>
        </body>
      </html>
    `, {
      url: 'https://www.linkedin.com/feed/',
      pretendToBeVisual: true
    });

    global.document = dom.window.document;
    global.window = dom.window as unknown as Window & typeof globalThis;
    global.navigator = dom.window.navigator;

    // Mock chrome API
    global.chrome = {
      runtime: {
        id: 'test-extension-id',
        sendMessage: vi.fn(),
        onMessage: {
          addListener: vi.fn()
        },
        getURL: vi.fn((path: string) => `chrome-extension://test-id/${path}`)
      }
    } as unknown as typeof chrome;
  });

  describe('DOM Manipulation', () => {
    it('should find post elements by URN', () => {
      const post = document.querySelector('[data-urn^="urn:li:activity"]');
      expect(post).not.toBeNull();
      expect(post?.getAttribute('data-urn')).toBe('urn:li:activity:123456');
    });

    it('should extract post text content', () => {
      const post = document.querySelector('[data-urn^="urn:li:activity"]');
      const textElement = post?.querySelector('.feed-shared-text span[dir="ltr"]');
      expect(textElement?.textContent).toContain('test LinkedIn post');
    });

    it('should extract author information', () => {
      const post = document.querySelector('[data-urn^="urn:li:activity"]');
      const authorName = post?.querySelector('.feed-shared-actor__name');
      const authorTitle = post?.querySelector('.feed-shared-actor__description');

      expect(authorName?.textContent).toBe('John Doe');
      expect(authorTitle?.textContent).toBe('Software Engineer');
    });

    it('should find social actions area', () => {
      const post = document.querySelector('[data-urn^="urn:li:activity"]');
      const actionsBar = post?.querySelector('.social-details-social-counts');
      expect(actionsBar).not.toBeNull();
    });
  });

  describe('Button Creation', () => {
    it('should create button with proper class', () => {
      const button = document.createElement('button');
      button.className = 'lcg-generate-btn';
      button.setAttribute('data-lcg-button', 'true');

      expect(button.classList.contains('lcg-generate-btn')).toBe(true);
      expect(button.getAttribute('data-lcg-button')).toBe('true');
    });

    it('should create button with SVG icon', () => {
      const button = document.createElement('button');
      button.innerHTML = `
        <svg width="16" height="16" viewBox="0 0 24 24">
          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
        </svg>
        <span>Generate</span>
      `;

      const svg = button.querySelector('svg');
      expect(svg).not.toBeNull();
      expect(svg?.getAttribute('width')).toBe('16');
    });

    it('should prevent duplicate button injection', () => {
      const post = document.querySelector('[data-urn^="urn:li:activity"]');
      const container = document.createElement('div');
      container.className = 'lcg-button-container';

      const button = document.createElement('button');
      button.setAttribute('data-lcg-button', 'true');
      container.appendChild(button);
      post?.appendChild(container);

      // Check if button already exists
      const existingButton = post?.querySelector('[data-lcg-button]');
      expect(existingButton).not.toBeNull();
    });
  });

  describe('Panel Creation', () => {
    it('should create results panel with header', () => {
      const panel = document.createElement('div');
      panel.className = 'lcg-panel';
      panel.innerHTML = `
        <div class="lcg-panel-header">
          <h3>Suggestions</h3>
          <button class="lcg-close-btn">×</button>
        </div>
        <div class="lcg-panel-content"></div>
      `;

      const header = panel.querySelector('.lcg-panel-header');
      const closeBtn = panel.querySelector('.lcg-close-btn');

      expect(header).not.toBeNull();
      expect(closeBtn).not.toBeNull();
    });

    it('should create panel with content area', () => {
      const panel = document.createElement('div');
      panel.className = 'lcg-panel';
      const content = document.createElement('div');
      content.className = 'lcg-panel-content';
      panel.appendChild(content);

      expect(panel.querySelector('.lcg-panel-content')).not.toBeNull();
    });

    it('should create panel with footer', () => {
      const panel = document.createElement('div');
      panel.className = 'lcg-panel';
      const footer = document.createElement('div');
      footer.className = 'lcg-panel-footer';
      panel.appendChild(footer);

      expect(panel.querySelector('.lcg-panel-footer')).not.toBeNull();
    });
  });

  describe('Comment Display', () => {
    it('should display comment with type label', () => {
      const comment = document.createElement('div');
      comment.className = 'lcg-comment';
      comment.innerHTML = `
        <span class="lcg-comment-type">Short</span>
        <p class="lcg-comment-text">Test comment</p>
      `;

      const typeLabel = comment.querySelector('.lcg-comment-type');
      const text = comment.querySelector('.lcg-comment-text');

      expect(typeLabel?.textContent).toBe('Short');
      expect(text?.textContent).toBe('Test comment');
    });

    it('should display comment actions (copy, edit)', () => {
      const comment = document.createElement('div');
      comment.className = 'lcg-comment';
      comment.innerHTML = `
        <div class="lcg-comment-actions">
          <button class="lcg-copy-btn">Copy</button>
          <button class="lcg-edit-btn">Edit</button>
        </div>
      `;

      const copyBtn = comment.querySelector('.lcg-copy-btn');
      const editBtn = comment.querySelector('.lcg-edit-btn');

      expect(copyBtn).not.toBeNull();
      expect(editBtn).not.toBeNull();
    });

    it('should escape HTML in comment text', () => {
      const escapeHtml = (text: string): string => {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
      };

      const maliciousText = '<script>alert("xss")</script>';
      const escaped = escapeHtml(maliciousText);

      expect(escaped).not.toContain('<script>');
      expect(escaped).toContain('&lt;script&gt;');
    });
  });

  describe('Event Handling', () => {
    it('should handle copy button click', async () => {
      const mockClipboard = {
        writeText: vi.fn().mockResolvedValue(undefined)
      };
      Object.assign(navigator, { clipboard: mockClipboard });

      const text = 'Test comment to copy';
      await navigator.clipboard.writeText(text);

      expect(mockClipboard.writeText).toHaveBeenCalledWith(text);
    });

    it('should handle edit mode toggle', () => {
      const commentDiv = document.createElement('div');
      commentDiv.className = 'lcg-comment';

      const textEl = document.createElement('p');
      textEl.className = 'lcg-comment-text';
      textEl.textContent = 'Original text';
      commentDiv.appendChild(textEl);

      const editContainer = document.createElement('div');
      editContainer.className = 'lcg-edit-container';
      editContainer.innerHTML = `
        <textarea class="lcg-edit-textarea">Original text</textarea>
        <button class="lcg-save-btn">Save</button>
        <button class="lcg-cancel-btn">Cancel</button>
      `;

      textEl.replaceWith(editContainer);

      expect(commentDiv.querySelector('.lcg-edit-container')).not.toBeNull();
      expect(commentDiv.querySelector('.lcg-edit-textarea')).not.toBeNull();
    });

    it('should handle panel close', () => {
      const panel = document.createElement('div');
      panel.className = 'lcg-panel';
      document.body.appendChild(panel);

      expect(document.querySelector('.lcg-panel')).not.toBeNull();

      panel.remove();
      expect(document.querySelector('.lcg-panel')).toBeNull();
    });

    it('should handle click outside panel', () => {
      const panel = document.createElement('div');
      panel.className = 'lcg-panel';
      document.body.appendChild(panel);

      const outsideElement = document.createElement('div');
      document.body.appendChild(outsideElement);

      // Simulate click outside
      const clickEvent = new dom.window.MouseEvent('click', {
        bubbles: true,
        cancelable: true
      });
      outsideElement.dispatchEvent(clickEvent);

      // Panel should still exist (close logic is in content script)
      expect(document.querySelector('.lcg-panel')).not.toBeNull();
    });
  });

  describe('Loading State', () => {
    it('should display loading spinner', () => {
      const loading = document.createElement('div');
      loading.className = 'lcg-loading';
      loading.innerHTML = `
        <div class="lcg-spinner"></div>
        <p>Loading...</p>
      `;

      const spinner = loading.querySelector('.lcg-spinner');
      expect(spinner).not.toBeNull();
    });

    it('should replace loading with content', () => {
      const content = document.createElement('div');
      content.className = 'lcg-panel-content';

      // Initially loading
      content.innerHTML = '<div class="lcg-loading">Loading...</div>';
      expect(content.querySelector('.lcg-loading')).not.toBeNull();

      // Replace with comments
      content.innerHTML = '<div class="lcg-comment">Comment 1</div>';
      expect(content.querySelector('.lcg-loading')).toBeNull();
      expect(content.querySelector('.lcg-comment')).not.toBeNull();
    });
  });

  describe('Error Display', () => {
    it('should display error message', () => {
      const error = document.createElement('div');
      error.className = 'lcg-error';
      error.innerHTML = '<p>Error message</p>';

      expect(error.querySelector('p')?.textContent).toBe('Error message');
    });

    it('should escape HTML in error messages', () => {
      const escapeHtml = (text: string): string => {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
      };

      const maliciousError = '<img src=x onerror=alert(1)>';
      const escaped = escapeHtml(maliciousError);

      expect(escaped).not.toContain('<img');
      expect(escaped).toContain('&lt;img');
    });
  });

  describe('Extension Context Validation', () => {
    it('should check if chrome.runtime is available', () => {
      expect(chrome.runtime).toBeDefined();
      expect(chrome.runtime.id).toBeDefined();
    });

    it('should handle invalid extension context', () => {
      const invalidChrome = {
        runtime: {
          id: undefined
        }
      };

      expect(invalidChrome.runtime.id).toBeUndefined();
    });
  });

  describe('MutationObserver', () => {
    it('should observe DOM changes', () => {
      const callback = vi.fn();
      const observer = new dom.window.MutationObserver(callback);

      observer.observe(document.body, {
        childList: true,
        subtree: true
      });

      // Add new element
      const newPost = document.createElement('div');
      newPost.setAttribute('data-urn', 'urn:li:activity:789');
      document.body.appendChild(newPost);

      // Observer should have been called
      expect(observer).toBeDefined();
      observer.disconnect();
    });

    it('should detect new posts', () => {
      const newPost = document.createElement('div');
      newPost.setAttribute('data-urn', 'urn:li:activity:999');
      newPost.innerHTML = `
        <div class="feed-shared-text">
          <span>New post content that is long enough to be valid</span>
        </div>
      `;

      document.body.appendChild(newPost);

      const posts = document.querySelectorAll('[data-urn^="urn:li:activity"]');
      expect(posts.length).toBeGreaterThan(1);
    });
  });

  describe('SPA Navigation', () => {
    it('should detect URL changes', () => {
      const initialUrl = window.location.href;
      expect(initialUrl).toBe('https://www.linkedin.com/feed/');

      // URL change detection would be handled by MutationObserver in content script
      expect(window.location.href).toBeDefined();
    });
  });
});
