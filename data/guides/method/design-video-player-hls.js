(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('design-video-player-hls', {
    schema: 3,
    id: 'design-video-player-hls',
    track: 'method',
    order: 6,
    level: 'Hard',
    title: 'Design a video player and streaming UI: HLS and DASH, buffering and controls',
    concepts: ['system-design', 'media', 'performance', 'accessibility'],
    verified: '2026-12-29',
    goal: 'After this guide you can explain how a film comes to the browser in small pieces, how the player chooses the quality, and how you build controls that everybody can use.',
    ask: ['Finished films, or live?', 'How long are they, and on which devices?', 'Must they be protected against copying?', 'Subtitles, several languages?'],
    plain: '`<video src="film.mp4">` is one line, and it works. For a clip of 20 seconds that is quite enough. But a film of an hour on a phone in a train? If the file is large, it stops all the time. If it is small, it looks bad on the television. One file cannot fit both. How do the large video sites do this?',
    start: {
      know: 'You know `<video>`, CDNs, and range inputs.',
      need: 'The film is stored several times in different qualities, and each one is **cut into pieces** of about four seconds. The player fetches piece after piece as ordinary files. Before each one it can decide anew which quality it takes.'
    },
    words: [
      ['Segment', 'A piece of the film, about four seconds.'], ['Rendition', 'The whole film in one quality.'], ['Playlist', 'A text file that lists the pieces.'], ['HLS', 'The most widespread format for such lists.'], ['Keyframe', 'A complete picture on which others build.'], ['Buffer', 'What has been loaded in advance.'], ['ABR', 'Choosing the quality automatically.'], ['Stall', 'The film stops because nothing is there.'], ['MSE', 'The interface through which JavaScript hands pieces to `<video>`.'], ['WebVTT', 'The format for subtitles.'], ['DRM', 'Protection against copying.']
    ],
    big: [
      { figure: 'race' },
      { ordered: ['Why one file is not enough.', 'Cut it into pieces.', 'What the library does.', 'Choose the quality.', 'Begin quickly, load sensibly.', 'The controls.'] }
    ],
    lesson: [
      {
        title: 'One file is not enough',
        body: [
          'A film is a **race**. The person uses up one second per second. The network has to be quicker, on average.',
          { play: { id: 'race', title: 'Try it: who wins?', js: "const films = { '1080p': 5000, '720p': 2800, '360p': 800 };       // kbit per second of film\nfor (const network of [6000, 3000, 1000]) {\n  const fits = Object.keys(films).filter(q => films[q] <= network * 0.8);\n  console.log('network', network, 'kbit/s ->', fits[0] ?? 'nothing fits');\n}", task: 'Why only 80 percent of the network?' } },
          { word: ['Stall', 'If the network loses, the film stops and a wheel turns. This is what annoys people most, more than a slightly blurred picture.'] },
          { word: ['Rendition', 'So the film is prepared several times: 360p, 720p, 1080p. And the player should be able to change **in the middle**, because the network changes.'] },
          { think: { q: 'When is one MP4 file enough after all?', a: 'With short clips of perhaps up to 30 seconds. Then it is loaded before the network changes.' } }
        ]
      },
      {
        title: 'Cut it into pieces',
        body: [
          { word: ['Segment', 'Each quality is cut into pieces of about four seconds. A film of an hour has 900 of them. They are ordinary files, so every CDN can store them. No special server is needed.'] },
          { word: ['Playlist', 'A text file lists them. One main list names the qualities, and each quality has its own list:'] },
          { code: { label: 'main.m3u8', lang: 'text', src: "#EXTM3U\n#EXT-X-STREAM-INF:BANDWIDTH=800000,RESOLUTION=640x360\n360p.m3u8\n#EXT-X-STREAM-INF:BANDWIDTH=2800000,RESOLUTION=1280x720\n720p.m3u8\n#EXT-X-STREAM-INF:BANDWIDTH=5000000,RESOLUTION=1920x1080\n1080p.m3u8" } },
          { word: ['HLS', 'This format is called HLS and comes from Apple. DASH is the second one and works in the same way.'] },
          { word: ['Keyframe', 'Most pictures in a film only store what has **changed**. Now and then there is a complete one. One can only begin at such a picture. So each piece must begin with one, and at the **same times** in all qualities. Otherwise the picture jumps when changing.'] },
          { stepper: 'switch' },
          { think: { q: 'Why four seconds, not one and not thirty?', a: 'Short pieces: many requests and larger files. Long ones: the player can only react late. Four to six is a good middle.' } }
        ]
      },
      {
        title: 'Follow one film from the click to the picture',
        body: [
          'Now put the words together. Somebody presses Play. What travels over the network, in which order?',
          { table: { title: 'The first two seconds', head: ['Time', 'Request', 'Size', 'What for?'], rows: [
            ['0 ms', '`main.m3u8`', '1 kB', 'which qualities are there?'],
            ['80 ms', '`360p.m3u8`', '4 kB', 'the list of pieces for this quality'],
            ['160 ms', '`360p-1.m4s`', '400 kB', 'seconds 0 to 4'],
            ['500 ms', '', '', '**the first picture is visible**'],
            ['510 ms', '`360p-2.m4s`', '400 kB', 'seconds 4 to 8'],
            ['800 ms', '`720p.m3u8`', '4 kB', 'the network is quick: go up'],
            ['880 ms', '`720p-3.m4s`', '1.4 MB', 'seconds 8 to 12, sharper now']
          ] } },
          'Notice: the pieces 1 and 2 stay in the lower quality. One changes only at the border between two pieces, never in the middle. This is why each piece begins with a keyframe.',
          'These are all ordinary GET requests for ordinary files. So a CDN can store them, and a server with special software is not necessary. That is the reason why HLS has won.',
          { play: { id: 'sizes', title: 'Try it: how large is a film?', task: 'How many pieces does a film of two hours have, with four qualities?', js: "const kbit = { '360p': 800, '720p': 2800, '1080p': 5000 };         // per second\nconst seconds = 4, film = 90 * 60;\nfor (const [name, rate] of Object.entries(kbit)) {\n  const piece = rate * seconds / 8;                                // 8 bits are one byte\n  const all = piece * (film / seconds) / 1_000_000;\n  console.log(name.padEnd(5), 'one piece', String(piece).padStart(4), 'kB | whole film', all.toFixed(1), 'GB');\n}\nconsole.log('pieces per quality:', film / seconds);" } },
          'Look at the sizes in the interview, too: 1080p for 90 minutes is over 3 gigabytes. With 10,000 people watching at the same time this is 50 gigabits per second. So nobody plays videos from their own server.',
          { think: { q: 'Why is it better to hold the first pieces small than to begin with the best quality?', a: 'A small picture after half a second is pleasanter than a sharp one after three. Most people do not even notice the first four seconds.' } }
        ]
      },
      {
        title: 'What the library does',
        body: [
          'Safari can play HLS by itself. Elsewhere one needs JavaScript that fetches the pieces and hands them over.',
          { word: ['MSE', 'For this there is an interface of the browser: Media Source Extensions. JavaScript appends piece after piece to the `<video>` element.'] },
          'Do not write this yourself. `hls.js` or Shaka Player know a hundred special cases. Say this in the interview, and then explain what they do inside.',
          { lines: { title: 'Connect it', lang: 'js', rows: [
            ['if (Hls.isSupported()) {', 'Ask this first.'],
            ['  const hls = new Hls({ capLevelToPlayerSize: true });', 'No 1080p for a small window.'],
            ['  hls.loadSource(url); hls.attachMedia(video);', 'Load the list of qualities, and connect the library with the `<video>` element.'],
            ['} else if (video.canPlayType(\'application/vnd.apple.mpegurl\')) {', 'For example on an iPhone.'],
            ['  video.src = url;', 'The browser does it alone.'],
            ['}', 'If neither of the two works, one shows a message with a link to the file.']
          ] } },
          { word: ['DRM', 'Bought films are also encrypted, so that nobody can simply save the pieces. The library asks for the key. For your own films you mostly do not need this.'] },
          { think: { q: 'The library is 150 KB or more. When do you load it?', a: 'Only when a film is really to be played, with `import()`. Until then a picture and a button are enough.' } }
        ]
      },
      {
        title: 'Choose the quality',
        body: [
          { word: ['ABR', 'Before each piece the player asks: which quality now? It knows two things.'] },
          { list: ['**The speed** of the last pieces: size divided by time.', '**The buffer:** how many seconds are loaded in advance.'] },
          { word: ['Buffer', 'The speed alone is not enough: one quick piece, and the next one is too large. With a large buffer one can afford a try. With a small one, not.'] },
          { play: { id: 'abr', title: 'Try it: a small rule', js: "const rates = [800, 2800, 5000];                          // kbit/s, smallest first\nfunction choose(speed, buffer, now) {\n  if (buffer < 6) return 0;                                // almost empty: smallest\n  const fits = Math.max(0, rates.findLastIndex(r => r < speed * 0.8));\n  if (fits > now) return buffer < 14 ? now : now + 1;      // up: only with a reserve, one step\n  return fits;                                             // down: at once\n}\nlet now = 0;\nfor (const [speed, buffer] of [[9000, 4], [9000, 10], [9000, 16], [9000, 20], [3000, 18], [900, 9]]) {\n  now = choose(speed, buffer, now);\n  console.log('speed', speed, '| buffer', buffer, 's ->', rates[now], 'kbit/s');\n}", task: 'Go up at once instead of one step. In which row would that be risky?' } },
          'So: **up slowly, down at once.** A quality that jumps back and forth is more annoying than one that is a little lower.',
          { demo: 0 },
          { think: { q: 'Should people be able to choose the quality themselves?', a: 'Yes, but "Automatic" is the default. Some want to save data, others have a good network and want the best.' } }
        ]
      },
      {
        title: 'Begin quickly, load sensibly',
        body: [
          'The first picture should be there within about a second. So begin with a **small** quality. After one or two pieces it becomes better.',
          { play: { id: 'first', title: 'Try it: time to the first picture', js: "const network = 4000, seconds = 4;                         // kbit/s, length of a piece\nfor (const [q, rate] of [['360p', 800], ['720p', 2800], ['1080p', 5000]])\n  console.log(q.padEnd(5), (rate * seconds / network).toFixed(1) + ' s until the first piece is there');", task: 'What would pieces of ten seconds change?' } },
          'And do not load everything. Most people do not watch to the end. About 30 seconds in advance are enough. What has been seen is thrown away again, because a browser gives a page only limited room for it.',
          'Starting **by itself** is only allowed without sound. If `video.play()` is refused, show the play button and no error.',
          { think: { q: 'Somebody has set "save data" in the browser. What do you do?', a: 'Begin nothing by itself, load less in advance, and set an upper limit for the quality.' } }
        ]
      },
      {
        title: 'The controls',
        body: [
          'The controls of the browser (`controls`) are complete and accessible. Only build your own if there is a reason. Then they have to be able to do the same.',
          'The slider is an `<input type="range">`. A screen reader would read "1,265 of 3,600". Therefore give it a text:',
          { lines: { title: 'The slider', lang: 'jsx', rows: [
            ['<input type="range" aria-label="Position"', 'Arrow keys, Home and End are there by themselves.'],
            ['  min={0} max={3600} step={5} value={shown}', 'From the beginning to the end in seconds, in steps of 5. `shown` is the preview while dragging, otherwise the real time.'],
            ['  aria-valuetext="21 minutes 5 seconds"', 'Said in words.'],
            ['  onChange={e => setPreview(+e.target.value)}', 'While dragging: only the preview.'],
            ['  onPointerUp={jump} onKeyUp={jump} />', 'Only at the end does the film jump.']
          ] } },
          'Why only at the end? Each jump throws away the buffer and loads new pieces. While dragging that would be dozens. The preview pictures lie in one large sheet that is loaded once.',
          { play: { id: 'words', title: 'Try it: time in words', js: "function words(s) {\n  const parts = [[Math.floor(s / 3600), 'hour'], [Math.floor(s / 60) % 60, 'minute'], [Math.floor(s) % 60, 'second']];\n  return parts.filter(([n]) => n > 0).map(([n, w]) => n + ' ' + w + (n === 1 ? '' : 's')).join(' ') || '0 seconds';\n}\nconst clock = s => [Math.floor(s / 3600), Math.floor(s / 60) % 60, Math.floor(s) % 60]\n  .map((n, i) => i ? String(n).padStart(2, '0') : n).join(':');\nfor (const s of [0, 61, 1265, 3725]) console.log(clock(s), '|', words(s));", task: 'Why does the visible text stay "0:21:05" nevertheless?' } },
          { word: ['WebVTT', 'Subtitles come as `<track>` with a text file. They are not only for people who cannot hear: very many watch without sound.'] },
          { demo: 1 },
          { think: { q: 'The controls disappear after three seconds. When must they not?', a: 'While the film is paused, while the pointer is over them, and while the keyboard focus is in them. Otherwise somebody presses a button that cannot be seen.' } }
        ]
      }
    ],
    deeper: [
      { title: 'Live', body: [
        'The list of pieces grows, and the player fetches it again and again. It lies about 10 to 20 seconds behind. With low-latency HLS and tiny parts, 2 to 5. For real conversations one needs WebRTC.'
      ] },
      { title: 'Protection', body: [
        'The browser gets the key from a licence server and does not give it out to JavaScript (EME). There are three systems: Widevine, FairPlay, PlayReady. Buy a service for this.'
      ] },
      { title: 'Measuring', body: [
        'Three numbers: time to the first picture, share of films with a stall, and minutes watched. Do not count the waiting after a jump as a stall.'
      ] },
      { title: 'A feed with many clips', body: [
        'Only the visible one plays (`IntersectionObserver`). Load the next one a little in advance. Reuse a few `<video>` elements, since phones only allow a small number at the same time.'
      ] }
    ],
    walk: [
      'The part that you write yourself: choose, and the controls. First the choice:',
      { code: { label: 'quality.js', lang: 'jsx', src: "export function createQuality(rates) {                      // kbit/s, smallest first\n  let quick = null, slow = null, now = 0;                 // two averages of the speed\n  return {\n    measured(kbit, seconds) {\n      const speed = kbit / seconds;\n      quick = quick === null ? speed : quick * 0.5 + speed * 0.5;     // reacts at once\n      slow = slow === null ? speed : slow * 0.9 + speed * 0.1;        // remembers longer\n    },\n    next(buffer) {\n      if (quick === null || buffer < 6) return (now = 0);\n      const speed = Math.min(quick, slow) * 0.8;                      // rather careful\n      const fits = Math.max(0, rates.findLastIndex(r => r < speed));\n      if (fits > now) { if (buffer >= 14) now++; } else now = fits;   // up slowly, down at once\n      return now;\n    },\n  };\n}" } },
      'And the controls around any `<video>`:',
      { code: { label: 'Player.jsx', lang: 'jsx', src: "import { useRef, useState } from 'react';\n\nconst words = s => {\n  const parts = [[Math.floor(s / 3600), 'hour'], [Math.floor(s / 60) % 60, 'minute'], [Math.floor(s) % 60, 'second']];\n  return parts.filter(([n]) => n > 0).map(([n, w]) => `${n} ${w}${n === 1 ? '' : 's'}`).join(' ') || '0 seconds';\n};\n\nexport function Player({ title, captions, attach }) {\n  const video = useRef(null);\n  const [playing, setPlaying] = useState(false);\n  const [waiting, setWaiting] = useState(false);\n  const [time, setTime] = useState(0);\n  const [length, setLength] = useState(0);\n  const [preview, setPreview] = useState(null);             // only while dragging\n  const [problem, setProblem] = useState(null);\n  const shown = preview ?? time;\n\n  async function toggle() {\n    const v = video.current;\n    if (!v.paused) { v.pause(); return; }\n    attach?.(v);                                           // loads hls.js at the first play\n    try { await v.play(); }\n    catch (e) { if (e.name !== 'AbortError' && e.name !== 'NotAllowedError') setProblem('This film cannot be played.'); }\n  }\n  function jump() {                                        // once, at the end\n    if (preview === null) return;\n    video.current.currentTime = preview;\n    setTime(preview);\n    setPreview(null);\n  }\n  return (\n    <section aria-label={title}>\n      <video ref={video} playsInline onClick={toggle}\n        onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)}\n        onWaiting={() => setWaiting(true)} onPlaying={() => setWaiting(false)}\n        onTimeUpdate={e => setTime(e.currentTarget.currentTime)}\n        onLoadedMetadata={e => setLength(e.currentTarget.duration)}>\n        <track kind=\"captions\" src={captions} srcLang=\"en\" label=\"English\" default />\n      </video>\n      <button onClick={toggle}>{playing ? 'Pause' : 'Play'}</button>\n      <input type=\"range\" aria-label=\"Position\" min={0} max={Math.floor(length)} step={1}\n        value={Math.floor(shown)} aria-valuetext={`${words(shown)} of ${words(length)}`}\n        onChange={e => setPreview(Number(e.target.value))}\n        onPointerUp={jump} onKeyUp={jump} onBlur={jump} />\n      <p role=\"status\">{waiting && 'Loading …'}</p>\n      {problem && <p role=\"alert\">{problem}</p>}\n    </section>\n  );\n}" } },
      { lines: { title: 'What to notice', lang: 'jsx', rows: [
        ['Math.min(quick, slow)', 'The lower of two averages, so one lucky piece does not deceive.'],
        ['preview ?? time', 'While dragging the slider follows the hand, not the film.'],
        ["'NotAllowedError'", 'Playing by itself was refused. No error, the button is there.'],
        ['onPlay, onPause', 'The state follows the film, not the click. It can also stop by itself.']
      ] } }
    ],
    mistakes: [
      { wrong: 'One large MP4 for an hour.', right: 'Pieces in several qualities.' },
      { wrong: 'Each quality has its cuts elsewhere.', right: 'Keyframes at the same times in all.' },
      { wrong: 'Choosing by the last speed only.', right: 'Speed **and** buffer. Up slowly, down at once.' },
      { wrong: 'Setting `currentTime` while dragging.', right: 'Preview while dragging, one jump at the end.' },
      { wrong: 'A `<div>` as a slider.', right: '`<input type="range">` with `aria-valuetext`.' }
    ],
    say: [
      'A film is a race between the person and the network. So I store it in several qualities, cut into pieces of about four seconds at the same places, as ordinary files on a CDN. HLS lists describe them.',
      'In the browser I use hls.js or Shaka and load it only for playing. It begins with a small quality, so the first picture is there within a second.',
      'Before each piece the quality is chosen by the speed and the buffer: up one step and only with a reserve, down at once. About 30 seconds are loaded in advance.',
      'The controls are real buttons and a real slider that says the time in words. While dragging only a preview moves. Subtitles are there from the beginning, and I measure the first picture, stalls and minutes watched.'
    ],
    follow: [
      ['HLS or DASH?', 'HLS, because iPhones need it and everything else can play it with a library. With the format CMAF, both lists can share the same pieces.'],
      ['How do the pieces come about?', 'With ffmpeg or a service, after uploading, in a queue. It takes minutes, so the page shows "is being prepared". Important is `-force_key_frames` for the same cuts.'],
      ['How do you test a player?', 'The choice of quality without a film, with recorded networks. The controls with Testing Library. And a few real films in real browsers with a slowed network, above all on an iPhone.'],
      ['How do you count views honestly?', 'Not when loading, but after for example three seconds of playing. Send it with `sendBeacon`, since many leave the page straight afterwards.'],
      ['What happens over the network when somebody presses Play?', 'First the list of qualities, then the list of pieces for a small quality, then the first piece. After about one or two pieces the player knows the speed and goes up at the next border.']
    ],
    quiz: [
      ['Why is a film cut into pieces?', 'So the quality can change in the middle, and each piece can lie in the CDN.'],
      ['What does each piece have to begin with?', 'A keyframe, at the same time in all qualities.'],
      ['By what is the quality chosen?', 'By the speed and the buffer.'],
      ['Why begin with a small quality?', 'So the first picture is there quickly.'],
      ['When does the film jump while dragging the slider?', 'Once, when letting go.'],
      ['What if playing by itself is refused?', 'Show the play button, no error.'],
      ['How large is a piece of 4 seconds with 2,800 kbit per second?', '2,800 times 4, divided by 8, so 1,400 kB.']
    ],
    takeaways: [
      'Pieces, and several qualities.',
      'The same cuts everywhere.',
      'Up slowly, down at once.',
      'Preview while dragging, one jump.',
      'Subtitles belong to it.'
    ],
    figures: [
      {
        id: 'race', viewBox: '0 0 360 170', title: 'A film in pieces',
        desc: 'Three qualities, each cut in 5 pieces; the chosen path goes 360, 360, 720, 1080, 720.',
        caption: 'Green is what the player has fetched. Before each piece it decides anew.',
        svg: `${['1080p', '720p', '360p'].map((q, r) => T(4, 38 + r * 54, q, 'd-dim d-small') + [0, 1, 2, 3, 4].map(i => `<rect class="${[2, 2, 1, 0, 1][i] === r ? 'f-green' : 'f-grey'}" x="${54 + i * 61}" y="${14 + r * 54}" width="55" height="40" rx="6"/>` + T(81 + i * 61, 39 + r * 54, i * 4 + ' s', 'd-dim d-small d-mid')).join('')).join('')}`
      }
    ],
    steppers: [
      {
        id: 'switch', viewBox: '0 0 360 140', title: 'Changing the quality',
        desc: 'Same cuts: seamless; different cuts: gap.',
        svg: frames([[[60, 160, 260], [60, 160, 260], 'fits', 'The same cuts in both qualities: after 8 seconds the player can change without anybody noticing.'], [[60, 160, 260], [60, 130, 230], 'does not fit', 'Different cuts: where one ends, the other one does not begin. The picture jumps, or something is shown twice.']].map(([a, b, r, t]) => [t, `${T(4, 36, '1080p', 'd-dim d-small')}${T(4, 86, '360p', 'd-dim d-small')}${a.map((x, i) => `<rect class="${i < 2 ? 'f-green' : 'f-grey'}" x="${x}" y="12" width="${(a[i + 1] ?? 350) - x - 4}" height="38" rx="5"/>`).join('')}${b.map((x, i) => `<rect class="${i === 2 ? (r === 'fits' ? 'f-green' : 'f-red') : 'f-grey'}" x="${x}" y="62" width="${(b[i + 1] ?? 350) - x - 4}" height="38" rx="5"/>`).join('')}${L('M258 8 V106')}${T(180, 128, r, 'd-bold d-mid')}`]))
      }
    ],
    demos: [
      {
        title: 'Steer the network',
        intro: 'The film plays. Change the network and see which quality is fetched.',
        markup: `<div class="demo-controls"><label>Network <input type="range" class="vp-n" min="400" max="9000" step="200" value="6000"> <span class="vp-nl"></span></label><label>Rule <select class="vp-m"><option value="1">speed and buffer</option><option value="0">always 1080p</option></select></label><button type="button" class="vp-g">Play</button></div><div class="demo-stage"><p>Buffer: <progress class="vp-b" max="30" value="0" aria-label="Seconds loaded"></progress> <b class="vp-bl"></b></p><p>Pieces: <span class="vp-p"></span></p></div><p class="demo-readout vp-r" aria-live="polite"></p>`,
        css: `.vp-p{font-family:monospace;word-break:break-word}`,
        js(root, G) {
          const $ = s => root.querySelector(s), R = [800, 2800, 5000], N = ['360', '720', '1080']; let iv = null, buf, q, left, P, st, stalls, last = '';
          const say = t => { if (t !== last) { last = t; G.put($('.vp-r'), t); } };
          const lab = () => { $('.vp-nl').textContent = $('.vp-n').value + ' kbit/s'; };
          function next() { const s = +$('.vp-n').value; if ($('.vp-m').value === '0') q = 2; else if (buf < 6) q = 0; else { const f = Math.max(0, R.findLastIndex(r => r < s * .8)); q = f > q ? (buf >= 14 ? q + 1 : q) : f; } left = R[q] * 4; }
          function tick() { if (!root.isConnected) return clearInterval(iv); if (buf < 28) { left -= +$('.vp-n').value * .5; while (left <= 0 && buf < 30) { buf += 4; P.push(N[q]); const over = left; next(); left += over; } } if (st) { if (buf >= 4) st = false; } else { buf = Math.max(0, buf - .5); if (buf === 0) { st = true; stalls++; } } $('.vp-b').value = buf; $('.vp-bl').textContent = buf.toFixed(0) + ' s'; $('.vp-p').textContent = P.slice(-10).join(' '); say((st ? 'It stands still and loads.' : 'It is playing.') + ' Stops so far: ' + Math.max(0, stalls - 1) + '.'); }
          $('.vp-g').addEventListener('click', () => { clearInterval(iv); buf = 0; q = 0; P = []; st = true; stalls = 1; next(); iv = setInterval(tick, 250); }); $('.vp-n').addEventListener('input', lab); lab(); say('Press Play. It runs at twice the speed.');
        },
        read: 'Set the network to 1,200 kbit/s. With "always 1080p" it stops again and again. The other rule becomes blurred, but it goes on.'
      },
      {
        title: 'Drag the slider',
        intro: 'Move the slider from the beginning to the end. How often does each version load something?',
        markup: `<div class="demo-stage"><label>Position <input type="range" class="sl-i" min="0" max="3600" step="10" value="0" aria-valuetext="0 minutes"></label><p>Jump with each movement: <b class="sl-a">0</b> times loaded</p><p>Jump at the end: <b class="sl-b">0</b> times loaded</p></div><p class="demo-readout sl-r" aria-live="polite"></p>`,
        css: `.sl-i{width:min(320px,90%)}`,
        js(root, G) {
          const $ = s => root.querySelector(s); let a = 0, b = 0; const w = s => Math.floor(s / 60) + ' minutes ' + s % 60 + ' seconds';
          $('.sl-i').addEventListener('input', () => { a++; $('.sl-a').textContent = a; $('.sl-i').setAttribute('aria-valuetext', w(+$('.sl-i').value)); });
          $('.sl-i').addEventListener('change', () => { b++; $('.sl-b').textContent = b; G.put($('.sl-r'), 'The film jumps to ' + w(+$('.sl-i').value) + '.'); }); G.put($('.sl-r'), 'Nothing has been moved yet.');
        },
        read: 'In plain HTML, `input` comes with each movement and `change` at the end. In React, `onChange` comes with each movement, so you need `onPointerUp` and `onKeyUp`.'
      }
    ],
    prereqs: [['service-worker-caching-strategies', 'what a cache on the way is good for'], ['cdn-cache-key', 'why ordinary files are so practical'], ['real-user-monitoring', 'measuring at the viewer']],
    related: ['design-realtime-dashboard', 'service-worker-caching-strategies', 'real-user-monitoring', 'web-workers-offscreencanvas', 'design-method'],
    staff: [
      'With live, the reserve is the delay. Ask for a number.',
      'Limit the quality to the size of the window.',
      'New rules: recorded nets first, then five percent.',
      'Look at stalls and minutes watched together.'
    ],
    sources: [
      ['hls.js: README, embedding', 'https://github.com/video-dev/hls.js/blob/master/README.md'],
      ['RFC 8216: HTTP Live Streaming', 'https://www.rfc-editor.org/rfc/rfc8216'],
      ['MDN: Media Source Extensions API', 'https://developer.mozilla.org/en-US/docs/Web/API/Media_Source_Extensions_API'],
      ['MDN: Autoplay guide', 'https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Autoplay'],
      ['Chrome for Developers: exceeding the buffering quota', 'https://developer.chrome.com/blog/quotaexceedederror'],
      ['MDN: WebVTT API', 'https://developer.mozilla.org/en-US/docs/Web/API/WebVTT_API'],
      ['ffmpeg: HLS muxer', 'https://ffmpeg.org/ffmpeg-formats.html#hls-2']
    ],
    portal: {
      good: ['The film lies in several qualities, cut into pieces of about 4 seconds with keyframes at the same times, as ordinary files on a CDN. The quality is chosen before each piece by speed and buffer: up one step only with a reserve, down at once. Begin small, load about 30 s in advance.', 'Use hls.js or Shaka, and ask `Hls.isSupported()` before `canPlayType`. Your own part: a real range input with `aria-valuetext`, a preview while dragging and one jump at the end, subtitles, the play button after `NotAllowedError`, and measuring stalls.'],
      code: { lang: 'js', tags: ['video', 'hls', 'abr', 'streaming'], src: "// which quality for the next piece? rates in kbit/s, smallest first\nfunction choose({ rates, speed, buffer, now }) {\n  if (buffer < 6) return 0;                               // almost empty\n  const fits = Math.max(0, rates.findLastIndex(r => r < speed * 0.8));\n  if (fits > now) return buffer < 14 ? now : now + 1;     // up: with a reserve, one step\n  return fits;                                            // down: at once\n}\n// ffmpeg: -force_key_frames \"expr:gte(t,n_forced*4)\" -sc_threshold 0" }
    }
  });
})();
