(() => {
  const root = document.querySelector("#smart");
  if (!root) return;
  const find = (selector) => root.querySelector(selector);
  const picker = find(".sl-picker");
  const slides = [...picker.querySelectorAll("button")];
  picker.hidden = false;
  for (const button of slides) {
    button.addEventListener("click", () => {
      for (const item of slides) {
        item.setAttribute("aria-pressed", String(item === button));
        find("#" + item.getAttribute("aria-controls")).hidden = item !== button;
      }
    });
  }

  const viewer = find(".sl-lightbox");
  if (typeof viewer.showModal !== "function") return;
  for (const dialog of root.querySelectorAll("dialog")) {
    dialog
      .querySelector("[data-sl-close]")
      .addEventListener("click", () => dialog.close());
    dialog.addEventListener("click", (event) => {
      if (event.target === dialog) dialog.close();
    });
  }
  for (const link of root.querySelectorAll("figure a")) {
    link.addEventListener("click", (event) => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey)
        return;
      event.preventDefault();
      const img = viewer.querySelector("img");
      img.src = link.href;
      img.alt = link.querySelector("img").alt;
      viewer.querySelector("strong").textContent =
        link.nextElementSibling.querySelector("b").textContent;
      viewer.showModal();
      find(".sl-pan").scrollTo(0, 0);
    });
  }

  // All changes stay in the demo, with one outstanding signature per sample contract.
  const projects = [
    [
      [
        "C-106",
        "مقاول الأعمال المدنية",
        "02/11/2026",
        "10/11/2026",
        "مدير المشروع",
      ],
      [
        "C-105",
        "مقاول الكهرباء",
        "12/10/2026",
        "20/10/2026",
        "الإدارة القانونية",
      ],
    ],
    [
      [
        "C-104",
        "مقاول الأعمال المدنية",
        "04/09/2026",
        "14/09/2026",
        "الإدارة المالية",
      ],
      ["C-103", "مقاول التركيبات", "01/08/2026", "10/08/2026", "المقاول"],
    ],
    [
      ["C-102", "مقاول الكهرباء", "01/07/2026", "12/07/2026", "مدير المشروع"],
      [
        "C-101",
        "مقاول التركيبات",
        "01/06/2026",
        "09/06/2026",
        "الإدارة القانونية",
      ],
    ],
  ];
  const signed = new Set();
  const project = find("#sl-project");
  const sign = find(".sl-sign");
  const demo = find(".sl-demo");
  const arabic = new Intl.NumberFormat("ar-EG");
  let current = 0;
  const rows = () => projects[project.selectedIndex];
  const buttons = rows().map((_, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.addEventListener("click", () => {
      current = index;
      render();
    });
    find(".sl-list").append(button);
    return button;
  });

  function render() {
    const items = rows();
    const [id, name, ...fields] = items[current];
    buttons.forEach((button, index) => {
      const [code, contractor] = items[index];
      button.textContent =
        code + " · " + contractor + (signed.has(code) ? " ✓" : "");
      button.setAttribute("aria-pressed", String(index === current));
    });
    find(".sl-record h5").textContent = "عقد " + name + " · " + id;
    root
      .querySelectorAll("dd")
      .forEach((field, index) => (field.textContent = fields[index]));
    sign.textContent = signed.has(id)
      ? "تراجع عن تسجيل الاستلام"
      : "تسجيل استلام التوقيع";
    const done = items.filter(([code]) => signed.has(code)).length;
    find(".sl-tally").textContent =
      "توقيعات المشروع المستلمة " +
      arabic.format(done) +
      " من " +
      arabic.format(items.length) +
      (done === items.length
        ? " · اكتملت التوقيعات"
        : " · المتبقي " + arabic.format(items.length - done));
  }

  project.addEventListener("change", () => {
    current = 0;
    render();
  });
  sign.addEventListener("click", () => {
    const id = rows()[current][0];
    if (signed.has(id)) signed.delete(id);
    else signed.add(id);
    render();
  });
  function reset() {
    signed.clear();
    current = 0;
    project.selectedIndex = 0;
    render();
  }
  find(".sl-reset").addEventListener("click", reset);
  find(".sl-launch").hidden = false;
  find(".sl-launch").addEventListener("click", () => {
    reset();
    demo.showModal();
  });
})();
