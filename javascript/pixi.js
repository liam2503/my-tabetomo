let pixiAppInitialized = false;

window.firebaseAuth.onAuthStateChanged(async (user) => {
  if (pixiAppInitialized) return;
  if (!window.firebaseDB || !window.firebaseAuth) {
    console.error("PIXI.js: Firebase not ready.");
    return;
  }

  pixiAppInitialized = true;

  console.log("PIXI.js: Firebase Auth State Changed. User:", user);
  if (user) {
    console.log("PIXI.js: User UID:", user.uid);
  } else {
    console.log("PIXI.js: No user logged in.");
  }

  // 1. Setup PIXI Application
  const app = new PIXI.Application();
  await app.init({
    width: 800,
    height: 600,
    backgroundAlpha: 0,
  });

  document.getElementById("pixi-container").appendChild(app.canvas);

  // --- Pet Configuration Object ---
  const petConfig = {
    cat: {
      basePath: "graphics/cat/",
      defaultSit: "sit/sprite_0.png",
      blinkFrames: ["sit/sprite_1.png", "sit/sprite_2.png", "sit/sprite_3.png"],
      walkFrames: [
        "walk/sprite_0.png",
        "walk/sprite_1.png",
        "walk/sprite_2.png",
        "walk/sprite_3.png",
        "walk/sprite_4.png",
        "walk/sprite_5.png",
        "walk/sprite_6.png",
        "walk/sprite_7.png",
      ],
      interactTexture: "cat_heart.png",
      sound: "sounds/meow.mp3",
      volume: 1.0,
      walkOffsetY: 20,
      walkScale: 0.5,
      flipMultiplier: (d) => (d === 1 ? -1 : 1),
      isAlwaysAnimated: false,
    },
    cat_uh: {
      basePath: "graphics/cat/",
      defaultSit: "sit_uh/sprite_0.png",
      blinkFrames: [
        "sit_uh/sprite_1.png",
        "sit_uh/sprite_2.png",
        "sit_uh/sprite_3.png",
        "sit_uh/sprite_4.png",
        "sit_uh/sprite_5.png",
      ],
      walkFrames: [
        "walk_uh/sprite_0.png",
        "walk_uh/sprite_1.png",
        "walk_uh/sprite_2.png",
        "walk_uh/sprite_3.png",
        "walk_uh/sprite_4.png",
        "walk_uh/sprite_5.png",
      ],
      interactTexture: "cat_sad.png",
      sound: "sounds/meow.mp3",
      volume: 1.0,
      walkOffsetY: 20,
      walkScale: 0.5,
      flipMultiplier: (d) => (d === 1 ? -1 : 1),
      isAlwaysAnimated: false,
    },
    bunny: {
      basePath: "graphics/rabbit/",
      defaultSit: "sit/sprite_1.png",
      blinkFrames: [
        "sit/sprite_2.png",
        "sit/sprite_3.png",
        "sit/sprite_4.png",
        "sit/sprite_5.png",
        "sit/sprite_6.png",
      ],
      walkFrames: [
        "jump/sprite_0.png",
        "jump/sprite_1.png",
        "jump/sprite_2.png",
        "jump/sprite_3.png",
        "jump/sprite_4.png",
        "jump/sprite_5.png",
        "jump/sprite_6.png",
        "jump/sprite_7.png",
        "jump/sprite_8.png",
      ],
      interactTexture: "rabbit_heart.png",
      sound: "sounds/squeak.mp3",
      volume: 2.0,
      walkOffsetY: 0,
      walkScale: 1.0,
      flipMultiplier: (d) => (d === 1 ? -1 : 1),
      isAlwaysAnimated: false,
    },
    bunny_uh: {
      basePath: "graphics/rabbit/",
      defaultSit: "sit_uh/sprite_0.png",
      blinkFrames: [
        "sit_uh/sprite_1.png",
        "sit_uh/sprite_2.png",
        "sit_uh/sprite_3.png",
        "sit_uh/sprite_4.png",
        "sit_uh/sprite_5.png",
      ],
      //I didn't expect rabbit_uh to move but I guess i have to make the one moving.
      walkFrames: [
        "walk_uh/sprite_1.png",
        "walk_uh/sprite_2.png",
        "walk_uh/sprite_3.png",
        "walk_uh/sprite_4.png",
        "walk_uh/sprite_5.png",
      ],

      interactTexture: "rabbit_sad.png",
      sound: "sounds/squeak.mp3",
      volume: 2.0,
      walkOffsetY: 0,
      walkScale: 1.0,
      flipMultiplier: (d) => (d === 1 ? -1 : 1),
      isAlwaysAnimated: false,
    },
    slime: {
      basePath: "graphics/slime/",
      animationFrames: [
        "h/sprite_0.png",
        "h/sprite_1.png",
        "h/sprite_2.png",
        "h/sprite_3.png",
        "h/sprite_4.png",
        "h/sprite_5.png",
        "h/sprite_6.png",
      ],
      defaultSit: "h/sprite_0.png",
      blinkFrames: [],
      walkFrames: [],
      interactTexture: "slime_heart.png",
      sound: "sounds/squish.mp3",
      volume: 0.7,
      walkOffsetY: 0,
      walkScale: 1.0,
      flipMultiplier: (d) => (d === 1 ? 1 : -1),
      isAlwaysAnimated: true,
      animationSpeed: 0.08,
    },
    slime_uh: {
      basePath: "graphics/slime/",
      animationFrames: [
        "uh/sprite_0.png",
        "uh/sprite_1.png",
        "uh/sprite_2.png",
        "uh/sprite_3.png",
        "uh/sprite_4.png",
        "uh/sprite_5.png",
      ],
      defaultSit: "uh/sprite_0.png",
      blinkFrames: [],
      walkFrames: [],
      interactTexture: "slime_sad.png",
      sound: "sounds/squish.mp3",
      volume: 0.7,
      walkOffsetY: 0,
      walkScale: 1.0,
      flipMultiplier: (d) => (d === 1 ? 1 : -1),
      isAlwaysAnimated: true,
      animationSpeed: 0.08,
    },
  };

  // --- Background Configuration ---
  const backgroundConfig = {
    "Blue Living Room": {
      cat: -115,
      bunny: -75,
      slime: -125,
      cat_uh: -115,
      bunny_uh: -75,
      slime_uh: -125,
    },
    "Pink Bedroom": {
      cat: -75,
      bunny: 20,
      slime: -40, 
      cat_uh: -75,
      bunny_uh: 20,
      slime_uh: -40,
    },
    "Grey Living Room": {
      cat: 35,
      bunny: 70,
      slime: 25,
      cat_uh: 35,
      bunny_uh: 70,
      slime_uh: 25,
    },
    "Gamer's Room": {
      cat: 125,
      bunny: 165,
      slime: 105,
      cat_uh: 125,
      bunny_uh: 165,
      slime_uh: 105,
    },
    "Medieval Castle": {
      cat: 40,
      bunny: 75,
      slime: 35, 
      cat_uh: 40,
      bunny_uh: 75,
      slime_uh: 35,
    },
  };

  // --- Firestore Fetch ---
  let selectedPetType = "cat";
  let selectedBackground = "Blue Living Room";
  // ADDED: Default tutorial state to true. It will only be false if explicitly set in Firestore.
  let tutorialIsComplete = true;

  try {
    if (user) {
      const db = window.firebaseDB;
      const userDocRef = db.collection("users").doc(user.uid);
      const docSnap = await userDocRef.get();

      if (docSnap.exists) {
        const userData = docSnap.data();
        if (userData.selectedPet && petConfig[userData.selectedPet]) {
          selectedPetType = userData.selectedPet;
        }
        if (
          userData.selectedBackground &&
          backgroundConfig[userData.selectedBackground]
        ) {
          selectedBackground = userData.selectedBackground;
        }
        // ADDED: Check the tutorialCompleted flag.
        if (userData.tutorialCompleted == false) {
          tutorialIsComplete = false;
        }
        userStatus = "unhealthy";
        if (userData.healthStatus === "unhealthy") {
          userStatus = "unhealthy";
          if (selectedPetType === "cat") selectedPetType = "cat_uh";
          else if (selectedPetType === "bunny") selectedPetType = "bunny_uh";
          else if (selectedPetType === "slime") selectedPetType = "slime_uh";
        } else {
          userStatus = "healthy";
        }
      } 
    } 
  } catch (error) {
    console.error(
      "PIXI.js: Error fetching user settings from Firestore:",
      error
    );
  }

  userStatus = "unhealthy";

  if (userStatus == "unhealthy") {
    if (selectedPetType == "cat") selectedPetType = "cat_uh";
    else if (selectedPetType == "bunny") selectedPetType = "bunny_uh";
    else if (selectedPetType == "slime") selectedPetType = "slime_uh";
  }

  // --- Set Final Configuration After Fetching ---
  const currentPetData = petConfig[selectedPetType];
  const globalYOffset =
    backgroundConfig[selectedBackground]?.[selectedPetType] ?? 0;

  if (!currentPetData) {
    console.error(
      `PIXI.js: CRITICAL ERROR: Pet type "${selectedPetType}" not found, defaulting to cat.`
    );
    selectedPetType = "cat";
    currentPetData = petConfig[selectedPetType];
  }

  console.log(`PIXI.js: Final Pet selected: ${selectedPetType}`);
  console.log(
    `PIXI.js: Final Background selected: ${selectedBackground} (Y-Offset: ${globalYOffset})`
  );

  // --- Asset Loading ---
  const defaultSitFrameLoc =
    currentPetData.basePath + currentPetData.defaultSit;
  let assetsToLoad = [
    defaultSitFrameLoc,
    currentPetData.basePath + currentPetData.interactTexture,
    currentPetData.sound,
  ];
  if (currentPetData.isAlwaysAnimated) {
    assetsToLoad = assetsToLoad.concat(
      currentPetData.animationFrames.map((f) => currentPetData.basePath + f)
    );
  } else {
    assetsToLoad = assetsToLoad.concat(
      currentPetData.blinkFrames.map((f) => currentPetData.basePath + f),
      currentPetData.walkFrames.map((f) => currentPetData.basePath + f)
    );
  }
  const allTextures = await PIXI.Assets.load(assetsToLoad);

  // --- Asset and Sound Initialization ---
  const defaultSitTexture = allTextures[defaultSitFrameLoc];
  let baseAnimationTextures, blinkAnimationTextures, walkAnimationTextures;
  if (currentPetData.isAlwaysAnimated) {
    baseAnimationTextures = currentPetData.animationFrames.map(
      (f) => allTextures[currentPetData.basePath + f]
    );
    blinkAnimationTextures = baseAnimationTextures;
    walkAnimationTextures = baseAnimationTextures;
  } else {
    blinkAnimationTextures = currentPetData.blinkFrames.map(
      (f) => allTextures[currentPetData.basePath + f]
    );
    walkAnimationTextures = currentPetData.walkFrames.map(
      (f) => allTextures[currentPetData.basePath + f]
    );
  }
  const interactTexture =
    allTextures[currentPetData.basePath + currentPetData.interactTexture];
  const petSound = new Howl({
    src: [currentPetData.sound],
    volume: currentPetData.volume,
  });

  // --- Sprite Creation ---
  let pet;
  if (currentPetData.isAlwaysAnimated) {
    pet = new PIXI.AnimatedSprite(baseAnimationTextures);
    pet.animationSpeed = currentPetData.animationSpeed;
    pet.loop = true;
    pet.play();
  } else {
    pet = new PIXI.Sprite(defaultSitTexture);
  }

  // --- Global State ---
  let blinkTimeout;
  let walkTimeout;
  let currentActiveSprite = pet;
  let petState = "sitting";
  const walkSpeed = 0.5;
  let walkDirection = 1;

  // --- Helper Functions ---
  function resizeSprite(sprite, app) {
    const windowWidth = window.innerWidth;
    const windowHeight = window.innerHeight;
    const referenceTexture = currentPetData.isAlwaysAnimated
      ? baseAnimationTextures[0]
      : defaultSitTexture;
    const scaleX = windowWidth / referenceTexture.width;
    const scaleY = windowHeight / referenceTexture.height;
    const baseScale = Math.min(scaleX, scaleY);
    sprite.scale.set(baseScale * 0.4);
    if (
      currentPetData.isAlwaysAnimated &&
      sprite === pet &&
      petState !== "walking"
    ) {
      sprite.x = app.screen.width / 2;
    } else if (!currentPetData.isAlwaysAnimated) {
      sprite.x = app.screen.width / 2;
    }
    sprite.y = app.screen.height / 2 + 70 + globalYOffset;
    sprite.anchor.set(0.5);
  }

  resizeSprite(pet, app);

  // --- Main Scheduler and Event Handling ---
  // ADDED: Wrap all pet logic in a check for tutorial completion.
  if (tutorialIsComplete) {
    console.log("PIXI.js: Tutorial complete, showing pet.");
    app.stage.addChild(pet);

    pet.interactive = true;
    pet.cursor = "pointer";
    pet.on("pointerdown", handleInteraction);

    function handleInteraction() {
      clearTimeout(blinkTimeout);
      clearTimeout(walkTimeout);

      if (petState === "walking") {
        app.ticker.remove(movePet);
      }

      if (currentActiveSprite !== pet) {
        app.stage.removeChild(currentActiveSprite);
        app.stage.addChild(pet);
        currentActiveSprite = pet;
      }

      petState = "sitting";

      if (currentPetData.isAlwaysAnimated) {
        pet.stop();
        pet.texture = interactTexture;
      } else {
        pet.texture = interactTexture;
      }

      petSound.play();

      setTimeout(() => {
        if (currentPetData.isAlwaysAnimated) {
          pet.textures = baseAnimationTextures;
          pet.play();
        } else {
          pet.texture = defaultSitTexture;
        }
        scheduleNextAction();
      }, 400);
    }

    function startBlinkAnimation() {
      if (currentPetData.isAlwaysAnimated) {
        if (!pet.playing) pet.play();
        scheduleNextAction();
        return;
      }
      if (petState === "sitting" && currentActiveSprite === pet) {
        const blinkSprite = new PIXI.AnimatedSprite(blinkAnimationTextures);
        blinkSprite.animationSpeed = 0.1;
        blinkSprite.loop = false;
        blinkSprite.anchor.copyFrom(pet.anchor);
        blinkSprite.scale.copyFrom(pet.scale);
        blinkSprite.position.copyFrom(pet.position);
        blinkSprite.interactive = true;
        blinkSprite.cursor = "pointer";
        blinkSprite.on("pointerdown", handleInteraction);
        app.stage.removeChild(pet);
        app.stage.addChild(blinkSprite);
        currentActiveSprite = blinkSprite;
        blinkSprite.play();
        blinkSprite.onComplete = () => {
          app.stage.removeChild(blinkSprite);
          app.stage.addChild(pet);
          currentActiveSprite = pet;
          if (pet.texture !== defaultSitTexture) {
            pet.texture = defaultSitTexture;
          }
          scheduleNextAction();
        };
      } else {
        scheduleNextAction();
      }
    }

    function movePet() {
      if (petState !== "walking") {
        app.ticker.remove(movePet);
        return;
      }
      currentActiveSprite.x += walkDirection * walkSpeed;
      const halfWidth = currentActiveSprite.width / 2;
      if (
        currentActiveSprite.x - halfWidth < 0 ||
        currentActiveSprite.x + halfWidth > app.screen.width
      ) {
        endWalkAnimation();
      }
    }

    function startWalkAnimation() {
      if (petState === "sitting" && currentActiveSprite === pet) {
        petState = "walking";
        let walkSprite;
        if (currentPetData.isAlwaysAnimated) {
          walkSprite = pet;
          if (!walkSprite.playing) walkSprite.play();
          walkSprite.animationSpeed = currentPetData.animationSpeed;
        } else {
          walkSprite = new PIXI.AnimatedSprite(walkAnimationTextures);
          walkSprite.animationSpeed = 0.15;
          walkSprite.loop = true;
        }

        walkSprite.anchor.copyFrom(pet.anchor);
        const willWalkRight = Math.random() < 0.5;
        walkDirection = willWalkRight ? 1 : -1;
        const baseSpriteScaleX = pet.scale.x * currentPetData.walkScale;
        walkSprite.scale.x =
          currentPetData.flipMultiplier(walkDirection) * baseSpriteScaleX;
        walkSprite.scale.y = pet.scale.y * currentPetData.walkScale;

        if (!currentPetData.isAlwaysAnimated) {
          walkSprite.x = pet.x;
        }
        walkSprite.y = pet.y + currentPetData.walkOffsetY;

        if (!currentPetData.isAlwaysAnimated) {
          walkSprite.interactive = true;
          walkSprite.cursor = "pointer";
          walkSprite.on("pointerdown", handleInteraction);
        }

        if (currentActiveSprite !== walkSprite) {
          app.stage.removeChild(pet);
          app.stage.addChild(walkSprite);
        }
        currentActiveSprite = walkSprite;
        currentActiveSprite.play();
        app.ticker.add(movePet);
        const walkDuration = Math.random() * (4000 - 2000) + 2000;
        walkTimeout = setTimeout(endWalkAnimation, walkDuration);
      } else {
        scheduleNextAction();
      }
    }

    function endWalkAnimation() {
      if (petState === "walking") {
        app.ticker.remove(movePet);
        if (currentActiveSprite === pet && currentPetData.isAlwaysAnimated) {
          pet.y = currentActiveSprite.y - currentPetData.walkOffsetY;
          pet.scale.set(
            Math.abs(currentActiveSprite.scale.x) / currentPetData.walkScale,
            Math.abs(currentActiveSprite.scale.y) / currentPetData.walkScale
          );
          pet.animationSpeed = currentPetData.animationSpeed;
        } else if (currentActiveSprite instanceof PIXI.AnimatedSprite) {
          currentActiveSprite.stop();
          currentActiveSprite.off("pointerdown", handleInteraction);
          pet.x = currentActiveSprite.x;
          pet.y = currentActiveSprite.y - currentPetData.walkOffsetY;
          pet.scale.set(
            Math.abs(currentActiveSprite.scale.x) / currentPetData.walkScale,
            Math.abs(currentActiveSprite.scale.y) / currentPetData.walkScale
          );
          app.stage.removeChild(currentActiveSprite);
          app.stage.addChild(pet);
        }
        currentActiveSprite = pet;
        pet.texture = defaultSitTexture;
        petState = "sitting";
      }
      scheduleNextAction();
    }

    function scheduleNextAction() {
      clearTimeout(blinkTimeout);
      clearTimeout(walkTimeout);
      const isWalkingLikely = Math.random() < 0.6;
      if (isWalkingLikely) {
        const delayBeforeWalk = Math.random() * (5000 - 3000) + 3000;
        walkTimeout = setTimeout(startWalkAnimation, delayBeforeWalk);
      } else {
        if (currentPetData.isAlwaysAnimated) {
          if (!pet.playing) pet.play();
          scheduleNextAction();
        } else {
          const randomDelay = Math.random() * (4000 - 2000) + 2000;
          blinkTimeout = setTimeout(startBlinkAnimation, randomDelay);
        }
      }
    }

    scheduleNextAction();

    function handleResize() {
      if (currentActiveSprite === pet) {
        resizeSprite(pet, app);
        if (petState === "walking" && currentPetData.isAlwaysAnimated) {
          pet.y =
            app.screen.height / 2 +
            70 +
            globalYOffset +
            currentPetData.walkOffsetY;
        }
      } else {
        const windowWidth = window.innerWidth;
        const windowHeight = window.innerHeight;
        const referenceTexture = currentPetData.isAlwaysAnimated
          ? baseAnimationTextures[0]
          : defaultSitTexture;
        const baseScale = Math.min(
          windowWidth / referenceTexture.width,
          windowHeight / referenceTexture.height
        );
        const dynamicWalkScale = baseScale * 0.4 * currentPetData.walkScale;
        currentActiveSprite.scale.x =
          currentPetData.flipMultiplier(walkDirection) * dynamicWalkScale;
        currentActiveSprite.scale.y = dynamicWalkScale;
        currentActiveSprite.y =
          app.screen.height / 2 +
          70 +
          globalYOffset +
          currentPetData.walkOffsetY;
      }
    }
    window.addEventListener("resize", handleResize);
    handleResize();
  } else {
    console.log("PIXI.js: Tutorial not complete, hiding pet.");
    // If the tutorial is not complete, we do nothing. The pet is not added to the stage,
    // and no event listeners or animations are started.
  }
});
