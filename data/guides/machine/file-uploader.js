registerGuide("file-uploader", {
  id: "file-uploader",
  track: "machine",
  order: 29,
  level: "Hard",
  title: "File Uploader (drop zone, validation, concurrent queue, progress, cancel/retry)",
  concepts: ["react", "files", "drag and drop", "concurrency", "XMLHttpRequest", "accessibility", "machine coding"],
  build: {
    time: "75 min",
    needs: [
      "Drop zone and file button",
      "Type and size checks with clear messages",
      "A few uploads at a time, with progress",
      "Cancel and retry for each file"
    ]
  },
  goal: "You will be able to build an uploader that accepts files by drag and drop or a file picker, validates type and size before uploading, uploads several files at a time with a concurrency limit, shows per-file progress, and supports cancel and retry, with clear states and keyboard and screen reader support.",
  expects: "This senior round combines browser APIs and async control: a drop zone that does not replace the native input, client-side validation (and why the server must re-check), a queue with a concurrency limit, real progress (XHR upload events), AbortController or xhr.abort for cancel, retry with backoff, and per-file status modelling.",
  ask: [
    "Build an uploader with drag and drop, progress and cancel.",
    "How do you limit uploads to 3 at a time?",
    "How do you get upload progress?",
    "What validation happens in the browser, and what must the server still check?"
  ],
  words: [
    ["Drop zone", "An area where users can drag files from their computer; it must also have a keyboard-accessible picker button."],
    ["File input", "`<input type=\"file\" multiple accept=\"image/*,.pdf\">`, the accessible, native way to choose files."],
    ["DataTransfer", "The object in drop events holding the dropped files (event.dataTransfer.files)."],
    ["Validation", "Checking file type, size and count before uploading, with clear messages."],
    ["MIME type", "A file's declared type, like image/png. It comes from the extension and can be faked."],
    ["Concurrency limit", "Uploading at most N files at once and queueing the rest."],
    ["Upload progress", "XMLHttpRequest's upload.onprogress gives bytes sent; fetch does not easily report upload progress."],
    ["Cancel", "Stopping an upload with xhr.abort() (or AbortController for fetch)."],
    ["Retry with backoff", "Trying again after a failure, waiting longer each time."],
    ["File status", "queued, uploading, done, error or cancelled, tracked per file."],
    ["Presigned URL", "A short-lived URL from your server that lets the browser upload directly to storage (for example S3)."],
    ["Chunked / resumable upload", "Uploading big files in parts so a failure only repeats one part (tus, S3 multipart)."]
  ],
  like: [
    "A post office counter with three clerks",
    "People queue with parcels (files). The doorman checks each parcel is not too heavy and contains allowed items (validation). Only three clerks serve at once (concurrency limit); each shows a progress bar of the parcel being processed. You can take your parcel back while it is being handled (cancel), or come back later if the scale broke (retry).",
    [
      ["Validation", "The doorman's weight and contents check."],
      ["Concurrency limit", "Three clerks serving at once."],
      ["Progress", "Each clerk's progress bar."],
      ["Cancel / retry", "Taking a parcel back, or trying again later."]
    ]
  ],
  flow: [
    "Accept files from a native input and a drop zone",
    "Validate type, size and count; reject with clear messages",
    "Add valid files to a queue with status 'queued'",
    "Start uploads while fewer than N are active; track progress per file",
    "Cancel with abort, retry failed files, announce completion"
  ],
  who: ["input + drop zone", "validate first", "queue + limit", "real progress", "cancel and retry"],
  read: "Accept files from a native file input and a drop zone, validate type, size and count first, queue valid files with per-file status, upload at most N at a time using XMLHttpRequest for real progress, let users cancel (abort) and retry (with backoff), show clear states and announce results, and always validate again on the server.",
  explain: [
    "Start with input. A drop zone is nice, but the native `<input type=\"file\" multiple>` (styled or triggered by a visible button) is essential for keyboard and screen reader users and for mobile. For drag and drop, listen to dragenter/dragover (call preventDefault so dropping is allowed, and show a highlight) and drop (read `event.dataTransfer.files`). Both paths feed the same `addFiles(fileList)` function.",
    "Validate before uploading: allowed types (check both the MIME type and the extension, since browsers infer MIME from extensions), maximum size, maximum number of files, and duplicates. Show which files were rejected and why. Remember this is only for user experience; a malicious user can bypass it, so the server must check type (by content), size and permissions again. Each accepted file becomes an item `{ id, file, status: 'queued', progress: 0, error: null }`.",
    "The upload engine is a small queue. Whenever the number of 'uploading' items is below the limit (say 3), start the next 'queued' one. Use XMLHttpRequest for each upload because `xhr.upload.onprogress` reports bytes sent, which fetch cannot easily do; keep the xhr in a map by id so Cancel can call `xhr.abort()`. On success mark done; on failure mark error with a Retry button that sets it back to queued (with backoff if retrying automatically). For large files, upload directly to storage with presigned URLs and consider chunked, resumable uploads. Show progress bars with accessible values, and announce 'All 5 files uploaded' or failures in a polite live region."
  ],
  steps: [
    [
      "Inputs",
      "`<input id=\"files\" type=\"file\" multiple accept=\"image/png,image/jpeg,application/pdf\" onChange={e => addFiles(e.target.files)} />` plus a drop zone with onDragOver (preventDefault, highlight) and onDrop (`addFiles(e.dataTransfer.files)`).",
      "Keyboard users use the input; mouse users can also drag."
    ],
    [
      "Validate",
      "For each file: check type in ALLOWED and size ≤ MAX_SIZE, and total count ≤ MAX_FILES; collect errors like 'invoice.exe: file type not allowed'.",
      "Fail fast and explain why."
    ],
    [
      "Queue state",
      "`items: [{ id, file, status, progress, error }]`; valid files are appended with status 'queued'.",
      "Each file's lifecycle is visible and controllable."
    ],
    [
      "Concurrency",
      "In an effect on items: `const active = items.filter(i => i.status === 'uploading').length; items.filter(i => i.status === 'queued').slice(0, LIMIT - active).forEach(startUpload);`",
      "At most LIMIT uploads run; finishing one starts the next."
    ],
    [
      "Upload with progress and cancel",
      "`const xhr = new XMLHttpRequest(); xhr.upload.onprogress = e => setProgress(id, e.loaded / e.total); xhr.onload = ...; xhr.onerror = ...; xhr.open('POST', url); xhr.send(formData); xhrs.current.set(id, xhr);` Cancel: `xhrs.current.get(id)?.abort()`.",
      "Real progress from bytes sent; abort stops the network request."
    ],
    [
      "Retry, announce, secure",
      "Retry sets status back to 'queued'. Announce completion and errors politely. Server: verify type by content, size limits, virus scanning, authorisation; consider presigned and resumable uploads for large files.",
      "The client is for experience; the server is for safety."
    ]
  ],
  detail: {
    stepper: {
      at: 3,
      title: "File lifecycle in a bounded queue",
      boxes: {
        pick: ["Pick / drop files", 0, 1],
        val: ["Validate type & size", 1, 1],
        bad: ["rejected (show why)", 1, 2],
        q: ["queued", 2, 1],
        up: ["uploading (max 3)", 3, 1],
        done: ["done", 4, 0],
        err: ["failed -> retry", 4, 1],
        can: ["cancelled", 4, 2]
      },
      arrows: [
        ["pick", "val"],
        ["val", "bad"],
        ["val", "q"],
        ["q", "up"],
        ["up", "done"],
        ["up", "err"],
        ["up", "can"],
        ["err", "q"]
      ],
      frames: [
        {
          caption: "Both drag-and-drop and the native `<input type=\"file\" multiple>` feed the same `addFiles` function.",
          on: ["pick", "val"],
          hide: ["bad", "q", "up", "done", "err", "can"]
        },
        {
          caption: "Validation rejects oversized files or disallowed types immediately before consuming network bandwidth. The server must still verify magic bytes.",
          on: ["val", "bad", "q"],
          hide: ["up", "done", "err", "can"]
        },
        {
          caption: "Valid files enter `queued`. A scheduler checks how many items are currently `uploading` and starts only until `active === 3`.",
          on: ["q", "up"],
          hide: ["bad", "done", "err", "can"]
        },
        {
          caption: "While uploading, XHR `upload.onprogress` reports `loaded / total` only when `event.lengthComputable` is true.",
          on: ["up", "done"],
          hide: ["bad", "err", "can"]
        },
        {
          caption: "A failed upload moves to `failed` with a Retry button (which puts it back in `queued`). Cancel calls `xhr.abort()` and frees the slot right away.",
          on: ["up", "err", "can", "q"]
        }
      ]
    },
    gives: "An uploader that is easy to use with mouse, keyboard or touch, protects users from obvious mistakes, keeps the network efficient with a concurrency limit, and gives control with progress, cancel and retry.",
    not: "Client-side validation is not security. File types can be faked; the server must verify content and enforce limits."
  },
  tables: [
    {
      at: 3,
      title: "File statuses",
      head: ["Status", "Shown as", "Actions"],
      rows: [
        ["queued", "Waiting…", "Remove"],
        ["uploading", "Progress bar with %", "Cancel"],
        ["done", "Uploaded ✓", "Remove"],
        ["error", "Failed: reason", "Retry, Remove"],
        ["cancelled", "Cancelled", "Retry, Remove"]
      ],
      note: "One status per file makes the UI and the queue logic simple."
    },
    {
      at: 5,
      title: "fetch versus XMLHttpRequest for uploads",
      head: ["", "fetch", "XMLHttpRequest"],
      rows: [
        ["Upload progress", "Not easily (streams limited)", "upload.onprogress"],
        ["Cancel", "AbortController", "xhr.abort()"],
        ["Modern API style", "Promises", "Events"],
        ["Typical choice for uploaders", "Small files without progress", "When progress matters"]
      ],
      note: "Many upload libraries still use XHR for progress events."
    }
  ],
  more: {
    4: {
      how: "Simulate the concurrency limit: start uploads while fewer than LIMIT are active:",
      lang: "js",
      code: "const LIMIT = 2;\nconst items = ['a', 'b', 'c', 'd', 'e'].map((id) => ({ id, status: 'queued' }));\nconst log = [];\nfunction pump() {\n  const active = items.filter((i) => i.status === 'uploading').length;\n  items.filter((i) => i.status === 'queued').slice(0, LIMIT - active).forEach((i) => { i.status = 'uploading'; log.push('start ' + i.id); });\n}\nfunction finish(id) { items.find((i) => i.id === id).status = 'done'; log.push('done ' + id); pump(); }\npump();\nfinish('a');\nfinish('b');\nfinish('c');\nconsole.log(log.join(', '));",
      out: "start a, start b, done a, start c, done b, start d, done c, start e",
      see: "Never more than two uploads run at once; each finish starts the next queued file."
    }
  },
  staff: [
    "Once you're comfortable with the component, upload directly to object storage with presigned URLs so your servers do not proxy large bodies.",
    "Use resumable protocols (tus, S3 multipart) for large files and unreliable networks; resume after page reloads.",
    "Process files after upload asynchronously (thumbnails, virus scanning) and show their processing status.",
    "Measure failure rates by file size and network type, and tune concurrency and chunk sizes."
  ],
  deeper: {
    titles: [
      "Direct-to-storage uploads with presigned URLs",
      "Resumable uploads",
      "Post-upload processing states",
      "Tuning concurrency and chunks"
    ],
    next: ["progress-bar", "tags-chips-input", "accessible-modal-component"]
  },
  practice: {
    title: "Uploader checklist",
    after: 3,
    points: [
      ["Input", "Native input + drop zone."],
      ["Queue", "Validation, statuses, limit of 3."],
      ["Control", "Progress, cancel, retry, announcements."]
    ]
  },
  senior: {
    layers: {
      title: "File uploader problems",
      head: ["Symptom", "Cause", "Fix"],
      rows: [
        ["Keyboard users cannot add files", "Drop zone only", "Native file input / button"],
        ["Browser opens the dropped file", "No preventDefault on dragover/drop", "preventDefault in both handlers"],
        ["20 uploads choke the network", "No concurrency limit", "Queue with limit"],
        ["Progress jumps 0 → 100", "fetch without progress", "XHR upload.onprogress"],
        ["Malicious file accepted", "Client-only validation", "Server-side content checks and scanning"]
      ],
      note: "Native input, validate, limit, real progress, server checks."
    },
    groups: [
      [
        "Validation messages",
        [
          ["Type", "'invoice.exe: only PDF, PNG and JPG are allowed.'"],
          ["Size", "'video.mov is 120 MB; the limit is 25 MB.'"]
        ]
      ]
    ],
    measure: [
      "Upload success rate, time per MB, retries per file."
    ],
    code: {
      lang: "js",
      src: "const MAX = 25 * 1024 * 1024;\nconst files = [{ name: 'a.pdf', size: 2e6 }, { name: 'b.mov', size: 120e6 }];\nconsole.log(files.map((f) => f.name + ': ' + (f.size <= MAX ? 'ok' : 'too large')).join(', '));",
      see: "`a.pdf: ok, b.mov: too large`. Reject early with a clear reason."
    },
    add: "A strong answer combines a native input with a drop zone, validates type, size and count, models per-file status in a queue with a concurrency limit, uses XHR for progress and abort for cancel, supports retry with backoff, announces results, and relies on the server for real validation and direct-to-storage uploads."
  },
  scenario: {
    title: "12 photos dropped at once freeze the tab and lose errors",
    text: [
      "A user drags 12 high-resolution photos onto a product form. Your uploader calls `fetch` on all 12 files simultaneously. On mobile Wi-Fi, requests starve each other, three fail with no error message, and the user clicks Upload again — duplicating the 9 files that already succeeded.",
      "Security also flags that the form only checks `file.name.endsWith('.jpg')`, so renaming an `.html` file slips straight through."
    ],
    code: {
      lang: "js",
      src: "function onDrop(files) {\n  for (const f of files) {\n    if (!f.name.endsWith('.jpg')) continue;        // trivially bypassed\n    fetch('/api/upload', { method: 'POST', body: f }); // no limit, no progress, no cancel\n  }\n}"
    },
    asks: [
      "Why do we use `XMLHttpRequest` (or chunked uploads) instead of plain `fetch` for upload progress?",
      "How do you cap active uploads at 3 and start the next queued file the moment one finishes?",
      "Which checks belong in the browser for fast feedback, and which must happen on the server?"
    ]
  },
  prereqs: ["progress-bar", "tags-chips-input", "accessible-modal-component"],
  edge: [
    {
      q: "Why does drag-over flicker when hovering over text or an icon inside the drop zone?",
      a: "`dragenter` and `dragleave` fire on child elements too. Track a `depth` counter (increment on `dragenter`, decrement on `dragleave`, clear highlight only at `0`) instead of toggling a boolean."
    },
    {
      q: "The user picks `photo.jpg`, deletes it, and picks the same `photo.jpg` again. Why doesn't `onChange` fire?",
      a: "The browser sees the `<input>` value did not change. Reset `input.value = ''` after reading `input.files` so re-selecting the same file works every time."
    },
    {
      q: "What if `file.type` is empty or spoofed by renaming `shell.sh` to `avatar.png`?",
      a: "Browser `file.type` comes from the file extension and OS metadata. Always validate the extension, real MIME type, and file header (magic bytes) on the server, store uploads under generated UUIDs, and serve user files from a separate domain with `Content-Disposition: attachment`."
    },
    {
      q: "A file finishes uploading while the component is unmounting or the user clicks Remove. What happens?",
      a: "Abort the active `XMLHttpRequest` immediately and ignore late `onload` or `onprogress` callbacks for removed IDs so you don't leak state updates or show stale counts."
    },
    {
      q: "How do you prevent duplicate previews and memory leaks for image thumbnails?",
      a: "If you call `URL.createObjectURL(file)`, pair it with `URL.revokeObjectURL(url)` when the item is removed or unmounted. Blob URLs pin the file bytes in memory until revoked."
    }
  ],
  verified: "2026-12-20",
  sources: [
    ["MDN: Using files from web applications", "https://developer.mozilla.org/en-US/docs/Web/API/File_API/Using_files_from_web_applications"],
    ["MDN: XMLHttpRequestUpload progress event", "https://developer.mozilla.org/en-US/docs/Web/API/XMLHttpRequestUpload/progress_event"],
    ["MDN: HTML Drag and Drop API (file drop)", "https://developer.mozilla.org/en-US/docs/Web/API/HTML_Drag_and_Drop_API/File_drag_and_drop"]
  ],
  code: `import { useEffect, useRef, useState } from 'react';

const ALLOWED = ['image/png', 'image/jpeg', 'application/pdf'];
const MAX_SIZE = 25 * 1024 * 1024;
const LIMIT = 3;

export function Uploader({ url }) {
  const [items, setItems] = useState([]);
  const [errors, setErrors] = useState([]);
  const [dragging, setDragging] = useState(false);
  const xhrs = useRef(new Map());

  const patch = (id, p) => setItems((list) => list.map((i) => (i.id === id ? { ...i, ...p } : i)));

  function addFiles(fileList) {
    const errs = [], accepted = [];
    for (const file of fileList) {
      if (!ALLOWED.includes(file.type)) errs.push(\`\${file.name}: only PDF, PNG and JPG are allowed.\`);
      else if (file.size > MAX_SIZE) errs.push(\`\${file.name} is too large (max 25 MB).\`);
      else accepted.push({ id: crypto.randomUUID(), file, status: 'queued', progress: 0, error: null });
    }
    setErrors(errs);
    setItems((list) => [...list, ...accepted]);
  }

  function start(item) {
    patch(item.id, { status: 'uploading', progress: 0, error: null });
    const xhr = new XMLHttpRequest();
    xhrs.current.set(item.id, xhr);
    xhr.upload.onprogress = (e) => { if (e.lengthComputable) patch(item.id, { progress: e.loaded / e.total }); };
    xhr.onload = () => patch(item.id, xhr.status < 300 ? { status: 'done', progress: 1 } : { status: 'error', error: \`Server error \${xhr.status}\` });
    xhr.onerror = () => patch(item.id, { status: 'error', error: 'Network error' });
    xhr.onabort = () => patch(item.id, { status: 'cancelled' });
    xhr.onloadend = () => xhrs.current.delete(item.id);
    const body = new FormData();
    body.append('file', item.file);
    xhr.open('POST', url);
    xhr.send(body);
  }

  // Concurrency: keep at most LIMIT uploads running
  useEffect(() => {
    const active = items.filter((i) => i.status === 'uploading').length;
    items.filter((i) => i.status === 'queued').slice(0, Math.max(0, LIMIT - active)).forEach(start);
  }, [items]);

  const done = items.filter((i) => i.status === 'done').length;

  return (
    <div>
      <div
        className={dragging ? 'dropzone active' : 'dropzone'}
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => { e.preventDefault(); setDragging(false); addFiles(e.dataTransfer.files); }}
      >
        <p>Drag files here, or</p>
        <label className="button">Choose files
          <input type="file" multiple accept={ALLOWED.join(',')} className="visually-hidden"
            onChange={(e) => { addFiles(e.target.files); e.target.value = ''; }} />
        </label>
      </div>
      {errors.length > 0 && <ul role="alert">{errors.map((m) => <li key={m}>{m}</li>)}</ul>}
      <ul>
        {items.map((i) => (
          <li key={i.id}>
            {i.file.name} — {i.status}
            {i.status === 'uploading' && (
              <progress value={Math.round(i.progress * 100)} max={100} aria-label={\`Uploading \${i.file.name}\`} />
            )}
            {i.status === 'uploading' && <button type="button" onClick={() => xhrs.current.get(i.id)?.abort()}>Cancel</button>}
            {(i.status === 'error' || i.status === 'cancelled') && (
              <button type="button" onClick={() => patch(i.id, { status: 'queued' })}>Retry</button>
            )}
            {i.error && <span> {i.error}</span>}
          </li>
        ))}
      </ul>
      <p aria-live="polite">{items.length > 0 && done === items.length ? \`All \${done} files uploaded\` : ''}</p>
    </div>
  );
}`,
  walk: [
    "A visible 'Choose files' label wraps a native file input, and the drop zone handles dragover and drop with preventDefault; both call addFiles.",
    "addFiles validates type and size, reports rejected files in an alert list and queues accepted files with status 'queued'.",
    "The effect keeps at most three uploads active; when items change (an upload finishes), queued files start.",
    "Each upload uses XMLHttpRequest: upload.onprogress updates progress, onload/onerror/onabort set the final status, and the xhr is stored so Cancel can abort it.",
    "Failed or cancelled files show Retry, which re-queues them.",
    "Native progress elements show per-file progress, and a polite live region announces when all files are uploaded."
  ],
  blocks: {
    main: ["jsx", "Uploader with validation, concurrency limit, progress, cancel and retry"],
    intro: "The queue's concurrency logic, simulated:",
    blocks: [
      "main",
      {
        lang: "js",
        title: "At most N at a time",
        src: "const LIMIT = 2;\nconst items = ['a', 'b', 'c', 'd', 'e'].map((id) => ({ id, status: 'queued' }));\nconst log = [];\nfunction pump() {\n  const active = items.filter((i) => i.status === 'uploading').length;\n  items.filter((i) => i.status === 'queued').slice(0, LIMIT - active).forEach((i) => { i.status = 'uploading'; log.push('start ' + i.id); });\n}\nfunction finish(id) { items.find((i) => i.id === id).status = 'done'; log.push('done ' + id); pump(); }\npump();\nfinish('a');\nfinish('b');\nfinish('c');\nconsole.log(log.join(', '));",
        out: "start a, start b, done a, start c, done b, start d, done c, start e",
        notes: [
          "In React, the effect on items plays the role of pump()."
        ]
      },
      {
        lang: "js",
        title: "concurrency-limited queue scheduler (pure JS, runnable)",
        src: "function createScheduler(limit, startTask) {\n  const queue = [];\n  const active = new Map();\n  const log = [];\n\n  const pump = () => {\n    while (active.size < limit && queue.length) {\n      const item = queue.shift();\n      const ctrl = { cancelled: false };\n      active.set(item.id, ctrl);\n      log.push('start:' + item.id + ' (active=' + active.size + ')');\n      startTask(item, ctrl).finally(() => {\n        active.delete(item.id);\n        log.push('end:' + item.id + ' (active=' + active.size + ')');\n        pump();\n      });\n    }\n  };\n\n  return {\n    enqueue(items) { queue.push(...items); pump(); },\n    cancel(id) {\n      const i = queue.findIndex((x) => x.id === id);\n      if (i >= 0) { queue.splice(i, 1); log.push('dropped:' + id); return; }\n      const ctrl = active.get(id);\n      if (ctrl) { ctrl.cancelled = true; }\n    },\n    log,\n  };\n}\n\nlet peak = 0, running = 0;\nconst sched = createScheduler(2, (item) => {\n  running++; peak = Math.max(peak, running);\n  return new Promise((res) => setTimeout(() => { running--; res(); }, item.ms));\n});\nsched.enqueue([{ id: 'a', ms: 10 }, { id: 'b', ms: 5 }, { id: 'c', ms: 5 }, { id: 'd', ms: 5 }]);\nsched.cancel('d');\nsetTimeout(() => console.log('peak:', peak, 'dropped d:', sched.log.includes('dropped:d')), 40);",
        out: "peak: 2 dropped d: true",
        notes: [
          "`pump()` refills the freed slot inside `.finally()`, so active uploads never exceed `limit` even when tasks fail or abort.",
          "Cancelling a queued item removes it before it ever touches the network; cancelling an active item calls `xhr.abort()` in the real uploader."
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "files", label: "Files added", min: 1, max: 12, value: 8 },
      { id: "limit", label: "Concurrency limit", min: 1, max: 6, value: 3 },
      { id: "done", label: "Files finished", min: 0, max: 12, value: 2 }
    ],
    run: v => {
      const done = Math.min(v.done, v.files);
      const remaining = v.files - done;
      const uploading = Math.min(v.limit, remaining);
      return `<b>${uploading} uploading</b>, ${remaining - uploading} queued, ${done} done (of ${v.files}).`;
    }
  },
  exercises: [
    [
      "Drop opens the file",
      "Dropping a PDF navigates the browser to the PDF instead of uploading it. Why?",
      "Default browser behaviour.",
      "The default for dropped files is to open them; call preventDefault in both dragover and drop handlers."
    ],
    [
      "Progress",
      "Your fetch-based uploader cannot show progress. What do you change?",
      "Which API exposes upload progress events?",
      "Use XMLHttpRequest and xhr.upload.onprogress (or a library built on it)."
    ],
    [
      "Security",
      "Is checking file.type === 'application/pdf' in the browser enough?",
      "Can it be faked?",
      "No. The type is derived from the extension and can be faked; the server must inspect content, enforce size limits and scan files."
    ]
  ],
  myths: [
    ["A drop zone alone is accessible.", "Keyboard and screen reader users need the native file input."],
    ["fetch gives upload progress.", "Not easily; XHR upload events do."],
    ["Uploading all files at once is fastest.", "Too many parallel uploads compete; limit concurrency."],
    ["Client validation secures uploads.", "The server must re-validate content and size."],
    ["Retry means starting the whole batch again.", "Retry only the failed file (or chunk)."]
  ],
  mistakes: [
    "No native input.",
    "Missing preventDefault on dragover.",
    "No concurrency limit.",
    "No cancel or retry.",
    "Trusting client-side type checks."
  ],
  say: "I accept files through a native file input, triggered by a visible button so it works for keyboard and screen reader users, plus a drop zone that calls preventDefault on dragover and drop and reads dataTransfer.files; both feed one addFiles function. It validates allowed types, size and count, explaining rejections, and queues accepted files as items with a status, progress and error. An effect keeps at most three uploads running: whenever items change, it starts queued files while fewer than the limit are uploading. Each upload uses XMLHttpRequest because upload.onprogress gives real byte progress, and I keep the xhr in a map so Cancel can abort it; errors and cancellations offer Retry, which re-queues the file, ideally with backoff. Progress uses accessible progress elements and a polite live region announces completion. Client validation is only for experience, so the server checks content, size and permissions, and for large files I'd use presigned direct uploads and resumable chunks.",
  follow: [
    "Close with: native input, validate early, limited queue, real progress, server checks.",
    ["How would you preview images?", "URL.createObjectURL(file) for an img src, revoking it when done to free memory."],
    ["How do you support folders?", "The webkitdirectory attribute or DataTransferItem.webkitGetAsEntry() for dropped folders."],
    ["How do resumable uploads work?", "Split the file into chunks, upload each with an offset, and on failure resume from the last confirmed chunk."],
    ["How do you pause all uploads?", "Stop starting new ones (pause the queue) and optionally abort active ones to resume later with resumable uploads."]
  ],
  check: [
    ["How do you get real upload progress?", "XMLHttpRequest's upload.onprogress (loaded / total)."],
    ["How is concurrency limited?", "Start queued uploads only while fewer than N are uploading."]
  ],
  quiz: [
    ["What must dragover call to allow dropping?", "preventDefault()."],
    ["How do you cancel an XHR upload?", "xhr.abort()."],
    ["What should Retry do?", "Set the file back to queued so the queue uploads it again."],
    ["Why must the server re-validate?", "Client-side checks (like MIME type) can be bypassed or faked."]
  ],
  keys: [
    "Native file input plus drop zone.",
    "Validate type, size and count with clear messages.",
    "Per-file status queue with a concurrency limit.",
    "XHR progress, abort to cancel, retry; server validation."
  ],
  moreKeys: [
    "Presigned direct uploads and resumable chunks for big files.",
    "Announce results politely."
  ],
  rule: "Check early, queue fairly, show real progress, let users stop and retry.",
  portal: {
    good: [
      "Native <input type=file multiple> + drop zone (preventDefault on dragover/drop) → addFiles validates type/size/count, queues items with status.",
      "Effect keeps ≤ LIMIT uploading; XHR upload.onprogress for progress, xhr.abort to cancel, Retry re-queues; server re-validates; presigned/resumable for big files."
    ],
    code: {
      lang: "js",
      tags: ["react", "uploads", "machine coding"],
      src: "xhr.upload.onprogress = (e) => setProgress(id, e.loaded / e.total);\ncancelButton.onclick = () => xhr.abort();"
    }
  }
});
