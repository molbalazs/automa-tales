/**
 * StoryEngine - Manages story state and navigation
 *
 * Responsibilities:
 * - Loads story JSON data
 * - Tracks current node and navigation history
 * - Handles choice selection
 * - Supports back navigation
 * - Integrates with AI for dynamic node generation
 */

export default class StoryEngine {
  /**
   * Creates a new StoryEngine instance
   * @param {Object} storyData - The story data object with nodes
   * @param {Object|null} aiConnector - Optional AI connector for dynamic content
   */
  constructor(storyData, aiConnector = null) {
    this.storyData = storyData;
    this.ai = aiConnector;
    this.currentNodeId = null;
    this.history = [];
    this.metadata = storyData.metadata || {};
  }

  /**
   * Starts the story from the beginning
   * @returns {Object} The starting node
   */
  start() {
    this.currentNodeId = this.storyData.startNode;
    this.history = [this.currentNodeId];
    return this.getCurrentNode();
  }

  /**
   * Gets the current story node
   * @returns {Object|null} The current node or null if not found
   */
  getCurrentNode() {
    if (!this.currentNodeId) {
      return null;
    }
    return this.storyData.nodes[this.currentNodeId] || null;
  }

  /**
   * Selects a choice and navigates to the next node
   * @param {number} choiceIndex - The index of the selected choice
   * @returns {Promise<Object|null>} The next node or null if not found
   */
  async selectChoice(choiceIndex) {
    const currentNode = this.getCurrentNode();

    if (!currentNode) {
      console.error('No current node');
      return null;
    }

    if (!currentNode.choices || choiceIndex < 0 || choiceIndex >= currentNode.choices.length) {
      console.error('Invalid choice index:', choiceIndex);
      return null;
    }

    const choice = currentNode.choices[choiceIndex];
    const nextNodeId = choice.nextNode;

    // Check if node exists in static story data
    if (this.storyData.nodes[nextNodeId]) {
      this.currentNodeId = nextNodeId;
      this.history.push(nextNodeId);
      return this.getCurrentNode();
    }

    // If AI connector is available, try to generate the node
    if (this.ai && this.ai.enabled) {
      try {
        const generatedNode = await this.ai.generateNextNode(currentNode, choice);
        if (generatedNode) {
          // Add generated node to story data
          this.storyData.nodes[nextNodeId] = generatedNode;
          this.currentNodeId = nextNodeId;
          this.history.push(nextNodeId);
          return generatedNode;
        }
      } catch (error) {
        console.error('AI generation failed:', error);
      }
    }

    console.error('Next node not found:', nextNodeId);
    return null;
  }

  /**
   * Checks if the current node is a story ending
   * @returns {boolean} True if current node is an ending
   */
  isEnding() {
    const currentNode = this.getCurrentNode();
    return currentNode && (currentNode.isEnding === true || currentNode.choices.length === 0);
  }

  /**
   * Checks if back navigation is possible
   * @returns {boolean} True if can go back
   */
  canGoBack() {
    return this.history.length > 1;
  }

  /**
   * Navigates back to the previous node
   * @returns {Object|null} The previous node or null if can't go back
   */
  goBack() {
    if (!this.canGoBack()) {
      console.warn('Cannot go back - at start of story');
      return null;
    }

    this.history.pop();
    this.currentNodeId = this.history[this.history.length - 1];
    return this.getCurrentNode();
  }

  /**
   * Restarts the story from the beginning
   * @returns {Object} The starting node
   */
  restart() {
    return this.start();
  }

  /**
   * Gets the story metadata
   * @returns {Object} Story metadata (title, author, etc.)
   */
  getMetadata() {
    return this.metadata;
  }

  /**
   * Gets the current navigation history
   * @returns {Array<string>} Array of node IDs in navigation order
   */
  getHistory() {
    return [...this.history];
  }

  /**
   * Saves the current state to localStorage
   * @param {string} key - Storage key (default: 'automa-tales-state')
   */
  saveState(key = 'automa-tales-state') {
    const state = {
      currentNodeId: this.currentNodeId,
      history: this.history,
      metadata: this.metadata,
      timestamp: Date.now(),
    };

    try {
      localStorage.setItem(key, JSON.stringify(state));
    } catch (error) {
      console.error('Failed to save state:', error);
    }
  }

  /**
   * Loads state from localStorage
   * @param {string} key - Storage key (default: 'automa-tales-state')
   * @returns {boolean} True if state was loaded successfully
   */
  loadState(key = 'automa-tales-state') {
    try {
      const saved = localStorage.getItem(key);
      if (!saved) {
        return false;
      }

      const state = JSON.parse(saved);
      this.currentNodeId = state.currentNodeId;
      this.history = state.history || [];

      return true;
    } catch (error) {
      console.error('Failed to load state:', error);
      return false;
    }
  }

  /**
   * Clears saved state from localStorage
   * @param {string} key - Storage key (default: 'automa-tales-state')
   */
  clearState(key = 'automa-tales-state') {
    try {
      localStorage.removeItem(key);
    } catch (error) {
      console.error('Failed to clear state:', error);
    }
  }
}
