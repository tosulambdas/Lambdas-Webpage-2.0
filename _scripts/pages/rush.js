// Opens and closes the frequently asked questions.
document.querySelectorAll(".accordion").forEach((button) => {
  button.addEventListener("click", () => {
    const panel = button.nextElementSibling;
    const open = button.classList.toggle("active");
    panel.style.maxHeight = open ? `${panel.scrollHeight}px` : null;
    button.querySelector(".arrow").classList.toggle("rotate", open);
  });
});
