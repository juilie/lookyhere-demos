(() => {
    const FLOWER_IMAGES = [
        "../../assets/images/flowers/blue.png",
        "../../assets/images/flowers/pink.png",
        "../../assets/images/flowers/purple.png",
    ];

    const field = document.getElementById("flower-field");
    const page = document.getElementById("page");

    const reveal = () => {
        page.classList.add("visible");
        document.body.classList.add("revealed");
    };

    // Respect reduced-motion: skip the intro entirely and just show the page.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        field.remove();
        reveal();
        return;
    }

    const random = (min, max) => Math.random() * (max - min) + min;
    const pick = (arr) => arr[Math.floor(random(0, arr.length))];

    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const isSmallScreen = vw < 700;

    // Fewer, bigger flowers on small screens: same visual coverage, far fewer
    // DOM nodes and animated layers, which is what actually keeps this smooth
    // on phones.
    const MIN_SIZE = isSmallScreen ? 85 : 60;
    const MAX_SIZE = isSmallScreen ? 140 : 110;
    const COL_STEP_FACTOR = 0.38; // horizontal spacing between columns, as a fraction of flower size - tight overlap
    const ROW_STEP_FACTOR = 0.42; // vertical spacing between stacked flowers, as a fraction of flower size - tight overlap
    const JITTER_FACTOR = 0.9; // how far a flower can wander sideways from its column line, as a fraction of the column step
    const MAX_FLOWERS = isSmallScreen ? 500 : 2200; // safety cap so extreme viewports can't runaway

    const fragment = document.createDocumentFragment();
    let totalCount = 0;
    let maxFinishTime = 0;

    let x = -MAX_SIZE * 0.6;

    while (x < vw + MAX_SIZE * 0.6 && totalCount < MAX_FLOWERS) {
        const colSize = random(MIN_SIZE, MAX_SIZE);
        const stepX = colSize * COL_STEP_FACTOR;
        const rowStep = colSize * ROW_STEP_FACTOR;

        // How many flowers stacked above the viewport are needed so the column
        // stays visually solid all the way from top to bottom as it falls.
        const neededSpan = vh + colSize * 2;
        const rows = Math.max(1, Math.ceil(neededSpan / rowStep));

        // Every flower in this column shares roughly the same fall timing so the
        // whole stack moves together as a block - that's what keeps the column
        // covered with no gaps while it's in transit. A little per-row jitter is
        // added below so the motion doesn't look mechanical.
        const colDuration = random(3.2, 4.8);
        const colDelay = random(0, 0.5);

        // Distance needed so that even the flower furthest back in the stack
        // clears the bottom of the viewport before the animation ends. Extra
        // buffer covers the small per-row timing jitter added below.
        const fallDistance = vh + colSize * 2.5 + (rows - 1) * rowStep;

        for (let r = 0; r < rows && totalCount < MAX_FLOWERS; r++) {
            const top = -colSize - r * rowStep + random(-rowStep * 0.25, rowStep * 0.25);
            const jitterX = random(-stepX * JITTER_FACTOR, stepX * JITTER_FACTOR);
            // Vary each flower's own size around the column's base size so
            // repeating circles don't line up into a regular, stripe-like
            // pattern.
            const size = colSize * random(0.78, 1.22);

            const flower = document.createElement("div");
            flower.className = "flower";
            flower.style.left = `${x + jitterX}px`;
            flower.style.top = `${top}px`;
            flower.style.width = `${size}px`;
            flower.style.animationDuration = `${colDuration + random(-0.15, 0.15)}s`;
            flower.style.animationDelay = `${Math.max(0, colDelay + random(-0.1, 0.1))}s`;
            flower.style.setProperty("--fall-distance", `${fallDistance}px`);

            const img = document.createElement("img");
            img.src = pick(FLOWER_IMAGES);
            img.decoding = "async";
            img.style.animationDuration = `${random(1.2, 3.5)}s`;
            img.style.animationDirection = Math.random() < 0.5 ? "normal" : "reverse";
            flower.appendChild(img);

            fragment.appendChild(flower);
            totalCount++;
        }

        maxFinishTime = Math.max(maxFinishTime, colDuration + colDelay + 0.25);
        x += stepX;
    }

    field.appendChild(fragment);

    // Once the last column has fully fallen through, fade the flower field
    // out, reveal the page underneath, and drop the (now invisible) flowers
    // from the DOM so their infinite spin animations stop consuming CPU.
    window.setTimeout(() => {
        field.classList.add("done");
        reveal();
        window.setTimeout(() => field.remove(), 700);
    }, maxFinishTime * 1000 + 150);
})();
