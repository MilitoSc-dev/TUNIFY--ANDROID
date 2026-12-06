import { MediaSession } from '@jofr/capacitor-media-session';

const audio = document.querySelector('audio');
let lastTrack = null;
let stopped = true;

const safe = (promise) => Promise.resolve(promise).catch((error) => {
  console.warn('[TUNIFY MediaSession]', error);
});

function updateState() {
  if (!audio) return;
  safe(MediaSession.setPlaybackState({
    playbackState: stopped ? 'none' : (audio.paused ? 'paused' : 'playing')
  }));
  if (Number.isFinite(audio.duration) && audio.duration > 0) {
    safe(MediaSession.setPositionState({
      duration: audio.duration,
      position: Math.min(audio.currentTime || 0, audio.duration),
      playbackRate: audio.playbackRate || 1
    }));
  }
}

window.__tunifySetMediaMetadata = (track) => {
  if (!track) return;
  lastTrack = track;
  const artwork = track.cover ? [{
    src: track.cover,
    sizes: '512x512',
    type: 'image/jpeg'
  }] : [];
  safe(MediaSession.setMetadata({
    title: track.name || 'TUNIFY',
    artist: track.artist || 'Artista desconocido',
    album: track.album || '',
    artwork
  }));
  stopped = false;
  updateState();
};

if (audio) {
  audio.addEventListener('play', () => { stopped = false; updateState(); });
  audio.addEventListener('pause', updateState);
  audio.addEventListener('loadedmetadata', updateState);
  audio.addEventListener('durationchange', updateState);
  audio.addEventListener('seeked', updateState);
  audio.addEventListener('timeupdate', updateState);
}

MediaSession.setActionHandler({ action: 'play' }, () => {
  stopped = false;
  if (audio) safe(audio.play());
});
MediaSession.setActionHandler({ action: 'pause' }, () => {
  if (audio) audio.pause();
});
MediaSession.setActionHandler({ action: 'nexttrack' }, () => {
  if (typeof window.nextTrack === 'function') window.nextTrack();
});
MediaSession.setActionHandler({ action: 'previoustrack' }, () => {
  if (typeof window.prevTrack === 'function') window.prevTrack();
});
MediaSession.setActionHandler({ action: 'stop' }, () => {
  stopped = true;
  if (audio) audio.pause();
  updateState();
});
