/**
 * StoryRenderer - Handles UI rendering and transitions
 *
 * Responsibilities:
 * - Renders story nodes (text, image, choices)
 * - Implements smooth fade transitions
 * - Manages loading states
 * - Handles user interaction events
 */

export default class StoryRenderer {
  /**
   * Creates a new StoryRenderer instance
   * @param {string} containerSelector - CSS selector for the story container
   */
  constructor(containerSelector) {
    this.container = document.querySelector(containerSelector);

    if (!this.container) {
      throw new Error(`Container not found: ${containerSelector}`);
    }

    this.listeners = {};
    this.transitionDuration = 300; // ms
  }

  /**
   * Renders a story node
   * @param {Object} node - The story node to render
   */
  render(node) {
    if (!node) {
      console.error('Cannot render null node');
      return;
    }

    // Update content immediately (no transitions)
    this.container.innerHTML = this.buildNodeHTML(node);
    this.attachEventListeners();
  }

  /**
   * Builds HTML for a story node
   * @param {Object} node - The story node
   * @returns {string} HTML string
   */
  buildNodeHTML(node) {
    const isEnding = node.isEnding || node.choices.length === 0;

    return `
      <div class="story-page">
        <div class="story-text-container">
          <p class="story-text">${this.escapeHTML(node.text)}</p>
        </div>

        <div class="story-image-container">
          <img
            src="${this.getImagePath(node.image)}"
            alt="Story illustration"
            class="story-image"
            onerror="this.src='assets/images/placeholders/default.svg'"
          >
        </div>

        ${isEnding ? this.buildEndingHTML() : this.buildChoicesHTML(node.choices)}
      </div>
    `;
  }

  /**
   * Builds HTML for story choices
   * @param {Array} choices - Array of choice objects
   * @returns {string} HTML string
   */
  buildChoicesHTML(choices) {
    if (!choices || choices.length === 0) {
      return '';
    }

    const choiceButtons = choices.map((choice, index) => `
      <button
        class="choice-button"
        data-choice-index="${index}"
        aria-label="${this.escapeHTML(choice.text)}"
      >
        ${this.escapeHTML(choice.text)}
      </button>
    `).join('');

    return `
      <div class="choices-container">
        ${choiceButtons}
      </div>
    `;
  }

  /**
   * Builds HTML for story ending
   * @returns {string} HTML string
   */
  buildEndingHTML() {
    return `
      <div class="ending-container">
        <div class="ending-message">The End</div>
      </div>
    `;
  }

  /**
   * Shows a loading state
   * @param {string} message - Optional loading message
   */
  showLoading(message = 'Loading...') {
    this.container.innerHTML = `
      <div class="loading-state">
        <div class="loading-spinner"></div>
        <p class="loading-message">${this.escapeHTML(message)}</p>
      </div>
    `;
  }

  /**
   * Shows an error message
   * @param {string} message - Error message to display
   */
  showError(message) {
    this.container.innerHTML = `
      <div class="error-state">
        <div class="error-icon">⚠️</div>
        <p class="error-message">${this.escapeHTML(message)}</p>
        <button class="retry-button" onclick="location.reload()">
          Try Again
        </button>
      </div>
    `;
  }

  /**
   * Attaches event listeners to choice buttons
   */
  attachEventListeners() {
    const choiceButtons = this.container.querySelectorAll('.choice-button');

    choiceButtons.forEach((button) => {
      button.addEventListener('click', (e) => {
        const choiceIndex = parseInt(e.currentTarget.dataset.choiceIndex, 10);

        if (!Number.isNaN(choiceIndex)) {
          this.emit('choice-selected', choiceIndex);
        }
      });
    });
  }

  /**
   * Registers an event listener
   * @param {string} event - Event name
   * @param {Function} callback - Callback function
   */
  on(event, callback) {
    this.listeners[event] = callback;
  }

  /**
   * Emits an event to registered listeners
   * @param {string} event - Event name
   * @param {*} data - Event data
   */
  emit(event, data) {
    if (this.listeners[event]) {
      this.listeners[event](data);
    }
  }

  /**
   * Gets the full path for an image
   * @param {string} imagePath - Image filename or URL
   * @returns {string} Full image path
   */
  getImagePath(imagePath) {
    // If it's already a URL, return as-is
    if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) {
      return imagePath;
    }

    // If it's a relative path starting with assets/, return as-is
    if (imagePath.startsWith('assets/')) {
      return imagePath;
    }

    // Otherwise, prepend the assets/images/ path
    return `assets/images/${imagePath}`;
  }

  /**
   * Escapes HTML to prevent XSS
   * @param {string} text - Text to escape
   * @returns {string} Escaped text
   */
  escapeHTML(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  /**
   * Updates the back button state
   * @param {boolean} enabled - Whether back navigation is enabled
   */
  updateBackButton(enabled) {
    const backButton = document.querySelector('#back-button');
    if (backButton) {
      backButton.disabled = !enabled;
      backButton.classList.toggle('disabled', !enabled);
    }
  }

  /**
   * Sets the transition duration
   * @param {number} duration - Duration in milliseconds
   */
  setTransitionDuration(duration) {
    this.transitionDuration = duration;
  }
}
