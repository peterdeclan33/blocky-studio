// node scripts/sheet-subset.mjs projects/<name> <program> <out.json> key1,key2,...  (after sheet-props wrote sheet.json)
import fs from "node:fs"; import path from "node:path";
const [dir, program, out, keys] = process.argv.slice(2);
const s = JSON.parse(fs.readFileSync(path.join(dir, "sheet.json"), "utf8"));
const cast = {}; for (const k of keys.split(",")) cast[k] = s.props.cast[k];
fs.writeFileSync(out, JSON.stringify({ program, props: { ...s.props, cast } }));
