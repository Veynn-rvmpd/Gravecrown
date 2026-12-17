/**
 * Overlay del Tutorial Interactivo de 12 pasos narrado por El Cronista.
 * Nunca se bloquea: detecta la accion requerida o avanza si el objetivo ya se cumplio.
 */

import { TUTORIAL_STEPS } from '../data/tutorial-steps.js';
import { escapeHtml } from './menu.js';

export const tutorialController = {
  active: false,
  stepIndex: 0,

  start() {
    this.active = true;
    this.stepIndex = 0;
  },

  stop() {
    this.active = false;
  },

  getCurrentStep() {
    if (!this.active) return null;
    return TUTORIAL_STEPS[this.stepIndex] || null;
  },

  notifyAction(actionTag, actions) {
    if (!this.active) return;
    const step = this.getCurrentStep();
    if (!step) return;

    const matches =
      step.action === actionTag ||
      (step.action === 'play_card_type:attack' && actionTag.startsWith('play_card_type:attack')) ||
      (step.action === 'play_card_type:defense' && actionTag.startsWith('play_card_type:defense')) ||
      (step.action === 'finish_reward' && actionTag === 'finish_reward');

    if (matches) {
      this.advance(actions);
    }
  },

  advance(actions) {
    if (!this.active) return;
    if (this.stepIndex < TUTORIAL_STEPS.length - 1) {
      this.stepIndex += 1;
      actions.refreshView();
    } else {
      this.complete(actions);
    }
  },

  complete(actions) {
    this.active = false;
    actions.completeTutorial();
  }
};

export function renderTutorialOverlay(overlayRoot, actions) {
  const step = tutorialController.getCurrentStep();
  if (!step) {
    overlayRoot.innerHTML = '';
    overlayRoot.classList.remove('is-active');
    return;
  }

  overlayRoot.classList.add('is-active');
  const num = tutorialController.stepIndex + 1;
  const total = TUTORIAL_STEPS.length;

  // Destacar elemento en pantalla sin bloquear el clic en el elemento real
  document.querySelectorAll('.tut-spotlight').forEach((el) => el.classList.remove('tut-spotlight'));
  const target = step.spotlight ? document.querySelector(step.spotlight) : null;
  if (target) {
    target.classList.add('tut-spotlight');
  }

  const needsButton = step.action === 'ack' || step.action === 'inspect_hp' || step.action === 'complete_tutorial';

  overlayRoot.innerHTML = `
    <aside class="tut-panel" role="dialog" aria-label="Tutorial de El Cronista">
      <div class="tut-header">
        <span class="tut-badge">El Cronista &mdash; Paso ${num} / ${total}</span>
        <button class="btn btn-ghost btn-sm" id="btn-skip-tut">Saltar tutorial</button>
      </div>
      <h4>${escapeHtml(step.title)}</h4>
      <p class="tut-narrator">${escapeHtml(step.narrator)}</p>
      <p class="tut-instruction">${escapeHtml(step.instruction)}</p>
      ${needsButton ? `
        <button class="btn btn-gold btn-sm" id="btn-tut-next">${escapeHtml(step.buttonLabel || 'Continuar')}</button>
      ` : ''}
    </aside>
  `;

  overlayRoot.querySelector('#btn-skip-tut')?.addEventListener('click', () => {
    document.querySelectorAll('.tut-spotlight').forEach((el) => el.classList.remove('tut-spotlight'));
    tutorialController.complete(actions);
  });

  overlayRoot.querySelector('#btn-tut-next')?.addEventListener('click', () => {
    if (step.action === 'complete_tutorial') {
      document.querySelectorAll('.tut-spotlight').forEach((el) => el.classList.remove('tut-spotlight'));
      tutorialController.complete(actions);
    } else {
      tutorialController.advance(actions);
    }
  });
}
