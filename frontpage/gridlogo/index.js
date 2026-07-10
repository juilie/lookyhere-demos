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
    const concurrentTarget = Math.max(64, Math.min(70, Math.round(window.innerWidth / 70)));
    const avgFallDuration = (MIN_FALL + MAX_FALL) / 2;
    const baseInterval = avgFallDuration / concurrentTarget;

    let spawnTimer = null;

    // `progress` (0..1) starts the flower partway through its fall via a
    // negative animation-delay — used to pre-fill the sky on page load.
    const spawnFlower = (progress = 0) => {
        const size = random(MIN_SIZE, MAX_SIZE);
        const left = random(-2, 98);
        const fallDuration = random(MIN_FALL, MAX_FALL);
        const spinDuration = random(MIN_SPIN, MAX_SPIN);

        const flower = document.createElement("div");
        flower.className = "flower";
        flower.style.left = `${left}vw`;
        flower.style.width = `${size}px`;
        flower.style.animationDuration = `${fallDuration}s`;
        if (progress > 0) {
            flower.style.animationDelay = `${-fallDuration * progress}s`;
        }

        const img = document.createElement("img");
        img.src = pick(FLOWER_IMAGES);
        img.decoding = "async";
        img.style.animationDuration = `${spinDuration}s`;
        if (progress > 0) {
            // offset the spin too so pre-seeded flowers aren't all
            // at the same rotation
            img.style.animationDelay = `${-spinDuration * progress}s`;
        }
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

    // Pre-fill the sky at load: a full population of flowers already
    // mid-fall, instead of waiting ~10s for the field to fill up.
    for (let i = 0; i < concurrentTarget; i++) {
        spawnFlower(random(0.02, 0.95));
    }

    scheduleNext();

    // ------------------------------------------------------------------
    // Separate effect: flowers trailing behind the mouse. Desktop only —
    // touch devices have no meaningful cursor to trail behind.
    // ------------------------------------------------------------------
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
        return;
    }

    const trailField = document.createElement("div");
    trailField.className = "trail-field";
    document.body.appendChild(trailField);

    // spawn one flower every this-many pixels of mouse travel; spacing by
    // distance (not time) makes fast and slow movement leave the same trail
    const TRAIL_SPACING = 34;
    const TRAIL_MAX = 40;

    let lastX = null;
    let lastY = null;

    window.addEventListener("pointermove", (e) => {
        if (e.pointerType && e.pointerType !== "mouse") return;

        if (lastX !== null) {
            const dist = Math.hypot(e.clientX - lastX, e.clientY - lastY);
            if (dist < TRAIL_SPACING) return;
        }
        lastX = e.clientX;
        lastY = e.clientY;

        if (trailField.children.length >= TRAIL_MAX) return;

        const flower = document.createElement("div");
        flower.className = "trail-flower";
        flower.style.left = `${e.clientX}px`;
        flower.style.top = `${e.clientY}px`;
        flower.style.width = `${random(14, 26)}px`;
        flower.style.setProperty("--dx", `${random(-22, 22)}px`);
        flower.style.setProperty("--rot", `${random(-140, 140)}deg`);

        const img = document.createElement("img");
        img.src = pick(FLOWER_IMAGES);
        img.decoding = "async";
        flower.appendChild(img);

        flower.addEventListener("animationend", () => flower.remove());
        trailField.appendChild(flower);
    });
})();
