/* ============================================================
   UMUSA — welcome snowfall
   A quiet layer of drifting snow behind the welcome artwork.
   ============================================================ */
(function () {
  'use strict';

  var stage = document.querySelector('.welcome-stage');
  if (!stage || !window.anime) return;
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  var layer = document.createElement('div');
  layer.className = 'snowfall';
  layer.setAttribute('aria-hidden', 'true');
  stage.appendChild(layer);

  var narrow = window.matchMedia('(max-width: 900px)').matches;
  var count = narrow ? 26 : 46;
  var flakes = [];
  var stageHeight = stage.clientHeight || 720;

  function rand(min, max) {
    return min + Math.random() * (max - min);
  }

  for (var i = 0; i < count; i++) {
    var flake = document.createElement('span');
    var size = rand(1.5, 4.2);
    flake.className = 'snowflake';
    flake.style.left = rand(0, 100) + '%';
    flake.style.width = size.toFixed(1) + 'px';
    flake.style.height = size.toFixed(1) + 'px';
    layer.appendChild(flake);
    flakes.push(flake);

    anime({
      targets: flake,
      translateY: [
        { value: rand(-stageHeight * 0.35, 0), duration: 0 },
        { value: stageHeight + 24, duration: rand(9000, 17000) }
      ],
      translateX: [
        { value: 0, duration: 0 },
        { value: rand(-38, 38), duration: rand(3500, 6500) },
        { value: rand(-38, 38), duration: rand(3500, 6500) }
      ],
      opacity: [
        { value: 0, duration: 0 },
        { value: rand(0.22, 0.68), duration: rand(1200, 2600) },
        { value: rand(0.22, 0.68), duration: rand(4000, 8000) },
        { value: 0, duration: rand(1600, 2600) }
      ],
      delay: rand(0, 9000),
      duration: rand(9000, 17000),
      easing: 'linear',
      loop: true
    });
  }

  // Re-measure after fonts/layout settle so the snow reaches the true bottom.
  window.setTimeout(function () {
    var nextHeight = stage.clientHeight || stageHeight;
    if (Math.abs(nextHeight - stageHeight) > 40) {
      stageHeight = nextHeight;
      flakes.forEach(function (flake) {
        anime.remove(flake);
        anime({
          targets: flake,
          translateY: [
            { value: 0, duration: 0 },
            { value: stageHeight + 24, duration: rand(9000, 17000) }
          ],
          translateX: [
            { value: 0, duration: 0 },
            { value: rand(-38, 38), duration: rand(3500, 6500) },
            { value: rand(-38, 38), duration: rand(3500, 6500) }
          ],
          opacity: [
            { value: 0, duration: 0 },
            { value: rand(0.22, 0.68), duration: rand(1200, 2600) },
            { value: 0, duration: rand(1600, 2600) }
          ],
          delay: rand(0, 5000),
          duration: rand(9000, 17000),
          easing: 'linear',
          loop: true
        });
      });
    }
  }, 900);
})();
