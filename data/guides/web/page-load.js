(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  // One frame of the recap: the phone and the server, what travels between them, and what the screen shows.
  const fr = (go, msg, screen, note) => `${B(10, 14, 100, 130, 'f-blue')}${T(60, 34, 'screen', 'd-dim d-small d-mid')}${screen.map((s, i) => T(60, 70 + i * 22, s, (i ? 'd-small d-text' : 'd-bold') + ' d-mid')).join('')}
    ${B(256, 44, 94, 70, 'f-green', go === 'dns' ? 'DNS' : 'server')}${go === 'none' ? '' : go === 'back' ? A('M250 80 H118') : A('M116 80 H248')}${T(183, 68, msg, 'd-small d-text d-mid')}${T(180, 176, note, 'd-dim d-small d-mid')}`;

  registerGuide('page-load', {
    schema: 3,
    id: 'page-load', track: 'web', order: 1, level: 'Easy',
    title: 'How does a browser load a page?',
    concepts: ['networking', 'rendering'],
    verified: '2026-12-29',
    goal: 'After this guide you can explain what happens between the moment you open a web address and the moment you see the page. You can also read a request, a response and any common status code.',
    ask: ['What happens after you open a web address?', 'What are DNS, TCP, TLS and HTTP, and why does each one exist?', 'What does each status code mean, and what do you do about it?', 'What does the browser wait for before it shows a page?', 'What does `defer` do?'],
    plain: 'I open a web address. What does the browser do until I see the page?',
    start: {
      know: 'You need to know nothing yet. We go through it in the order in which it happens, and each technical word is explained when it first comes.',
      need: 'This is a long guide. Read two or three steps, answer their questions in your head, then take a break if you like.'
    },
    big: [
      'A web page is not stored in your browser. It is stored on another computer, called a **server**. So the browser has to fetch the page before it can show it.',
      { figure: 'ask' },
      'Loading a page always has these three parts:',
      { ordered: ['**Find the server.** The browser turns the web address into the number of a computer, and connects to it.', '**Get the files.** The browser asks for the page. The server sends it.', '**Show the page.** The browser reads the files and draws the page on the screen.'] },
      'Steps 1 to 4 below are about finding the server. Steps 5 to 9 are about getting the files. Steps 10 to 13 are about showing the page, and about the next visit.'
    ],
    lesson: [
      {
        title: 'The URL',
        body: [
          { word: ['URL', 'The full address of a page or a file. It is the text in the address bar of your browser. The letters stand for Uniform Resource Locator.'] },
          'The browser needs the URL because it contains everything it must know: how to talk, with whom, and what to ask for. Most URLs have three parts:',
          { lines: { lang: 'http', rows: [
            ['https://', 'The **scheme**. It names the set of rules that browser and server use to talk. The `s` means that the connection is encrypted.'],
            ['example.com', 'The **domain**. It is the name of the website.'],
            ['/about', 'The **path**. It says which page of that website you want.']
          ] } },
          'A URL can have three more parts. Here is one with all of them: `https://example.com:8080/shoes?colour=red&size=42#reviews`',
          { lines: { lang: 'http', rows: [
            [':8080', 'The **port**. One computer can run several programs that wait for connections. The port is the number that says which one you want. You nearly never see it, because `https` uses 443 by itself and `http` uses 80.'],
            ['?colour=red&size=42', 'The **query string**. Extra details for the server, as pairs of name and value. It starts with `?`, and `&` stands between the pairs.'],
            ['#reviews', 'The **fragment**. The place on the page to jump to. The browser keeps this part to itself. It is never sent to the server.']
          ] } },
          { think: { q: 'What are the domain, the path and the query string in `https://example.com/search?q=lamp`?', a: 'The domain is `example.com`. The path is `/search`. The query string is `?q=lamp`, so the name is `q` and the value is `lamp`.' } }
        ]
      },
      {
        title: 'DNS: from the name to the number',
        body: [
          'Computers on the internet find each other by numbers, not by names. So `example.com` is easy for you to remember, but the browser cannot connect to it yet.',
          { word: ['IP address', 'The number of a computer on the internet, such as `192.0.2.24`. IP stands for Internet Protocol. There are also longer ones, such as `2001:db8::24`.'] },
          { word: ['DNS', 'The system that gives you the IP address for a domain. The letters stand for Domain Name System.'] },
          { figure: 'dns' },
          '**Why not put the number into the URL?** Because the number can change. When a website moves to another server, it only changes its entry in DNS. The name stays the same, and all links go on working.',
          'No single computer knows all domains. So the answer is looked up in this order, and the search stops as soon as somebody knows it:',
          { ordered: ['**The browser and your device** look into their own memory. If you visited the site a moment ago, the answer is still there.', '**The resolver** is asked next. This is a DNS server that does the search for you. Usually your internet provider runs it.', '**The resolver asks step by step.** The first server knows who is responsible for `.com`. That one knows who is responsible for `example.com`. The last one knows the IP address.'] },
          'Each answer comes with a number of seconds, called the **TTL** (time to live). For that long, everybody may keep the answer and use it again. That is why most visits need no full search.',
          { think: { q: 'A website moves to a new server. Some visitors still land on the old one for an hour. Why?', a: 'Their device or their resolver still keeps the old IP address, because its TTL has not run out yet. When it has, they ask again and get the new one.' } }
        ]
      },
      {
        title: 'TCP: a reliable connection',
        body: [
          'Now the browser knows which computer to talk to. It cannot ask for the page yet. First it needs a connection on which nothing gets lost.',
          { word: ['Packet', 'A small piece of data with the address of the receiver on it. Networks send everything in packets. A packet can get lost, and packets can arrive in the wrong order.'] },
          { word: ['TCP', 'The rules that make a reliable connection out of single packets. The letters stand for Transmission Control Protocol. A **protocol** is a set of rules for talking.'] },
          'TCP numbers the data. The receiver uses the numbers to put everything in the right order, and confirms what has arrived. Whatever is not confirmed is sent again. Without this, a part of your HTML could be missing.',
          'Both sides must first tell each other which number they start with. This takes three short messages, called the **TCP handshake**:',
          { ordered: ['**SYN,** browser to server: "I want to connect. My numbers start here."', '**SYN-ACK,** server to browser: "I got that. My numbers start here."', '**ACK,** browser to server: "I got yours too."'] },
          { word: ['Round trip', 'The time that a message needs to reach the server, plus the time that the answer needs to come back.'] },
          'The browser does not wait after the third message. It can send more data at once. So the handshake costs **one round trip**.',
          { think: { q: 'Why does a page from a server on another continent start more slowly, even with fast internet?', a: 'Because each round trip is longer. Fast internet means that much data fits through at once. It does not make the way shorter.' } }
        ]
      },
      {
        title: 'TLS: a private connection',
        body: [
          'The connection is now reliable, but not private. Every network between you and the server could read or change the data. That is why TLS comes next.',
          { word: ['TLS', 'The rules for an encrypted connection. The letters stand for Transport Layer Security. It is the reason for the `s` in `https`.'] },
          'TLS does three jobs:',
          { list: ['**Nobody else can read the data.** It is **encrypted**, which means that it is unreadable without the right key.', '**Nobody can change the data unnoticed.** The receiver can detect every change.', '**You talk to the real server.** The server has to prove who it is.'] },
          { word: ['Certificate', 'A file with which a server proves that it may speak for a domain. It is signed by an organisation that your browser trusts.'] },
          'The browser checks the certificate. Is it for this domain, is it still valid, and is it signed by somebody I trust? If one check fails, you see a warning page instead of the website.',
          'How can both sides agree on a secret key while others can listen? Each side creates a private part and a public part, and sends only the public one. Then each side combines its own private part with the public part of the other.',
          'Both get the same key this way. Somebody who saw only the two public parts cannot calculate it.',
          'With the current version, TLS 1.3, this costs one more round trip. The older TLS 1.2 needs two. Let us count the time. Say that one round trip takes 100 milliseconds (ms), and the IP address is already known:',
          { table: { head: ['What happens', 'Ready after'], rows: [['TCP handshake', '100 ms'], ['TLS 1.3 handshake', '200 ms'], ['Request, and first part of the response', '300 ms, plus the time the server needs']] } },
          'So nothing can appear in the first 300 ms, however small the page is. The browser then keeps the connection open. The next files from the same server skip both handshakes.',
          { think: { q: 'The server is closer now, and a round trip takes 20 ms. When can the first part of the response arrive?', a: 'After 60 ms, plus the time the server needs. There are still three round trips, but each one is shorter. That is why companies put servers near their users.' } }
        ]
      },
      {
        title: 'HTTP: request and response',
        body: [
          'The connection is ready. It can carry any data. Now both sides need rules for what they say to each other: how do I ask for a page, and how do I answer?',
          { word: ['HTTP', 'The rules for asking for files and answering on the web. The letters stand for Hypertext Transfer Protocol. With TLS below it, it is called HTTPS.'] },
          { word: ['Request', 'The message in which the browser asks for something. Always the browser starts.'] },
          { word: ['Response', 'The message in which the server answers. Each request gets exactly one final response.'] },
          { word: ['Header', 'One line of extra information in a request or a response. It has a name, a colon and a value.'] },
          { word: ['Body', 'The content of a message, such as the HTML of a page. It comes after the headers, with one empty line between.'] },
          'This is a request, slightly shortened. A request for a page has no body, because the browser only wants to get something:',
          { lines: { title: 'The request', lang: 'http', rows: [
            ['GET /about HTTP/1.1', 'The **method** `GET` means "I want to read this". Then come the path from the URL and the version of HTTP.'],
            ['Host: example.com', 'The domain. It is needed because one server can hold many websites.'],
            ['Accept: text/html', 'The kinds of file that the browser would like to get.'],
            ['Accept-Language: en', 'The language that the user prefers. The server may use it or ignore it.'],
            ['Cookie: session=abc123', 'A small text that this website stored in your browser earlier. With it, the server knows that you are signed in.']
          ] } },
          'And this is the response:',
          { lines: { title: 'The response', lang: 'http', rows: [
            ['HTTP/1.1 200 OK', 'The version of HTTP and the **status code**. 200 means that it worked.'],
            ['Content-Type: text/html; charset=utf-8', 'The kind of file that follows, and how its letters are stored. The browser goes by this line, not by the ending of the file name.'],
            ['Content-Length: 5120', 'The size of the body in bytes. One byte is about one English letter.'],
            ['Cache-Control: max-age=60', 'How long the browser may keep a copy. Here it is 60 seconds. Step 13 comes back to it.'],
            ['<h1>About us</h1>', 'The body: the file itself. An empty line stands before it.']
          ] } },
          '**HTTP remembers nothing.** For the server, each request is new. That is why the browser sends the cookie again every time. Without it, you would be signed out on every page.',
          { think: { q: 'A server sends an HTML file, but with `Content-Type: text/plain`. What do you see?', a: 'The code of the page as plain text, with all its tags. The browser believes the header, and the header says that this is only text.' } }
        ]
      },
      {
        title: 'Methods: what you want to do',
        body: [
          { word: ['Method', 'The first word of a request. It tells the server what you want to do with the thing at this path.'] },
          'Opening a page is always a `GET`. But a page can also save, change or delete something. For that there are other methods:',
          { table: { title: 'The five methods you meet every day', head: ['Method', 'What you want', 'Example', 'Can I repeat it?'], rows: [
            ['`GET`', 'Read something', 'Open a page, load a list', 'Yes. It changes nothing.'],
            ['`POST`', 'Create something, or send data to be processed', 'Place an order, sign in', 'No. Two requests can make two orders.'],
            ['`PUT`', 'Replace the whole thing', 'Save a full address again', 'Yes. The result is the same.'],
            ['`PATCH`', 'Change a part of it', 'Change only the postcode', 'Not always. It depends on the change.'],
            ['`DELETE`', 'Remove it', 'Delete a photo', 'Yes. It is gone after the first one.']
          ] } },
          'The last column matters when the connection breaks. The browser sent a request and got no answer. Did the server do the work or not? With `GET` you simply ask again. With `POST` you could pay twice.',
          'There are two technical words for this. A method is **safe** when it only reads: `GET`. A method is **idempotent** when doing it twice leaves the same result as doing it once: `GET`, `PUT` and `DELETE`.',
          '`POST`, `PUT` and `PATCH` usually have a **body**, because the data must be sent along. In `GET`, small details go into the query string of the URL.',
          { think: { q: 'A website deletes a photo when you open the link `/delete?photo=5`. Why is that a mistake?', a: 'Opening a link sends a `GET`, and `GET` must change nothing. Search engines and browsers open links by themselves in advance. They would delete the photos.' } }
        ]
      },
      {
        title: 'Status codes: did it work?',
        body: [
          { word: ['Status code', 'A number with three digits at the start of each response. It tells the browser how the request ended.'] },
          'You do not have to learn the numbers one by one. The **first digit** already tells you the most important thing:',
          { table: { title: 'The five groups', head: ['Group', 'Meaning', 'Who has to act?'], rows: [
            ['**1xx**', 'I got your request and I am still working', 'Nobody. You rarely see these.'],
            ['**2xx**', 'It worked', 'Nobody'],
            ['**3xx**', 'Go somewhere else, or use your copy', 'The browser does it by itself'],
            ['**4xx**', 'Something is wrong with the request', 'The one who sent it'],
            ['**5xx**', 'The request was fine, but the server failed', 'The people who run the server']
          ] } },
          'These are the codes from the first two groups that you will really meet:',
          { table: { title: 'It worked, or go somewhere else', head: ['Code', 'What it means', 'What happens next'], rows: [
            ['**200** OK', 'It worked, and the body contains what you asked for.', 'Use the body.'],
            ['**201** Created', 'Something new was created, for example an order.', 'Show it. Its address is often in the `Location` header.'],
            ['**204** No Content', 'It worked, and there is no body.', 'Do not try to read a body. Common after a delete.'],
            ['**301** Moved Permanently', 'This page has a new address for good.', 'The browser goes there and remembers it. Update your links.'],
            ['**302** Found', 'It is somewhere else, but only for now.', 'The browser goes there, and asks the old address again next time.'],
            ['**304** Not Modified', 'The copy that you have is still correct.', 'The browser uses its own copy. Nothing is downloaded.']
          ] } },
          { word: ['Redirect', 'A response that sends the browser to another URL. The new URL is in the `Location` header.'] },
          'A redirect is not free. The browser has to send a second request, which is at least one more round trip. If the new address is on another domain, DNS, TCP and TLS come again too. Three redirects in a row can cost a whole second.',
          { think: { q: 'You moved a page for ever, but your server answers 302 instead of 301. What goes wrong?', a: 'Visitors still arrive, so you may not notice. But browsers ask the old address every time, and search engines may go on showing the old one.' } }
        ]
      },
      {
        title: 'Status codes: when it did not work',
        body: [
          'With 4xx, sending the same request again usually brings the same answer. Something in the request must change first.',
          { table: { title: '4xx: something is wrong with the request', head: ['Code', 'What it means', 'What you do'], rows: [
            ['**400** Bad Request', 'The server cannot understand the request.', 'Look at what you sent. Often the data has a wrong form.'],
            ['**401** Unauthorized', 'The server does not know who you are.', 'Let the user sign in, then send it again.'],
            ['**403** Forbidden', 'The server understood you, but you may not do this.', 'Signing in again does not help. Show that access is missing.'],
            ['**404** Not Found', 'There is nothing at this path.', 'Check the address. Show a helpful page with a way back.'],
            ['**405** Method Not Allowed', 'The path exists, but not with this method.', 'Check whether you sent `GET` where `POST` is needed.'],
            ['**409** Conflict', 'It does not fit the current state, for example the name is taken.', 'Load the current data and let the user decide.'],
            ['**422** Unprocessable Content', 'The form of the data is right, but a value is not allowed.', 'Show the message next to the field that is wrong.'],
            ['**429** Too Many Requests', 'You asked too often in a short time.', 'Wait. The `Retry-After` header can say how long.']
          ] } },
          '**401 or 403?** This is a popular question. 401 means: "Who are you?" 403 means: "I heard you, and the answer is no."',
          'With 5xx, your request was fine. The same request can work a moment later:',
          { table: { title: '5xx: the server failed', head: ['Code', 'What it means', 'What you do'], rows: [
            ['**500** Internal Server Error', 'The program on the server crashed.', 'Show an error message and report it. The cause is in the logs of the server.'],
            ['**502** Bad Gateway', 'The server in front asked another one behind it, and got a broken answer.', 'Try again a little later.'],
            ['**503** Service Unavailable', 'The server is overloaded or is being repaired.', 'Wait, then try again. Look at `Retry-After`.'],
            ['**504** Gateway Timeout', 'The server in front waited too long for the one behind it.', 'Try again later. Something behind it is too slow.']
          ] } },
          'Choose a code in this demo. Before you do, say in your own words what you would do about it.',
          { demo: 3 },
          { think: { q: 'You see a 404. Did your request reach the server?', a: 'Yes. A status code always comes from a server. It received your request and answered that it has nothing at this path. If no server answers, there is no status code at all.' } },
          'And this demo shows the whole way so far. Each problem stops the browser at another step:',
          { demo: 0 }
        ]
      },
      {
        title: 'One page, many files',
        body: [
          'The server first sends only one file: the HTML. The other files are not inside it. The HTML only contains their names.',
          { word: ['HTML', 'The file with the text of the page and its structure. The letters stand for HyperText Markup Language.'] },
          { word: ['CSS', 'The file with the design: colours, sizes and positions. The letters stand for Cascading Style Sheets.'] },
          { word: ['JavaScript', 'The file with program code. It makes the page react, for example when you press a button.'] },
          { lines: { title: 'Three lines in the HTML, three more files', lang: 'html', rows: [
            ['<link rel="stylesheet" href="style.css">', 'The page needs the CSS file `style.css`.'],
            ['<script src="app.js" defer></script>', 'The page needs the JavaScript file `app.js`. Step 11 explains `defer`.'],
            ['<img src="photo.jpg" alt="Our office">', 'The page needs the image `photo.jpg`.']
          ] } },
          'The HTML does not have to arrive completely before the browser starts. It arrives in pieces, and the browser reads each piece at once, from top to bottom. For each file name it finds, it sends a new request.',
          'Files from the same server use the connection that is already open. A file from **another** domain, for example a font from a font service, needs its own DNS, TCP and TLS first.',
          { think: { q: 'How many requests does this page need in total?', a: 'Four. One for the HTML, and one each for `style.css`, `app.js` and `photo.jpg`.' } },
          { callout: { kind: 'tip', title: 'See it yourself on a computer', paras: ['Open any website and press **F12** (on a Mac: **Option + Command + I**). Choose the tab **Network** and reload the page. Each line is one request, with its method, its status code and its time.', 'Click a line and choose **Headers**. You see the same kind of lines as in step 5.'] } }
        ]
      },
      {
        title: 'CSS: the browser waits for it',
        body: [
          'The HTML is here, so the browser knows the text. But it does not show it yet. It waits until the CSS from the `<head>` has arrived too. The technical word is: CSS is **render-blocking**. To **render** means to turn the files into the picture on the screen.',
          '**Why?** Without the CSS, you would first see plain text without any design. A moment later everything would change. To avoid that, the browser waits.',
          'It also has to wait for the **whole** CSS file. A rule at the end of the file can change what a rule at the beginning said. So half a file is not enough to know how anything looks.',
          '**It does not wait for images.** It shows the page and adds each image when it arrives.',
          'Move the time in this demo and watch the page. Then make the CSS slow, and after that the image.',
          { demo: 1 },
          { think: { q: 'The CSS file is small and slow. The image is big and slow. Which one keeps the page empty?', a: 'The CSS file. The size does not matter. What matters is that the browser waits for CSS and not for images.' } }
        ]
      },
      {
        title: 'JavaScript: why you write defer',
        body: [
          'The part of the browser that reads the HTML is called the **parser**. A script can change the page while the parser is still reading. It can even write new HTML at exactly this place.',
          'So when the parser finds a normal `<script>`, it **stops**. It fetches the script, runs it, and only then reads on. Everything below the script has to wait. The technical word is **parser-blocking**.',
          'The word `defer` changes this. It is a promise to the browser: "This script does not need to run right here."',
          { lines: { lang: 'html', rows: [
            ['<script src="app.js"></script>', 'Stop reading. Fetch the script and run it. Then go on.'],
            ['<script src="app.js" defer></script>', 'Go on reading while the script is fetched. Run it when all the HTML has been read.']
          ] } },
          'There is a second advantage. A script often looks for an element of the page, such as a button. If the script runs too early, the button does not exist yet, and you get an error. With `defer`, all the elements are there.',
          '**The rule:** write `defer` on your scripts. Turn it off in the demo above to see the difference.',
          { think: { q: 'A script without `defer` is in the `<head>` and looks for a button in the `<body>`. What does it find?', a: 'Nothing. The parser has stopped at the script and has not read the `<body>` yet. So the button does not exist at that moment.' } }
        ]
      },
      {
        title: 'From the files to the screen',
        body: [
          'Now the browser has the HTML and the CSS. Both are only long texts. It turns them into a picture in five steps:',
          { ordered: ['**Build the DOM.** The parser reads the HTML and builds a tree of all elements.', '**Build the CSSOM.** It reads the CSS and stores all rules in a second tree.', '**Combine them.** It works out which rules belong to which element. The result is the **render tree**.', '**Layout.** It calculates the size and position of each element for your screen.', '**Paint.** It fills in the pixels: text, colours, borders and images. Now you see the page.'] },
          { word: ['DOM', 'The tree of all elements of the page, in the memory of the browser. The letters stand for Document Object Model.'] },
          { word: ['CSSOM', 'The CSS rules in the memory of the browser, ready to be used. The letters stand for CSS Object Model.'] },
          { figure: 'tree' },
          'It is a tree because elements can be inside other elements. In this picture, the two items are inside the list, and the list is inside the page.',
          { word: ['Render tree', 'The elements that get a place on the page, each with its finished styles. An element with `display: none` is in the DOM but not here.'] },
          'This also explains step 10. Without the CSSOM there is no render tree. Without a render tree there is no layout, and without layout there is nothing to paint.',
          'The steps do not run only once. When JavaScript or the user changes something, the browser repeats the steps that are affected. Layout is the expensive one, because one new size can move everything below it.',
          { think: { q: 'You make the browser window smaller. Which steps must run again?', a: 'Layout and paint. The DOM is the same, but sizes and positions change. If a CSS rule depends on the width, the styles are worked out again too. The page itself needs no new request.' } }
        ]
      },
      {
        title: 'The second visit is faster',
        body: [
          { word: ['Cache', 'A store for copies. The browser keeps files there, so that it does not have to fetch them again.'] },
          'The server decides how long a copy may be used. It says so in the `Cache-Control` header of its response:',
          { lines: { lang: 'http', rows: [
            ['Cache-Control: max-age=31536000', 'Use your copy for up to a year (that many seconds) without asking. Good for files whose name changes whenever their content changes.'],
            ['Cache-Control: no-cache', 'Keep the copy, but ask me every time whether it is still correct. Good for the HTML.'],
            ['Cache-Control: no-store', 'Keep no copy at all. For private data, such as a bank statement.']
          ] } },
          'How can the browser ask whether a copy is still correct without downloading it again? With the first response, the server also sends an **ETag**. This is a short text that changes when the file changes.',
          { ordered: ['The browser sends the request with `If-None-Match` and the old ETag.', 'If the file is the same, the server answers **304** without a body. The browser uses its copy.', 'If the file is different, the server answers **200** with the new file and a new ETag.'] },
          'A 304 still costs one round trip, but no download. A copy that is still allowed by `max-age` costs nothing at all.',
          { think: { q: 'You change `style.css`, but some visitors still see the old design for days. What is the likely reason?', a: 'Their browser may use the old copy, because its `max-age` has not run out. It does not even ask. That is why build tools put a new name on a changed file, such as `style.8f3a.css`.' } }
        ]
      }
    ],
    after: [
      'This is the complete process again in seven pictures. Say each step in your own words before you read the text below it.',
      { stepper: 'journey' }
    ],
    walk: [
      'This is a complete, small HTML file. Read it from top to bottom, the way the browser does.',
      { code: { label: 'about.html', lang: 'html', src: '<!doctype html>\n<html lang="en">\n<head>\n  <title>About us</title>\n  <link rel="stylesheet" href="style.css">\n  <script src="app.js" defer></script>\n</head>\n<body>\n  <h1>About us</h1>\n  <p>We build websites.</p>\n  <img src="photo.jpg" alt="Our office">\n</body>\n</html>', notes: [
        '**In the `<head>`** the browser finds two files. It requests the CSS and waits for it before it shows anything. It requests the script too, but goes on reading, because of `defer`.',
        '**In the `<body>`** it finds the heading and the text. Both are already in this file. It requests the image, and does not wait for it.'
      ] } },
      'Now put the steps in order without looking up.',
      { demo: 2 }
    ],
    mistakes: [
      { wrong: 'DNS sends the page.', right: 'DNS only gives the IP address. The page comes from the server.' },
      { wrong: 'The page arrives as one file.', right: 'The HTML comes first. The CSS, each script and each image need a request of their own.' },
      { wrong: '404 means that the server is down.', right: 'The server works and has answered. It only has nothing at this path. If the server is down, you get no answer from it, and no status code.' },
      { wrong: '401 and 403 mean the same.', right: '401 means that the server does not know who you are, so signing in can help. 403 means that you are not allowed, even though it understood you.' },
      { wrong: '304 is an error.', right: 'It is good news. Your copy is still correct, and nothing has to be downloaded.' },
      { wrong: 'A big image keeps the page empty.', right: 'The browser does not wait for images. Look for slow CSS, or for a script without `defer`.' },
      { wrong: '`https` means that a website is honest.', right: 'It only means that the connection is encrypted and that the server may speak for this domain. A fraud website can have a domain and a certificate too.' }
    ],
    figures: [
      {
        id: 'ask', viewBox: '0 0 360 150', title: 'Asking and answering',
        desc: 'On the left your browser, on the right the server. An arrow to the right is the request. An arrow to the left is the response.',
        caption: 'The browser asks with a **request**. The server answers with a **response**. This is how every website works.',
        svg: `${B(8, 36, 96, 76, 'f-blue', 'browser', 'your device')}${B(256, 36, 96, 76, 'f-green', 'server', 'has the page')}${T(180, 46, 'request', 'd-small d-text d-mid')}${A('M110 60 H250')}${A('M250 92 H110')}${T(180, 112, 'response', 'd-small d-text d-mid')}`
      },
      {
        id: 'dns', viewBox: '0 0 360 190', title: 'First DNS, then the server',
        desc: 'Step one: the browser asks DNS, what is the IP address of example.com? DNS answers 192.0.2.24. Step two: the browser connects to the server with this number.',
        caption: 'DNS does not send you the page. It only tells you **where** to ask.',
        svg: `${B(8, 60, 90, 70, 'f-blue', 'browser')}${B(252, 8, 100, 58, 'f-yellow', 'DNS', 'gives the IP')}${B(252, 122, 100, 58, 'f-green', 'server', '192.0.2.24')}${A('M102 78 L246 36')}${A('M102 112 L246 150')}${T(8, 22, '1. IP of example.com?', 'd-small d-text')}${T(108, 158, '2. Connect to', 'd-small d-text')}${T(108, 174, '192.0.2.24', 'd-small d-text')}`
      },
      {
        id: 'tree', viewBox: '0 0 360 230', title: 'The DOM of a small page',
        desc: 'At the top the page. Below it a heading, an image and a list. Below the list two items, One and Two.',
        caption: 'The two items are the **children** of the list. The list is their **parent**.',
        svg: `${B(130, 8, 100, 40, 'f-purple', 'body')}${['M150 50 L70 82', 'M180 50 V82', 'M210 50 L290 82', 'M270 136 L220 168', 'M300 136 L310 168'].map(A).join('')}${B(12, 86, 104, 48, 'f-blue', 'h1', 'About us')}${B(128, 86, 104, 48, 'f-blue', 'img', 'photo.jpg')}${B(244, 86, 104, 48, 'f-blue', 'ul')}${B(154, 172, 94, 48, 'f-green', 'li', 'One')}${B(256, 172, 94, 48, 'f-green', 'li', 'Two')}`
      }
    ],
    steppers: [{
      id: 'journey', viewBox: '0 0 360 190', title: 'The complete process',
      desc: 'Seven pictures with the screen on the left. The browser asks DNS for the IP address, connects to the server, requests the page, gets the HTML, requests three more files, shows the text when the CSS is there, and shows the image at the end.',
      svg: `<g class="step-frame" data-caption="1. You open the URL. The browser asks DNS for the IP address of the domain.">${fr('dns', 'IP address?', ['(empty)'], 'From the name to the number.')}</g>
        <g class="step-frame" data-caption="2. The browser opens a connection to the server (TCP) and encrypts it (TLS). Two round trips.">${fr('ask', 'TCP, TLS', ['(empty)'], 'The connection is ready.')}</g>
        <g class="step-frame" data-caption="3. The browser sends the request for the page.">${fr('ask', 'GET /about', ['(empty)'], 'This is the request.')}</g>
        <g class="step-frame" data-caption="4. The server answers with the status code 200 and the HTML.">${fr('back', '200 + HTML', ['(empty)'], 'This is the response.')}</g>
        <g class="step-frame" data-caption="5. The HTML names three more files. The browser requests them.">${fr('ask', 'CSS, JS, image', ['(empty)'], 'The text is known, but the browser waits for the CSS.')}</g>
        <g class="step-frame" data-caption="6. The CSS has arrived. The browser builds the render tree, then does layout and paint. The image is still missing.">${fr('back', 'style.css', ['About us', '[ image? ]', 'some text'], 'Now you can read the page.')}</g>
        <g class="step-frame" data-caption="7. The image arrives and is added. The page is complete.">${fr('back', 'photo.jpg', ['About us', '[ image ]', 'some text'], 'Done.')}</g>`
    }],
    demos: [
      {
        title: 'What goes wrong at which step?',
        intro: 'Choose a problem and see how far the browser gets.',
        markup: `<div class="demo-controls"><label>Problem <select class="bk-s"><option value="ok">No problem</option><option value="net">No internet</option><option value="name">The domain does not exist</option><option value="page">The path does not exist</option><option value="crash">The program on the server crashes</option></select></label></div><div class="demo-stage"><ol class="bk-list"></ol></div><p class="demo-readout bk-read" aria-live="polite"></p>`,
        css: '.bk-list{margin:0;padding-inline-start:1.4em}.bk-list li{padding:4px 0}.bk-no{color:#f87171;font-weight:700}.bk-skip{opacity:.55}:root[data-theme="light"] .bk-no{color:#b91c1c}',
        js(root, G) {
          const $ = s => root.querySelector(s), STEPS = ['Ask DNS for the IP address', 'Connect to the server', 'Send the request', 'Get the response', 'Show the page'];
          const CASES = {
            ok: [9, '', 'The status code is 200, and you see the page.'],
            net: [0, 'no connection to the internet', 'The browser shows its own "no internet" page.'],
            name: [0, 'there is no IP address for this domain', 'The browser says that the site can\'t be reached.'],
            page: [3, 'the server answers 404', 'You see a "not found" page. The server itself works.'],
            crash: [3, 'the server answers 500', 'You see an error page. The problem is on the server, not in your browser.']
          };
          function draw() {
            const [stop, why, end] = CASES[$('.bk-s').value];
            G.put($('.bk-list'), STEPS.map((s, i) => G.el('li', { class: i === stop ? 'bk-no' : i > stop ? 'bk-skip' : null }, s + (i < stop ? ': done' : i === stop ? ': ' + why : stop === 3 ? ': only an error page' : ': does not happen'))));
            G.put($('.bk-read'), end);
          }
          $('.bk-s').addEventListener('change', draw); draw();
        },
        read: 'With a wrong **domain** the browser never reaches a server. With a wrong **path** it does, and the server answers 404.'
      },
      {
        title: 'When does the page appear?',
        intro: 'The HTML always arrives after 0.5 seconds. You choose what is slow.',
        markup: `<div class="demo-controls"><label>Time <input type="range" class="sl-t" min="0" max="30" value="0"></label><label><input type="checkbox" class="sl-c"> The CSS is slow</label><label><input type="checkbox" class="sl-p"> The image is slow</label><label><input type="checkbox" class="sl-d" checked> The script has defer</label></div><div class="demo-stage"><div class="sl-phone" aria-hidden="true"></div></div><p class="demo-readout sl-read" aria-live="polite"></p>`,
        css: '.sl-phone{width:150px;height:210px;margin:auto;border:3px solid #64748b;border-radius:18px;padding:14px;background:#fff;color:#111;display:flex;flex-direction:column;gap:10px}.sl-phone b{color:#1e3a8a;font-size:1.1rem}.sl-pic{height:80px;border-radius:8px;border:2px dashed #94a3b8;display:grid;place-items:center;font-size:.85rem}.sl-pic.is-in{background:#bfdbfe;border:0}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function draw() {
            const t = Number($('.sl-t').value) / 10, css = $('.sl-c').checked ? 2 : 0.8, photo = $('.sl-p').checked ? 2.8 : 1, defer = $('.sl-d').checked, script = 1.6;
            const text = Math.max(css, defer ? 0 : script), shown = t >= text;
            G.put($('.sl-phone'), shown ? [G.el('b', {}, 'About us'), G.el('div', { class: 'sl-pic' + (t >= photo ? ' is-in' : '') }, t >= photo ? 'image' : 'waiting'), G.el('span', {}, 'We build websites.')] : null);
            G.put($('.sl-read'), t.toFixed(1) + ' seconds: ' + (t < 0.5 ? 'nothing has arrived yet.' : !shown ? (t < css ? 'the text is here, but the browser waits for the CSS.' : 'the CSS is here, but the browser is stuck at the script.') : t < photo ? 'you can read the text. The image is still missing.' : 'everything is there.'));
          }
          for (const s of ['.sl-t', '.sl-c', '.sl-p', '.sl-d']) $(s).addEventListener('input', draw); draw();
        },
        read: 'Try all three. A slow image does not keep the page empty. Slow CSS does. So does a slow script without `defer`.'
      },
      {
        title: 'Put the steps in order',
        intro: 'Press the steps in the order in which they happen.',
        markup: `<div class="demo-controls od-left"></div><div class="demo-stage"><ol class="od-done"></ol></div><div class="demo-controls"><button type="button" class="od-again">Start again</button></div><p class="demo-readout od-read" aria-live="polite"></p>`,
        css: '.od-done{margin:0;padding-inline-start:1.4em;min-height:3em}',
        js(root, G) {
          const $ = s => root.querySelector(s), RIGHT = ['Ask DNS for the IP address', 'Connect to the server', 'Request the page', 'Get the HTML', 'Request the other files', 'Wait for the CSS', 'Show the text', 'Add the image'], MIX = [4, 0, 6, 2, 7, 1, 5, 3];
          let at = 0;
          function draw(text) {
            G.put($('.od-left'), MIX.filter(i => i >= at).map(i => G.el('button', { type: 'button', onclick() { if (i === at) { at++; draw(at === RIGHT.length ? 'Correct. That is the complete process.' : 'Right. What comes next?'); } else draw('Not yet. Something else has to happen before "' + RIGHT[i] + '".'); } }, RIGHT[i])));
            G.put($('.od-done'), RIGHT.slice(0, at).map(s => G.el('li', {}, s)));
            G.put($('.od-read'), text);
          }
          $('.od-again').addEventListener('click', () => { at = 0; draw('Which one is first?'); }); draw('Which one is first?');
        },
        read: 'If you got stuck, read that step again.'
      },
      {
        title: 'Read a status code',
        intro: 'Choose a code. Answer in your head first: who has to act, and is it worth trying again?',
        markup: `<div class="demo-controls sc-row"></div><div class="demo-stage"><dl class="sc-out"></dl></div><p class="demo-readout sc-read" aria-live="polite"></p>`,
        css: '.sc-row{display:flex;flex-wrap:wrap;gap:6px}.sc-row button[aria-pressed="true"]{outline:3px solid currentColor;font-weight:700}.sc-out{margin:0;display:grid;gap:8px}.sc-out dt{font-weight:700}.sc-out dd{margin:0}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const CODES = [
            [200, 'OK', 'Nobody', 'It worked. Use the body.', 'Not needed'],
            [201, 'Created', 'Nobody', 'Something new exists now. Show it to the user.', 'No. You would create it twice.'],
            [204, 'No Content', 'Nobody', 'It worked, and there is no body to read.', 'Not needed'],
            [301, 'Moved Permanently', 'The browser', 'It goes to the new address and remembers it.', 'It happens by itself'],
            [302, 'Found', 'The browser', 'It goes to another address, but only this time.', 'It happens by itself'],
            [304, 'Not Modified', 'The browser', 'It uses the copy that it already has.', 'Not needed'],
            [400, 'Bad Request', 'The one who sent it', 'The server cannot understand the request. Correct what you send.', 'Only after a change'],
            [401, 'Unauthorized', 'The user', 'The server does not know who you are. Sign in.', 'Yes, after signing in'],
            [403, 'Forbidden', 'The one who gives access', 'You are not allowed to do this.', 'No, until somebody gives you access'],
            [404, 'Not Found', 'The one who sent it', 'There is nothing at this path. Check the address.', 'Only with another address'],
            [409, 'Conflict', 'The user', 'It does not fit the current state. Load it again and decide.', 'Only after a change'],
            [422, 'Unprocessable Content', 'The user', 'A value is not allowed. Show the message next to the field.', 'Only after a change'],
            [429, 'Too Many Requests', 'The one who sent it', 'You asked too often. Slow down.', 'Yes, but wait first'],
            [500, 'Internal Server Error', 'The people who run the server', 'Their program crashed. Show an error message and report it.', 'Perhaps once, if it only reads'],
            [502, 'Bad Gateway', 'The people who run the server', 'A server behind the first one gave a broken answer.', 'Yes, a little later'],
            [503, 'Service Unavailable', 'The people who run the server', 'The server is overloaded or is being repaired.', 'Yes, but wait first'],
            [504, 'Gateway Timeout', 'The people who run the server', 'A server behind the first one was too slow.', 'Yes, later']
          ];
          function show(c) {
            for (const b of $('.sc-row').children) b.setAttribute('aria-pressed', String(b.textContent === String(c[0])));
            G.put($('.sc-out'), [['Name', c[0] + ' ' + c[1]], ['Who has to act?', c[2]], ['What to do', c[3]], ['Send it again?', c[4]]].map(([a, b]) => G.el('div', {}, [G.el('dt', {}, a), G.el('dd', {}, b)])));
            G.put($('.sc-read'), c[0] + ' starts with ' + String(c[0])[0] + ': ' + { 2: 'it worked.', 3: 'go somewhere else, or use your copy.', 4: 'something is wrong with the request.', 5: 'the server failed.' }[String(c[0])[0]]);
          }
          G.put($('.sc-row'), CODES.map(c => G.el('button', { type: 'button', onclick() { show(c); } }, String(c[0]))));
          show(CODES[0]);
        },
        read: 'Look at the last line for the 4xx codes and then for the 5xx codes. With 4xx something must change first. With most 5xx codes, waiting is enough.'
      }
    ],
    takeaways: [
      'DNS turns the domain into an IP address. TCP makes a reliable connection, and TLS makes it private.',
      'A new connection costs about three round trips before the first part of the page arrives.',
      'HTTP is the language: a request has a method, a path and headers. A response has a status code, headers and a body.',
      'The first digit of the status code tells you most: 2xx worked, 3xx go elsewhere or use your copy, 4xx the request is wrong, 5xx the server failed.',
      'The HTML comes first. It names all the other files.',
      'The browser waits for the CSS before it shows the page. It does not wait for images.',
      'Write `defer` on your scripts, so that they do not stop the reading of the HTML.',
      'DOM and CSSOM become the render tree. Then come layout and paint.'
    ],
    words: [
      ['URL', 'The full address of a page or a file.'], ['IP address', 'The number of a computer on the internet.'], ['DNS', 'The system that gives the IP address for a domain.'], ['Packet', 'A small piece of data. Networks send everything in packets.'], ['TCP', 'The rules that make a reliable connection out of packets.'], ['Round trip', 'The time for a message to the server and its answer back.'], ['TLS', 'The rules for an encrypted connection. The `s` in `https`.'], ['Certificate', 'The file with which a server proves that it may speak for a domain.'], ['HTTP', 'The rules for asking for files and answering on the web.'], ['Request', 'The browser asks for something.'], ['Response', 'The server answers.'], ['Header', 'One line of extra information in a request or response.'], ['Body', 'The content of a request or response.'], ['Method', 'What you want to do, such as `GET` (read) or `POST` (create).'], ['Status code', 'The number that says how a request ended.'], ['Redirect', 'A response that sends the browser to another URL.'], ['HTML', 'The text and structure of a page.'], ['CSS', 'The design of a page.'], ['JavaScript', 'The program code of a page.'], ['DOM', 'The tree of all elements in the memory of the browser.'], ['CSSOM', 'The CSS rules in the memory of the browser.'], ['Render tree', 'The elements that get a place on the page, with their finished styles.'], ['Cache', 'A store for copies, so that files are not fetched again.']
    ],
    quiz: [
      ['Why does the browser need DNS?', 'Because it can only connect to an IP address. DNS gives the IP address for the domain.'],
      ['What does TCP do that single packets cannot do?', 'It numbers the data. So the receiver can put it in the right order, and lost parts are sent again.'],
      ['Name the three jobs of TLS.', 'Nobody else can read the data, nobody can change it unnoticed, and the server proves who it is with a certificate.'],
      ['What are the parts of a request and of a response?', 'Request: method, path, headers and sometimes a body. Response: status code, headers and usually a body.'],
      ['Your code gets a 401, then after signing in a 403. What happened?', 'First the server did not know who you are. Now it does, but your account is not allowed to do this.'],
      ['Which of these is worth trying again without a change: 400, 404 or 503?', 'Only 503. The server is overloaded for the moment. With 400 and 404 the request itself has to change.'],
      ['Why should an order be sent with `POST` and not with `GET`?', '`GET` must only read. Browsers and search engines may repeat a `GET` or send it in advance. That would create orders that nobody wanted.'],
      ['A page has one CSS file, one script and three images. How many requests is that?', 'Six: one for the HTML, one for the CSS, one for the script and three for the images.'],
      ['Why does the browser wait for the whole CSS file?', 'A later rule can change an earlier one. Without all rules there is no render tree, so there is nothing to lay out and paint.'],
      ['What does `defer` do?', 'The parser goes on reading the HTML while the script is fetched. The script runs when all the HTML has been read.']
    ],
    deeper: [
      { title: 'HTTP/1.1, HTTP/2 and HTTP/3', body: [
        'All three have the same methods, headers and status codes. They differ in how the data travels.',
        { table: { head: ['Version', 'How it sends', 'What this means'], rows: [
          ['**HTTP/1.1**', 'As text. One response after the other on each connection.', 'A slow file holds up the ones behind it. So browsers open up to six connections per domain.'],
          ['**HTTP/2**', 'In small numbered pieces. Many files share one TCP connection.', 'Many small files are no problem any more. But if one packet is lost, TCP makes all files wait for it.'],
          ['**HTTP/3**', 'Like HTTP/2, but over **QUIC** instead of TCP.', 'A lost packet only delays its own file. Connection and encryption are set up in one round trip together.']
        ] } },
        'You do not choose the version in your code. Browser and server agree on the newest one that both know.'
      ] },
      { title: 'Two ways to start earlier: preconnect and preload', body: [
        'The browser finds a file only when it reads its name. With a line in the `<head>` you can tell it earlier:',
        { lines: { lang: 'html', rows: [
          ['<link rel="preconnect" href="https://fonts.example">', 'Do DNS, TCP and TLS for this other domain now. When the file is needed later, those round trips are already done.'],
          ['<link rel="preload" href="title.woff2" as="font" type="font/woff2" crossorigin>', 'Fetch this file now, because the page will need it soon. `as` says what kind of file it is. Fonts always need `crossorigin`.']
        ] } },
        'Use them only for two or three really important things. If everything is important, the files fight for the same connection, and the CSS arrives later.'
      ] },
      { title: 'The preload scanner', body: [
        'While the parser is stopped by a script, a second, simpler reader runs ahead through the HTML. It only looks for file names and requests them early. It is called the **preload scanner**.',
        'It cannot see files that JavaScript adds later, or images that are named only in the CSS. So put the main image of the page into the HTML as an `<img>`. Then it is found at once.'
      ] },
      { title: 'defer, async and module', body: [
        { table: { title: 'Four ways to load a script', head: ['Written as', 'Does the reading stop?', 'When does it run?'], rows: [['`<script src>`', 'Yes', 'Immediately'], ['`defer`', 'No', 'After the whole HTML has been read, in order'], ['`async`', 'Only while it runs', 'As soon as it has arrived, in any order'], ['`type="module"`', 'No', 'Like `defer`']] } },
        'Use `async` only for scripts that do not depend on others, such as a visitor counter. Two scripts that depend on each other need `defer`, because it keeps their order.',
        'A script also waits for the CSS above it. It could ask for the size of an element, and the answer depends on the CSS. So slow CSS can delay your scripts too.'
      ] },
      { title: 'What goes wrong at each step, and how you see it', body: [
        { table: { head: ['Step', 'What you see', 'Where the cause is'], rows: [
          ['**DNS**', '`ERR_NAME_NOT_RESOLVED`. No status code.', 'The domain is misspelled, has expired, or your internet is off.'],
          ['**TCP**', '`ERR_CONNECTION_REFUSED` or a very long wait.', 'No program waits at this port, or a firewall blocks you.'],
          ['**TLS**', 'A warning page: "Your connection is not private".', 'The certificate has expired or is for another domain.'],
          ['**HTTP**', 'A status code 4xx or 5xx.', 'The server answered. The first digit says on which side to look.'],
          ['**Rendering**', 'Status 200, but the page is empty.', 'An error in JavaScript. Look into the Console.']
        ] } },
        'The names in the middle are from Chrome. Other browsers use other words for the same problems.'
      ] }
    ],
    say: [
      'The browser looks up the IP address of the host with DNS. Then it opens a TCP connection and sets up encryption with TLS. After that it sends an HTTP request, and the server answers with a status code, headers and the HTML in the body.',
      'While the HTML arrives, the browser builds the DOM from it and requests the other files that it mentions. CSS is render-blocking, so nothing is shown until the CSSOM is ready. A normal script blocks the parser, and that is why I use defer.',
      'DOM and CSSOM together become the render tree. Then the browser calculates the layout and paints the page. Images come in later and do not block anything. On the next visit, many files come from the cache.'
    ],
    follow: [
      ['Explain the groups of status codes.', '2xx means that it worked. 3xx sends the browser elsewhere, or tells it to use its copy. 4xx means that the request is wrong, so repeating it does not help. 5xx means that the server failed, so a later attempt can work.'],
      ['What is the difference between 401 and 403?', '401 means that I am not signed in, or that my sign-in has expired. The app should send me to the sign-in page. 403 means that the server understood the request but refuses it. Signing in again as the same user does not help.'],
      ['What is the difference between 301 and 302?', 'Both send the browser to another URL. 301 is permanent, so browsers remember it and search engines move to the new address. 302 is temporary, so the old address is asked again next time.'],
      ['What are `DOMContentLoaded` and `load`?', 'Two signals that the browser sends to your JavaScript. `DOMContentLoaded` means that the HTML has been read and the deferred scripts have run. `load` means that everything is there, images included. For your own code, the first one is nearly always enough.'],
      ['The page is slow. Where do you look first?', 'In the Network panel. If the first line is slow, it is the server or the distance. If the HTML is there early but the screen stays empty, I look for CSS and scripts that block. If only one image is late, it is probably too big.'],
      ['Why does a server far away make a page slow, even with fast internet?', 'Because of the round trips. TCP, TLS and the request itself each need at least one. If one takes 200 milliseconds, the first text comes after 600 at the earliest. A CDN helps, because it keeps copies in many places near the users.'],
      ['What should you add to an `<img>` so that the page does not jump?', 'Its `width` and `height`. Then the browser can keep the right space free in the layout before the image has arrived.']
    ],
    prereqs: [],
    related: ['html-basics', 'css-basics', 'devtools', 'performance-basics'],
    staff: ['Count round trips before kilobytes.', 'Keep important files in the HTML, where the preload scanner sees them.', 'Look at real visitors, not only at your own laptop.'],
    sources: [
      ['MDN: How browsers work', 'https://developer.mozilla.org/en-US/docs/Web/Performance/Guides/How_browsers_work'],
      ['MDN: What is a URL?', 'https://developer.mozilla.org/en-US/docs/Learn_web_development/Howto/Web_mechanics/What_is_a_URL'],
      ['MDN: Overview of HTTP', 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Overview'],
      ['MDN: HTTP request methods', 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Methods'],
      ['MDN: HTTP response status codes', 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status'],
      ['MDN: Transport Layer Security (TLS)', 'https://developer.mozilla.org/en-US/docs/Web/Security/Defenses/Transport_Layer_Security'],
      ['MDN: HTTP caching', 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Caching'],
      ['MDN: The script element', 'https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/script']
    ],
    portal: {
      good: [
        'Address, DNS (name to number), connection and encryption, request, response with a status code and the HTML. Then CSS, scripts and images, then layout and paint.',
        'The browser waits for the CSS before it shows anything, but not for images. A normal script stops the reading, so use `defer`.'
      ],
      code: { lang: 'html', tags: ['html', 'rendering', 'network'], src: '<link rel="stylesheet" href="style.css">     <!-- the browser waits for this one -->\n<script src="app.js" defer></script>         <!-- fetched now, run after the HTML has been read -->\n<h1>About us</h1>\n<img src="photo.jpg" alt="Our office" width="600" height="400">  <!-- the browser does not wait for this one -->' }
    }
  });
})();
