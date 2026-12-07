// Use the three public cards already refreshed by SampleTERM's GitHub Action.
// Keep the baked-in cards if the sibling page is unavailable or invalid.
(async () => {
  const grid = document.getElementById("video-grid");
  if (!grid) return;
  try {
    const response = await fetch("/SampleTERM/", { signal: AbortSignal.timeout(6000) });
    if (!response.ok) return;
    const source = new DOMParser().parseFromString(await response.text(), "text/html");
    const videos = [...source.querySelectorAll("#videos a.video-card")].map((link) => {
      const url = new URL(link.getAttribute("href") || "", location.origin);
      const id = url.searchParams.get("v") || "";
      const title = link.querySelector("span")?.textContent?.trim() || "";
      return url.origin === "https://www.youtube.com" && url.pathname === "/watch" &&
        /^[A-Za-z0-9_-]{11}$/.test(id) && title ? { id, title } : null;
    });
    if (videos.length !== 3 || videos.some((video) => !video) ||
        new Set(videos.map(({ id }) => id)).size !== 3) return;
    const cards = [...grid.querySelectorAll(".video")];
    if (cards.length !== 3 || videos.every(({ id, title }, index) =>
      cards[index].href === "https://www.youtube.com/watch?v=" + id &&
      cards[index].querySelector("strong").textContent === title)) return;
    // Keep the existing link nodes so keyboard focus doesn't disappear on refresh.
    videos.forEach(({ id, title }, index) => {
      const card = cards[index];
      card.href = "https://www.youtube.com/watch?v=" + id;
      card.querySelector("img").src = "https://i.ytimg.com/vi/" + id + "/hqdefault.jpg";
      card.querySelector("strong").textContent = title;
    });
  } catch {
    // The static fallback is already useful.
  }
})();
