import { useEffect, useState } from 'react';
import Modal from '../Modal.jsx';
import { getLocalImage, imageFileToDataUrl, setLocalImage } from '../../lib/localImages.js';

const EMPTY = {
  name: '', role: '', tagline: '', bio: '', location: '', email: '', phone: '', avatarUrl: '', resumeUrl: '', portraitSize: 260,
  socials: { leetcode: '', github: '', linkedin: '', twitter: '', website: '' },
};

export default function HomeEditor({ open, onClose, initial, onSave }) {
  const [form, setForm] = useState(EMPTY);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState(null);
  const [preview, setPreview] = useState(() => getLocalImage('profile'));

  useEffect(() => {
    if (open && initial) {
      setForm(Object.fromEntries(Object.entries(EMPTY).map(([key, fallback]) => [
        key, key === 'socials' ? { ...fallback, ...initial.socials } : initial[key] ?? fallback,
      ])));
      setErr(null);
      setPreview(initial.avatarUrl || '');
    }
  }, [open, initial]);

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));
  const setSocial = (k, v) =>
    setForm((f) => ({ ...f, socials: { ...f.socials, [k]: v } }));

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setErr(null);
    try {
      await onSave(form);
      if (preview) setLocalImage('profile', preview);
      onClose();
    } catch (e) {
      setErr(e?.response?.data?.error || e.message);
    } finally {
      setBusy(false);
    }
  }

  async function selectImage(event) {
    try {
      setErr(null);
      const value = await imageFileToDataUrl(event.target.files?.[0], { maxWidth: 600, maxHeight: 600 });
      setPreview(value);
      setBusy(true);
      await onSave({ ...form, avatarUrl: value });
      setForm(f => ({ ...f, avatarUrl: value }));
    } catch (error) { setErr(error.message); }
    finally { setBusy(false); }
  }

  return (
    <Modal open={open} onClose={onClose} title="Edit home" wide>
      <form onSubmit={submit} className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="md:col-span-2"><label className="label" htmlFor="portrait-size">Portrait width: {form.portraitSize}px</label><input id="portrait-size" type="range" min="200" max="340" step="10" value={form.portraitSize} onChange={e => set('portraitSize', Number(e.target.value))} /><p className="text-xs text-muted">Save to publish this size. Mobile layouts adapt automatically.</p></div>
        <div>
          <label className="label" htmlFor="home-name">Name</label>
          <input id="home-name" className="input" value={form.name} onChange={(e) => set('name', e.target.value)} />
        </div>
        <div>
          <label className="label" htmlFor="home-role-headline">Role / headline</label>
          <input id="home-role-headline" className="input" value={form.role} onChange={(e) => set('role', e.target.value)} />
        </div>
        <div className="md:col-span-2">
          <label className="label" htmlFor="home-tagline">Tagline</label>
          <input id="home-tagline" className="input" value={form.tagline} onChange={(e) => set('tagline', e.target.value)} />
        </div>
        <div className="md:col-span-2">
          <label className="label" htmlFor="home-bio">Bio</label>
          <textarea id="home-bio"
            className="textarea min-h-[120px]"
            value={form.bio}
            onChange={(e) => set('bio', e.target.value)}
          />
        </div>
        <div>
          <label className="label" htmlFor="home-location">Location</label>
          <input id="home-location" className="input" value={form.location} onChange={(e) => set('location', e.target.value)} />
        </div>
        <div>
          <label className="label" htmlFor="home-email">Email</label>
          <input id="home-email" type="email" className="input" value={form.email} onChange={(e) => set('email', e.target.value)} />
        </div>
        <div>
          <label className="label" htmlFor="home-phone">Phone</label>
          <input id="home-phone" className="input" value={form.phone} onChange={(e) => set('phone', e.target.value)} />
        </div>
        <div className="md:col-span-2">
          <label className="label" htmlFor="profile-image-url">Public profile image URL</label>
          <input id="profile-image-url" type="url" className="input" value={form.avatarUrl} onChange={e => set('avatarUrl', e.target.value)} placeholder="https://…/profile.webp" />
        </div>
        <div className="md:col-span-2 grid md:grid-cols-[180px_1fr] gap-4 items-center">
          <div className="image-holder aspect-square">
            {preview ? <img src={preview} alt="Profile preview" /> : <span className="text-muted text-sm">Profile preview</span>}
          </div>
          <div>
            <label className="label" htmlFor="home-browser-local-profile-picture">Upload profile photo</label>
            <input id="home-browser-local-profile-picture" className="input" type="file" accept="image/*" onChange={selectImage} />
            <p className="text-xs text-muted mt-2">Selecting a photo automatically saves it to the database for all visitors.</p>
            {preview && <button type="button" className="btn btn-sm mt-3" onClick={() => { setPreview(''); setLocalImage('profile', ''); }}>Remove picture</button>}
          </div>
        </div>

        <div className="md:col-span-2"><label className="label" htmlFor="resume-url">Additional resume PDF URL (optional)</label><input id="resume-url" type="url" className="input" value={form.resumeUrl || ''} onChange={e => set('resumeUrl', e.target.value)}/></div>
        <div className="md:col-span-2 rule pt-5" />
        <div className="md:col-span-2 eyebrow -mt-2">Socials</div>
        {['github', 'linkedin', 'leetcode', 'twitter', 'website'].map((k) => (
          <div key={k}>
            <label className="label" htmlFor={`social-${k}`}>{k}</label>
            <input id={`social-${k}`}
              className="input"
              value={form.socials[k] || ''}
              onChange={(e) => setSocial(k, e.target.value)}
            />
          </div>
        ))}

        {err && (
          <p role="alert" className="md:col-span-2 text-sm text-text border border-border px-3 py-2">
            {err}
          </p>
        )}
        <div className="md:col-span-2 flex justify-end gap-3 pt-3">
          <button type="button" className="btn-ghost" onClick={onClose} disabled={busy}>
            Cancel
          </button>
          <button type="submit" className="btn-ember" disabled={busy}>
            {busy ? 'Saving…' : 'Save'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
