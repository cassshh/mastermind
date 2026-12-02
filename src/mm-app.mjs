import html from './html.mjs';
import './mm-toolbar.mjs';
import './mm-board.mjs';
import Master from './master.mjs';

/**
 * Template literal
 */
const tmpl = document.createElement('template');
tmpl.innerHTML = html`
  <style>
    :host {
      display: -webkit-box;
      display: -moz-box;
      display: -ms-flexbox;
      display: -webkit-flex;
      display: flex;
      flex: 1;
    }

    mm-toolbar {
      position: relative;
      max-height: 52px;
      font-size: 1.75em;
    }

    .hint {
      display: none;
      position: absolute;
      top: 50%;
      right: 1em;
      transform: translateY(-50%);
      font-size: 0.4em;
      line-height: 1;
      white-space: nowrap;
      opacity: 0.75;
      pointer-events: none;
    }

    .hint kbd {
      font-family: inherit;
      font-weight: bold;
    }

    @media (min-width: 768px) {
      .hint {
        display: block;
      }
    }

  </style>
  <mm-toolbar>Mastermind<span class="hint" aria-hidden="true">New game: <kbd>N</kbd></span></mm-toolbar>
  <mm-board></mm-board>
`;

/**
 * App component
 */
export default class MmApp extends HTMLElement {
  constructor() {
    super();
    if (typeof ShadyCSS !== 'undefined') {
      // eslint-disable-next-line no-undef
      ShadyCSS.prepareTemplate(tmpl, 'mm-app');
      // eslint-disable-next-line no-undef
      ShadyCSS.styleElement(this);
    }
    // Attach a shadow root to the element.
    let shadowRoot = this.attachShadow({ mode: 'open' });
    shadowRoot.appendChild(tmpl.content.cloneNode(true));

    this.toolbar = shadowRoot.querySelector('mm-toolbar');

    this.replay = this.replay.bind(this);
    this.onKeyDown = this.onKeyDown.bind(this);
    this.replaying = false;

    this.board = shadowRoot.querySelector('mm-board');
    this.board.addEventListener('replay', this.replay);

    this.newGame();
  }

  connectedCallback() {
    document.addEventListener('keydown', this.onKeyDown);
  }

  disconnectedCallback() {
    document.removeEventListener('keydown', this.onKeyDown);
  }

  /**
   * Start a new game by reloading the page
   */
  replay() {
    window.location.reload();
  }

  /**
   * Keyboard shortcut: N starts a new game
   * @param e
   */
  onKeyDown(e) {
    if (e.key !== 'n' && e.key !== 'N') return;
    if (e.repeat || e.isComposing || e.keyCode === 229) return;
    if (e.ctrlKey || e.altKey || e.metaKey || e.defaultPrevented) return;
    if (this.replaying || this.isEditableTarget(e)) return;
    this.replaying = true;
    this.replay();
  }

  /**
   * Check if the event originates from an editable element
   * @param e
   */
  isEditableTarget(e) {
    const path =
      typeof e.composedPath === 'function' && e.composedPath().length
        ? e.composedPath()
        : [e.target];
    return path.some(
      el =>
        !!el &&
        (el.isContentEditable === true ||
          ['INPUT', 'TEXTAREA', 'SELECT'].includes(el.tagName))
    );
  }

  /**
   * Start new game
   */
  newGame() {
    this.master = new Master();
    this.board.setGame(this.master);
    // Uncomment next line for cheats
    // console.log(`Solution: ${this.master.solution}`);
  }
}
/**
 * Define custom element
 */
window.customElements.define('mm-app', MmApp);
