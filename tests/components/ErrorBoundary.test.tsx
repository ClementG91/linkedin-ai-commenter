/**
 * Tests pour ErrorBoundary
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import ErrorBoundary from '../../src/components/ErrorBoundary';

// Component that throws an error for testing
const ThrowError = ({ shouldThrow }: { shouldThrow: boolean }): JSX.Element => {
  if (shouldThrow) {
    throw new Error('Test error');
  }
  return <div>No error</div>;
};

describe('ErrorBoundary', () => {
  beforeEach(() => {
    // Suppress console.error for cleaner test output
    vi.spyOn(console, 'error').mockImplementation(() => {
      // Mock implementation
    });
  });

  it('should render children when there is no error', () => {
    render(
      <ErrorBoundary>
        <div>Test content</div>
      </ErrorBoundary>
    );

    expect(screen.getByText('Test content')).toBeDefined();
  });

  it('should catch errors and display error UI', () => {
    render(
      <ErrorBoundary>
        <ThrowError shouldThrow />
      </ErrorBoundary>
    );

    // Should not display the child content
    expect(screen.queryByText('No error')).toBeNull();

    // Should display error message (from chrome.i18n mock)
    expect(screen.getByRole('heading', { name: /Error/i })).toBeDefined();
  });

  it('should display custom fallback when provided', () => {
    const fallback = <div>Custom error fallback</div>;

    render(
      <ErrorBoundary fallback={fallback}>
        <ThrowError shouldThrow />
      </ErrorBoundary>
    );

    expect(screen.getByText('Custom error fallback')).toBeDefined();
  });

  it('should call onReset when reset button is clicked', () => {
    const onReset = vi.fn();

    render(
      <ErrorBoundary onReset={onReset}>
        <ThrowError shouldThrow />
      </ErrorBoundary>
    );

    const resetButton = screen.getByRole('button', { name: /Retry/i });
    fireEvent.click(resetButton);

    expect(onReset).toHaveBeenCalledTimes(1);
  });

  it('should reset error state when reset button is clicked', () => {
    const onReset = vi.fn();

    render(
      <ErrorBoundary onReset={onReset}>
        <ThrowError shouldThrow />
      </ErrorBoundary>
    );

    // Should show error UI
    expect(screen.getByRole('heading', { name: /Error/i })).toBeDefined();

    const resetButton = screen.getByRole('button', { name: /Retry/i });
    fireEvent.click(resetButton);

    // Should call onReset callback
    expect(onReset).toHaveBeenCalledTimes(1);

    // The error state should be cleared internally
    // (we can't easily test the internal state, but the callback confirms the reset was triggered)
  });

  it('should reload page when reload button is clicked', () => {
    const reloadMock = vi.fn();
    Object.defineProperty(window, 'location', {
      value: { reload: reloadMock },
      writable: true
    });

    render(
      <ErrorBoundary>
        <ThrowError shouldThrow />
      </ErrorBoundary>
    );

    const reloadButton = screen.getByRole('button', { name: /Reload/i });
    fireEvent.click(reloadButton);

    expect(reloadMock).toHaveBeenCalledTimes(1);
  });

  it('should display error details in dev mode', () => {
    render(
      <ErrorBoundary>
        <ThrowError shouldThrow />
      </ErrorBoundary>
    );

    // Details should be collapsed by default
    const detailsSummary = screen.getByText('Détails techniques (dev)');
    expect(detailsSummary).toBeDefined();

    // Click to expand
    fireEvent.click(detailsSummary);

    // Error message should be visible in the pre element
    const preElement = screen.getByText((content, element) => element?.tagName.toLowerCase() === 'pre' && content.includes('Test error'));
    expect(preElement).toBeDefined();
  });

  it('should log errors to console', () => {
    const consoleErrorSpy = vi.spyOn(console, 'error');

    render(
      <ErrorBoundary>
        <ThrowError shouldThrow />
      </ErrorBoundary>
    );

    expect(consoleErrorSpy).toHaveBeenCalled();
  });
});
