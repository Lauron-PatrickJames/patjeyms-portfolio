/** One clear button over the picture; the normal video controls appear once it plays. */
export function initDemo(video: HTMLVideoElement, play: HTMLButtonElement, onPlay?: () => void): void {
  video.controls = false;
  play.hidden = false;
  play.addEventListener('click', () => {
    play.hidden = true;
    video.controls = true;
    onPlay?.();
    video.focus({ preventScroll: true });
    void video.play();
  });
}
