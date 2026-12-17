// One question with every piece of text it needs. A missing piece fails the tests, so a half-written question cannot ship.
// n: the question, reason: why people left, advice: [title, detail], ok/bad: what they blurt out, want: what they came to check,
// feel: opinion when it is missing, noun: what they looked for, ask: what to change, back: what brings them back,
// added: name of the fix, was: "Last time I left because I ...", o.go: pages to look on, o.link: menu links that promise it,
// o.when: only asked if this appears on the site, o.img: often inside a picture, so we never say it is missing for certain.
export const SHOP={go:['product','collection','home'],link:['product','collection']};
export const q=(n,reason,advice,ok,bad,want,feel,noun,ask,back,added,was,o={})=>({n,need:noun,reason,advice,ok,bad,want,feel,saw:['I saw {t}.','I noticed {t}. That helped.'],noun,ask,back,added,was,...SHOP,...o});
