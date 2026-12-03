(() => {
  'use strict';

  // Classic script and relative media paths also work when opened from disk.
  const section = document.getElementById('explainer');
  const video = document.getElementById('explainer-video');
  if (!section || !video) return;
  const play = document.getElementById('play-explainer');
  const replay = document.getElementById('replay-explainer');
  const buttons = [...section.querySelectorAll('[data-explainer-chapter]')];
  const title = document.getElementById('explainer-chapter-title');
  const description = document.getElementById('explainer-chapter-description');
  const status = document.getElementById('explainer-status');
  const help = document.getElementById('explainer-help');
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const chapters = [
    { start: 0, title: 'Do larger images need proportionally more visual tokens?', description: 'ScaleTok studies how the visual budget should grow with image area, using a shared framework to compare three allocation rules.' },
    { start: 4, title: 'CAPE first: support different image geometries.', description: 'Crop shared positional coordinates to the aspect ratio, then interpolate them to the target patch grid. The same configuration handles the evaluated square, wide, and tall geometries.' },
    { start: 8.5, title: 'K controls the visual bottleneck.', description: 'Image area and the allocation rule set K learned latent tokens. The class name supplies fixed conditioning to the tokenizer; only the K visual latents form the DiT sequence. Sampled latents pass through the tokenizer decoder.' },
    { start: 14.5, title: 'Now compare how K grows with image area.', description: 'At 512 × 512, fixed allocation uses 256 tokens, square-root uses 512, and linear uses 1024. Each configuration has its own jointly trained tokenizer.' },
    { start: 19.5, title: 'Same class name. Extra positions can help.', description: 'Increasing the padded class-name sequence from 128 to 256 positions improves reconstruction FID for fixed and square-root allocation at 512 × 512, but worsens it for linear allocation. The visual sequence passed to DiT stays unchanged.' },
    { start: 28, title: 'Half the visual tokens. Comparable generation quality.', description: 'Square-root versus linear at 512 × 512: 512 versus 1024 tokens, 53.2% fewer estimated DiT-XL FLOPs per denoising step, and generation FID of 1.733 versus 1.843. Base tokenizer, 256 text positions.' }
  ];

  let started = false;
  let wantsPlayback = false;
  let visibilityPause = false;
  let inView = false;
  let currentChapter = -1;
  let pendingSeek = null;
  let playRequest = 0;

  video.muted = true;
  section.querySelector('.explainer-actions').hidden = false;
  section.querySelector('.explainer-chapters').hidden = false;

  function updateChapter(time = video.currentTime) {
    const index = chapters.reduce((active, chapter, i) => time >= chapter.start ? i : active, 0);
    if (index === currentChapter) return;
    currentChapter = index;
    buttons.forEach((button, i) => {
      if (i === index) button.setAttribute('aria-current', 'true');
      else button.removeAttribute('aria-current');
    });
    title.textContent = chapters[index].title;
    description.textContent = chapters[index].description;
  }

  function updateControls() {
    const running = !video.paused && !video.ended;
    play.dataset.playing = String(running);
    play.querySelector('span').textContent = running ? 'Pause' : video.ended ? 'Replay' : 'Play';
    play.setAttribute('aria-label', `${running ? 'Pause' : video.ended ? 'Replay' : 'Play'} explainer animation`);
  }

  function updateHelp() {
    help.textContent = motion.matches
      ? 'Reduced motion is on. Press Play or choose a chapter to watch. You can also read the explanation below.'
      : 'Plays once when in view and pauses when you scroll away. Choose a chapter, pause to read, or watch in full screen.';
  }

  function pauseForVisibility() {
    ++playRequest;
    if (!video.paused) {
      visibilityPause = true;
      video.pause();
    }
  }

  async function startPlayback() {
    const request = ++playRequest;
    started = true;
    wantsPlayback = true;
    try {
      await video.play();
    } catch (error) {
      if (request !== playRequest) return;
      wantsPlayback = false;
      if (error.name !== 'AbortError') {
        help.textContent = 'Press Play in the player to start the animation, or read the explanation below.';
      }
    }
    updateControls();
  }

  function seekTo(time) {
    pendingSeek = time;
    if (video.readyState >= 1) {
      video.currentTime = time;
      pendingSeek = null;
    } else {
      video.load();
    }
    updateChapter(time);
  }

  play.addEventListener('click', () => {
    if (video.paused || video.ended) {
      if (video.ended) seekTo(0);
      startPlayback();
    } else {
      wantsPlayback = false;
      ++playRequest;
      video.pause();
    }
  });
  replay.addEventListener('click', () => {
    seekTo(0);
    startPlayback();
    status.textContent = 'Replaying the animation from the beginning.';
  });
  buttons.forEach((button, index) => button.addEventListener('click', () => {
    seekTo(chapters[index].start);
    startPlayback();
    status.textContent = `Playing chapter: ${chapters[index].title}`;
  }));

  video.addEventListener('loadedmetadata', () => {
    if (pendingSeek !== null) {
      video.currentTime = pendingSeek;
      pendingSeek = null;
    }
  });
  video.addEventListener('timeupdate', () => updateChapter());
  video.addEventListener('seeked', () => updateChapter());
  video.addEventListener('play', () => {
    started = true;
    wantsPlayback = true;
    updateControls();
  });
  video.addEventListener('pause', () => {
    if (visibilityPause) visibilityPause = false;
    else wantsPlayback = false;
    updateControls();
  });
  video.addEventListener('ended', () => {
    wantsPlayback = false;
    updateControls();
  });
  video.addEventListener('error', () => {
    wantsPlayback = false;
    play.disabled = true;
    replay.disabled = true;
    buttons.forEach(button => { button.disabled = true; });
    help.textContent = 'The animation could not load. The complete text explanation is available below.';
    updateControls();
  });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) pauseForVisibility();
    else if (inView && wantsPlayback && !motion.matches) startPlayback();
  });
  motion.addEventListener('change', () => {
    if (motion.matches) {
      wantsPlayback = false;
      pauseForVisibility();
    }
    updateHelp();
  });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(entries => {
      const entry = entries[0];
      inView = entry.isIntersecting && entry.intersectionRatio >= 0.15;
      if (!inView) pauseForVisibility();
      else if (!document.hidden && !motion.matches &&
        (wantsPlayback || (!started && entry.intersectionRatio >= 0.55))) startPlayback();
    }, { threshold: [0, 0.15, 0.55] }).observe(section.querySelector('.explainer-media'));
  }
  updateControls();
  updateChapter(0);
  updateHelp();
})();
