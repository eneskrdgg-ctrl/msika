import { CATEGORY_LABEL, TOWN_LABEL, ATTRS, attrsFor, CONDITION_LABEL, SUBCAT_PARENT } from "./labels";

export function cleanParams(sp) {
  const s = (k) => (typeof sp[k] === "string" ? sp[k] : "");
  const p = {};
  if (s("q").trim()) p.q = s("q").trim().slice(0, 80);
  if (CATEGORY_LABEL[s("category")]) p.category = s("category");
  if (p.category && SUBCAT_PARENT[s("sub")] === p.category) p.sub = s("sub");
  if (TOWN_LABEL[s("town")]) p.town = s("town");
  if (["new", "low", "high"].includes(s("sort"))) p.sort = s("sort");
  if (/^\d{1,9}$/.test(s("min"))) p.min = s("min");
  if (/^\d{1,9}$/.test(s("max"))) p.max = s("max");
  if (s("free") === "1") p.free = "1";
  if (s("ask") === "1" && !p.free) p.ask = "1";
  if (["shop", "private"].includes(s("stype"))) p.stype = s("stype");
  if (CONDITION_LABEL[s("cond")]) p.cond = s("cond");
  if (["1", "2", "7", "30"].includes(s("days"))) p.days = s("days");
  const near = s("near").match(/^(-?\d{1,2}\.\d{1,5}),(-?\d{1,3}\.\d{1,5}),(\d{1,3})$/);
  if (near) p.near = [Number(near[1]), Number(near[2]), Math.min(200, Math.max(1, Number(near[3])))];
  if (p.category && attrsFor(p.category, p.sub).length) {
    const a = {};
    for (const d of attrsFor(p.category, p.sub)) {
      if (!d.filter) continue;
      if (d.filter === "range") {
        for (const k of [d.key + "_min", d.key + "_max"]) if (/^\d{1,7}$/.test(s("a_" + k))) a[k] = s("a_" + k);
      } else if (s("a_" + d.key)) {
        const v = s("a_" + d.key).slice(0, 60);
        if (d.type !== "select" || d.options.includes(v)) a[d.key] = v;
      }
    }
    if (Object.keys(a).length) p.attrs = a;
  }
  return p;
}

export function paramsToQuery(p) {
  const n = new URLSearchParams();
  for (const k of ["q", "category", "sub", "town", "sort", "min", "max", "free", "ask", "stype", "cond", "days"]) if (p[k] && !(k === "sort" && p[k] === "new")) n.set(k, p[k]);
  if (p.near) n.set("near", p.near.join(","));
  if (p.attrs) for (const [k, v] of Object.entries(p.attrs)) n.set("a_" + k, v);
  return n.toString();
}

