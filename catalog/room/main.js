(function () {
const { phases, agents } = window.ROOM;

const processView = document.querySelector("#process");
const cinemaView = document.querySelector("#cinema");
const canvas = document.querySelector("#stage");
const back = document.querySelector("#back");
const card = document.querySelector("#card");
const cardName = document.querySelector("#card-name");
const cardPhases = document.querySelector("#card-phases");
const cardText = document.querySelector("#card-text");
const prev = document.querySelector("#prev");
const next = document.querySelector("#next");

let cinema = null;
let selected = null;

processView.innerHTML = `
  <header class="hero">
    <p class="en">mmdup</p>
    <div class="hero-row">
      <h1>مسیر یک محصول</h1>
      <button type="button" id="open-agents">agent</button>
    </div>
    <p class="lead">یک ایده را فاز به فاز دنبال کن. عنوان هر فاز انگلیسی است. توضیح فارسی است. چک‌پوینت هر فاز را خودت در STATUS.md تیک می‌زنی.</p>
  </header>
  <ul class="laws">
    <li>وضعیت در <bdi dir="ltr">STATUS.md</bdi> می‌ماند. گفت‌وگوی چت حافظهٔ سیستم نیست.</li>
    <li>متن یک اسکیل وقتی خوانده می‌شود که دستور همان فاز را صدا بزنی.</li>
    <li>کد محصول را <bdi dir="ltr">builder</bdi> می‌نویسد. بقیه یافته برمی‌گردانند.</li>
    <li>گیت‌ها گزارش و ایشو می‌سازند. اصلاح از راه <bdi dir="ltr">Build</bdi> برمی‌گردد.</li>
  </ul>
  <ol class="phases">
    ${phases
      .map(
        (phase) => `
      <li>
        <div class="num">${phase.num}</div>
        <h2>${phase.title}</h2>
        <div>
          <p>${phase.work}</p>
          <p class="who">${phase.who}</p>
          ${phase.hand ? `<p class="hand">دست تو. ${phase.hand}</p>` : ""}
        </div>
        <p class="file">${phase.files.map((file) => `<span>${file}</span>`).join("")}</p>
      </li>`
      )
      .join("")}
  </ol>
  <p class="foot">قبل از این خط، setup یک بار فایل‌ها را می‌سازد و next از روی STATUS.md می‌گوید نوبت کدام فاز است. اگر محصول از قبل کد داشته باشد، Adopt پیش از Discovery می‌آید. آن دستور هنوز نوشته نشده.</p>
`;

document.querySelector("#open-agents").addEventListener("click", openCinema);
back.addEventListener("click", closeCinema);
prev.addEventListener("click", () => step(-1));
next.addEventListener("click", () => step(1));

function openCinema() {
  processView.hidden = true;
  cinemaView.hidden = false;
  if (!cinema) {
    cinema = createCinema(canvas, document.querySelector("#tags"), agents);
    cinema.setHooks({
      onSelect: showAgent,
      onClear: hideCard,
      placeNav,
    });
  }
  requestAnimationFrame(() => {
    cinema.resize();
    cinema.start();
  });
}

function closeCinema() {
  hideCard();
  cinema?.stop();
  cinemaView.hidden = true;
  processView.hidden = false;
}

function showAgent(index) {
  selected = index;
  const agent = agents[index];
  cinema.select(index);
  card.hidden = false;
  cardName.textContent = agent.name;
  cardPhases.textContent = agent.phases.join(", ");
  cardText.textContent = agent.text;
  prev.hidden = false;
  next.hidden = false;
}

function hideCard() {
  selected = null;
  cinema?.clear();
  card.hidden = true;
  prev.hidden = true;
  next.hidden = true;
}

function step(direction) {
  if (selected == null) return;
  const index = (selected + direction + agents.length) % agents.length;
  showAgent(index);
}

function placeNav(x, y) {
  prev.style.left = `${x + 130}px`;
  next.style.left = `${x - 130}px`;
  prev.style.top = `${y}px`;
  next.style.top = `${y}px`;
}

window.addEventListener("resize", () => cinema?.resize());
window.addEventListener("keydown", (event) => {
  if (cinemaView.hidden) return;
  if (event.key === "Escape") {
    if (selected == null) closeCinema();
    else hideCard();
  }
  if (event.key === "ArrowLeft") step(1);
  if (event.key === "ArrowRight") step(-1);
});
})();
