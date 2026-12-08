import { Link } from 'react-router-dom';
import Icon from './Icon.jsx';
import ProjectPreview from './ProjectPreview.jsx';

export function WorkLinks({ project, details = false }) {
  return <div className="work-links">
    {details && <Link to={`/projects/${project.slug}`} aria-label={`Read the ${project.title} case study`}>Case study <Icon size={16} /></Link>}
    {project.liveUrl && <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" aria-label={`Open the ${project.title} live demo`}>Live demo <Icon name="external" size={15} /></a>}
    <a href={project.repoUrl} target="_blank" rel="noopener noreferrer" aria-label={`View the ${project.title} repository on GitHub`}>GitHub <Icon name="external" size={15} /></a>
  </div>;
}

export default function WorkCard({ project, heading: Heading = 'h3' }) {
  return <article className="work-card">
    <ProjectPreview project={project} />
    <div className="work-card-body">
      <div className="work-meta"><span>{project.category}</span><span>{project.status}</span></div>
      <Heading className="work-title">{project.title}</Heading>
      <p>{project.summary}</p>
      <ul className="work-tags" aria-label={`${project.title} technology`}>{project.tech.slice(0, 4).map(item => <li key={item}>{item}</li>)}</ul>
      <WorkLinks project={project} details />
    </div>
  </article>;
}
