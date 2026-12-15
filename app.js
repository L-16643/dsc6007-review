const fmt = (v) => (v == null ? "∞" : String(v));

const SPP_STEPS = [
  {
    title: "初始化",
    note: "起点 d₁ = 0，其余标签为 ∞。OPEN = {1}，UPPER = ∞。",
    d: { 1: 0, 2: null, 3: null, 4: null },
    parent: {},
    open: [1],
    upper: null,
    hot: [],
    lines: ["没有负环时，标签每次下降都对应一条更短的 s→j 路径，所以算法会停。"],
  },
  {
    title: "取出 1",
    note: "松弛 1 的出边。两条都改进了标签，2 和 3 进入 OPEN。终点才更新 UPPER。",
    d: { 1: 0, 2: 4, 3: 2, 4: null },
    parent: { 2: 1, 3: 1 },
    open: [2, 3],
    upper: null,
    hot: ["1-2", "1-3"],
    lines: [
      "1→2：0+4 < min(∞, ∞)，d₂ ← 4，父节点 = 1",
      "1→3：0+2 < min(∞, ∞)，d₃ ← 2，父节点 = 1",
    ],
  },
  {
    title: "取出 2",
    note: "2→3 没有更短。2→4 第一次给出到终点的路径，UPPER 变成 9。",
    d: { 1: 0, 2: 4, 3: 2, 4: 9 },
    parent: { 2: 1, 3: 1, 4: 2 },
    open: [3],
    upper: 9,
    hot: ["2-4"],
    lines: [
      "2→3：4+1 = 5，不小于 min(d₃, UPPER) = 2，不更新",
      "2→4：4+5 = 9 < ∞，d₄ ← 9，UPPER ← 9，父节点 = 2",
    ],
  },
  {
    title: "取出 3",
    note: "标签可以下降，节点可以再次进入 OPEN。这是 label correcting 和 Dijkstra 的差别。",
    d: { 1: 0, 2: 3, 3: 2, 4: 5 },
    parent: { 2: 3, 3: 1, 4: 3 },
    open: [2],
    upper: 5,
    hot: ["3-2", "3-4"],
    lines: [
      "3→2：2+1 = 3 < min(4, 9)，d₂ ← 3，父节点改为 3，2 重新进入 OPEN",
      "3→4：2+3 = 5 < min(9, 9)，d₄ ← 5，UPPER ← 5，父节点 = 3",
    ],
  },
  {
    title: "再取出 2，停止",
    note: "OPEN 空。UPPER = 5，等于最短路 1→3→4。父指针：4←3←1。",
    d: { 1: 0, 2: 3, 3: 2, 4: 5 },
    parent: { 2: 3, 3: 1, 4: 3 },
    open: [],
    upper: 5,
    hot: [],
    lines: [
      "2→3：3+1 = 4，不小于 min(2, 5)",
      "2→4：3+5 = 8，不小于 min(5, 5)",
      "最短路长度 5。若 UPPER 在结束时仍大于最短路，最短路上的节点无法以最优标签进过 OPEN，和第一步矛盾。",
    ],
  },
];

function renderSpp(stepIndex) {
  const step = SPP_STEPS[stepIndex];
  document.querySelectorAll("#spp-svg .edge").forEach((edge) => {
    edge.classList.toggle("on", step.hot.includes(edge.dataset.edge));
  });
  document.querySelectorAll("#spp-svg .node").forEach((node) => {
    const id = node.dataset.node;
    node.querySelector(".d").textContent = fmt(step.d[id]);
    node.classList.toggle("on", step.open.includes(Number(id)));
    node.classList.toggle("done", id === "4" && step.upper != null);
  });
  document.getElementById("spp-title").textContent = `${stepIndex + 1} / ${SPP_STEPS.length} · ${step.title}`;
  document.getElementById("spp-note").textContent = step.note;
  document.getElementById("spp-open").textContent = step.open.length ? step.open.join(", ") : "∅";
  document.getElementById("spp-upper").textContent = fmt(step.upper);
  const parentText = Object.entries(step.parent)
    .map(([j, i]) => `${j}←${i}`)
    .join("  ");
  document.getElementById("spp-parent").textContent = parentText || "—";
  const log = document.getElementById("spp-log");
  log.innerHTML = "";
  step.lines.forEach((line) => {
    const li = document.createElement("li");
    li.textContent = line;
    if (line.includes("不")) li.classList.add("fail");
    log.appendChild(li);
  });
  document.getElementById("spp-prev").disabled = stepIndex === 0;
  document.getElementById("spp-next").disabled = stepIndex === SPP_STEPS.length - 1;
}

function nearly(input, expected) {
  const value = Number(String(input).trim());
  return Number.isFinite(value) && Math.abs(value - expected) < 1e-6;
}

function bindDp() {
  const form = document.getElementById("dp-form");
  if (!form) return;
  const expected = { j10: 0, u10: 0, j11: 2, u11: 0, j12: 6, u12: 0, j0: 3, u0: 0 };
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const data = new FormData(form);
    const wrong = Object.entries(expected).filter(([key, value]) => !nearly(data.get(key), value));
    const box = document.getElementById("dp-feedback");
    if (wrong.length === 0) {
      box.className = "feedback ok";
      box.textContent = "对。最优代价 J₀(1) = 3，每一步的最优控制都是 u = 0。试卷上先写每个 u 的展开，再取 min。";
    } else {
      box.className = "feedback bad";
      box.textContent = "还有 " + wrong.length + " 个空和答案不一致。每个控制先算 g + J_next(x')，再对 u 取最小。";
    }
  });
}

function bindFa() {
  const form = document.getElementById("fa-form");
  if (!form) return;
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const data = new FormData(form);
    const ok = nearly(data.get("w1"), 4) && nearly(data.get("w2"), 5) && nearly(data.get("v1"), 5);
    const box = document.getElementById("fa-feedback");
    if (ok) {
      box.className = "feedback ok";
      box.textContent = "对。v̂(s) = 4·rain(s) + 5·late(s)。午饭只有 late，所以是 5。";
    } else {
      box.className = "feedback bad";
      box.textContent = "用两个已知状态列方程：w₁ = 4，w₁ + w₂ = 9。午饭的特征向量是 (0, 1)。";
    }
  });
}

const QUIZ = [
  {
    q: "Softmax 策略 πθ(s,a) ∝ exp(φ(s,a)ᵀθ) 的 score function 是？",
    options: [
      ["φ(s,a)", false],
      ["φ(s,a) − Eπ[φ(s,·)]", true],
      ["(a − μ(s)) φ(s) / σ²", false],
    ],
    why: "高斯策略才是 (a−μ)φ/σ²。Softmax 对 log 求和后，梯度是特征减去当前策略下的平均特征。",
  },
  {
    q: "从 policy gradient 里减去 baseline B(s)，期望梯度为什么不变？",
    options: [
      ["因为 B(s) 通常接近 0", false],
      ["因为 Σa ∇θ πθ(s,a) = ∇θ 1 = 0", true],
      ["因为 advantage 一定非负", false],
    ],
    why: "E[∇logπ · B(s)] = Σs d(s) B(s) ∇θ Σa πθ(s,a) = 0。B 只能依赖状态，不能依赖动作。",
  },
  {
    q: "Advantage function 是？",
    options: [
      ["Aπ(s,a) = qπ(s,a) − vπ(s)", true],
      ["Aπ(s,a) = vπ(s) − qπ(s,a)", false],
      ["Aπ(s,a) = Gt − Rt+1", false],
    ],
    why: "选 vπ(s) 当 baseline 之后，q − v 就是 advantage。它的期望仍给出原来的 policy gradient。",
  },
  {
    q: "哪个量是 advantage 的无偏估计？",
    options: [
      ["Rt+1 + γ vπ(S′) − vπ(S)", true],
      ["vπ(S) − Rt+1", false],
      ["Gt 本身", false],
    ],
    why: "条件期望 E[R + γv(S′) − v(S) | s, a] = q(s,a) − v(s)。所以 TD error 可以只训练一个 critic u。",
  },
  {
    q: "Compatible function approximation 要哪两条？",
    options: [
      ["∇w q̂(s,a;w) = ∇θ log πθ(s,a)，并且 w 最小化均方误差", true],
      ["用神经网络，并且学习率足够小", false],
      ["特征数等于动作数", false],
    ],
    why: "两条都成立时，用 q̂ 代 q 的 policy gradient 仍然精确。同一结论对 advantage 也成立。practice set 把证明页标成 optional。",
  },
];

function bindQuiz() {
  const root = document.getElementById("quiz");
  if (!root) return;
  QUIZ.forEach((item, index) => {
    const li = document.createElement("li");
    const p = document.createElement("p");
    p.textContent = `${index + 1}. ${item.q}`;
    li.appendChild(p);
    const why = document.createElement("p");
    why.className = "sub";
    why.hidden = true;
    why.textContent = item.why;
    item.options.forEach(([label, correct]) => {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = label;
      button.addEventListener("click", () => {
        li.querySelectorAll("button").forEach((other) => {
          other.disabled = true;
        });
        button.classList.add(correct ? "ok" : "bad");
        if (!correct) {
          const answer = [...li.querySelectorAll("button")].find((other) =>
            item.options.find((opt) => opt[0] === other.textContent && opt[1])
          );
          if (answer) answer.classList.add("ok");
        }
        why.hidden = false;
      });
      li.appendChild(button);
    });
    li.appendChild(why);
    root.appendChild(li);
  });
}

function bindChecks() {
  const key = "dsc6007-review-checks";
  const saved = new Set(JSON.parse(localStorage.getItem(key) || "[]"));
  const boxes = [...document.querySelectorAll(".check-list input")];
  boxes.forEach((box) => {
    box.checked = saved.has(box.value);
    box.addEventListener("change", () => {
      const next = boxes.filter((item) => item.checked).map((item) => item.value);
      localStorage.setItem(key, JSON.stringify(next));
    });
  });
}

const sppPrev = document.getElementById("spp-prev");
const sppNext = document.getElementById("spp-next");
if (sppPrev && sppNext) {
  let sppIndex = 0;
  sppPrev.addEventListener("click", () => {
    sppIndex = Math.max(0, sppIndex - 1);
    renderSpp(sppIndex);
  });
  sppNext.addEventListener("click", () => {
    sppIndex = Math.min(SPP_STEPS.length - 1, sppIndex + 1);
    renderSpp(sppIndex);
  });
  renderSpp(0);
}
bindDp();
bindFa();
bindQuiz();
bindChecks();

const readbar = document.getElementById("readbar");
if (readbar) {
  const onScroll = () => {
    const root = document.documentElement;
    const max = root.scrollHeight - root.clientHeight;
    const ratio = max > 0 ? root.scrollTop / max : 0;
    readbar.style.width = `${Math.max(0, Math.min(1, ratio)) * 100}%`;
  };
  onScroll();
  document.addEventListener("scroll", onScroll, { passive: true });
}

if (window.renderMathInElement) {
  renderMathInElement(document.body, {
    delimiters: [
      { left: "\\[", right: "\\]", display: true },
      { left: "\\(", right: "\\)", display: false },
    ],
    throwOnError: false,
  });
}
