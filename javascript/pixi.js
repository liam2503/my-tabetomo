(async () => {
  const petStateConfig = {
    healthy: {
      folder: "graphics/cat_healthy/",
      frameCount: 8,
    },
    superhealthy: {
      folder: "graphics/cat_superhealthy/",
      frameCount: 9,
    },
    unhealthy: {
      folder: "graphics/cat_unhealthy/",
      frameCount: 5,
    },
  };

  const petStatus = await window.updateUserPetStatus();
  const currentState = petStateConfig[petStatus] || petStateConfig.healthy;

  const app = new PIXI.Application();
  await app.init({
    width: 800,
    height: 600,
    backgroundAlpha: 0,
  });
  document.getElementById("pixi-container").appendChild(app.canvas);

  const frames = [];
  for (let i = 0; i < currentState.frameCount; i++) {
    frames.push(`${currentState.folder}sprite_${i}.png`);
  }

  const interactTextureLoc = `${currentState.folder}Graphics/cat/healthy/sprite_heart.png`;
  const allTextures = await PIXI.Assets.load([...frames, interactTextureLoc]);

  const animationFrames = frames.map((frame) => allTextures[frame]);
  const interactTexture = allTextures[interactTextureLoc];

  const pet = new PIXI.AnimatedSprite(animationFrames);
  pet.animationSpeed = 0.07;
  pet.loop = true;
  pet.play();

  function resizePet(pet, app) {
    const windowWidth = window.innerWidth;
    const windowHeight = window.innerHeight;
    const scaleX = windowWidth / pet.texture.width;
    const scaleY = windowHeight / pet.texture.height;
    const scale = Math.min(scaleX, scaleY);

    pet.scale.set(scale * 0.4);
    pet.x = app.screen.width / 2;
    pet.y = app.screen.height / 2 + 70;
    pet.anchor.set(0.5);
  }

  resizePet(pet, app);
  app.stage.addChild(pet);

  pet.interactive = true;
  pet.cursor = "pointer";

  const meowSound = new Howl({
    src: ["sounds/meow.mp3"],
    volume: 0.5,
  });

  pet.on("pointerdown", () => {
    pet.stop();
    pet.texture = interactTexture;
    meowSound.play();
    setTimeout(() => {
      pet.textures = animationFrames;
      pet.play();
    }, 400);
  });

  window.addEventListener("resize", () => {
    resizePet(pet, app);
  });
})();
