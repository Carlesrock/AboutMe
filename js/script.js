const menuButton = document.querySelector(".menu-toggle");
const menu = document.querySelector("#main-menu");
const revealItems = document.querySelectorAll(".reveal");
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

document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeMenu();
});

window.addEventListener("resize", () => {
    if (window.innerWidth > 900) closeMenu();
});
