let tutorial = new Howl({
  src: ["sounds/tutorial.mp3"],
  loop: true,
});

let bgm1 = new Howl({
  src: ["sounds/bgm1.mp3"],
  loop: true,
});

let bgm2 = new Howl({
  src: ["sounds/bgm2.mp3"],
  loop: true,
});

let gamestart = new Howl({
  src: ["sounds/start.mp3"],
});
gamestart.volume(0.5);

function playBackgroundMusic(selectedMusic) {
  bgm1.stop();
  bgm2.stop();
  tutorial.stop();

  if (selectedMusic === "Default") {
    bgm1.play();
  } else if (selectedMusic === "Piano") {
    bgm2.play();
  }
}
