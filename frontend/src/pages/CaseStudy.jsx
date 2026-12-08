import { Link, useParams } from 'react-router-dom';
import { projects } from '../content/projects';
import Benchmark from '../components/Benchmark.jsx';
import Icon from '../components/Icon.jsx';
import ProjectPreview from '../components/ProjectPreview.jsx';
import { WorkLinks } from '../components/WorkCard.jsx';

export default function CaseStudy() {
  const { slug } = useParams();
  const project = projects.find(item => item.slug === slug);
  if (!project) return <div className="section-page"><h1>Project not found</h1><Link className="btn" to="/projects">All projects</Link></div>;
  return <article className="section-page case-study">
    <Link className="text-link case-back" to="/projects">← All projects</Link>
    <div className="case-hero">
      <header>
        <div className="work-meta"><span>{project.category}</span><span>{project.status}</span></div>
        <h1>{project.title}</h1>
        <p>{project.summary}</p>
        <WorkLinks project={project} />
      </header>
      <ProjectPreview key={project.slug} project={project} />
    </div>
    <div className="case-body">
      <div>
        <section><h2>The problem</h2><p>{project.problem}</p></section>
        <section><h2>The solution</h2><p>{project.solution}</p><ul>{project.features.map(feature => <li key={feature}>{feature}</li>)}</ul></section>
        {project.evidence && <section><h2>Verification</h2><a className="text-link" href={project.evidence.url} target="_blank" rel="noopener noreferrer">{project.evidence.label} <Icon name="external" size={15} /></a></section>}
        <section><h2>Limitations</h2><p>{project.limitations}</p></section>
      </div>
      <aside aria-label="Project details">
        <h2>Technology</h2>
        <ul className="work-tags">{project.tech.map(item => <li key={item}>{item}</li>)}</ul>
        {project.slug === 'linkguard' && <Benchmark />}
      </aside>
    </div>
    <Link className="text-link" to="/projects">Browse projects <Icon size={17} /></Link>
  </article>;
}
