import { captionAt, samples } from './sample.ts';

const caption = document.querySelector<HTMLParagraphElement>('#caption');
const position = document.querySelector<HTMLParagraphElement>('#position');
const next = document.querySelector<HTMLButtonElement>('#next');
const reset = document.querySelector<HTMLButtonElement>('#reset');
if (!caption || !position || !next || !reset) throw new Error('Caption controls are missing');

let index = -1;
function render(activeCaption: HTMLParagraphElement, activePosition: HTMLParagraphElement) {
  activeCaption.textContent = captionAt(index);
  activePosition.textContent = 'Event ' + (index + 1) + ' of ' + samples.length;
}

next.addEventListener('click', () => {
  index = (index + 1) % samples.length;
  render(caption, position);
});
reset.addEventListener('click', () => {
  index = -1;
  render(caption, position);
});
