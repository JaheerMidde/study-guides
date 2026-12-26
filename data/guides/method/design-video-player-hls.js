(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="6"/>` +
    lines.map((l, i) => { const [s, k = 'd-text'] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = 'd-line') => `<path class="${k}" d="${d}"/>`;
  const M = 'd-mono d-small', S = 'd-dim d-small', R = 'd-small';
  // Stepper frame: the pieces so far with their quality, seconds in reserve, and the net.
  const fr = (net, pieces, reserve, note, k = 'd-dim') => `${T(70, 24, 'the net', S + ' d-mid')}${B(14, 34, 112, 40, 'f-grey', [net, M])}${T(360, 24, 'pieces of 4 seconds', S + ' d-mid')}${Array.from({ length: 9 }, (_, i) => B(150 + i * 46, 34, 42, 40, { 3: 'f-orange', 7: 'f-blue', 1: 'f-green' }[(pieces[i] || '')[0]] || 'f-none', [pieces[i] || '-', pieces[i] ? M : S])).join('')}${T(640, 24, 'in reserve', S + ' d-mid')}<rect class="f-none" x="580" y="34" width="126" height="40" rx="6"/><rect class="${reserve < 6 ? 'f-red' : 'f-green'}" x="580" y="34" width="${Math.max(6, reserve / 34 * 126)}" height="40" rx="6"/>${T(643, 59, reserve + ' s', 'd-bold d-small d-mid')}${T(360, 112, note, k + ' d-small d-mid')}`;

  registerGuide('design-video-player-hls', {
    schema: 2,
    id: 'design-video-player-hls', track: 'method', order: 6, level: 'Hard',
    title: 'Design a video player and streaming UI: HLS and DASH, buffering and controls',
    concepts: ['system-design', 'media', 'performance', 'accessibility'],
    verified: '2026-12-25',
    goal: 'The cinema Lantern Hall also shows its old documentaries on the web. "The Last Ferryman" lasts 52 minutes, and as a single file it had 2.2 GB. On the train it stopped every few seconds. In a simulation of 300 such journeys, this film stood still in all 300, for over a minute on average. With small pieces in three qualities, it stood still in 5. By the end of this guide you will be able to design a player like this, explain how it chooses the quality, and build controls that also work without a mouse.',
    question: ['Design the player for a video platform: long films, phones on the train and televisions in the living room, a slider with preview pictures, subtitles, keys. How does the film get to the viewer, and how does the player decide?'],
    ask: [
      'Why is one large **MP4 file** not enough?',
      'The film changes from 1080p to 360p in the middle. What has to be true of the **files** so that nobody sees a jump?',
      'By what does the player choose the **quality** of the next piece?',
      'Somebody drags the slider from beginning to end. What may be **loaded** meanwhile?'
    ],
    plain: 'A film should begin quickly, never stand still, and look as good as the connection allows. How do you cut it up, and how does the player choose? And how does somebody operate it who sees nothing or uses no mouse?',
    expects: [
      'That the film is cut into **pieces**, each in several qualities, on normal web servers.',
      'That the choice depends on the **speed and the reserve**.',
      'That you use a **library** for the technical part and do not build it yourself.',
      'That the controls are real **buttons and a real slider**, with subtitles.',
      'That you **measure** what the viewer feels: beginning and standing still.'
    ],
    words: [
      ['Piece, segment', 'A few seconds of film in one file.'],
      ['Playlist', 'A text file that lists the pieces. In HLS it ends in `.m3u8`, in DASH in `.mpd`.'],
      ['HLS, DASH', 'Two ways of writing such lists. HLS comes from Apple, DASH is an international standard.'],
      ['Quality, rendition', 'The same film with a certain size and number of bits per second.'],
      ['ABR', 'Adaptive bitrate: the player changes the quality while playing.'],
      ['Key picture', 'A picture that is complete in itself. The others only say what has changed.'],
      ['Reserve, buffer', 'Seconds that are loaded but not yet seen.'],
      ['Stall', 'The film stands still, because the reserve is empty.'],
      ['Media Source Extensions', 'With this, JavaScript can feed the video element piece by piece. In short: MSE.'],
      ['CMAF', 'A format for the pieces that HLS and DASH can both use.'],
      ['WebVTT', 'The format for subtitles on the web.'],
      ['Sheet of pictures', 'Many small preview pictures in one large one. Often called a sprite.'],
      ['DRM', 'Copy protection. The browser decrypts the film without giving it to the page.']
    ],
    prereqs: [['service-worker-caching-strategies', 'what a cache on the way is good for'], ['web-workers-offscreencanvas', 'heavy work beside the page'], ['real-user-monitoring', 'measuring at the viewer']],
    analogy: {
      title: 'the reels of the travelling cinema',
      paras: [
        'Severin used to drive over the villages with films. A film did not come on one giant reel, but on many small ones. If one was missing, he could play on with the others for a while. That is the reserve. The best copies weighed a lot, so for villages with bad roads there was a lighter one. And because all copies were cut at the **same places**, he could change from the heavy one to the light one between two reels, and nobody in the hall noticed.',
        'Rosalind sat at the telephone and looked at two things: how long the last reel had taken, and how many still lay beside the projector. Many reels there, road free: next time the good copy. Only one left: the light one, quickly, no matter how good the road looks at the moment.'
      ]
    },
    figures: [
      {
        id: 'way', viewBox: '0 0 720 226', title: 'From the film to the viewer',
        desc: 'The film is cut into pieces of 4 seconds, in 360p, 720p and 1080p, with sound and subtitles separately. The pieces lie on a CDN as normal files. The player first fetches the playlist, then piece after piece. The library puts them into the video element.',
        caption: 'There is **no** special video server. Each piece is a small file that any cache on the way can keep.',
        svg: `${B(14, 80, 100, 60, 'f-grey', ['the film', R])}${A('M114 110 H146')}${['1080p', '720p', '360p', 'sound', 'text'].map((q, r) => `${T(152, 40 + r * 36, q, M)}${Array.from({ length: 5 }, (_, i) => `<rect class="${['f-green', 'f-blue', 'f-orange', 'f-grey', 'f-grey'][r]}" x="${206 + i * 30}" y="${24 + r * 36}" width="26" height="24" rx="4"/>`).join('')}`).join('')}${A('M360 110 H404')}${B(408, 80, 90, 60, 'f-blue', ['CDN', R])}${A('M498 110 H542')}${B(546, 30, 160, 160, 'f-yellow', ['the page', 'd-bold d-small'], ['library: which piece?', S], ['video element', S], ['own controls', S])}${T(360, 216, 'the same cutting places in all rows', S + ' d-mid')}`
      },
      {
        id: 'stalls', viewBox: '0 0 720 212', title: '300 train journeys, 10 minutes of film each: how many stood still?',
        desc: 'Always 1080p: 300 of 300 films stood still, 84 seconds on average. Only by the last speed: 36 of 300. By speed and reserve: 5 of 300. Always 360p: 4 of 300, but with a poor picture.',
        caption: 'Simulated with a net of about 5 Mbit per second that breaks down again and again. The third bar costs **some** picture quality, and that is the bargain.',
        svg: [['always 1080p', 300, 'f-red', '300, picture 5.6 Mbit'], ['by the last speed', 36, 'f-orange', '36, picture 3.6 Mbit'], ['speed and reserve', 5, 'f-green', '5, picture 2.6 Mbit'], ['always 360p', 4, 'f-grey', '4, picture 0.9 Mbit']].map(([n, v, k, t], i) => `${T(14, 40 + i * 48, n, R)}<rect class="${k}" x="190" y="${20 + i * 48}" width="${Math.max(5, v / 300 * 320)}" height="32" rx="5"/>${T(204 + Math.max(5, v / 300 * 320), 41 + i * 48, t, 'd-bold d-small')}`).join('')
      },
      {
        id: 'cuts', viewBox: '0 0 720 208', title: 'Cut the same, or not',
        desc: 'Above, both qualities are cut every 4 seconds. One can change at each cut. Below, cut without the rule: 360p has pieces of 5.2 seconds, 1080p of 6.64 and 3.32 seconds. The cuts do not meet, and a change shows a jump or loads things twice.',
        caption: 'Both were made with the same program from the same film. The only difference is **one** option when encoding.',
        svg: `${T(14, 50, 'with a rule', 'd-bold d-small')}${[0, 1].map(r => Array.from({ length: 6 }, (_, i) => B(130 + i * 96, 14 + r * 38, 92, 32, r ? 'f-orange' : 'f-green', ['4.00', M])).join('')).join('')}${T(14, 146, 'without', 'd-bold d-small')}${[[6.64, 3.32, 3.32, 3.32, 6.64], [5.2, 5.2, 5.2, 5.2, 3.2]].map((l, r) => { let x = 130; return l.map(s => { const w = s * 24; const o = B(x, 108 + r * 38, w - 4, 32, r ? 'f-orange' : 'f-green', [s.toFixed(2), M]); x += w; return o; }).join(''); }).join('')}${T(418, 200, 'above 1080p, below 360p, seconds per piece', S + ' d-mid')}`
      },
      {
        id: 'begin', viewBox: '0 0 720 176', title: 'With which quality does it begin?',
        desc: 'First piece in 360p: the first picture after 0.86 seconds. First piece in 1080p: after 4.9 seconds. With pieces of 2 seconds and 360p: 0.48 seconds. With pieces of 10 seconds: 2.1 seconds.',
        caption: 'Nobody complains about a soft picture for the first four seconds. About five seconds of nothing they do.',
        svg: `${[['360p, pieces of 2 s', 478, 'f-green'], ['360p, pieces of 4 s', 856, 'f-green'], ['360p, pieces of 10 s', 2066, 'f-orange'], ['1080p, pieces of 4 s', 4919, 'f-red']].map(([n, v, k], i) => `${T(14, 34 + i * 40, n, R)}<rect class="${k}" x="190" y="${16 + i * 40}" width="${v / 4919 * 400}" height="28" rx="5"/>${T(202 + v / 4919 * 400, 35 + i * 40, (v / 1000).toFixed(2) + ' s', 'd-bold d-small')}`).join('')}`
      },
      {
        id: 'drag', viewBox: '0 0 720 186', title: 'Dragging the slider',
        desc: 'While dragging, only a small picture from the sheet is shown, which has been loaded already. The video element is left in peace. When letting go, it jumps once.',
        caption: 'In the test, 120 movements of the slider led to **one** jump. Without the rule it would be 120, each with a new request.',
        svg: `${T(150, 22, 'sheet of pictures', S + ' d-mid')}${Array.from({ length: 15 }, (_, i) => `<rect class="${i === 8 ? 'f-green' : 'f-grey'}" x="${40 + (i % 5) * 46}" y="${32 + Math.floor(i / 5) * 30}" width="42" height="26" rx="3"/>`).join('')}${A('M272 76 H352', '-good')}${B(356, 34, 110, 68, 'f-green', ['28:40', 'd-mono d-bold'], ['preview', S])}${L('M330 140 H700')}<circle class="f-yellow" cx="534" cy="140" r="9"/>${T(560, 60, 'while dragging: 0 jumps', S + ' d-mid')}${T(560, 82, 'when letting go: 1 jump', 'd-good d-small d-mid')}${T(360, 176, 'one picture every 10 seconds, 313 for the whole film', S + ' d-mid')}`
      }
    ],
    steppers: [{
      id: 'ride', viewBox: '0 0 720 130', title: 'The first half minute on the train',
      desc: 'Seven frames with the speed of the net, the qualities of the pieces so far and the reserve in seconds. 1: first piece in 360p, reserve 4. 2: three more in 360p, reserve 15. 3: now 720p, reserve 17. 4: 1080p, reserve 19. 5: tunnel, net 0.45, a piece in 1080p is broken off and fetched in 360p, reserve 13. 6: still tunnel, reserve 9. 7: net is back, reserve 13, stays at 360p until it is large enough.',
      svg: `<g class="step-frame" data-caption="Step 1: the player knows nothing about the net. So it takes the smallest piece. After less than a second there is a picture.">${fr('?', ['360'], 4, 'begin small', 'd-dim')}</g>
        <g class="step-frame" data-caption="Step 2: the net is quick, 9 Mbit per second. The player still stays at 360p until 14 seconds are in reserve. First safety, then beauty.">${fr('9 Mbit', ['360', '360', '360', '360'], 15, 'fill the reserve first')}</g>
        <g class="step-frame" data-caption="Step 3: 15 seconds in reserve. Now it goes up, by one step.">${fr('9 Mbit', ['360', '360', '360', '360', '720'], 17, 'enough in reserve: one step up', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 4: and one more. 1080p needs 5.6 Mbit. The net has to manage more than that, 7 at least, so that there is some room.">${fr('9 Mbit', ['360', '360', '360', '360', '720', '1080'], 19, 'the best picture', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 5: a tunnel, in the middle of the next piece in 1080p. A good library breaks it off and fetches the same seconds in 360p. The small function below cannot do that, it only chooses before a piece.">${fr('0.45 Mbit', ['360', '360', '360', '360', '720', '1080', '360'], 13, 'broken off, and down at once', 'd-warn')}</g>
        <g class="step-frame" data-caption="Step 6: even 360p is too much for this net. The reserve melts. But it was there, and after 18 seconds the tunnel is over. The viewer has noticed nothing but a softer picture.">${fr('0.45 Mbit', ['360', '360', '360', '360', '720', '1080', '360', '360'], 9, 'this is what the reserve is for', 'd-warn')}</g>
        <g class="step-frame" data-caption="Step 7: outside again. The net is quick, but the player remembers the tunnel and first fills up. After that it goes up again, step by step.">${fr('9 Mbit', ['360', '360', '360', '360', '720', '1080', '360', '360', '360'], 13, 'fill up again before it goes up')}</g>`
    }],
    bigPicture: [
      'A film on the web is a race. In front, the viewer uses up one second per second. Behind, the net brings new seconds, sometimes ten at once and sometimes none. As long as there is a distance between them, all is well. All decisions of the player are about this distance: with a small picture it grows quickly, with a large one slowly.',
      { figure: 'way' },
      'For this to be possible, the film must be prepared: cut into pieces, each in several qualities. After that, the servers have nothing more to do. They hand out files. All the cleverness sits in the player, on the device of the person who knows their net best.'
    ],
    stepsIntro: ['Severin prepares the films, Rosalind builds the player. The pieces come from a real test film of 40 seconds, cut with ffmpeg. The choice of quality was built and tried out in a simulated net. The controls have tests with a pretended video element. Nothing was played in a real browser, and the library hls.js was not run here; what is said about it comes from its documentation.'],
    steps: [
      {
        title: 'ask what is played, and where',
        body: [
          'Finished films or live? With live, the reserve must be small, or one hears the neighbours cheering first. Is there copy protection? Then the browser has to help, and there are three systems for it. Does it have to run on an iPhone? Then HLS is a must. Offline as well? And what do people do: long films, or many short ones after another?',
          'Here: finished films, up to two hours, phones and televisions, no copy protection. The goals: the first picture within a second for most people, and fewer than one stall in twenty films.'
        ]
      },
      {
        title: 'cut the film',
        body: [
          'A single file knows only one quality. "The Last Ferryman" in 1080p is 2.2 GB, and on the train that is too much from the first second on. So the film is encoded in three qualities and cut into pieces of 4 seconds. That makes 780 pieces per quality. One 4-second piece of the test film was about 0.4 MB in 360p, 1.5 MB in 720p and 2.8 MB in 1080p.',
          { figure: 'cuts' },
          'The important thing is the cutting places. Each piece has to begin with a **key picture**, at the same place in all qualities. If each quality is encoded by itself, they lie differently, and changing in the middle shows a jump. With ffmpeg, `-force_key_frames` takes care of it.',
          'Sound and subtitles are pieces of their own. Otherwise one would have to store each language three times.'
        ]
      },
      {
        title: 'leave the technical part to a library',
        body: [
          'Safari can play an HLS list directly. Other browsers need JavaScript that fetches the pieces and pushes them into the video element, with Media Source Extensions. hls.js and Shaka Player do this, and have learned from thousands of strange devices. In an interview, say that you use one of them and wrap your own interface around it.',
          'Many examples ask first: `canPlayType(\'application/vnd.apple.mpegurl\')`? If yes, no library. That is out of date. Chrome now also answers "maybe", and according to the documentation of hls.js, not every list plays well there. So ask `Hls.isSupported()` **first**, and only otherwise let the browser do it.',
          { callout: { kind: 'version', paras: ['On iPhones there were no Media Source Extensions for a long time. Since iOS 17.1 there is a form called Managed Media Source, and hls.js uses it from version 1.5 on. Older iPhones play the list by themselves, so you cannot choose the quality there.'] } }
        ]
      },
      {
        title: 'choose the quality',
        body: [
          { stepper: 'ride' },
          'Two things go into the decision. The **speed**: how many bits per second came in with the last pieces? One takes two averages, a quick one and a slow one, and believes the lower one. And the **reserve**. With 25 seconds one can try something. With 4 seconds one takes what surely arrives.',
          { figure: 'stalls' },
          'Up goes slowly, one step and only with a reserve. Down goes at once. This is not timid. A picture that is a bit soft is forgotten after a minute. A film that stands still is switched off.',
          'If you change one number, look at the others. With a reserve of at most 8 seconds the simulated player stayed at 360p for ever, because it only goes up from 14 seconds on.'
        ]
      },
      {
        title: 'begin quickly, and do not hoard',
        body: [
          { figure: 'begin' },
          'The first piece is taken small, for at that moment nobody knows the net. A poster picture stands there from the beginning, with a fixed ratio of 16:9, so that nothing jumps.',
          'And how much in advance? 30 seconds. With 60, not a single stall fewer came out in the simulation, but whoever stops after a minute has then loaded up to 42 MB for nothing, in 1080p. What has been seen also has to go: Chrome gives a page about 150 MB for pictures, and that is 3.5 minutes in 1080p. The library clears up if one tells it how much may stay (`backBufferLength`).'
        ]
      },
      {
        title: 'the slider and the keys',
        body: [
          { figure: 'drag' },
          'While somebody drags, only the small preview picture moves. It comes from a sheet with a hundred pictures that is loaded once. The film jumps when they let go. With Escape it stays where it was.',
          'The slider is an `input type="range"`. So arrow keys, touch and screen readers work by themselves. Only what is read out needs help: `aria-valuetext` says "2 minutes 14 seconds", or one hears "134". All other controls are real buttons with a name that says what happens: "Play", then "Pause".',
          'Keys such as space, `k` and the arrows work in the whole player. But not if somebody is typing in a field, and space on the button "Subtitles" must press this button, not stop the film. And the controls may disappear after three seconds without movement, but never while the film is paused, or while the focus is in them.'
        ]
      },
      {
        title: 'beginning by itself, subtitles, mistakes',
        body: [
          'Browsers let a film begin by itself only if it is **silent**, or if the person has done something on the page before. `play()` gives a promise. If it is refused with `NotAllowedError`, that is no error. Show a large button.',
          'Subtitles are not a bonus. People watch on the bus without sound, they are deaf, or they are learning the language. Offer them with WebVTT, remember the choice, and make sure that the controls do not cover them.',
          'If a piece does not come: try again after a short time, then in a lower quality, then from a second address. Only if the reserve is used up as well does a message appear, with a button "Try again" that goes on at the **same** place.',
          'And measure at the viewer. How long until the first picture? How many films stood still, and for how long? How many people left before it began? Waiting after a jump does not count as standing still, or one blames the net for each move of the slider.'
        ]
      }
    ],
    stepsAfter: [
      'In an interview, the question is wide on purpose. Do not go into codecs. Say in one sentence that there are newer ones which need fewer bits, AV1 for instance, and that one offers them in addition, because not every device can play them. Then come back to the race between viewer and net. Whoever has understood this can answer nearly every question from it.',
      'If time is short, leave out copy protection and live, and say so. But never leave out the controls. For a frontend position, the slider with keyboard, preview and screen reader is the part that **you** build. The rest you configure.'
    ],
    staffIntro: 'A staff-level answer adds four points: live, copy protection, what it costs, and how to change the rules without harming anybody.',
    staffPoints: [
      { title: 'Live is a different bargain', body: [
        'With a finished film, one can have 30 seconds in reserve. With live, the reserve is the delay: whoever has 30 seconds in reserve sees the goal 30 seconds later. Normal pieces lead to a delay of 10 to 30 seconds. With low-latency HLS, a piece is handed out in small parts while it is still being made, and one gets to a few seconds.',
        { callout: { kind: 'staff', paras: ['Ask what the delay is needed for. In a lecture where nobody asks anything back, 20 seconds do no harm, and it runs calmly. In an auction, three are too many, and then one needs WebRTC, which costs much more per viewer. "As live as possible" is not a requirement. A number is.'] } }
      ] },
      { title: 'Copy protection', body: [
        'The page asks the browser, the browser asks a licence server, and the pictures are decrypted where the page cannot see them. There are three large systems, because Google, Apple and Microsoft each have their own. With CMAF, the pieces can be encrypted once for all three. For the frontend that means: more ways of failing, and error messages that say something ("This film cannot be played on this screen"). Screenshots for a bug report are then black.'
      ] },
      { title: 'What does it cost?', body: [
        'Nearly everything is traffic. An hour in 1080p is about 2.5 GB, in 720p 1.4 GB. If the film runs in a small window of 640 pixels, 1080p is thrown away money and nobody sees it. So limit the quality to the size of the window. In hls.js, that is the option `capLevelToPlayerSize`. This one line often saves more than any discount from the CDN.'
      ] },
      { title: 'Changing the rules carefully', body: [
        'A new rule for the quality looks good in the office, because the net there is good. Try it out in a simulation first, with recorded speeds from real viewers. Then for five percent of the people, and compare **stalls and minutes watched**, separately for phones. An average hides exactly those who have the bad net. If the number of stalls gets better and people still watch less, the picture has become too poor.'
      ] }
    ],
    walks: [
      { label: 'abr.js: choosing the next piece', lang: 'js',
        code: `// Which quality for the next piece? kbit per second, worst first.
export function choose({ rates, speed, buffer, now, low = 6, high = 14 }) {
  if (buffer < low) return Math.max(0, rates.findLastIndex(r => r < speed * 0.5));   // careful
  const fits = Math.max(0, rates.findLastIndex(r => r < speed * 0.8));
  if (fits > now && buffer < high) return now;                    // up only with a reserve
  return fits > now ? now + 1 : fits;                             // up in steps, down at once
}

// Two averages, a quick and a slow one. The lower of them counts.
export function createMeter() {
  let quick, slow;
  return {
    add(bytes, ms) {
      const kbit = bytes * 8 / ms;
      quick = quick === undefined ? kbit : quick * 0.5 + kbit * 0.5;
      slow = slow === undefined ? kbit : slow * 0.85 + kbit * 0.15;
    },
    get speed() { return quick === undefined ? undefined : Math.min(quick, slow); },
  };
}`,
        notes: [
          'A library does this better, and with many more cases. But whoever has written these twenty lines understands the options of the library.',
          'The two averages: the quick one notices a tunnel after two pieces, the slow one does not believe a single quick piece.'
        ] },
      { label: 'controls.js: words, slider, keys, start', lang: 'js',
        code: `// "2 minutes 14 seconds", for the slider. A screen reader would otherwise say "134".
export function spoken(seconds) {
  const s = Math.floor(seconds), parts = [[Math.floor(s / 3600), 'hour'], [Math.floor(s / 60) % 60, 'minute'], [s % 60, 'second']];
  const said = parts.filter(([n]) => n).map(([n, word]) => \`\${n} \${word}\${n === 1 ? '' : 's'}\`);
  return said.join(' ') || '0 seconds';
}

// While somebody drags, only the small picture moves. The film jumps once, at the end.
export function createScrubber({ video, preview }) {
  let at = null;
  return {
    drag(time) { at = Math.min(Math.max(time, 0), video.duration); preview(at); },
    drop() { if (at !== null) video.currentTime = at; at = null; preview(null); },
    cancel() { at = null; preview(null); },                    // Escape: stay where you are
    get shown() { return at ?? video.currentTime; },
  };
}

// Keys for the whole player. Whoever is on a button or in a field keeps the keys there.
export function onKey(event, video, { toggleCaptions, toggleFull }) {
  if (event.ctrlKey || event.metaKey || event.altKey || event.defaultPrevented) return;
  const on = event.target?.tagName;
  if (on === 'INPUT' || on === 'SELECT' || (on === 'BUTTON' && [' ', 'Enter'].includes(event.key))) return;
  const jump = by => { video.currentTime = Math.min(Math.max(video.currentTime + by, 0), video.duration); };
  const keys = {
    ' ': () => (video.paused ? video.play() : video.pause()), k: () => (video.paused ? video.play() : video.pause()),
    ArrowLeft: () => jump(-5), ArrowRight: () => jump(5), j: () => jump(-10), l: () => jump(10),
    m: () => { video.muted = !video.muted; }, c: toggleCaptions, f: toggleFull,
  };
  const act = keys[event.key.length === 1 ? event.key.toLowerCase() : event.key];
  if (!act) return;
  event.preventDefault();                                      // or the page scrolls as well
  act();
}

// Did the browser refuse? Then show a button, not an error.
export async function start(video, showButton) {
  try { await video.play(); } catch (error) {
    if (error.name !== 'NotAllowedError') throw error;
    showButton();
  }
}`,
        notes: [
          'The slider knows two times: where the film is, and where the hand is. `shown` gives the one that the person means at the moment.',
          'Buttons keep space and Enter. The arrows work everywhere, except in fields and on the slider itself, which has its own.'
        ] },
      { label: 'attach.js: connecting the library', lang: 'js',
        code: `export function attachFilm(video, url, { onDead } = {}) {
  let hls, gone = false;

  (async () => {
    const { default: Hls } = await import('hls.js');           // only when a film is opened
    if (gone) return;                                          // already left again
    if (Hls.isSupported()) {
      hls = new Hls({ maxBufferLength: 30, backBufferLength: 30 });   // seconds
      hls.on(Hls.Events.ERROR, (_, e) => { if (e.fatal) onDead?.(e); });
      hls.loadSource(url);
      hls.attachMedia(video);
    } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
      video.src = url;                                         // the browser does it all
    } else {
      onDead?.({ type: 'unsupported' });
    }
  })();

  return () => {
    gone = true;
    hls?.destroy();                                            // gives the memory back
    video.removeAttribute('src');
    video.load();
  };
}`,
        notes: [
          'Checked for its syntax and against the documentation of hls.js, but **not** run.',
          '`gone` is needed because loading the library takes time. If somebody has already left the page, a second film would otherwise play in the background.'
        ] },
      { label: 'watch.js: what the viewer felt', lang: 'js',
        code: `// What the viewer felt: how long until the first picture, how often and how long it stood still.
export function watchQuality(video, now = () => performance.now()) {
  const asked = now(), sum = { firstPicture: null, stalls: 0, stalledMs: 0 };
  let waitingSince = null;
  const over = () => {
    if (sum.firstPicture === null) sum.firstPicture = now() - asked;
    else if (waitingSince !== null) sum.stalledMs += now() - waitingSince;
    waitingSince = null;
  };
  const on = {
    playing: over,
    waiting() {
      if (sum.firstPicture === null || video.seeking) return;  // starting and jumping are not stalls
      sum.stalls++;
      waitingSince = now();
    },
    pause: () => { if (waitingSince !== null) over(); },
  };
  for (const [name, f] of Object.entries(on)) video.addEventListener(name, f);
  return {
    get sum() { return { ...sum, stalledMs: sum.stalledMs + (waitingSince === null ? 0 : now() - waitingSince) }; },
    stop() { for (const [name, f] of Object.entries(on)) video.removeEventListener(name, f); },
  };
}`,
        notes: ['The browser also reports `waiting` at the beginning and when jumping. Whoever counts these gets bad numbers for a good net.'] },
      { label: 'pack.sh: cutting with ffmpeg', lang: 'bash',
        code: `# sh pack.sh film.mp4 : three qualities, pieces of 4 seconds, all cut at the same places
ffmpeg -y -i "$1" -filter_complex \\
  "[0:v]split=3[a][b][c];[a]scale=-2:360[v0];[b]scale=-2:720[v1];[c]scale=-2:1080[v2]" \\
  -map "[v0]" -map "[v1]" -map "[v2]" -map 0:a \\
  -c:v libx264 -preset veryfast -pix_fmt yuv420p \\
  -force_key_frames "expr:gte(t,n_forced*4)" -sc_threshold 0 \\
  -b:v:0 800k -maxrate:v:0 900k -bufsize:v:0 1200k \\
  -b:v:1 3000k -maxrate:v:1 3300k -bufsize:v:1 4500k \\
  -b:v:2 5500k -maxrate:v:2 6000k -bufsize:v:2 8000k \\
  -c:a aac -b:a 128k -ac 2 \\
  -f hls -hls_time 4 -hls_playlist_type vod -hls_segment_type fmp4 -hls_flags independent_segments \\
  -master_pl_name film.m3u8 \\
  -var_stream_map "v:0,agroup:sound,name:360p v:1,agroup:sound,name:720p v:2,agroup:sound,name:1080p a:0,agroup:sound,name:sound,default:yes" \\
  -hls_segment_filename "out/%v/%03d.m4s" out/%v/list.m3u8`,
        notes: [
          'Run with ffmpeg 6.1 and a test film of 40 seconds. Three lists with ten pieces of exactly 4.000000 seconds each came out.',
          'Without `-force_key_frames` and with different distances between key pictures, the pieces were 5.2 seconds long in one quality, and 6.64 and 3.32 in the other.'
        ] },
      { label: '300 simulated journeys', lang: 'text',
        code: `10 minutes of film, net around 5 Mbit/s with breakdowns

                      first     films with   standing still   picture
                      picture   a stall      on average       on average
always 1080p          4.92 s    300 of 300   83.9 s           5.6 Mbit/s
last speed only       0.86 s     36 of 300    0.4 s           3.6 Mbit/s
speed and reserve     0.86 s      5 of 300    0.1 s           2.6 Mbit/s
always 360p           0.86 s      4 of 300    0.1 s           0.9 Mbit/s

speed and reserve, with other numbers
pieces of 2 s         0.48 s    20 changes of quality per film
pieces of 4 s         0.86 s    15 changes
pieces of 10 s        2.07 s     7 changes
reserve of 60 s       0.86 s    as good as with 30 s`,
        notes: ['The net is invented. The order of the lines is what counts, not the exact numbers.', 'In 4 of the 300 journeys there was so little net that not even 360p could get through. No rule helps against that.'] }
    ],
    demos: [
      {
        title: 'Drive the net yourself',
        intro: 'The film runs ten times as fast here. Pull the net down and watch the reserve. Each box is a piece of 4 seconds.',
        markup: `<div class="demo-controls"><label>Net <input type="range" class="vd-net" min="0" max="12" step="0.5" value="8"> <span class="vd-mb"></span></label><label>Choose by <select class="vd-by"><option value="both">speed and reserve</option><option value="speed">the last speed only</option><option value="top">always 1080p</option></select></label><button type="button" class="vd-new">Begin anew</button></div>
          <div class="demo-stage"><div class="vd-bar" role="img" aria-label="Seconds in reserve"><div></div></div><div class="vd-list" aria-hidden="true"></div></div><p class="demo-readout vd-read" aria-live="off"></p>`,
        css: '.vd-bar{height:26px;border:1px solid var(--line);border-radius:8px;overflow:hidden;margin-bottom:12px}.vd-bar div{height:100%;width:0;background:#16a34a}.vd-bar .vd-low{background:#dc2626}.vd-list{display:flex;flex-wrap:wrap;gap:4px;min-height:112px;align-content:flex-start}.vd-list span{width:42px;height:24px;border-radius:5px;font:12px/24px ui-monospace,monospace;text-align:center;color:#fff}.vd-q0{background:#c2410c}.vd-q1{background:#2563eb}.vd-q2{background:#15803d}',
        js(root, G) {
          const $ = s => root.querySelector(s), rates = [.9, 3.1, 5.6], names = ['360', '720', '1080']; let s;
          const begin = () => { s = { res: 0, q: 0, left: null, took: 0, quick: 0, slow: 0, stalls: 0, still: 0, on: false, n: 0 }; $('.vd-list').replaceChildren(); };
          const fit = v => Math.max(0, rates.findLastIndex(r => r < v));
          function next() { const by = $('.vd-by').value; if (by === 'top') return 2; if (!s.quick) return 0; if (by === 'speed') return fit(s.last); const v = Math.min(s.quick, s.slow); if (s.res < 6) return fit(v * .5); const f = fit(v * .8); return f > s.q ? (s.res < 14 ? s.q : s.q + 1) : f; }
          const timer = setInterval(() => { if (!root.isConnected) return clearInterval(timer); const net = +$('.vd-net').value, dt = .5; G.put($('.vd-mb'), net + ' Mbit/s');
            if (s.left === null && s.res <= 30) { s.q = next(); s.left = rates[s.q] * 4; s.took = .08; }
            if (s.left !== null) { s.left -= net * dt; s.took += dt; if (s.left <= 0) { s.took += s.left / Math.max(net, .1); const v = s.last = rates[s.q] * 4 / s.took; s.quick = s.quick ? s.quick * .5 + v * .5 : v; s.slow = s.slow ? s.slow * .85 + v * .15 : v; s.res += 4; s.left = null; s.n++; const l = $('.vd-list'); l.append(G.el('span', { class: 'vd-q' + s.q }, names[s.q])); if (l.childElementCount > 48) l.firstChild.remove(); if (!s.on) s.on = true; } }
            if (s.on) { if (s.res >= dt) s.res -= dt; else { s.res = 0; s.on = false; s.stalls++; } } else if (s.n) s.still += dt;
            const b = $('.vd-bar div'); b.style.width = Math.min(100, s.res / 34 * 100) + '%'; b.classList.toggle('vd-low', s.res < 6); G.put($('.vd-read'), `${s.on ? 'Playing' : s.n ? 'Standing still' : 'Loading'}, ${s.res.toFixed(0)} s in reserve, ${names[s.q]}p. Stalls: ${s.stalls}, ${s.still.toFixed(0)} s.`); }, 50);
          $('.vd-new').addEventListener('click', begin); begin();
        },
        read: 'Wait until the reserve is full, pull the net to 0 for a second, and up again. Then try the same with "always 1080p".'
      },
      {
        title: 'The slider: preview and jump',
        intro: 'Drag the slider, or use the arrow keys. The preview moves at once, the film only when you let go.',
        markup: `<div class="demo-controls"><label><input type="checkbox" class="sl-each"> jump with each movement</label></div>
          <div class="demo-stage"><div class="sl-prev" aria-hidden="true"></div><label class="sl-lab">Position in the film <input type="range" class="sl-in" min="0" max="3120" step="1" value="134"></label></div><p class="demo-readout sl-read" aria-live="polite"></p>`,
        css: '.sl-prev{width:128px;height:72px;border-radius:8px;border:1px solid var(--line);display:grid;place-items:center;font:600 18px ui-monospace,monospace;color:#fff;background:#334155;margin-bottom:10px}.sl-lab{display:grid;gap:6px}.sl-in{width:100%}',
        js(root, G) {
          const $ = s => root.querySelector(s), input = $('.sl-in'); let moves = 0, jumps = 0, film = 134;
          const words = v => { const p = [[Math.floor(v / 60), 'minute'], [v % 60, 'second']].filter(([n]) => n).map(([n, w]) => `${n} ${w}${n === 1 ? '' : 's'}`); return p.join(' ') || '0 seconds'; }, clock = v => `${Math.floor(v / 60)}:${String(v % 60).padStart(2, '0')}`;
          function show() { const v = +input.value; input.setAttribute('aria-valuetext', words(v)); const p = $('.sl-prev'); G.put(p, clock(v)); p.style.background = `hsl(${Math.floor(v / 10) * 23 % 360} 45% 32%)`; G.put($('.sl-read'), `Movements: ${moves}. Jumps of the film: ${jumps}, it is at ${clock(film)}. A screen reader says: "${words(v)}".`); }
          const jump = () => { jumps++; film = +input.value; };
          input.addEventListener('input', () => { moves++; if ($('.sl-each').checked) jump(); show(); }); input.addEventListener('change', () => { if (!$('.sl-each').checked) jump(); show(); }); show();
        },
        read: 'The color of the preview stands for one picture from the sheet, every 10 seconds. With "jump with each movement", each jump would be a request.'.replace('color', 'colour')
      }
    ],
    mistakes: [
      { wrong: 'One large MP4 file for a long film.', right: 'It has only one quality. On a bad net, it stands still again and again.' },
      { wrong: 'Encoding each quality by itself.', right: 'The cuts then lie differently. Force the key pictures to the same places.' },
      { wrong: 'Choosing only by the last speed.', right: 'One quick piece, and the next one is too large. Look at the reserve as well.' },
      { wrong: 'Beginning with the best quality.', right: '4.9 seconds until the first picture instead of 0.9.' },
      { wrong: 'Asking `canPlayType` first.', right: 'Chrome also says "maybe" now. First ask `Hls.isSupported()`.' },
      { wrong: 'Setting `currentTime` while dragging.', right: 'Each movement would be a jump with requests. Preview while dragging, jump at the end.' },
      { wrong: 'A `div` as a slider, and controls that disappear under the focus.', right: 'An `input type="range"` with `aria-valuetext`, and controls that stay while the focus is in them.' }
    ],
    say: [
      'A film on the web is a race between the viewer, who uses up a second per second, and the net. So I cut it into pieces of about four seconds in several qualities, with the same cutting places, and put them on a CDN as normal files. HLS lists describe them. For sound and subtitles there are pieces of their own.',
      'In the browser I use hls.js or Shaka Player and wrap my own interface around it. The player begins with a small quality, so that a picture is there within a second. It then chooses by two things, the speed of the last pieces and the reserve. Up in steps and only with a reserve, down at once.',
      'I keep about 30 seconds in advance, and limit the quality to the size of the window. What has been seen is cleared away, since a page only gets about 150 MB for it in Chrome.',
      'The controls are real buttons and a real slider that reads out times in words. While dragging, only a preview from a sheet of pictures moves, and the film jumps at the end. Subtitles are there from the beginning. And I measure at the viewer: time to the first picture, share of films with a stall, and minutes watched.'
    ],
    follow: [
      ['HLS or DASH?', 'If iPhones are to be reached, HLS at any rate. With CMAF, the same pieces serve both, and only the lists are different, so one can offer both without storing twice as much. If there is no reason for DASH, such as certain televisions or a finished system for copy protection, I would stay with HLS alone. One format fewer is one format fewer to test.'],
      ['How long should a piece be?', 'Short ones begin faster and react faster, but there are more requests, and more key pictures, which cost bits. In the simulation, 2 seconds gave a first picture after 0.48 seconds and 20 changes of quality, 10 seconds gave 2.07 and 7. Around 4 to 6 is a good middle for films. For live I would go lower, or hand out pieces in parts.'],
      ['How do you build the preview pictures?', 'When encoding, one takes a small picture every ten seconds, 160 by 90 points, and puts a hundred into one sheet. A text file says which time lies where. The player loads the sheet when the mouse comes near the slider for the first time, and moves it as a background picture. Without the sheet, the slider still works, and only shows the time.'],
      ['A page with many short videos below each other, as in a feed?', 'Only one plays, the one in the middle, and silently. The next one loads its first piece in advance, but no more. All others have no `src` and only a poster picture, because browsers allow only a limited number of decoders at once, few of them on phones. When scrolling away, the video is stopped and given back. And whoever has set "reduce motion" or "save data" gets a button instead of a film that begins by itself.'],
      ['How do you test a player?', 'In three layers. The rules, such as quality and keys, as normal functions with tests. The interface with a pretended video element which sends the events. And then a few runs in real browsers with a real short film and a slowed-down net, because that is where the surprises are. In addition, a handful of real old phones. Most of the mistakes that only the last step finds have to do with full screen, sound and coming back from the background.']
    ],
    quiz: [
      ['What does the viewer use up, and what does the net bring?', 'One second of film per second, and new pieces. The distance is the reserve.'],
      ['Why must all qualities be cut at the same places?', 'A change is only possible at a key picture. If they lie differently, there is a jump.'],
      ['9 Mbit, but only 10 seconds in reserve, currently 360p. What next?', '360p. It goes up only with a larger reserve.'],
      ['Why does the first piece come in 360p?', 'Nobody knows the net yet. The picture is there after 0.9 seconds instead of 4.9.'],
      ['The slider sends 120 events while dragging. How many jumps?', 'One, when letting go.'],
      ['`play()` is refused with `NotAllowedError`. What do you show?', 'A button for playing. It is not an error.'],
      ['Why does waiting after a jump not count as a stall?', 'The person has caused it. Otherwise the net gets the blame for each move of the slider.']
    ],
    takeaways: [
      'Pieces, qualities, normal files on a CDN.',
      'The same cutting places everywhere.',
      'Speed and reserve decide together.',
      'Up in steps, down at once.',
      'Begin small, keep about 30 seconds.',
      'First ask the library, then the browser.',
      'Preview while dragging, one jump at the end.',
      'Measure the first picture and the stalls.'
    ],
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
      good: [
        'Pieces of ~4 s in several qualities with forced, identical key-frame cuts, served as plain files from a CDN. Quality follows speed (lower of a quick and a slow average) and reserve: up one step only with a reserve, down at once. In 300 simulated journeys 5 films stalled instead of 300.',
        'Use hls.js or Shaka, `Hls.isSupported()` before `canPlayType` (Chrome now says "maybe" too). Own part: real range input with `aria-valuetext`, preview sprite while dragging and one seek on release, captions, `NotAllowedError` leads to a play button, stalls measured without seeks.'
      ],
      code: { lang: 'js', tags: ['video', 'HLS', 'ABR', 'streaming'], src: "// which quality for the next piece? rates in kbit/s, worst first\nfunction choose({ rates, speed, buffer, now }) {\n  if (buffer < 6) return Math.max(0, rates.findLastIndex(r => r < speed * 0.5));\n  const fits = Math.max(0, rates.findLastIndex(r => r < speed * 0.8));\n  if (fits > now) return buffer < 14 ? now : now + 1;   // up: with a reserve, one step\n  return fits;                                          // down: at once\n}\n// ffmpeg: -force_key_frames \"expr:gte(t,n_forced*4)\" -sc_threshold 0" }
    }
  });
})();
