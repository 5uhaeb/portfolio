import { useState } from 'react';
import { projects, isCuratedProject } from '../content/projects';
import { useRealtimeList } from '../lib/useRealtimeList.js';
import { useAuth } from '../context/AuthContext.jsx';
import PageHeading from '../components/PageHeading.jsx';
import SortableList from '../components/SortableList.jsx';
import EditShell from '../components/EditShell.jsx';
import ProjectCard from '../components/cards/ProjectCard.jsx';
import ProjectEditor from '../components/editors/ProjectEditor.jsx';
import WorkCard from '../components/WorkCard.jsx';

export default function Projects() {
  const { items, loading, error, create, update, remove, reorder } = useRealtimeList('projects');
  const { isAdmin } = useAuth();
  const [editorOpen, setEditorOpen] = useState(false);
  const [editing, setEditing] = useState(null);

  const publicItems = items.filter(item =>
    !isCuratedProject(item.repoUrl, item.title) && (item.description?.trim() || item.summary?.trim())
  );
  const visibleItems = isAdmin ? items : publicItems;

  function openEditor(item) {
    setEditing(item);
    setEditorOpen(true);
  }
  async function onSave(payload) {
    if (editing) return update(editing._id, payload);
    return create(payload);
  }
  async function onDelete(item) {
    if (window.confirm(`Delete project "${item.title}"?`)) await remove(item._id);
  }

  return <div className="section-page">
    <PageHeading title="Projects" description="Applied machine learning, useful automation, and full-stack applications." />
    <div className="work-grid project-directory">{projects.map(project => <WorkCard project={project} key={project.slug} heading="h2" />)}</div>
    {(isAdmin || publicItems.length > 0) && <section className="overview-section" aria-labelledby="more-projects">
      <div className="overview-heading">
        <h2 id="more-projects">{isAdmin ? 'Live project records' : 'More projects'}</h2>
        {isAdmin && <button className="btn btn-ember" onClick={() => openEditor(null)}>Add project</button>}
      </div>
      {isAdmin && <p className="mb-4 text-muted">Featured case studies use the project catalog in the repository. Edits here apply to live project records.</p>}
      {isAdmin && error && <p role="alert" className="mb-4 text-muted">{error}</p>}
      {isAdmin && loading && <p role="status">Loading live projects…</p>}
      <SortableList items={visibleItems} onReorder={reorder} strategy="grid" disabled={!isAdmin}>
        <div className="work-grid project-directory">{visibleItems.map(item => <EditShell key={item._id} id={item._id} isAdmin={isAdmin} onEdit={() => openEditor(item)} onDelete={() => onDelete(item)}><ProjectCard item={item} /></EditShell>)}</div>
      </SortableList>
    </section>}
    {editorOpen && <ProjectEditor open={editorOpen} onClose={() => setEditorOpen(false)} initial={editing} onSave={onSave} />}
  </div>;
}
