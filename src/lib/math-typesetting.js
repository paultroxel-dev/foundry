let ready;
let queue = Promise.resolve();

/** Load the pinned TeX renderer only on a screen containing mathematics. */
export function loadCircuitMath() {
  if (!ready) ready = new Promise((resolve, reject) => {
    window.MathJax = {
      tex: { inlineMath: [["\\(", "\\)"], ["$", "$"]], displayMath: [["\\[", "\\]"], ["$$", "$$"]], packages: ["base", "ams", "newcommand", "noundefined"] },
      options: { enableMenu: false }, startup: { typeset: false },
    };
    const script = document.createElement("script");
    script.src = "https://cdn.jsdelivr.net/npm/mathjax@3.2.2/es5/tex-mml-chtml.js";
    script.async = true;
    script.onload = () => window.MathJax.startup.promise.then(() => resolve(window.MathJax), reject);
    script.onerror = () => { script.remove(); ready = undefined; reject(new Error("Equation rendering could not load.")); };
    document.body.appendChild(script);
  });
  return ready;
}

export function typesetCircuitMath(node, isCurrent) {
  const work = queue.catch(() => {}).then(async () => {
    const math = await loadCircuitMath();
    if (node.isConnected && isCurrent()) await math.typesetPromise([node]);
  });
  queue = work;
  return work;
}