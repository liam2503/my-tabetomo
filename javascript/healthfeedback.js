window.petSprite.interactive = true;
window.petSprite.buttonMode = true;

function onPetClicked() {
    console.log('Pet was clicked!');
    console.log('Dialogue Message:', window.petDialogueMessage);

    // Navigate to Turbo Frame
    Turbo.visit("/overlays/message.html", { frame: "messagebox" });
}

// Attach listener to sprite
window.petSprite.on('pointerdown', onPetClicked);

// Listen for Turbo Frame completion and run both text injection & animation
document.addEventListener("turbo:frame-load", (event) => {
    const frame = event.target;
    if (frame.id === "messagebox") {
        const dialogueDiv = frame.querySelector('#pet-text');
        if (dialogueDiv) {
            dialogueDiv.textContent = window.petDialogueMessage;

            // Animate after setting text
            animateTextInStage(frame);
        }
    }
});

// Animate typing effect
function animateTextInStage(stageElement) {
    typingTimeouts2.forEach((timeoutId) => clearTimeout(timeoutId));
    typingTimeouts2 = [];

    const textElements = stageElement.querySelectorAll(".animated-text");

    textElements.forEach((textEl) => {
        const text = textEl.textContent;
        const lettersHTML = text.replace(/\S/g, "<span class='letter'>$&</span>");
        textEl.innerHTML = lettersHTML;
    });

    const letters = stageElement.querySelectorAll(".letter");

    anime({
        targets: letters,
        opacity: [0, 1],
        translateY: [10, 0],
        easing: "easeOutExpo",
        duration: 600,
        delay: anime.stagger(50),
    });

    letters.forEach((letter, index) => {
        const timeoutId = setTimeout(() => {
            typing.play();
        }, index * 50);
        typingTimeouts2.push(timeoutId);
    });
}
