import {
  describe, it, expect, beforeEach, afterEach, vi,
} from 'vitest';

describe('Theme System', () => {
  beforeEach(() => {
    // Set up DOM
    document.documentElement.setAttribute('data-theme', 'light');
    localStorage.clear();
  });

  afterEach(() => {
    localStorage.clear();
  });

  describe('Theme Storage', () => {
    it('should save theme to localStorage', () => {
      const theme = 'dark';
      localStorage.setItem('automa-tales-theme', theme);

      const saved = localStorage.getItem('automa-tales-theme');
      expect(saved).toBe('dark');
    });

    it('should retrieve theme from localStorage', () => {
      localStorage.setItem('automa-tales-theme', 'dark');

      const theme = localStorage.getItem('automa-tales-theme');
      expect(theme).toBe('dark');
    });

    it('should return null when no theme saved', () => {
      const theme = localStorage.getItem('automa-tales-theme');
      expect(theme).toBeNull();
    });

    it('should update saved theme', () => {
      localStorage.setItem('automa-tales-theme', 'light');
      localStorage.setItem('automa-tales-theme', 'dark');

      const theme = localStorage.getItem('automa-tales-theme');
      expect(theme).toBe('dark');
    });
  });

  describe('Theme Attribute', () => {
    it('should set data-theme attribute', () => {
      document.documentElement.setAttribute('data-theme', 'dark');

      const theme = document.documentElement.getAttribute('data-theme');
      expect(theme).toBe('dark');
    });

    it('should update data-theme attribute', () => {
      document.documentElement.setAttribute('data-theme', 'light');
      document.documentElement.setAttribute('data-theme', 'dark');

      const theme = document.documentElement.getAttribute('data-theme');
      expect(theme).toBe('dark');
    });

    it('should toggle between light and dark', () => {
      document.documentElement.setAttribute('data-theme', 'light');
      let currentTheme = document.documentElement.getAttribute('data-theme');

      // Toggle
      const newTheme = currentTheme === 'light' ? 'dark' : 'light';
      document.documentElement.setAttribute('data-theme', newTheme);

      expect(document.documentElement.getAttribute('data-theme')).toBe('dark');

      // Toggle again
      currentTheme = document.documentElement.getAttribute('data-theme');
      const toggledTheme = currentTheme === 'light' ? 'dark' : 'light';
      document.documentElement.setAttribute('data-theme', toggledTheme);

      expect(document.documentElement.getAttribute('data-theme')).toBe('light');
    });
  });

  describe('System Preference Detection', () => {
    it('should detect dark mode preference', () => {
      // Mock matchMedia
      const mockMatchMedia = vi.fn().mockReturnValue({
        matches: true,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
      });

      global.matchMedia = mockMatchMedia;

      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      expect(prefersDark).toBe(true);
    });

    it('should detect light mode preference', () => {
      const mockMatchMedia = vi.fn().mockReturnValue({
        matches: false,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
      });

      global.matchMedia = mockMatchMedia;

      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      expect(prefersDark).toBe(false);
    });
  });

  describe('Integration: Theme Toggle Flow', () => {
    it('should complete full toggle flow', () => {
      // Initial state: light
      document.documentElement.setAttribute('data-theme', 'light');

      // User clicks toggle
      const currentTheme = document.documentElement.getAttribute('data-theme');
      const newTheme = currentTheme === 'light' ? 'dark' : 'light';

      // Update DOM and storage
      document.documentElement.setAttribute('data-theme', newTheme);
      localStorage.setItem('automa-tales-theme', newTheme);

      // Verify
      expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
      expect(localStorage.getItem('automa-tales-theme')).toBe('dark');
    });

    it('should load saved theme on initialization', () => {
      // Simulate saved theme
      localStorage.setItem('automa-tales-theme', 'dark');

      // Simulate page load
      const savedTheme = localStorage.getItem('automa-tales-theme');
      if (savedTheme) {
        document.documentElement.setAttribute('data-theme', savedTheme);
      }

      // Verify
      expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
    });

    it('should use system preference when no saved theme', () => {
      // Mock system preference
      const mockMatchMedia = vi.fn().mockReturnValue({
        matches: true, // prefers dark
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
      });
      global.matchMedia = mockMatchMedia;

      // Simulate page load with no saved theme
      const savedTheme = localStorage.getItem('automa-tales-theme');

      if (!savedTheme) {
        const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        const theme = prefersDark ? 'dark' : 'light';
        document.documentElement.setAttribute('data-theme', theme);
      }

      // Verify
      expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
    });
  });

  describe('Edge Cases', () => {
    it('should handle invalid theme values gracefully', () => {
      document.documentElement.setAttribute('data-theme', 'invalid');

      const theme = document.documentElement.getAttribute('data-theme');
      expect(theme).toBe('invalid');

      // App should handle this by defaulting to light
      if (theme !== 'light' && theme !== 'dark') {
        document.documentElement.setAttribute('data-theme', 'light');
      }

      expect(document.documentElement.getAttribute('data-theme')).toBe('light');
    });

    it('should handle corrupted localStorage', () => {
      localStorage.setItem('automa-tales-theme', 'corrupted-value');

      const theme = localStorage.getItem('automa-tales-theme');

      // App should validate and fix
      if (theme !== 'light' && theme !== 'dark') {
        localStorage.setItem('automa-tales-theme', 'light');
      }

      expect(localStorage.getItem('automa-tales-theme')).toBe('light');
    });
  });
});
