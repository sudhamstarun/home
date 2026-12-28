// Hydrate live GitHub star counts with graceful fallback to static HTML values.
(async function hydrateStars() {
  const cards = document.querySelectorAll(".project-card[data-repo]");
  if (!cards.length) return;

  try {
    const res = await fetch("https://api.github.com/users/sudhamstarun/repos?per_page=100");
    if (!res.ok) return;
    const repos = await res.json();
    const starMap = new Map(repos.map((r) => [r.name, r.stargazers_count]));

    cards.forEach((card) => {
      const name = card.getAttribute("data-repo");
      const count = starMap.get(name);
      const badge = card.querySelector(".stars");
      if (badge && typeof count === "number" && count > 0) {
        badge.textContent = `★ ${count}`;
      }
    });
  } catch {
    // Keep static fallback counts on offline / rate-limited requests.
  }
})();
