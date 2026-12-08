import { Link } from 'react-router-dom';
import PageHeading from '../components/PageHeading.jsx';
import { useState } from 'react';
import { useRealtimeList } from '../lib/useRealtimeList.js';
import { useAuth } from '../context/AuthContext.jsx';
import SortableList from '../components/SortableList.jsx';
import EditShell from '../components/EditShell.jsx';
import ExperienceCard from '../components/cards/ExperienceCard.jsx';
import ExperienceEditor from '../components/editors/ExperienceEditor.jsx';
import { seedLists } from '../lib/seedLists.js';

export default function Experience({ kind = 'experience' }) {
  const { items, loading, error, create, update, remove, reorder } = useRealtimeList('experience');
  const { isAdmin } = useAuth();
  const [editorOpen, setEditorOpen] = useState(false);
  const [editing, setEditing] = useState(null);

  const openNew = () => { setEditing(null); setEditorOpen(true); };
  const openEdit = (i) => { setEditing(i); setEditorOpen(true); };

  const records = !isAdmin && (loading || error || items.length === 0) ? seedLists.experience : items;
  const visibleItems = records.filter((item) => (item.kind || 'experience') === kind);
  const isEducation = kind === 'education';

  async function onSave(payload) {
    const record = { ...payload, kind };
    if (editing) return update(editing._id, record);
    return create(record);
  }
  async function onDelete(item) {
    if (confirm(`Delete role?`)) await remove(item._id);
  }

  return (
    <div className="page-in section-page">
      <PageHeading title={isEducation ? 'Education' : 'Experience and activities'} />

      <div className="sec-head">
        <span className="sec-label">{isEducation ? 'Education' : 'Experience & activities'}</span>
        <div className="sec-line"></div>
        {isAdmin && (
          <button className="proj-btn proj-btn-primary" onClick={openNew}>
            + Add {isEducation ? 'education' : 'experience'}
          </button>
        )}
      </div>

      {error && isAdmin && <p role="alert" className="text-muted mb-4">{error}</p>}
      {loading && isAdmin ? (
        <div className="font-mono text-sm text-muted">Loading…</div>
      ) : visibleItems.length === 0 ? (
        <Empty isAdmin={isAdmin} onAdd={openNew} />
      ) : (
        <SortableList items={visibleItems} onReorder={reorder} disabled={!isAdmin}>
          <div className="flex flex-col gap-3">
            {visibleItems.map((item) => (
              <EditShell
                key={item._id}
                id={item._id}
                isAdmin={isAdmin}
                onEdit={() => openEdit(item)}
                onDelete={() => onDelete(item)}
              >
                <ExperienceCard item={item} />
              </EditShell>
            ))}
          </div>
        </SortableList>
      )}

      {isEducation && <Link to="/experience" className="text-link mt-8">View activities and collaborations →</Link>}
      <ExperienceEditor
        open={editorOpen}
        onClose={() => setEditorOpen(false)}
        initial={editing}
        onSave={onSave}
        kind={kind}
      />
    </div>
  );
}

function Empty({ isAdmin, onAdd }) {
  return (
    <div className="py-20 text-center border-1.5 border-dashed border-border rounded-xl bg-card">
      <div className="text-muted font-italic">No records added yet.</div>
      {isAdmin && <button className="proj-btn proj-btn-primary mt-6 mx-auto" onClick={onAdd}>+ Add the first one</button>}
    </div>
  );
}
