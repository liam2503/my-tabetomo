Turbo.visit("tutorial.html", { frame: "tutorial" });

let tutorialstage = 0;
let typingTimeouts = [];

const tutorialMessages = [
  "Welcome to MyTabetomo, USER!\nFirst, let's select a pet for you to take care of!",
  "Okay, I didn't add that many pets yet..",
  "Please enjoy my cat.",
  "Have fun with your Tabetomo!"
];

const typing = new Howl({
  src: ['/sounds/pop.mp3'],
  sprite: {
    pop: [0, 500]
  }
});
typing.volume(0.15);


function animateMessage(message) {
  typingTimeouts.forEach(timeoutId => clearTimeout(timeoutId));
  typingTimeouts = [];
  const textEl = document.querySelector('#text');
  const initialDelay = 1100;
  const staggerAmount = 50;
  textEl.textContent = message;
  textEl.innerHTML = textEl.textContent.replace(/\S/g, "<span class='letter'>$&</span>");

  anime({
    targets: '#text .letter',
    opacity: [0, 1],
    translateY: [10, 0],
    easing: 'easeOutExpo',
    duration: 600,
    delay: anime.stagger(staggerAmount, { start: initialDelay })
  });

  document.querySelectorAll('#text .letter').forEach((letter, index) => {
    const timeoutId = setTimeout(() => {
      typing.play('pop');
    }, initialDelay + (index * staggerAmount));
    typingTimeouts.push(timeoutId);
  });
}

document.addEventListener("turbo:frame-load", function () {
  const nextButton = document.querySelector('#next');
  anime({
    targets: "#tutorial-content",
    opacity: [0, 1],
    translateY: [30, 0],
    duration: 500,
    easing: "easeOutExpo",
  });
  
  animateMessage(tutorialMessages[tutorialstage]);
  nextButton.addEventListener('click', () => {
    tutorialstage++;
    if (tutorialstage < tutorialMessages.length) {
      animateMessage(tutorialMessages[tutorialstage]);
      if (tutorialstage === tutorialMessages.length - 1) {
        nextButton.textContent = "Finish";
      }
    } else {
      anime({
        targets: "#tutorial-content",
        opacity: [1, 0],
        duration: 400,
        easing: 'easeInExpo'
      });
      anime({
        targets: "#pet",
        opacity: [0, 1],
        duration: 400,
        easing: 'easeInExpo'
      });
    }
  });
});
