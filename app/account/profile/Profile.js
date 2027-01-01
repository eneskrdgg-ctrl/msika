"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useAuth, toast, signOut, compressPhoto, fetchPhone, savePhone, fetchStreet, saveStreet, sendEmailConfirm, checkContact, phoneNotUnique, PHONE_TAKEN } from "@/lib/client";
import AddressFields from "@/components/AddressFields";
import { getPB, errorMessage } from "@/lib/pb";
import VerifyPhone from "@/components/VerifyPhone";
import PhoneInput from "@/components/PhoneInput";
import { joinPhone, splitPhone, DEFAULT_COUNTRY } from "@/lib/countries";
import { Avatar } from "@/components/Chrome";
import AccountType from "@/components/AccountType";

export default function Profile() {
  const { user, ready } = useAuth();
  const router = useRouter();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [cc, setCc] = useState(DEFAULT_COUNTRY);
  const [town, setTown] = useState("");
  const [area, setArea] = useState("");
  const [street, setStreet] = useState("");
  const [sent, setSent] = useState(false);
  const [avatar, setAvatar] = useState(null);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [delStep, setDelStep] = useState(0);
  const [emailOn, setEmailOn] = useState(true);

  useEffect(() => {
    if (user) {
      setName(user.name || ""); setTown(user.town || ""); setArea(user.area || "");
      fetchStreet(user.id).then(setStreet); setEmailOn(!user.email_off);
      fetchPhone(user.id).then((p) => { const sp = splitPhone(p); setCc(sp.iso); setPhone(sp.local); });
    }
  }, [user && user.id]); // eslint-disable-line

  if (!ready) return null;
  if (!user) {
    return (
      <div className="narrow card stack" style={{ textAlign: "center", alignItems: "center" }}>
        <h1 style={{ fontSize: "var(--text-h2)" }}>Sign in to edit your profile.</h1>
        <Link className="btn btn-primary" href="/signin?next=/account/profile">Sign in or join</Link>
      </div>
    );
  }

  async function save(e) {
    e.preventDefault();
    setErr("");
    if (name.trim().length < 2) { setErr("Add your name."); return; }
    const full = phone ? joinPhone(cc, phone) : "";
    if (phone && !full) { setErr("Check your phone number, e.g. 097 123 4567."); return; }
    setBusy(true);
    try {
      if (phone && !user.phone_verified) {
        const chk = await checkContact({ phone: "+" + full });
        if (chk.phone === "taken") { setErr(PHONE_TAKEN); return; }
      }
      const fd = new FormData();
      fd.append("name", name.trim());
      fd.append("town", town);
      fd.append("area", area.trim());
      fd.append("email_off", emailOn ? "false" : "true");
      if (avatar) fd.append("avatar", avatar);
      const pb = getPB();
      const rec = await pb.collection("users").update(user.id, fd);
      pb.authStore.save(pb.authStore.token, rec);
      if (!user.phone_verified) await savePhone(user.id, full ? "+" + full : "");
      await saveStreet(user.id, street.trim());
      setAvatar(null);
      toast("Profile saved.");
    } catch (ex) {
      setErr(phoneNotUnique(ex) ? PHONE_TAKEN : errorMessage(ex, "Couldn't save your profile. Try again."));
    } finally {
      setBusy(false);
    }
  }

  async function deleteAccount() {
    setBusy(true);
    try {
      await getPB().collection("users").delete(user.id);
      signOut();
      toast("Your account has been deleted.");
      router.push("/");
    } catch (ex) {
      setErr(errorMessage(ex, "Couldn't delete your account. Contact us and we'll help."));
      setBusy(false);
    }
  }

  return (
    <form className="narrow card stack" onSubmit={save} noValidate>
      <h1 style={{ fontSize: "var(--text-h2)" }}>Edit profile</h1>
      <div className="row" style={{ gap: "var(--space-2)" }}>
        {avatar ? <img className="avatar lg" src={URL.createObjectURL(avatar)} alt="" /> : <Avatar user={user} size="lg" />}
        <label className="btn btn-sm" style={{ position: "relative", overflow: "hidden" }}>
          Change photo
          <input type="file" accept="image/*" style={{ position: "absolute", inset: 0, opacity: 0, cursor: "pointer" }} onChange={async (e) => {
            const file = e.target.files && e.target.files[0];
            if (!file) return;
            try { setAvatar(await compressPhoto(file)); } catch { setErr("That photo couldn't be read. Try another one."); }
          }} />
        </label>
      </div>
      <div className="field">
        <label htmlFor="p-name">Name</label>
        <input id="p-name" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} maxLength={60} />
      </div>
      <div className="stack" id="phone" style={{ gap: "var(--space-1)" }}>
        <PhoneInput id="p-phone" label="Phone" iso={cc} onIso={setCc} value={phone} onChange={setPhone} readOnly={!!user.phone_verified}
          help={user.phone_verified ? "Verified with WhatsApp. To change it, verify the new number below." : "Shown on your listings to signed-in members, so buyers can call you."} />
        <VerifyPhone />
      </div>
      <AddressFields prefix="p" town={town} setTown={setTown} area={area} setArea={setArea} street={street} setStreet={setStreet} />
      <p className="small muted">
        Email: {user.email} {user.verified ? <span className="phone-ok">✓ Confirmed</span> : (
          <>· not confirmed · {sent ? "link sent, check your email" : <button type="button" className="linklike" onClick={async () => { try { await sendEmailConfirm(user.email); setSent(true); } catch { toast("Couldn't send the email. Try again later."); } }}>send confirmation link</button>}</>
        )}
      </p>
      <AccountType user={user} />
      <label className="check"><input type="checkbox" checked={emailOn} onChange={(e) => setEmailOn(e.target.checked)} /> Email me about new messages and saved-search alerts</label>
      {err ? <p className="form-error" role="alert">{err}</p> : null}
      <button type="submit" className="btn btn-primary btn-block" disabled={busy}>{busy ? "Saving…" : "Save"}</button>
      <div className="row" style={{ justifyContent: "space-between" }}>
        <button type="button" className="btn btn-ghost" onClick={() => { signOut(); toast("Signed out"); router.push("/"); }}>Sign out</button>
        {delStep === 0 ? (
          <button type="button" className="btn btn-ghost small" style={{ color: "var(--color-error)" }} onClick={() => setDelStep(1)}>Delete my account</button>
        ) : (
          <span className="row">
            <span className="small">This removes your account and all your listings.</span>
            <button type="button" className="btn btn-sm btn-danger" disabled={busy} onClick={deleteAccount}>Delete for good</button>
            <button type="button" className="btn btn-sm btn-ghost" onClick={() => setDelStep(0)}>Cancel</button>
          </span>
        )}
      </div>
    </form>
  );
}
