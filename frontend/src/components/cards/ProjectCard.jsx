import { webUrl } from '../../lib/webUrl.js';
import Icon from '../Icon.jsx';
export default function ProjectCard({ item }) {
  const repoUrl = webUrl(item.repoUrl), liveUrl = webUrl(item.liveUrl), imageUrl = webUrl(item.imageUrl);
  return <article className="proj-card project-card">
    {imageUrl && <img className="project-image" src={imageUrl} alt={`${item.title} interface`} loading="lazy" decoding="async" onError={event => { event.currentTarget.style.display = 'none'; }}/ >}
    <h3>{item.title}</h3>
    {item.summary && <p className="project-summary">{item.summary}</p>}
    {item.description && <div className="project-description">{item.description.split('\n').filter(Boolean).map((line,index) => <p key={index}>{line}</p>)}</div>}
    {!!item.tech?.length && <div className="project-stack">{item.tech.map(t => <span key={t}>{t}</span>)}</div>}
    <div className="project-links">{liveUrl && <a href={liveUrl} target="_blank" rel="noreferrer">Live project <Icon name="external" size={17}/></a>}{repoUrl && <a href={repoUrl} target="_blank" rel="noreferrer">Source code <Icon name="code" size={17}/></a>}</div>
  </article>;
}
