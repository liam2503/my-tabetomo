// PIXI Canvas - Start
  (async () => {     
      const app = new PIXI.Application();

      await app.init({
        resizeTo: window,
        antialias: true,
        width: window.innerWidth,
        height: window.innerHeight,
        backgroundAlpha: 0,
      });
      document.getElementById('pixi').appendChild(app.view);
      app.view.style.position = 'absolute';
  })();
// PIXI Canvas - End


// ANIMATIONS - Start
    //Logo Wiggle Animation
    const logo = document.getElementById('logo');

    logo.addEventListener('mouseenter', () => {
      anime({
        targets: logo,
        rotate: [
          { value: -3, duration: 100 },
          { value: 3, duration: 100 },
          { value: -1, duration: 100 },
          { value: 0, duration: 100 }
        ],
        easing: 'easeInOutSine'
      });
    });


    // Toolbar Entrance Animation
    window.addEventListener('DOMContentLoaded', () => {
      anime({
        targets: '#icon-toolbar',
        translateY: [50, 0], 
        opacity: [0, 1],
        delay: 1000,
        duration: 800,
        easing: 'easeOutExpo'
      });

      anime({
        targets: '#logo, #user-icon, #date-display',
        opacity: [0, 1],
        delay: 1500,
        duration: 800,
        easing: 'easeOutExpo'
      });

      anime({
        targets: '#info-icon',
        opacity: [0, 1],
        delay: 2500,
        duration: 150,
        easing: 'easeOutExpo'
      });

      anime({
        targets: '#heart-icon , #icon-shell-1',
        opacity: [0, 1], 
        delay: 2600,
        duration: 150,
        easing: 'easeOutExpo'
      });

      anime({
        targets: '#food-icon',
        opacity: [0, 1],
        delay: 2700,
        duration: 150,
        easing: 'easeOutExpo'
      });
    });
// ANIMATIONS - End


// CURRENT DATE - Start
const dateElement = document.getElementById('date-display');
const today = new Date();
const options = { year: 'numeric', month: 'long', day: 'numeric' };
dateElement.textContent = today.toLocaleDateString(undefined, options);
// CURRENT DATE - end

