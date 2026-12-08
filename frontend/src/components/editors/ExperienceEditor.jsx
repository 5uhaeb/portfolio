import { useEffect, useState } from 'react';
import Modal from '../Modal.jsx';

const EMPTY = {
  company: '', role: '', location: '',
  startDate: '', endDate: '',
  description: '', highlights: '', score: '', scoreLabel: '',
};

export default function ExperienceEditor({ open, onClose, initial, onSave }) {
  const [form, setForm] = useState(EMPTY);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState(null);

  useEffect(() => {
    if (open) {
      setForm(
        initial
          ? {
              ...EMPTY,
              ...initial,
              highlights: Array.isArray(initial.highlights)
                ? initial.highlights.join('\n')
                : initial.highlights || '',
            }
          : EMPTY
      );
      setErr(null);
    }
  }, [open, initial]);

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setErr(null);
    try {
      await onSave({
        ...form,
        highlights: form.highlights
          ? form.highlights.split('\n').map((s) => s.trim()).filter(Boolean)
          : [],
      });
      onClose();
    } catch (e) {
      setErr(e?.response?.data?.error || e.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Modal open={open} onClose={onClose} title={initial ? 'Edit experience' : 'New experience'} wide>
      <form onSubmit={submit} className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div>
          <label className="label" htmlFor="experience-role">Role</label>
          <input id="experience-role"
            className="input"
            value={form.role}
            onChange={(e) => set('role', e.target.value)}
            autoFocus
            required
          />
        </div>
        <div>
          <label className="label" htmlFor="experience-company">Company</label>
          <input id="experience-company"
            className="input"
            value={form.company}
            onChange={(e) => set('company', e.target.value)}
            required
          />
        </div>
        <div>
          <label className="label" htmlFor="experience-location">Location</label>
          <input id="experience-location" className="input" value={form.location} onChange={(e) => set('location', e.target.value)} />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label" htmlFor="experience-start">Start</label>
            <input id="experience-start"
              className="input"
              value={form.startDate}
              onChange={(e) => set('startDate', e.target.value)}
              placeholder="Jan 2023"
            />
          </div>
          <div>
            <label className="label" htmlFor="experience-end">End</label>
            <input id="experience-end"
              className="input"
              value={form.endDate}
              onChange={(e) => set('endDate', e.target.value)}
              placeholder="Present"
            />
          </div>
        </div>
        <div className="md:col-span-2">
          <label className="label" htmlFor="experience-description">Description</label>
          <textarea id="experience-description"
            className="textarea min-h-[100px]"
            value={form.description}
            onChange={(e) => set('description', e.target.value)}
          />
        </div>
        <div>
          <label className="label" htmlFor="experience-score">Score</label>
          <input id="experience-score" className="input" value={form.score} onChange={(e) => set('score', e.target.value)} placeholder="8.09 / 10" />
        </div>
        <div>
          <label className="label" htmlFor="experience-score-label">Score label</label>
          <input id="experience-score-label" className="input" value={form.scoreLabel} onChange={(e) => set('scoreLabel', e.target.value)} placeholder="CGPA" />
        </div>
        <div className="md:col-span-2">
          <label className="label" htmlFor="experience-highlights-one-per-line">Highlights — one per line</label>
          <textarea id="experience-highlights-one-per-line"
            className="textarea min-h-[140px] font-mono text-sm"
            value={form.highlights}
            onChange={(e) => set('highlights', e.target.value)}
            placeholder={'Shipped X\nLed Y\nGrew Z by 40%'}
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
