import {
  describe, it, expect, beforeEach, vi,
} from 'vitest';
import StoryRenderer from '../../js/story-renderer.js';

describe('StoryRenderer', () => {
  let renderer;
  let container;

  beforeEach(() => {
    // Create a container element
    document.body.innerHTML = '<div id="test-container"></div>';
    container = document.querySelector('#test-container');
    renderer = new StoryRenderer('#test-container');
  });

  describe('Initialization', () => {
    it('should find container element', () => {
      expect(renderer.container).toBe(container);
    });

    it('should throw error if container not found', () => {
      expect(() => {
        // eslint-disable-next-line no-new
        new StoryRenderer('#non-existent');
      }).toThrow('Container not found: #non-existent');
    });

    it('should initialize with default transition duration', () => {
      expect(renderer.transitionDuration).toBe(300);
    });

    it('should initialize empty listeners object', () => {
      expect(renderer.listeners).toEqual({});
    });
  });

  describe('render()', () => {
    const testNode = {
      id: 'test',
      text: 'Test story text',
      image: 'test.svg',
      choices: [
        { text: 'Choice 1', nextNode: 'next1' },
        { text: 'Choice 2', nextNode: 'next2' },
      ],
    };

    it('should render story node', () => {
      renderer.render(testNode);

      expect(container.innerHTML).toContain('Test story text');
      expect(container.innerHTML).toContain('Choice 1');
      expect(container.innerHTML).toContain('Choice 2');
    });

    it('should not render when node is null', () => {
      const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

      renderer.render(null);

      expect(consoleSpy).toHaveBeenCalledWith('Cannot render null node');
      consoleSpy.mockRestore();
    });

    it('should render image with correct path', () => {
      renderer.render(testNode);

      const img = container.querySelector('.story-image');
      expect(img).toBeTruthy();
      expect(img.src).toContain('assets/images/test.svg');
    });

    it('should render text with HTML escaping', () => {
      const nodeWithHTML = {
        ...testNode,
        text: '<script>alert("xss")</script>',
      };

      renderer.render(nodeWithHTML);

      const text = container.querySelector('.story-text');
      expect(text.innerHTML).not.toContain('<script>');
      expect(text.innerHTML).toContain('&lt;script&gt;');
    });

    it('should attach choice buttons', () => {
      renderer.render(testNode);

      const buttons = container.querySelectorAll('.choice-button');
      expect(buttons.length).toBe(2);
      expect(buttons[0].textContent.trim()).toBe('Choice 1');
      expect(buttons[1].textContent.trim()).toBe('Choice 2');
    });

    it('should set data attributes on choice buttons', () => {
      renderer.render(testNode);

      const buttons = container.querySelectorAll('.choice-button');
      expect(buttons[0].dataset.choiceIndex).toBe('0');
      expect(buttons[1].dataset.choiceIndex).toBe('1');
    });
  });

  describe('buildNodeHTML()', () => {
    it('should build HTML for normal node', () => {
      const node = {
        text: 'Test text',
        image: 'test.svg',
        choices: [{ text: 'Choice', nextNode: 'next' }],
      };

      const html = renderer.buildNodeHTML(node);

      expect(html).toContain('story-page');
      expect(html).toContain('Test text');
      expect(html).toContain('test.svg');
      expect(html).toContain('Choice');
    });

    it('should build HTML for ending node', () => {
      const node = {
        text: 'The End',
        image: 'ending.svg',
        choices: [],
        isEnding: true,
      };

      const html = renderer.buildNodeHTML(node);

      expect(html).toContain('ending-container');
      expect(html).toContain('The End');
    });

    it('should recognize node as ending when choices empty', () => {
      const node = {
        text: 'The End',
        image: 'ending.svg',
        choices: [],
      };

      const html = renderer.buildNodeHTML(node);

      expect(html).toContain('ending-container');
    });
  });

  describe('buildChoicesHTML()', () => {
    it('should build HTML for multiple choices', () => {
      const choices = [
        { text: 'Go left', nextNode: 'left' },
        { text: 'Go right', nextNode: 'right' },
        { text: 'Stay here', nextNode: 'stay' },
      ];

      const html = renderer.buildChoicesHTML(choices);

      expect(html).toContain('choices-container');
      expect(html).toContain('Go left');
      expect(html).toContain('Go right');
      expect(html).toContain('Stay here');
    });

    it('should return empty string for no choices', () => {
      const html = renderer.buildChoicesHTML([]);
      expect(html).toBe('');
    });

    it('should handle null choices', () => {
      const html = renderer.buildChoicesHTML(null);
      expect(html).toBe('');
    });

    it('should include data attributes for each choice', () => {
      const choices = [
        { text: 'Choice 1', nextNode: 'n1' },
        { text: 'Choice 2', nextNode: 'n2' },
      ];

      const html = renderer.buildChoicesHTML(choices);

      expect(html).toContain('data-choice-index="0"');
      expect(html).toContain('data-choice-index="1"');
    });
  });

  describe('buildEndingHTML()', () => {
    it('should build ending HTML', () => {
      const html = renderer.buildEndingHTML();

      expect(html).toContain('ending-container');
      expect(html).toContain('The End');
    });
  });

  describe('showLoading()', () => {
    it('should show loading state', () => {
      renderer.showLoading();

      expect(container.innerHTML).toContain('loading-state');
      expect(container.innerHTML).toContain('loading-spinner');
      expect(container.innerHTML).toContain('Loading...');
    });

    it('should show custom loading message', () => {
      renderer.showLoading('Custom message');

      expect(container.innerHTML).toContain('Custom message');
    });

    it('should escape HTML in loading message', () => {
      renderer.showLoading('<script>alert("xss")</script>');

      expect(container.innerHTML).not.toContain('<script>');
      expect(container.innerHTML).toContain('&lt;script&gt;');
    });
  });

  describe('showError()', () => {
    it('should show error state', () => {
      renderer.showError('Test error message');

      expect(container.innerHTML).toContain('error-state');
      expect(container.innerHTML).toContain('Test error message');
    });

    it('should escape HTML in error message', () => {
      renderer.showError('<script>alert("xss")</script>');

      expect(container.innerHTML).not.toContain('<script>');
      expect(container.innerHTML).toContain('&lt;script&gt;');
    });

    it('should include retry button', () => {
      renderer.showError('Error');

      const retryButton = container.querySelector('.retry-button');
      expect(retryButton).toBeTruthy();
    });
  });

  describe('Event Handling', () => {
    it('should register event listeners', () => {
      const callback = vi.fn();
      renderer.on('test-event', callback);

      expect(renderer.listeners['test-event']).toBe(callback);
    });

    it('should emit events to registered listeners', () => {
      const callback = vi.fn();
      renderer.on('test-event', callback);

      renderer.emit('test-event', { data: 'test' });

      expect(callback).toHaveBeenCalledWith({ data: 'test' });
    });

    it('should not error when emitting unregistered event', () => {
      expect(() => {
        renderer.emit('non-existent', {});
      }).not.toThrow();
    });

    it('should emit choice-selected when button clicked', () => {
      const callback = vi.fn();
      renderer.on('choice-selected', callback);

      const node = {
        text: 'Test',
        image: 'test.svg',
        choices: [
          { text: 'Choice 1', nextNode: 'next' },
        ],
      };

      renderer.render(node);

      const button = container.querySelector('.choice-button');
      button.click();

      expect(callback).toHaveBeenCalledWith(0);
    });

    it('should emit correct index for multiple choices', () => {
      const callback = vi.fn();
      renderer.on('choice-selected', callback);

      const node = {
        text: 'Test',
        image: 'test.svg',
        choices: [
          { text: 'Choice 1', nextNode: 'n1' },
          { text: 'Choice 2', nextNode: 'n2' },
          { text: 'Choice 3', nextNode: 'n3' },
        ],
      };

      renderer.render(node);

      const buttons = container.querySelectorAll('.choice-button');
      buttons[1].click();

      expect(callback).toHaveBeenCalledWith(1);
    });
  });

  describe('getImagePath()', () => {
    it('should return URL as-is for http URLs', () => {
      const path = renderer.getImagePath('http://example.com/image.jpg');
      expect(path).toBe('http://example.com/image.jpg');
    });

    it('should return URL as-is for https URLs', () => {
      const path = renderer.getImagePath('https://example.com/image.jpg');
      expect(path).toBe('https://example.com/image.jpg');
    });

    it('should return as-is if starts with assets/', () => {
      const path = renderer.getImagePath('assets/images/test.svg');
      expect(path).toBe('assets/images/test.svg');
    });

    it('should prepend assets/images/ for simple filenames', () => {
      const path = renderer.getImagePath('test.svg');
      expect(path).toBe('assets/images/test.svg');
    });
  });

  describe('escapeHTML()', () => {
    it('should escape < and >', () => {
      const escaped = renderer.escapeHTML('<div>test</div>');
      expect(escaped).toBe('&lt;div&gt;test&lt;/div&gt;');
    });

    it('should escape quotes', () => {
      const escaped = renderer.escapeHTML('"quoted"');
      expect(escaped).toContain('&quot;');
    });

    it('should escape ampersands', () => {
      const escaped = renderer.escapeHTML('A & B');
      expect(escaped).toBe('A &amp; B');
    });

    it('should handle script tags', () => {
      const escaped = renderer.escapeHTML('<script>alert("xss")</script>');
      expect(escaped).not.toContain('<script>');
      expect(escaped).toContain('&lt;script&gt;');
    });

    it('should not double-escape', () => {
      const text = '&lt;test&gt;';
      const escaped = renderer.escapeHTML(text);
      expect(escaped).toBe('&amp;lt;test&amp;gt;');
    });
  });

  describe('updateBackButton()', () => {
    it('should enable back button when true', () => {
      document.body.innerHTML = '<button id="back-button">Back</button>';
      const backButton = document.querySelector('#back-button');

      renderer.updateBackButton(true);

      expect(backButton.disabled).toBe(false);
      expect(backButton.classList.contains('disabled')).toBe(false);
    });

    it('should disable back button when false', () => {
      document.body.innerHTML = '<button id="back-button">Back</button>';
      const backButton = document.querySelector('#back-button');

      renderer.updateBackButton(false);

      expect(backButton.disabled).toBe(true);
      expect(backButton.classList.contains('disabled')).toBe(true);
    });

    it('should handle missing back button gracefully', () => {
      document.body.innerHTML = '';

      expect(() => {
        renderer.updateBackButton(true);
      }).not.toThrow();
    });
  });

  describe('setTransitionDuration()', () => {
    it('should update transition duration', () => {
      renderer.setTransitionDuration(500);
      expect(renderer.transitionDuration).toBe(500);
    });

    it('should accept 0 duration', () => {
      renderer.setTransitionDuration(0);
      expect(renderer.transitionDuration).toBe(0);
    });
  });
});
