(() => {
  const music = document.getElementById("backgroundMusic");
  if (!music) return;

  const positionKey = "loveBookMusicPosition";
  const playingKey = "loveBookMusicPlaying";

  const savedPosition = Number(localStorage.getItem(positionKey));
  if (Number.isFinite(savedPosition) && savedPosition > 0) {
    music.addEventListener("loadedmetadata", () => {
      music.currentTime = Math.min(savedPosition, music.duration || savedPosition);
    }, { once: true });
  }

  const wasPlaying = localStorage.getItem(playingKey) !== "false";

  function playMusic() {
    music.play().then(() => {
      localStorage.setItem(playingKey, "true");
      updateButton();
    }).catch(() => {
      updateButton();
    });
  }

  function pauseMusic() {
    music.pause();
    localStorage.setItem(playingKey, "false");
    localStorage.setItem(positionKey, String(music.currentTime));
    updateButton();
  }

  function updateButton() {
    if (!musicButton) return;
    const isPlaying = !music.paused;
    musicButton.textContent = isPlaying ? "♫" : "♪";
    musicButton.setAttribute("aria-label", isPlaying ? "Pause music" : "Play music");
    musicButton.title = isPlaying ? "Pause music" : "Play music";
  }

  const musicButton = document.createElement("button");
  musicButton.type = "button";
  musicButton.className = "music-button";
  musicButton.textContent = "♫";
  musicButton.addEventListener("click", () => {
    if (music.paused) playMusic();
    else pauseMusic();
  });
  document.body.append(musicButton);

  music.addEventListener("play", updateButton);
  music.addEventListener("pause", updateButton);

  if (wasPlaying) playMusic();

  document.addEventListener("pointerdown", () => {
    if (music.paused && localStorage.getItem(playingKey) !== "false") playMusic();
  }, { once: true });

  window.addEventListener("beforeunload", () => {
    localStorage.setItem(positionKey, String(music.currentTime));
  });

  setInterval(() => {
    if (!music.paused) localStorage.setItem(positionKey, String(music.currentTime));
  }, 1000);
})();
