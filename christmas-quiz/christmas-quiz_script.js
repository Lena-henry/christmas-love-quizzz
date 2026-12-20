(() => {
  const pages = Array.from(document.querySelectorAll(".page"));
  const snowfall = document.querySelector(".snowfall");
  const overlay = document.querySelector(".magic-overlay");
  const form = document.querySelector("#identity-form");
  const formError = document.querySelector("#form-error");
  const finishButton = document.querySelector("#finish-button");
  const endingNote = document.querySelector("#ending-note");
  const endingNames = document.querySelector("#ending-names");
  const identities = {};
  let currentPage = 0;
  let transitioning = false;

  const random = (min, max) => Math.random() * (max - min) + min;

  for (let i = 0; i < 38; i += 1) {
    const flake = document.createElement("span");
    flake.className = "snowflake";
    flake.textContent = Math.random() > 0.72 ? "✧" : "•";
    flake.style.setProperty("--left", `${random(0, 100)}%`);
    flake.style.setProperty("--size", `${random(5, 13)}px`);
    flake.style.setProperty("--opacity", random(0.35, 0.9).toFixed(2));
    flake.style.setProperty("--duration", `${random(10, 23)}s`);
    flake.style.setProperty("--delay", `${random(-23, 0)}s`);
    flake.style.setProperty("--drift", `${random(-90, 90)}px`);
    snowfall.append(flake);
  }

  function makeMagic() {
    overlay.replaceChildren();
    for (let i = 0; i < 34; i += 1) {
      const particle = document.createElement("span");
      const isHeart = i % 4 === 0;
      particle.className = isHeart ? "transition-heart" : "transition-flake";
      particle.textContent = isHeart ? "♥" : (i % 3 === 0 ? "✧" : "❄");
      particle.style.setProperty("--left", `${random(3, 97)}%`);
      particle.style.setProperty("--top", `${random(5, 95)}%`);
      particle.style.setProperty("--size", `${random(12, 25)}px`);
      particle.style.animationDelay = `${random(0, 0.35)}s`;
      overlay.append(particle);
    }
  }

  function goToPage(index) {
    if (transitioning || index < 0 || index >= pages.length || index === currentPage) return;
    transitioning = true;
    const outgoing = pages[currentPage];
    const incoming = pages[index];
    makeMagic();
    overlay.classList.add("is-active");
    outgoing.classList.add("is-leaving");

    window.setTimeout(() => {
      outgoing.hidden = true;
      outgoing.classList.remove("is-active", "is-leaving");
      incoming.hidden = false;
      incoming.classList.add("is-active");
      currentPage = index;
      window.setTimeout(() => {
        overlay.classList.remove("is-active");
        window.setTimeout(() => {
          overlay.replaceChildren();
          transitioning = false;
          const heading = incoming.querySelector("h1");
          if (heading) heading.setAttribute("tabindex", "-1"), heading.focus({ preventScroll: true });
        }, 250);
      }, 350);
    }, 650);
  }

  document.querySelectorAll("[data-next]").forEach((button) => {
    button.addEventListener("click", () => goToPage(Number(button.dataset.next)));
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const fields = Array.from(form.querySelectorAll("input"));
    const firstEmpty = fields.find((field) => !field.value.trim());
    if (firstEmpty) {
      formError.hidden = false;
      firstEmpty.focus();
      return;
    }

    fields.forEach((field) => {
      identities[field.name] = field.value.trim();
    });
    formError.hidden = true;
    goToPage(2);
  });

  document.querySelectorAll(".answer-button").forEach((button) => {
    button.addEventListener("click", () => {
      const question = button.dataset.question;
      const group = Array.from(document.querySelectorAll(`[data-question="${question}"]`));
      if (group.some((answer) => answer.disabled)) return;

      const isCorrect = button.dataset.answer === "A";
      const feedback = document.querySelector(`[data-feedback="${question}"]`);
      group.forEach((answer) => {
        answer.disabled = true;
        if (answer.dataset.answer === "A") answer.classList.add("is-correct");
      });
      if (!isCorrect) button.classList.add("is-selected-wrong");

      if (question === "meeting") {
        feedback.textContent = isCorrect
          ? "Exactement... et c'est grâce à lui que notre histoire a commencé ❤️"
          : "Pas tout à fait... mais notre histoire est encore plus belle que tu ne l'imagines 💕";
        document.querySelector('[data-next="3"]').hidden = false;
      } else {
        feedback.textContent = isCorrect
          ? "Tu t'en souviens... ce moment restera toujours spécial ❤️"
          : "Presque... mais ce souvenir est bien trop précieux 💕";
        finishButton.hidden = false;
      }
    });
  });

  finishButton.addEventListener("click", () => {
    finishButton.hidden = true;
    endingNames.textContent = identities.yourName && identities.myName
      ? `${identities.yourName} & ${identities.myName} ❤️`
      : "Toi & moi ❤️";
    endingNote.hidden = false;
    endingNote.scrollIntoView({ behavior: "smooth", block: "nearest" });
  });
})();
