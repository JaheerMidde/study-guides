// A small syntax highlighter. It only wraps pieces of the text in <span>,
// so the text itself, and what Copy copies, never changes.
const highlight = (() => {
  const words = list => new RegExp(`\\b(?:${list.trim().split(/\s+/).join('|')})\\b`);
  const str = /"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'/;
  const num = /\b(?:0x[\da-f]+|\d[\d_]*(?:\.\d+)?(?:e[+-]?\d+)?n?)\b/i;
  const tag = /(?<![\w)\].]\s?)<\/?[A-Za-z][\w.:-]*|(?<=[\w"'}\s])\/?>(?=\s*(?:$|[<{\w"'(),;.&|]))/m;
  const js = [
    ['c', /(?<!:)\/\/[^\n]*|\/\*[\s\S]*?\*\//],
    ['s', /`(?:\\[\s\S]|\$\{(?:[^{}]|\{[^{}]*\})*\}|[^`\\])*`/],
    ['s', str],
    ['s', /(?<=(?:^|[=(,:[!&|?{};\n]|=>|return)\s*)\/(?![*/\s])(?:\\.|\[(?:\\.|[^\]\\\n])*\]|[^/\\\n[])+\/[dgimsuvy]*/],
    ['k', words(`as async await break case catch class const continue debugger default delete do else enum export extends
      finally for from function get if implements import in infer instanceof interface keyof let new of private protected public
      readonly return satisfies set static super switch this throw try type typeof var void while with yield`)],
    ['n', words('true false null undefined NaN Infinity')],
    ['n', num],
    ['f', /[A-Za-z_$][\w$]*(?=\s*\()/]
  ];
  const jsx = [...js.slice(0, 2), ['t', /(?<![\w)\].]\s?)<\/?[A-Za-z][\w.:-]*/], ['a', /(?<=\s)[a-zA-Z][\w-]*(?==["{])/], ...js.slice(2)];
  const css = [
    ['c', /\/\*[\s\S]*?\*\//], ['s', str], ['k', /@[\w-]+|!important/], ['n', /#[\da-f]{3,8}\b/i],
    ['a', /--[\w-]+|[a-z-]+(?=\s*:\s)/], ['n', /-?\d*\.?\d+(?:%|[a-z]+)?\b/i], ['f', /[\w-]+(?=\()/], ['t', /(?<=[\s,}>+~]|^)[.#&:][\w-]+/]
  ];
  const shell = [['c', /(?<=^|\s)#[^\n]*/m], ['s', str], ['n', /\$\{?\w+\}?/], ['a', /(?<=\s)--?[\w-]+/], ['k', /(?<=^|\n|&& |\| |\$ )[\w./-]+/]];
  const rules = {
    js, ts: js, jsx, tsx: jsx, css,
    html: [['c', /<!--[\s\S]*?-->|\/\*[\s\S]*?\*\//], ['t', /<\/?[a-z][\w-]*|<!doctype\b/i], ['a', /(?<=[\s"'])[a-z@:][\w:@.-]*(?==)/i], ['s', str]],
    json: [['c', /\/\/[^\n]*/], ['a', /"(?:\\.|[^"\\\n])*"(?=\s*:)/], ['s', str], ['n', /\b(?:true|false|null)\b/], ['n', num]],
    yaml: [['c', /(?<=^|\s)#[^\n]*/m], ['s', str], ['a', /[\w./@-]+(?=:(?:\s|$))/m], ['n', /\b(?:true|false|null)\b/], ['n', num]],
    bash: shell, terminal: shell,
    http: [['k', /^(?:GET|POST|PUT|PATCH|DELETE|OPTIONS|HEAD)\b|^HTTP\/[\d.]+ \d+[^\n]*/m], ['a', /^[A-Za-z-]+(?=:)/m], ['s', str]],
    sql: [['c', /--[^\n]*/], ['s', str], ['k', new RegExp(words(`select from where and or not in insert into values update set delete create table index on
      order by group limit offset join left inner as desc asc having count primary key references null is returning with`).source, 'i')], ['n', num]]
  };
  const same = { javascript: 'js', typescript: 'ts', example: 'js', shell: 'bash', sh: 'bash', yml: 'yaml' };
  const label = { js: 'JavaScript', ts: 'TypeScript', jsx: 'JSX', tsx: 'TSX', css: 'CSS', html: 'HTML', json: 'JSON', yaml: 'YAML', bash: 'Shell', terminal: 'Terminal', http: 'HTTP', sql: 'SQL', markdown: 'Markdown', text: 'Text' };
  const kind = lang => same[lang] || lang;
  const ready = {};
  const pattern = name => {
    if (!ready[name]) {
      const flags = 'g' + [...new Set(rules[name].map(([, r]) => r.flags).join(''))].filter(f => f === 'm').join('') + (['css', 'html', 'sql'].includes(name) ? 'i' : '');
      ready[name] = new RegExp(rules[name].map(([, r]) => `(${r.source})`).join('|'), flags);
    }
    return ready[name];
  };
  const paint = (src, lang) => {
    const name = kind(lang);
    if (!rules[name]) return esc(src);
    let out = '', at = 0;
    for (const m of src.matchAll(pattern(name))) {
      if (!m[0]) continue;
      const i = m.slice(1).findIndex(x => x !== undefined);
      out += esc(src.slice(at, m.index)) + `<span class="${rules[name][i][0]}">${esc(m[0])}</span>`;
      at = m.index + m[0].length;
    }
    return out + esc(src.slice(at));
  };
  return { paint, label: lang => label[kind(lang)] || lang };
})();
