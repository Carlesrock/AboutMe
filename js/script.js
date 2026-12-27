const menuButton = document.querySelector(".menu-toggle");
const menu = document.querySelector("#main-menu");
const revealItems = document.querySelectorAll(".reveal");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
const pageLoader = document.querySelector(".page-loader");

if (pageLoader) {
    const minLoadingDuration = 500;
    const loadingStartedAt = performance.now();

    window.addEventListener("load", () => {
        const remainingDuration = Math.max(
            0,
            minLoadingDuration - (performance.now() - loadingStartedAt)
        );

        window.setTimeout(() => pageLoader.classList.add("is-hidden"), remainingDuration);
    }, { once: true });
}

const closeMenu = () => {
    if (!menuButton || !menu) return;

    menuButton.setAttribute("aria-expanded", "false");
    menuButton.setAttribute("aria-label", "Open menu");
    menu.classList.remove("is-open");
    document.body.classList.remove("menu-open");
};

if (menuButton && menu) {
    menuButton.addEventListener("click", () => {
        const isOpen = menuButton.getAttribute("aria-expanded") === "true";
        menuButton.setAttribute("aria-expanded", String(!isOpen));
        menuButton.setAttribute("aria-label", isOpen ? "Open menu" : "Close menu");
        menu.classList.toggle("is-open", !isOpen);
        document.body.classList.toggle("menu-open", !isOpen);
    });

    menu.addEventListener("click", (event) => {
        if (event.target.closest("a")) closeMenu();
    });
}

if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) return;
                entry.target.classList.add("is-visible");
                revealObserver.unobserve(entry.target);
            });
        },
        { threshold: 0.12, rootMargin: "0px 0px -50px 0px" }
    );

    revealItems.forEach((item) => revealObserver.observe(item));
} else {
    revealItems.forEach((item) => item.classList.add("is-visible"));
}

const scrollProgress = document.createElement("div");
scrollProgress.className = "scroll-progress";
scrollProgress.setAttribute("aria-hidden", "true");
document.body.prepend(scrollProgress);

let scrollFrame = 0;
const updateScrollProgress = () => {
    const scrollableHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = scrollableHeight > 0 ? window.scrollY / scrollableHeight : 0;
    scrollProgress.style.setProperty("--scroll-progress", Math.min(1, Math.max(0, progress)));
};

window.addEventListener("scroll", () => {
    if (scrollFrame) return;
    scrollFrame = requestAnimationFrame(() => {
        updateScrollProgress();
        scrollFrame = 0;
    });
}, { passive: true });

window.addEventListener("resize", updateScrollProgress);
updateScrollProgress();

if (finePointer && !reduceMotion) {
    document.body.classList.add("has-ambient-glow");

    let pointerFrame = 0;
    let pointerX = 0;
    let pointerY = 0;

    window.addEventListener("pointermove", (event) => {
        pointerX = event.clientX;
        pointerY = event.clientY;

        if (pointerFrame) return;
        pointerFrame = requestAnimationFrame(() => {
            document.documentElement.style.setProperty("--pointer-x", `${pointerX}px`);
            document.documentElement.style.setProperty("--pointer-y", `${pointerY}px`);
            pointerFrame = 0;
        });
    }, { passive: true });

    const tiltCards = document.querySelectorAll(".focus-card, .credential-card, .timeline-item, .hobby-card, .project-preview");

    tiltCards.forEach((card) => {
        card.classList.add("tilt-card");

        card.addEventListener("pointerenter", () => card.classList.add("tilt-active"));
        card.addEventListener("pointermove", (event) => {
            const bounds = card.getBoundingClientRect();
            const x = (event.clientX - bounds.left) / bounds.width;
            const y = (event.clientY - bounds.top) / bounds.height;
            const tiltX = (0.5 - y) * 5;
            const tiltY = (x - 0.5) * 5;

            card.style.setProperty("--tilt-x", `${tiltX.toFixed(2)}deg`);
            card.style.setProperty("--tilt-y", `${tiltY.toFixed(2)}deg`);
            card.style.setProperty("--card-x", `${(x * 100).toFixed(1)}%`);
            card.style.setProperty("--card-y", `${(y * 100).toFixed(1)}%`);
        });
        card.addEventListener("pointerleave", () => {
            card.classList.remove("tilt-active");
            card.style.setProperty("--tilt-x", "0deg");
            card.style.setProperty("--tilt-y", "0deg");
            card.style.setProperty("--card-x", "50%");
            card.style.setProperty("--card-y", "50%");
        });
    });
}

document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeMenu();
});

window.addEventListener("resize", () => {
    if (window.innerWidth > 900) closeMenu();
});
