const samples = [
  ["How is the model evaluated?", "“For imbalanced data, report precision, recall, and F1 alongside the confusion matrix.”"],
  ["How is the document split?", "“Split the extracted PDF text into 500-character chunks with 80 characters of overlap.”"],
];
const buttons = document.querySelectorAll("[data-sample]");
buttons.forEach((button) => {
  button.addEventListener("click", () => {
    const [question, passage] = samples[Number(button.dataset.sample)];
    document.querySelector("#question").textContent = question;
    document.querySelector("#passage").textContent = passage;
    buttons.forEach((item) => item.setAttribute("aria-pressed", String(item === button)));
  });
});

const canvas = document.querySelector("#network");
const context = canvas.getContext("2d");
function drawNetwork() {
  if (!context) return;
  const { width, height } = canvas.getBoundingClientRect();
  const pixelRatio = Math.min(devicePixelRatio || 1, 2);
  canvas.width = width * pixelRatio;
  canvas.height = height * pixelRatio;
  context.scale(pixelRatio, pixelRatio);
  context.fillStyle = "#9fbc8833";
  for (let x = 14; x < width; x += 16) {
    for (let y = 14; y < height; y += 16) context.fillRect(x, y, 1, 1);
  }
  const layers = [[.30,.50,.70],[.19,.35,.50,.65,.81],[.24,.42,.58,.76],[.50]];
  const nodes = layers.map((layer, index) => layer.map((y) => [width * (.13 + .246 * index), height * y]));
  nodes.slice(0, -1).forEach((layer, index) => {
    layer.forEach(([x,y]) => nodes[index + 1].forEach(([nextX,nextY]) => {
      context.beginPath();
      context.moveTo(x,y);
      context.bezierCurveTo((x + nextX) / 2,y,(x + nextX) / 2,nextY,nextX,nextY);
      context.strokeStyle = "#b9e78655";
      context.stroke();
    }));
  });
  nodes.flat().forEach(([x,y], index) => {
    const isOutput = index === nodes.flat().length - 1;
    context.beginPath();
    context.arc(x,y,isOutput ? 8 : 4,0,2 * Math.PI);
    context.fillStyle = "#ddff83";
    context.shadowColor = "#baff6e";
    context.shadowBlur = isOutput ? 22 : 10;
    context.fill();
    context.shadowBlur = 0;
  });
  context.font = "10px monospace";
  context.textAlign = "center";
  context.fillStyle = "#dae2ce";
  ["INPUT","EMBED","RETRIEVE","ANSWER"].forEach((label, index) => {
    context.fillText(label, nodes[index][0][0], height - 14);
  });
}
new ResizeObserver(drawNetwork).observe(canvas);

const projectControls = document.querySelector(".project-controls");
const projectGrid = document.querySelector(".projects");
const projectCards = [...projectGrid.querySelectorAll("[data-category]")];
const filterButtons = projectControls.querySelectorAll("[data-filter]");
const projectCount = projectControls.querySelector(".project-count");

function filterProjects(activeFilter) {
  const filter = activeFilter.dataset.filter;
  let visibleCount = 0;

  filterButtons.forEach((button) => {
    button.setAttribute("aria-pressed", String(button === activeFilter));
  });
  projectCards.forEach((card) => {
    const visible = filter === "all" || card.dataset.category === filter;
    card.hidden = !visible;
    visibleCount += Number(visible);
  });
  projectGrid.dataset.activeFilter = filter;
  projectCount.textContent = `${visibleCount} of ${projectCards.length} projects`;
}

filterButtons.forEach((button) => {
  button.addEventListener("click", () => filterProjects(button));
});
filterProjects(filterButtons[0]);
projectControls.hidden = false;
