/**
 * Main Application Entry Point
 *
 * Initializes and coordinates all components:
 * - StoryEngine (story logic)
 * - StoryRenderer (UI rendering)
 * - Event handlers for user interactions
 * - localStorage state management
 */

import StoryEngine from './story-engine.js';
import StoryRenderer from './story-renderer.js';

// Application state
let storyEngine = null;
let renderer = null;

/**
 * Loads story data from JSON file
 * @param {string} storyPath - Path to the story JSON file
 * @returns {Promise<Object>} Story data object
 */
async function loadStoryData(storyPath) {
  try {
    const response = await fetch(storyPath);
    if (!response.ok) {
      throw new Error(`Failed to load story: ${response.status}`);
    }
    return await response.json();
  } catch (error) {
    console.error('Error loading story:', error);
    throw error;
  }
}

/**
 * Initializes the application
 */
async function initializeApp() {
  try {
    // Show loading state
    const container = document.querySelector('#story-container');
    container.innerHTML = `
      <div class="loading-state">
        <div class="loading-spinner"></div>
        <p>Loading your magical story...</p>
      </div>
    `;

    // Load story data
    const storyData = await loadStoryData('assets/stories/demo-story.json');

    // Initialize components
    storyEngine = new StoryEngine(storyData);
    renderer = new StoryRenderer('#story-container');

    // Set up event listeners
    setupEventListeners();

    // Try to load saved state, otherwise start new story
    const stateLoaded = storyEngine.loadState();

    if (stateLoaded) {
      const currentNode = storyEngine.getCurrentNode();
      if (currentNode) {
        renderer.render(currentNode);
        updateBackButton();
      } else {
        startNewStory();
      }
    } else {
      startNewStory();
    }
  } catch (error) {
    console.error('Failed to initialize app:', error);
    const container = document.querySelector('#story-container');
    container.innerHTML = `
      <div class="error-state">
        <div class="error-icon">⚠️</div>
        <p class="error-message">Oops! We couldn't load the story. Please try refreshing the page.</p>
        <button class="retry-button" onclick="location.reload()">Try Again</button>
      </div>
    `;
  }
}

/**
 * Starts a new story from the beginning
 */
function startNewStory() {
  const startNode = storyEngine.start();
  renderer.render(startNode);
  updateBackButton();
  storyEngine.saveState();
}

/**
 * Sets up all event listeners
 */
function setupEventListeners() {
  // Choice selection
  renderer.on('choice-selected', handleChoiceSelected);

  // Back button
  const backButton = document.querySelector('#back-button');
  if (backButton) {
    backButton.addEventListener('click', handleBackButton);
  }

  // Restart button
  const restartButton = document.querySelector('#restart-button');
  if (restartButton) {
    restartButton.addEventListener('click', handleRestartButton);
  }

  // Theme toggle
  const themeToggle = document.querySelector('#theme-toggle');
  if (themeToggle) {
    themeToggle.addEventListener('click', handleThemeToggle);
  }

  // Initialize theme
  initializeTheme();

  // Save state before page unload
  window.addEventListener('beforeunload', () => {
    if (storyEngine) {
      storyEngine.saveState();
    }
  });

  // Keyboard navigation
  document.addEventListener('keydown', handleKeyboardNavigation);
}

/**
 * Handles choice selection
 * @param {number} choiceIndex - Index of the selected choice
 */
async function handleChoiceSelected(choiceIndex) {
  try {
    renderer.showLoading('Turning the page...');

    const nextNode = await storyEngine.selectChoice(choiceIndex);

    if (nextNode) {
      renderer.render(nextNode);
      updateBackButton();
      storyEngine.saveState();
    } else {
      renderer.showError('Could not load the next page. Please try again.');
    }
  } catch (error) {
    console.error('Error selecting choice:', error);
    renderer.showError('Something went wrong. Please try again.');
  }
}

/**
 * Handles back button click
 */
function handleBackButton() {
  if (storyEngine.canGoBack()) {
    const previousNode = storyEngine.goBack();
    if (previousNode) {
      renderer.render(previousNode);
      updateBackButton();
      storyEngine.saveState();
    }
  }
}

/**
 * Handles restart button click
 */
function handleRestartButton() {
  // eslint-disable-next-line no-alert, no-restricted-globals
  const confirmed = confirm('Are you sure you want to restart the story? Your progress will be lost.');

  if (confirmed) {
    storyEngine.clearState();
    startNewStory();
  }
}

/**
 * Updates the back button enabled/disabled state
 */
function updateBackButton() {
  renderer.updateBackButton(storyEngine.canGoBack());
}

/**
 * Handles keyboard navigation
 * @param {KeyboardEvent} event - Keyboard event
 */
function handleKeyboardNavigation(event) {
  // Alt + Left Arrow: Go back
  if (event.altKey && event.key === 'ArrowLeft') {
    event.preventDefault();
    if (storyEngine.canGoBack()) {
      handleBackButton();
    }
  }

  // Alt + R: Restart
  if (event.altKey && event.key === 'r') {
    event.preventDefault();
    handleRestartButton();
  }

  // Number keys 1-3: Select choices
  if (event.key >= '1' && event.key <= '3') {
    const choiceIndex = parseInt(event.key, 10) - 1;
    const choiceButtons = document.querySelectorAll('.choice-button');

    if (choiceButtons[choiceIndex]) {
      event.preventDefault();
      choiceButtons[choiceIndex].click();
    }
  }
}

/**
 * Initializes theme from localStorage or system preference
 */
function initializeTheme() {
  // Check localStorage first
  const savedTheme = localStorage.getItem('automa-tales-theme');

  if (savedTheme) {
    setTheme(savedTheme);
  } else {
    // Check system preference
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    setTheme(prefersDark ? 'dark' : 'light');
  }

  // Listen for system theme changes
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
    if (!localStorage.getItem('automa-tales-theme')) {
      setTheme(e.matches ? 'dark' : 'light');
    }
  });
}

/**
 * Handles theme toggle button click
 */
function handleThemeToggle() {
  const html = document.documentElement;
  const currentTheme = html.getAttribute('data-theme');
  const newTheme = currentTheme === 'light' ? 'dark' : 'light';

  setTheme(newTheme);
  localStorage.setItem('automa-tales-theme', newTheme);
}

/**
 * Sets the theme
 * @param {string} theme - 'light' or 'dark'
 */
function setTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
}

// Initialize app when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initializeApp);
} else {
  // DOM is already ready
  initializeApp();
}
