// Python runs in a worker, so an endless loop can be stopped without freezing the page.
const PYODIDE = "https://cdn.jsdelivr.net/pyodide/v0.29.5/full/pyodide.mjs"; // Python 3.13

const ready = (async () => {
  const [{ loadPyodide }, harness] = await Promise.all([
    import(PYODIDE),
    fetch(new URL("harness.py", import.meta.url)).then((response) => response.text()),
  ]);
  const python = await loadPyodide();
  python.runPython(harness);
  return python;
})();
ready.catch(() => {}); // reported to whoever asks for a run

onmessage = async ({ data: { source, checks, packages } }) => {
  try {
    const python = await ready;
    if (packages.length) await python.loadPackage(packages);
    postMessage({ state: "running" });
    const result = await python.globals.get("grade_json")(source, checks);
    postMessage({ state: "done", result: JSON.parse(result) });
  } catch (error) {
    postMessage({ state: "failed", message: String(error.message || error) });
  }
};
