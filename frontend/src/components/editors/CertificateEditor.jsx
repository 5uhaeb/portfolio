import { useEffect, useState } from 'react';
import Modal from '../Modal.jsx';
import { getLocalImage, imageFileToDataUrl, setLocalImage } from '../../lib/localImages.js';

const EMPTY = {
  title: '', issuer: '', issueDate: '', credentialId: '',
  credentialUrl: '', imageUrl: '', description: '', kind: 'certificate',
};

export default function CertificateEditor({ open, onClose, initial, onSave }) {
  const [form, setForm] = useState(EMPTY);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState(null);
  const [preview, setPreview] = useState('');

  useEffect(() => {
    if (open) {
      setForm(initial ? { ...EMPTY, ...initial } : EMPTY);
      setPreview(initial?._id ? getLocalImage(`credential:${initial._id}`) : '');
      setErr(null);
    }
  }, [open, initial]);

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setErr(null);
    try {
      const saved = await onSave(form);
      const id = initial?._id || saved?._id;
      if (id) setLocalImage(`credential:${id}`, preview);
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
      setPreview(await imageFileToDataUrl(event.target.files?.[0]));
    } catch (error) { setErr(error.message); }
  }

  return (
    <Modal open={open} onClose={onClose} title={initial ? 'Edit item' : 'New certificate / achievement'}>
      <form onSubmit={submit} className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="md:col-span-2 grid md:grid-cols-[220px_1fr] gap-4 items-center">
          <div className="image-holder">
            {preview ? <img src={preview} alt="Credential preview" /> : <span className="text-muted text-sm">Snapshot preview</span>}
          </div>
          <div>
            <label className="label" htmlFor="certificate-browser-local-snapshot">Browser-local snapshot</label>
            <input id="certificate-browser-local-snapshot" className="input" type="file" accept="image/*" onChange={selectImage} />
            <p className="text-xs text-muted mt-2">Compressed and stored only in this browser, never in MongoDB.</p>
            {preview && <button type="button" className="btn btn-sm mt-3" onClick={() => setPreview('')}>Remove snapshot</button>}
          </div>
        </div>
        <div className="md:col-span-2">
          <label className="label" htmlFor="certificate-image-url">Public certificate image URL</label>
          <input id="certificate-image-url" className="input" type="url" placeholder="https://…/certificate.webp" value={form.imageUrl} onChange={e => set('imageUrl', e.target.value)} />
          <p className="text-xs text-muted mt-2">Use a direct image URL so all visitors can see the certificate.</p>
        </div>
        <div className="md:col-span-2">
          <span className="label" id="certificate-kind">Kind</span>
          <div className="flex gap-2" role="group" aria-labelledby="certificate-kind">
            {['certificate', 'achievement'].map((k) => (
              <button
                type="button"
                key={k}
                aria-pressed={form.kind === k}
                onClick={() => set('kind', k)}
                className={`px-3 py-1.5 font-mono text-[11px] uppercase tracking-widest border ${
                  form.kind === k ? 'bg-ink text-paper border-ink' : 'border-ink/25 text-ink/60'
                }`}
              >
                {k}
              </button>
            ))}
          </div>
        </div>
        <div className="md:col-span-2">
          <label className="label" htmlFor="certificate-title">Title</label>
          <input id="certificate-title"
            className="input"
            value={form.title}
            onChange={(e) => set('title', e.target.value)}
            autoFocus
            required
          />
        </div>
        <div>
          <label className="label" htmlFor="certificate-issuer">Issuer</label>
          <input id="certificate-issuer" className="input" value={form.issuer} onChange={(e) => set('issuer', e.target.value)} />
        </div>
        <div>
          <label className="label" htmlFor="certificate-issue-date">Issue date</label>
          <input id="certificate-issue-date"
            className="input"
            value={form.issueDate}
            onChange={(e) => set('issueDate', e.target.value)}
            placeholder="Mar 2024"
          />
        </div>
        <div>
          <label className="label" htmlFor="certificate-credential-id">Credential ID</label>
          <input id="certificate-credential-id"
            className="input"
            value={form.credentialId}
            onChange={(e) => set('credentialId', e.target.value)}
          />
        </div>
        <div>
          <label className="label" htmlFor="certificate-credential-url">Credential URL</label>
          <input id="certificate-credential-url"
            className="input"
            value={form.credentialUrl}
            onChange={(e) => set('credentialUrl', e.target.value)}
          />
        </div>
        <div className="md:col-span-2">
          <label className="label" htmlFor="certificate-description">Description</label>
          <textarea id="certificate-description"
            className="textarea min-h-[90px]"
            value={form.description}
            onChange={(e) => set('description', e.target.value)}
          />
        </div>

        {err && (
          <p role="alert" className="md:col-span-2 text-sm text-text border border-border px-3 py-2">
            {err}
          </p>
        )}
        <div className="md:col-span-2 flex justify-end gap-3 pt-2">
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
