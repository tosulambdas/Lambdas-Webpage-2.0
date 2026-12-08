// Mobile menu
const hero = document.querySelector(".hero");
document.querySelector(".menu-toggle").addEventListener("click", () => hero.classList.toggle("menu-open"));

// Photo carousel
new IdealImageSlider.Slider({ selector: "#slider", height: 700, interval: 4000 }).start();

// Numbers that count up
document.querySelectorAll("[data-count]").forEach((counter) => {
  const target = Number(counter.dataset.count);
  let shown = 0;
  const timer = setInterval(() => {
    counter.textContent = shown;
    if (shown++ >= target) clearInterval(timer);
  }, 175);
});
