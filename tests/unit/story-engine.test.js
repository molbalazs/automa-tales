import {
  describe, it, expect, beforeEach, afterEach, vi,
} from 'vitest';
import StoryEngine from '../../js/story-engine.js';
import testStory from '../fixtures/test-story.json';

describe('StoryEngine', () => {
  let engine;
  let storyData;

  beforeEach(() => {
    storyData = JSON.parse(JSON.stringify(testStory)); // Deep clone
    engine = new StoryEngine(storyData);
    localStorage.clear();
  });

  afterEach(() => {
    localStorage.clear();
  });

  describe('Initialization', () => {
    it('should initialize with story data', () => {
      expect(engine.storyData).toEqual(storyData);
      expect(engine.currentNodeId).toBeNull();
      expect(engine.history).toEqual([]);
    });

    it('should store metadata', () => {
      expect(engine.metadata).toEqual(storyData.metadata);
    });

    it('should accept AI connector', () => {
      const mockAI = { enabled: true };
      const engineWithAI = new StoryEngine(storyData, mockAI);
      expect(engineWithAI.ai).toBe(mockAI);
    });
  });

  describe('start()', () => {
    it('should start story at startNode', () => {
      const startNode = engine.start();
      expect(engine.currentNodeId).toBe('start');
      expect(startNode).toEqual(storyData.nodes.start);
    });

    it('should initialize history with start node', () => {
      engine.start();
      expect(engine.history).toEqual(['start']);
    });

    it('should return the start node', () => {
      const node = engine.start();
      expect(node.id).toBe('start');
      expect(node.text).toBe('This is the start of the test story.');
    });
  });

  describe('getCurrentNode()', () => {
    it('should return null when no current node', () => {
      expect(engine.getCurrentNode()).toBeNull();
    });

    it('should return current node after start', () => {
      engine.start();
      const node = engine.getCurrentNode();
      expect(node.id).toBe('start');
    });

    it('should return correct node after navigation', () => {
      engine.start();
      engine.selectChoice(0); // Go left
      const node = engine.getCurrentNode();
      expect(node.id).toBe('left');
    });
  });

  describe('selectChoice()', () => {
    beforeEach(() => {
      engine.start();
    });

    it('should navigate to next node based on choice', async () => {
      const nextNode = await engine.selectChoice(0); // Go left
      expect(engine.currentNodeId).toBe('left');
      expect(nextNode.id).toBe('left');
    });

    it('should update history when navigating', async () => {
      await engine.selectChoice(0); // Go left
      expect(engine.history).toEqual(['start', 'left']);
    });

    it('should handle invalid choice index (negative)', async () => {
      const result = await engine.selectChoice(-1);
      expect(result).toBeNull();
      expect(engine.currentNodeId).toBe('start');
    });

    it('should handle invalid choice index (too large)', async () => {
      const result = await engine.selectChoice(10);
      expect(result).toBeNull();
      expect(engine.currentNodeId).toBe('start');
    });

    it('should return null when no current node', async () => {
      engine.currentNodeId = null;
      const result = await engine.selectChoice(0);
      expect(result).toBeNull();
    });

    it('should handle missing next node', async () => {
      // Manually set a choice with invalid nextNode
      const currentNode = engine.getCurrentNode();
      currentNode.choices[0].nextNode = 'non-existent';

      const result = await engine.selectChoice(0);
      expect(result).toBeNull();
    });

    it('should navigate through multiple choices', async () => {
      await engine.selectChoice(0); // Go left
      await engine.selectChoice(0); // Take treasure

      expect(engine.currentNodeId).toBe('ending-good');
      expect(engine.history).toEqual(['start', 'left', 'ending-good']);
    });
  });

  describe('isEnding()', () => {
    beforeEach(() => {
      engine.start();
    });

    it('should return false for non-ending nodes', () => {
      expect(engine.isEnding()).toBe(false);
    });

    it('should return true when node has isEnding flag', async () => {
      await engine.selectChoice(0); // Go left
      await engine.selectChoice(0); // Take treasure
      expect(engine.isEnding()).toBe(true);
    });

    it('should return true when node has no choices', async () => {
      await engine.selectChoice(0); // Go left
      await engine.selectChoice(1); // Leave it

      const node = engine.getCurrentNode();
      node.isEnding = false; // Remove isEnding flag

      expect(engine.isEnding()).toBe(true); // Still ending because no choices
    });
  });

  describe('canGoBack()', () => {
    it('should return false at start', () => {
      engine.start();
      expect(engine.canGoBack()).toBe(false);
    });

    it('should return true after navigation', async () => {
      engine.start();
      await engine.selectChoice(0);
      expect(engine.canGoBack()).toBe(true);
    });

    it('should return false with empty history', () => {
      expect(engine.canGoBack()).toBe(false);
    });
  });

  describe('goBack()', () => {
    beforeEach(() => {
      engine.start();
    });

    it('should return null when cannot go back', () => {
      const result = engine.goBack();
      expect(result).toBeNull();
      expect(engine.currentNodeId).toBe('start');
    });

    it('should navigate back one step', async () => {
      await engine.selectChoice(0); // Go left
      const backNode = engine.goBack();

      expect(backNode.id).toBe('start');
      expect(engine.currentNodeId).toBe('start');
    });

    it('should update history when going back', async () => {
      await engine.selectChoice(0); // Go left
      expect(engine.history).toEqual(['start', 'left']);

      engine.goBack();
      expect(engine.history).toEqual(['start']);
    });

    it('should handle multiple back steps', async () => {
      await engine.selectChoice(0); // Go left
      await engine.selectChoice(0); // Take treasure

      engine.goBack(); // Back to left
      expect(engine.currentNodeId).toBe('left');

      engine.goBack(); // Back to start
      expect(engine.currentNodeId).toBe('start');
    });
  });

  describe('restart()', () => {
    it('should reset to start node', async () => {
      engine.start();
      await engine.selectChoice(0); // Go left

      const restartNode = engine.restart();

      expect(engine.currentNodeId).toBe('start');
      expect(restartNode.id).toBe('start');
    });

    it('should clear history', async () => {
      engine.start();
      await engine.selectChoice(0);

      engine.restart();
      expect(engine.history).toEqual(['start']);
    });
  });

  describe('getMetadata()', () => {
    it('should return story metadata', () => {
      const metadata = engine.getMetadata();
      expect(metadata.title).toBe('Test Story');
      expect(metadata.author).toBe('Test Author');
    });
  });

  describe('getHistory()', () => {
    it('should return copy of history', async () => {
      engine.start();
      await engine.selectChoice(0);

      const history = engine.getHistory();
      expect(history).toEqual(['start', 'left']);

      // Verify it's a copy
      history.push('test');
      expect(engine.history).toEqual(['start', 'left']);
    });
  });

  describe('State Persistence', () => {
    describe('saveState()', () => {
      it('should save state to localStorage', () => {
        engine.start();
        engine.saveState();

        const saved = localStorage.getItem('automa-tales-state');
        expect(saved).toBeTruthy();

        const state = JSON.parse(saved);
        expect(state.currentNodeId).toBe('start');
        expect(state.history).toEqual(['start']);
      });

      it('should save with custom key', () => {
        engine.start();
        engine.saveState('custom-key');

        const saved = localStorage.getItem('custom-key');
        expect(saved).toBeTruthy();
      });

      it('should include timestamp', () => {
        engine.start();
        engine.saveState();

        const state = JSON.parse(localStorage.getItem('automa-tales-state'));
        expect(state.timestamp).toBeDefined();
        expect(typeof state.timestamp).toBe('number');
      });
    });

    describe('loadState()', () => {
      it('should load state from localStorage', () => {
        // Save state
        engine.start();
        engine.selectChoice(0);
        engine.saveState();

        // Create new engine and load
        const newEngine = new StoryEngine(storyData);
        const loaded = newEngine.loadState();

        expect(loaded).toBe(true);
        expect(newEngine.currentNodeId).toBe('left');
        expect(newEngine.history).toEqual(['start', 'left']);
      });

      it('should return false when no saved state', () => {
        const loaded = engine.loadState();
        expect(loaded).toBe(false);
      });

      it('should load with custom key', () => {
        engine.start();
        engine.saveState('custom-key');

        const newEngine = new StoryEngine(storyData);
        const loaded = newEngine.loadState('custom-key');

        expect(loaded).toBe(true);
      });

      it('should handle corrupted state gracefully', () => {
        localStorage.setItem('automa-tales-state', 'invalid json');

        const loaded = engine.loadState();
        expect(loaded).toBe(false);
      });
    });

    describe('clearState()', () => {
      it('should remove state from localStorage', () => {
        engine.start();
        engine.saveState();

        engine.clearState();

        const saved = localStorage.getItem('automa-tales-state');
        expect(saved).toBeNull();
      });

      it('should clear with custom key', () => {
        engine.saveState('custom-key');
        engine.clearState('custom-key');

        const saved = localStorage.getItem('custom-key');
        expect(saved).toBeNull();
      });
    });
  });

  describe('AI Integration', () => {
    it('should attempt AI generation when node not found', async () => {
      const mockAI = {
        enabled: true,
        generateNextNode: vi.fn().mockResolvedValue({
          id: 'ai-generated',
          text: 'AI generated text',
          image: 'ai-image.jpg',
          choices: [],
        }),
      };

      const engineWithAI = new StoryEngine(storyData, mockAI);
      engineWithAI.start();

      // Add a choice that leads to non-existent node
      const currentNode = engineWithAI.getCurrentNode();
      currentNode.choices.push({
        text: 'AI path',
        nextNode: 'ai-node',
      });

      const result = await engineWithAI.selectChoice(2);

      expect(mockAI.generateNextNode).toHaveBeenCalled();
      expect(result).toBeDefined();
      expect(result.id).toBe('ai-generated');
    });

    it('should not call AI when disabled', async () => {
      const mockAI = {
        enabled: false,
        generateNextNode: vi.fn(),
      };

      const engineWithAI = new StoryEngine(storyData, mockAI);
      engineWithAI.start();

      const currentNode = engineWithAI.getCurrentNode();
      currentNode.choices[0].nextNode = 'non-existent';

      const result = await engineWithAI.selectChoice(0);

      expect(mockAI.generateNextNode).not.toHaveBeenCalled();
      expect(result).toBeNull();
    });
  });
});
