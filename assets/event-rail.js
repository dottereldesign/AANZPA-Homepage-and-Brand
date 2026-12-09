const rail = document.querySelector(".event-rail");
const controls = document.querySelector(".rail-controls");
const buttons = [...controls.querySelectorAll("button")];
function updateArrows() {
  buttons[0].disabled = rail.scrollLeft < 2;
  buttons[1].disabled = rail.scrollLeft + rail.clientWidth >= rail.scrollWidth - 2;
}
for (const button of buttons) {
  button.addEventListener("click", () => {
    const stride = rail.children[1].offsetLeft - rail.children[0].offsetLeft;
    rail.scrollBy({left: Number(button.dataset.step) * stride,
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth"});
  });
}
rail.addEventListener("scroll", updateArrows, {passive:true});
new ResizeObserver(updateArrows).observe(rail);
updateArrows();
