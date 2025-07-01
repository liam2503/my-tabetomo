let tutorial = new Howl({
  src: ["sounds/tutorial.ogg"],
  loop: true,
});
tutorial.play();

let bgm = new Howl({
  src: ["sounds/bgm1.ogg"],
  loop: true,
});

let petsound = new Howl({
  src: ["sounds/meow.mp3"],
});

let pet = document.getElementById("pet");
window.addEventListener("DOMContentLoaded", function () {
  pet.addEventListener("click", function () {
    petsound.play();
  });
})

window.addEventListener("turbo:frame-load", function () {
  let nextBtn = document.getElementById("next");
    nextBtn.addEventListener("click", function () {
        if (nextBtn.textContent == "Finish")
        {
          nextBtn.addEventListener("click", function () {
            tutorial.fade(tutorial.volume(), 0, 2000);
            bgm.play();
            bgm.fade(0, 1, 2000);
            }); 
        }
    }); 
})