"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useAuth, compressPhoto, toast, usePhone } from "@/lib/client";
import { getPB, photoURL, errorMessage } from "@/lib/pb";
import dynamic from "next/dynamic";
import { CATEGORIES, CONDITIONS, TOWNS, prettyPhone, waLink, SITE_URL, attrsFor, cleanAttrs, TOWN_COORDS, pbDate, youtubeId, SUBCATS, SUBCAT_PARENT } from "@/lib/labels";
import { fetchSettings } from "@/lib/pb";
import { hasContact } from "@/lib/contactMask";
import EmailGate from "./EmailGate";
import { ShopHint, ShopLimit, liveCount } from "@/components/AccountType";
import { PRIVATE_LIMIT } from "@/lib/labels";
import { areasFor } from "@/lib/areas";
const MapView = dynamic(() => import("./MapView"), { ssr: false, loading: () => <div className="map skel" style={{ height: 240, aspectRatio: "auto" }} /> });

const MAX = 3;

async function saveDetails(listingId, description) {
  const pb = getPB();
  try {
    await pb.collection("listing_details").update(listingId, { description });
  } catch (e) {
    if (e && e.status === 404) await pb.collection("listing_details").create({ id: listingId, listing: listingId, description });
    else throw e;
  }
}

export default function SellForm({ editId }) {
  const { user, ready } = useAuth();
  const myPhone = usePhone(user && user.id);
  const [loading, setLoading] = useState(!!editId);
  const [notAllowed, setNotAllowed] = useState(false);
  const [existing, setExisting] = useState(null); // record when editing
  const [keep, setKeep] = useState([]); // existing file names kept
  const [pics, setPics] = useState([]); // { file, url }
  const [picNote, setPicNote] = useState("");
  const [busyPic, setBusyPic] = useState(false);
  const [f, setF] = useState({ title: "", category: "", subcategory: "", condition: "good", price: "", is_free: false, negotiable: false, town: "", area: "", description: "", video_url: "" });
  const [attrs, setAttrs] = useState({});
  const [pin, setPin] = useState(null);
  const [showMap, setShowMap] = useState(false);
  const [needsApproval, setNeedsApproval] = useState(false);
  // Someone with a few brand-new items up is probably a shop: offer the shop account.
  const [newCount, setNewCount] = useState(0);
  useEffect(() => {
    if (!user || user.is_shop || editId) return;
    getPB().collection("listings").getList(1, 1, { filter: getPB().filter('seller = {:s} && condition = "new" && status = "active"', { s: user.id }), fields: "id", requestKey: "newcount" })
      .then((r) => setNewCount(r.totalItems)).catch(() => {});
  }, [user, editId]);
  // Private sellers can have PRIVATE_LIMIT live listings; past that they're offered the shop form.
  const [atLimit, setAtLimit] = useState(false);
  useEffect(() => {
    if (!user || user.is_shop || editId) { setAtLimit(false); return; }
    liveCount(user.id).then((n) => setAtLimit(n >= PRIVATE_LIMIT)).catch(() => {});
  }, [user, editId]);
  const [errors, setErrors] = useState({});
  const [formErr, setFormErr] = useState("");
  const [saving, setSaving] = useState(false);
  const [done, setDone] = useState(null);

  useEffect(() => {
    if (user && !editId) setF((x) => ({ ...x, town: x.town || user.town || "", area: x.area || (x.town && x.town !== user.town ? "" : user.area || "") }));
  }, [user, editId]);
  useEffect(() => { fetchSettings().then((st) => { setNeedsApproval(!!st.require_approval); }); }, []);

  useEffect(() => {
    if (!editId || !ready) return;
    if (!user) { setLoading(false); return; }
    getPB().collection("listings").getOne(editId).then((r) => {
      if (r.seller !== user.id) { setNotAllowed(true); return; }
      setExisting(r);
      setKeep(r.photos || []);
      setF({ title: r.title, category: r.category, subcategory: r.subcategory || "", condition: r.condition, price: r.is_free ? "" : String(r.price ?? ""), is_free: !!r.is_free, negotiable: !!r.negotiable, town: r.town, area: r.area || "", description: "", video_url: r.video_url || "" });
      getPB().collection("listing_details").getOne(r.id, { fields: "description" }).then((d) => setF((x) => ({ ...x, description: d.description || "" }))).catch(() => {});
      setAttrs(r.attrs && typeof r.attrs === "object" ? r.attrs : {});
      const tc = TOWN_COORDS[r.town];
      if ((r.lat || r.lng) && !(tc && tc[0] === r.lat && tc[1] === r.lng)) { setPin([r.lat, r.lng]); setShowMap(true); }
    }).catch(() => setNotAllowed(true)).finally(() => setLoading(false));
  }, [editId, ready, user]);

  useEffect(() => () => pics.forEach((p) => URL.revokeObjectURL(p.url)), []); // eslint-disable-line

  if (!ready || loading) return <div className="narrow"><div className="skel" style={{ aspectRatio: "4 / 3" }} /></div>;
  if (!user) {
    return (
      <div className="narrow card stack" style={{ textAlign: "center", alignItems: "center" }}>
        <h1 style={{ fontSize: "var(--text-h2)" }}>Sign in to start selling.</h1>
        <p className="muted">It takes one minute and it's free.</p>
        <Link className="btn btn-primary" href={"/signin?next=" + encodeURIComponent(editId ? `/sell/${editId}/edit` : "/sell")}>Sign in or join</Link>
      </div>
    );
  }
  if (!editId && !user.verified) {
    return <EmailGate />;
  }
  if (notAllowed) {
    return (
      <div className="narrow empty">
        <h1 style={{ fontSize: "var(--text-h2)" }}>You can't edit this listing.</h1>
        <p>Only the person who posted it can change it.</p>
        <Link className="btn" href="/account">My listings</Link>
      </div>
    );
  }

  const total = keep.length + pics.length;
  const set = (k) => (e) => setF({ ...f, [k]: e.target.type === "checkbox" ? e.target.checked : e.target.value });

  async function onFiles(e) {
    const input = e.target;
    const files = [...(input.files || [])];
    try { input.value = ""; } catch {}
    if (!files.length) { setPicNote("No photo came back from the gallery. If this keeps happening, open Msika in Chrome."); return; }
    setBusyPic(true); setPicNote("Adding photo…");
    let failed = 0;
    const added = [];
    for (const file of files) {
      if (total + added.length >= MAX) break;
      try { const c = await compressPhoto(file); added.push({ file: c, url: URL.createObjectURL(c) }); }
      catch { failed++; }
    }
    setPics((x) => [...x, ...added]);
    setBusyPic(false);
    setPicNote(failed ? "One photo couldn't be read. Try a JPG or PNG, or take a new photo." : "");
    if (errors.photos) setErrors({ ...errors, photos: "" });
  }

  function validate() {
    const e = {};
    if (total < 1) e.photos = "Add at least one photo.";
    if (f.title.trim().length < 3) e.title = "Add a title of at least 3 letters.";
    else if (hasContact(f.title)) e.title = "Take the phone number or email out of the title. Buyers see your number when they join.";
    if (!f.category) e.category = "Choose a category.";
    else if ((SUBCATS[f.category] || []).length && !f.subcategory) e.subcategory = "Choose the type.";
    if (!f.town) e.town = "Choose your town.";
    if (!f.is_free && !(/^\d{1,9}$/.test(String(f.price).replace(/[,\s]/g, "")))) e.price = "Add a price, or choose Free.";
    if (f.video_url.trim() && !youtubeId(f.video_url)) e.video_url = "Paste a YouTube link, e.g. https://youtu.be/…";
    return e;
  }

  async function submit(ev) {
    ev.preventDefault();
    setFormErr("");
    if (busyPic) { setFormErr("Wait for the photo to finish adding."); return; }
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length) { setFormErr("Check the highlighted fields."); return; }
    if (!existing && user && !user.is_shop && (await liveCount(user.id).catch(() => 0)) >= PRIVATE_LIMIT) { setAtLimit(true); return; }
    setSaving(true);
    const pb = getPB();
    const fd = new FormData();
    fd.append("title", f.title.trim());
    fd.append("category", f.category);
    fd.append("subcategory", SUBCAT_PARENT[f.subcategory] === f.category ? f.subcategory : "");
    fd.append("condition", f.condition);
    fd.append("price", f.is_free ? "0" : String(parseInt(String(f.price).replace(/[,\s]/g, ""), 10)));
    fd.append("is_free", f.is_free ? "true" : "false");
    fd.append("negotiable", f.negotiable && !f.is_free ? "true" : "false");
    fd.append("town", f.town);
    fd.append("area", f.area.trim());
    fd.append("attrs", JSON.stringify(cleanAttrs(f.category, attrs, f.subcategory)));
    fd.append("video_url", f.video_url.trim() && youtubeId(f.video_url) ? "https://youtu.be/" + youtubeId(f.video_url) : "");
    const at = pin || TOWN_COORDS[f.town] || TOWN_COORDS.other;
    fd.append("lat", String(at[0]));
    fd.append("lng", String(at[1]));
    try {
      let rec;
      if (existing) {
        const removed = (existing.photos || []).filter((n) => !keep.includes(n));
        removed.forEach((n) => fd.append("photos-", n));
        pics.forEach((p) => fd.append("photos+", p.file));
        rec = await pb.collection("listings").update(existing.id, fd);
        toast("Changes saved");
      } else {
        fd.append("seller", user.id);
        fd.append("status", "active");
        // Shops post stock: it never expires and goes "out of stock" instead of "sold".
        if (user.is_shop) fd.append("stock", "true");
        fd.append("refreshed_at", pbDate(Date.now() - 2000));
        if (needsApproval) fd.append("pending", "true");
        pics.forEach((p) => fd.append("photos", p.file));
        rec = await pb.collection("listings").create(fd);
      }
      await saveDetails(rec.id, f.description.trim());
      setDone(rec);
      window.scrollTo({ top: 0 });
    } catch (ex) {
      const data = ex && ex.response && ex.response.data;
      const fe = {};
      if (data) for (const k of ["title", "category", "subcategory", "condition", "price", "town", "area", "description", "photos"]) if (data[k] && data[k].message) fe[k] = k === "photos" ? "That photo is too big or not a picture. Try another one." : data[k].message;
      setErrors(fe);
      setFormErr(ex && ex.status === 429 ? "You're posting a lot. Please wait a bit and try again." : Object.keys(fe).length ? "Check the highlighted fields." : errorMessage(ex, "Couldn't save your listing. Check your connection and try again."));
    } finally {
      setSaving(false);
    }
  }

  if (atLimit && !done && !existing && user && !user.is_shop) return <ShopLimit user={user} />;

  if (done) {
    const url = `${SITE_URL}/listing/${done.id}`;
    const share = async () => {
      if (navigator.share) { try { await navigator.share({ title: done.title, text: `${done.title} for sale on Msika`, url }); return; } catch (e) { if (e && e.name === "AbortError") return; } }
      try { await navigator.clipboard.writeText(url); toast("Link copied"); } catch { toast(url); }
    };
    return (
      <div className="narrow card stack" style={{ textAlign: "center", alignItems: "center" }}>
        <div className="done-burst" aria-hidden="true">
          <i /><i /><i /><i /><i /><i /><i /><i />
          <svg viewBox="0 0 52 52" width="64" height="64"><circle cx="26" cy="26" r="24" /><path d="M15 27l7 7 15-16" /></svg>
        </div>
        <h1 style={{ fontSize: "var(--text-h2)" }}>{existing ? "Your changes are saved." : done.pending ? "Thanks! We'll check your item soon." : "Your item is live."}</h1>
        <p className="muted">{done.pending ? "New listings are checked before they go public. You'll see it in My listings meanwhile." : "Share the link with friends to sell faster."}</p>
        <div className="row" style={{ justifyContent: "center" }}>
          <button type="button" className="btn btn-primary" onClick={share}>Share listing</button>
          <Link className="btn" href={`/listing/${done.id}`}>View listing</Link>
          {!existing ? <button type="button" className="btn btn-ghost" onClick={() => { setDone(null); setPics([]); setKeep([]); setF({ title: "", category: "", subcategory: "", condition: "good", price: "", is_free: false, negotiable: false, town: f.town, area: f.area, description: "", video_url: "" }); setAttrs({}); }}>Post another</button> : null}
        </div>
      </div>
    );
  }

  return (
    <form className="narrow stack" onSubmit={submit} noValidate>
      <h1 style={{ fontSize: "var(--text-h2)" }}>{existing ? "Edit your listing" : "What are you selling?"}</h1>
      {!existing && newCount >= 2 && !user.is_shop ? <ShopHint /> : null}

      <div className="field">
        <span className="label" id="ph-l">Photos (up to {MAX})</span>
        <span className="help">Add up to 3 clear photos. The first one is the cover.</span>
        <div className="pics" role="group" aria-labelledby="ph-l">
          {keep.map((n, i) => (
            <div className="pic" key={"k" + n}>
              <img src={photoURL(existing, n, "400x400")} alt={`Photo ${i + 1}`} />
              {i === 0 ? <span className="cover">Cover</span> : null}
              <button type="button" className="rm" aria-label="Remove photo" onClick={() => setKeep(keep.filter((x) => x !== n))}>×</button>
            </div>
          ))}
          {pics.map((p, i) => (
            <div className="pic" key={p.url}>
              <img src={p.url} alt={`Photo ${keep.length + i + 1}`} />
              {keep.length + i === 0 ? <span className="cover">Cover</span> : null}
              <button type="button" className="rm" aria-label="Remove photo" onClick={() => { URL.revokeObjectURL(p.url); setPics(pics.filter((x) => x !== p)); }}>×</button>
            </div>
          ))}
          {total < MAX ? (
            <div className="addpic"><span aria-hidden="true">+</span><input type="file" accept="image/jpeg,image/png,image/webp,image/*" aria-label="Add photo" onChange={onFiles} /></div>
          ) : null}
        </div>
        {picNote ? <span className={busyPic ? "help" : "err"} role="status">{picNote}</span> : <span className="help">We shrink photos on your phone so they upload fast.</span>}
        {errors.photos ? <span className="err">{errors.photos}</span> : null}
      </div>

      <div className="field">
        <label htmlFor="s-title">Title</label>
        <input id="s-title" maxLength={80} value={f.title} onChange={set("title")} placeholder="e.g. Samsung Galaxy A14, 64GB, black" aria-invalid={!!errors.title} aria-describedby="s-title-h" />
        <span className="help" id="s-title-h">Say what it is, the brand and the size.</span>
        {errors.title ? <span className="err">{errors.title}</span> : null}
      </div>

      <div className="two">
        <div className="field">
          <label htmlFor="s-cat">Category</label>
          <select id="s-cat" value={f.category} onChange={(e) => setF({ ...f, category: e.target.value, subcategory: "" })} aria-invalid={!!errors.category}>
            <option value="">Choose…</option>
            {CATEGORIES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
          {errors.category ? <span className="err">{errors.category}</span> : null}
        </div>
        {(SUBCATS[f.category] || []).length ? (
          <div className="field">
            <label htmlFor="s-sub">Type</label>
            <select id="s-sub" value={f.subcategory} onChange={set("subcategory")} aria-invalid={!!errors.subcategory}>
              <option value="">Choose…</option>
              {SUBCATS[f.category].map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </select>
            {errors.subcategory ? <span className="err">{errors.subcategory}</span> : null}
          </div>
        ) : null}
        <div className="field">
          <label htmlFor="s-cond">Condition</label>
          <select id="s-cond" value={f.condition} onChange={set("condition")}>
            {CONDITIONS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
        </div>
      </div>


      {f.category && attrsFor(f.category, f.subcategory).length ? (
        <fieldset className="card stack" style={{ padding: "var(--space-2)" }}>
          <legend className="label" style={{ padding: "0 var(--space-1)" }}>Details</legend>
          <div className="two">
            {attrsFor(f.category, f.subcategory).map((d) => (
              <div className="field" key={d.key}>
                <label htmlFor={"at-" + d.key}>{d.label}</label>
                {d.type === "select" ? (
                  <select id={"at-" + d.key} value={attrs[d.key] || ""} onChange={(e) => setAttrs({ ...attrs, [d.key]: e.target.value })}>
                    <option value="">—</option>
                    {d.options.map((o) => <option key={o} value={o}>{o}</option>)}
                  </select>
                ) : (
                  <input id={"at-" + d.key} inputMode={d.type === "number" ? "numeric" : undefined} value={attrs[d.key] ?? ""} placeholder={d.placeholder || ""} maxLength={60} onChange={(e) => setAttrs({ ...attrs, [d.key]: e.target.value })} />
                )}
              </div>
            ))}
          </div>
          <span className="help">Optional, but buyers find items faster when these are filled in.</span>
        </fieldset>
      ) : null}
      <div className="two">
        <div className="field">
          <label htmlFor="s-price">Price (K)</label>
          <input id="s-price" inputMode="numeric" value={f.is_free ? "" : f.price} disabled={f.is_free} onChange={set("price")} placeholder="e.g. 1500" aria-invalid={!!errors.price} />
          {errors.price ? <span className="err">{errors.price}</span> : null}
        </div>
        <div className="field" style={{ justifyContent: "flex-end" }}>
          <label className="check"><input type="checkbox" checked={f.is_free} onChange={set("is_free")} /> Give it away for free</label>
          <label className="check"><input type="checkbox" checked={f.negotiable} disabled={f.is_free} onChange={set("negotiable")} /> Price is negotiable</label>
        </div>
      </div>

      <div className="two">
        <div className="field">
          <label htmlFor="s-town">Town</label>
          <select id="s-town" value={f.town} onChange={set("town")} aria-invalid={!!errors.town}>
            <option value="">Choose…</option>
            {TOWNS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
          {errors.town ? <span className="err">{errors.town}</span> : null}
        </div>
        <div className="field">
          <label htmlFor="s-area">Area / neighbourhood</label>
          <input id="s-area" maxLength={80} value={f.area} onChange={set("area")} placeholder="e.g. Kabulonga, Chelstone, Parklands" list={areasFor(f.town) ? "s-area-list" : undefined} autoComplete="off" />
          {areasFor(f.town) ? <datalist id="s-area-list">{areasFor(f.town).map((a) => <option key={a} value={a} />)}</datalist> : null}
        </div>
      </div>

      <div className="field">
        <label htmlFor="s-desc">Description</label>
        <textarea id="s-desc" maxLength={3000} value={f.description} onChange={set("description")} placeholder="Tell buyers about it: how old it is, any faults, what comes with it." />
        <span className="help">Everyone can read this. Phone numbers and emails here are hidden from visitors until they join — your number is shown to members anyway.</span>
      </div>


      <div className="field">
        <span className="label">Location on the map (optional)</span>
        {showMap ? (
          <>
            <MapView mode="pick" center={TOWN_COORDS[f.town] || TOWN_COORDS.other} zoom={12} value={pin} onPick={setPin} height={240} label="Tap the map to mark your area" />
            <span className="help">Tap your neighbourhood — not your house. Buyers only see an approximate circle.</span>
            <div className="row">
              {pin ? <button type="button" className="btn btn-sm btn-ghost" onClick={() => setPin(null)}>Remove pin</button> : null}
              <button type="button" className="btn btn-sm btn-ghost" onClick={() => {
                if (!navigator.geolocation) return;
                navigator.geolocation.getCurrentPosition((p) => setPin([+p.coords.latitude.toFixed(3), +p.coords.longitude.toFixed(3)]), () => {}, { timeout: 8000 });
              }}>Use my location</button>
            </div>
          </>
        ) : (
          <button type="button" className="btn btn-sm" onClick={() => setShowMap(true)}>Add on the map</button>
        )}
      </div>

      <div className="field">
        <label htmlFor="s-video">YouTube video (optional)</label>
        <input id="s-video" type="url" inputMode="url" value={f.video_url} onChange={set("video_url")} placeholder="https://youtu.be/…" aria-invalid={!!errors.video_url} />
        {errors.video_url ? <span className="err">{errors.video_url}</span> : <span className="help">Show the item working — great for cars, phones and electronics.</span>}
      </div>
      {needsApproval && !existing ? <p className="notice">New listings are checked by Msika before they go public.</p> : null}
      <div className="notice">
        Buyers message you in your <Link href="/messages">Msika chats</Link>.{" "}
        {myPhone ? <>Signed-in members can also call you on <strong className="phone">{prettyPhone(myPhone)}</strong>. <Link href="/account/profile">Change</Link></>
          : <>Add a phone number if you'd like buyers to call you too. <Link href="/account/profile">Add number</Link></>}
      </div>

      {formErr ? <p className="form-error" role="alert">{formErr}</p> : null}
      <button type="submit" className="btn btn-primary btn-block" disabled={saving}>{saving ? (pics.length ? "Uploading photos…" : "Saving…") : existing ? "Save changes" : "Post listing"}</button>
    </form>
  );
}
