(() => {
    const FLOWER_IMAGES = [
        "../../assets/images/flowers/blue.png",
        "../../assets/images/flowers/pink.png",
        "../../assets/images/flowers/purple.png",
    ];

    const field = document.getElementById("flower-field");

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        return;
    }

    const random = (min, max) => Math.random() * (max - min) + min;
    const pick = (arr) => arr[Math.floor(random(0, arr.length))];

    // Same ranges as the original one-shot sketch, just slowed down so a
    // continuous, ever-present animation reads as calm background ambience
    // rather than something demanding attention.
    const MIN_SIZE = 28;
    const MAX_SIZE = 72;
    const MIN_FALL = 7;
    const MAX_FALL = 12;
    const MIN_SPIN = 3;
    const MAX_SPIN = 7;

    // The original sketch kept roughly this many flowers in the air at once
    // (one burst, sized to the viewport). Spawning continuously at a rate
    // matched to that same density keeps the same "few flowers falling" feel,
    // just kept going instead of stopping after one pass.
    const concurrentTarget = Math.max(24, Math.min(70, Math.round(window.innerWidth / 70)));
    const avgFallDuration = (MIN_FALL + MAX_FALL) / 2;
    const baseInterval = avgFallDuration / concurrentTarget;

    let spawnTimer = null;

    const spawnFlower = () => {
        const size = random(MIN_SIZE, MAX_SIZE);
        const left = random(-2, 98);
        const fallDuration = random(MIN_FALL, MAX_FALL);
        const spinDuration = random(MIN_SPIN, MAX_SPIN);

        const flower = document.createElement("div");
        flower.className = "flower";
        flower.style.left = `${left}vw`;
        flower.style.width = `${size}px`;
        flower.style.animationDuration = `${fallDuration}s`;

        const img = document.createElement("img");
        img.src = pick(FLOWER_IMAGES);
        img.decoding = "async";
        img.style.animationDuration = `${spinDuration}s`;
        img.style.animationDirection = Math.random() < 0.5 ? "normal" : "reverse";
        flower.appendChild(img);

        // Clean up once it's fallen off the bottom, so the DOM doesn't grow
        // forever while the page sits open.
        flower.addEventListener("animationend", () => flower.remove());

        field.appendChild(flower);
    };

    const scheduleNext = () => {
        spawnTimer = window.setTimeout(() => {
            spawnFlower();
            scheduleNext();
        }, random(baseInterval * 0.5, baseInterval * 1.5) * 1000);
    };

    // Pause spawning while the tab is hidden so it's not doing pointless work
    // in the background.
    document.addEventListener("visibilitychange", () => {
        if (document.hidden) {
            window.clearTimeout(spawnTimer);
        } else {
            scheduleNext();
        }
    });

    scheduleNext();
})();
