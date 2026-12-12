// Adapt the desktop save API to per-browser storage on the static edition.
(() => {
  const base = new URL('../', document.currentScript.src);
  const fetchNetwork = window.fetch.bind(window);
  let database;
  function storage() {
    return database ??= new Promise((resolve, reject) => {
      const request = indexedDB.open('sound-atlas-pages:' + base.pathname, 1);
      request.onupgradeneeded = () => request.result.createObjectStore('files');
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }
  async function access(mode, operation) {
    const db = await storage();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction('files', mode);
      const request = operation(transaction.objectStore('files'));
      transaction.oncomplete = () => resolve(request.result);
      transaction.onabort = () => reject(transaction.error);
    });
  }
  window.fetch = async (input, options) => {
    const url = new URL(input instanceof Request ? input.url : input, location.href);
    if (url.origin !== base.origin) return fetchNetwork(input, options);
    const path = url.pathname;
    const endpoint = path.match(/^\/__project-audio\/(blob\/audio|scene\/([\w-]+))$/);
    const saved = path.startsWith(base.pathname + 'saved-audio/');
    if (!endpoint && !saved) return fetchNetwork(input, options);
    try {
      if (endpoint && options?.method === 'POST') {
        if (endpoint[1] === 'blob/audio') {
          const localUrl = new URL('saved-audio/browser-' + crypto.randomUUID() + '.audio', base);
          await access('readwrite', store => store.put(options.body, localUrl.pathname));
          return Response.json({url: localUrl.pathname});
        }
        const scene = JSON.parse(options.body);
        scene.revision = crypto.randomUUID();
        const key = new URL('saved-audio/' + endpoint[2] + '.json', base).pathname;
        await access('readwrite', store => store.put(scene, key));
        return Response.json({revision: scene.revision, warnings: []});
      }
      const local = await access('readonly', store => store.get(path));
      if (local instanceof Blob) return new Response(local);
      if (local) return Response.json(local);
      return fetchNetwork(input, options);
    } catch (error) {
      return Response.json({error: error.message}, {status: 500});
    }
  };
})();
