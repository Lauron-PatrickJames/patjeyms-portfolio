import './motion';
import { initDemo } from './features/demo';
import { initLightbox } from './features/lightbox';

initLightbox();

const video = document.querySelector<HTMLVideoElement>('.demo video');
const play = document.querySelector<HTMLButtonElement>('.demo .play');
if (video && play) initDemo(video, play);
