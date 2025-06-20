const intro = new Howl({
  src: ["createintro.ogg"],
  onend: function () {
    bgm.play();
  },
});

const bgm = new Howl({
  src: ["createpet.ogg"],
  loop: true,
});

intro.play();
