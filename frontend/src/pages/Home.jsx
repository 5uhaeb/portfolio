import { lazy, Suspense, useState } from 'react';
import { Link } from 'react-router-dom';
import { useHomeData } from '../lib/useHomeData.js';
import { useAuth } from '../context/AuthContext.jsx';
import { profileImageUrl, webUrl } from '../lib/webUrl.js';
import { useLocalImage } from '../lib/localImages.js';
import { profile, education, credentials, skillGroups, resumeLinks } from '../content/profile.js';
import { featuredProjects } from '../content/projects';
import Icon from '../components/Icon.jsx';
import Benchmark from '../components/Benchmark.jsx';
import WorkCard, { WorkLinks } from '../components/WorkCard.jsx';
import ProjectPreview from '../components/ProjectPreview.jsx';
import photo from '../assets/photo-480.webp';
import photoSmall from '../assets/photo-240.webp';

const HomeEditor = lazy(() => import('../components/editors/HomeEditor.jsx'));
const [flagship, ...featured] = featuredProjects;
const defaultIntro = 'Final-year computer science student and product-oriented developer. I build full-stack applications and explore applied AI, cloud engineering, and automation that makes everyday work easier.';
const highlights = ['Languages', 'Frontend', 'Backend & APIs', 'Databases & Caching', 'DevOps & Cloud'];
const formerPortrait = profile.avatarUrl;

export default function Home() {
  const { data, error, save } = useHomeData();
  const { isAdmin } = useAuth();
  const [editing, setEditing] = useState(false);
  const [portraitFailed, setPortraitFailed] = useState(false);
  const localAvatar = useLocalImage('profile');
  const published = data?.name === 'Your Name' && !data.createdAt ? null : data;
  const current = { ...profile, ...published, socials: { ...profile.socials, ...published?.socials } };
  const intro = current.tagline && current.tagline !== profile.tagline ? current.tagline : defaultIntro;
  const name = current.name?.trim() || profile.name;
  const avatar = !portraitFailed && (profileImageUrl(current.avatarUrl === formerPortrait ? '' : current.avatarUrl) || localAvatar) || photo;
  const email = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(current.email) ? current.email : profile.email;
  const github = webUrl(current.socials.github) || profile.socials.github;
  const linkedin = webUrl(current.socials.linkedin) || profile.socials.linkedin;
  const additionalResume = webUrl(current.resumeUrl);
  const university = education[0];

  return <div className="recruiter-home">
    <section className="intro-section" aria-labelledby="intro-title" style={{ '--portrait-size': `${Math.min(340, Math.max(200, Number(current.portraitSize) || 260))}px` }}>
      <div className="intro-copy">
        <p className="intro-availability">Open to IT jobs and SWE & AI/ML internships</p>
        <p className="intro-name">Developer · VIT-AP University</p>
        <h1 id="intro-title">{name}</h1>
        <p className="intro-description">{intro}</p>
        <div className="intro-actions">
          <a href="#featured" className="btn btn-ember">View projects <Icon size={18} /></a>
          <a href={resumeLinks[0].url} download className="btn">Download résumé <Icon name="download" size={18} /></a>
        </div>
        <div className="intro-social">
          <a href={github} target="_blank" rel="noopener noreferrer">GitHub <Icon name="external" size={15} /></a>
          <a href={linkedin} target="_blank" rel="noopener noreferrer">LinkedIn <Icon name="external" size={15} /></a>
          <a href="#contact">Contact <Icon size={15} /></a>
        </div>
      </div>
      <div className="intro-portrait">
        <img src={avatar} srcSet={avatar === photo ? `${photoSmall} 240w, ${photo} 480w` : undefined}
          sizes="(max-width: 700px) 120px, 230px" width="240" height="275" fetchpriority="high"
          decoding="async" alt={name} onError={() => setPortraitFailed(true)} />
        <div><strong>{name}</strong><span>{current.role === profile.role ? 'Computer Science Engineering' : current.role || 'Computer Science Engineering'}</span></div>
      </div>
    </section>

    <section className="overview-section" id="featured" aria-labelledby="work-title">
      <div className="overview-heading"><h2 id="work-title">Featured projects</h2><Link className="text-link" to="/projects">All projects <Icon size={18} /></Link></div>
      <article className="flagship">
        <div className="flagship-main">
          <div className="flagship-copy">
            <div className="work-meta"><span>{flagship.category}</span><span>{flagship.status}</span></div>
            <h3><Link to={`/projects/${flagship.slug}`}>{flagship.title}</Link></h3>
            <p>{flagship.summary}</p>
            <WorkLinks project={flagship} details />
          </div>
          <ProjectPreview project={flagship} />
        </div>
        <Benchmark />
      </article>
      <div className="work-grid featured-grid">{featured.map(project => <WorkCard key={project.slug} project={project} />)}</div>
    </section>

    <section className="overview-section overview-split" id="about" aria-labelledby="about-title">
      <h2 id="about-title">About me</h2>
      <div>
        <p>{current.bio || profile.bio}</p>
        <p>I’m interested in software that makes a task easier to complete or a decision easier to make. I’m looking for opportunities across software engineering, full-stack development, applied AI, and cloud engineering.</p>
        {webUrl(current.socials.leetcode) && <a className="text-link" href={webUrl(current.socials.leetcode)} target="_blank" rel="noopener noreferrer">LeetCode <Icon name="external" size={15} /></a>}
      </div>
    </section>

    <section className="overview-section" aria-labelledby="skills-title">
      <div className="overview-heading"><h2 id="skills-title">Technical skills</h2><Link className="text-link" to="/skills">All skills <Icon size={18} /></Link></div>
      <div className="skill-overview">{highlights.map(group => <div key={group}><h3>{group}</h3><p>{skillGroups[group].join(' · ')}</p></div>)}</div>
    </section>

    <section className="overview-section" aria-labelledby="education-title">
      <div className="overview-heading"><h2 id="education-title">Education</h2><Link className="text-link" to="/education">Education details <Icon size={18} /></Link></div>
      <div className="education-overview"><div><h3>{university.company}</h3><p>{university.role}</p></div><div><strong>{university.endDate}</strong><span>{university.score} {university.scoreLabel}</span></div></div>
    </section>

    <section className="overview-section" aria-labelledby="credentials-title">
      <div className="overview-heading"><h2 id="credentials-title">Certifications and achievements</h2><Link className="text-link" to="/certificates">All credentials <Icon size={18} /></Link></div>
      <ul className="credential-overview">{credentials.filter(item => item.credentialUrl).slice(0, 4).map(item => <li key={item.title}>
        <a href={item.credentialUrl} target="_blank" rel="noopener noreferrer"><span><strong>{item.title}</strong><small>{item.issuer}</small></span><Icon name="external" size={17} /></a>
      </li>)}</ul>
    </section>

    <section className="overview-section contact-overview" id="contact" aria-labelledby="contact-title">
      <div><h2 id="contact-title">Contact and résumé</h2><p>Open to internships and early-career opportunities.{current.location && <> Based in {current.location}.</>}</p><a className="contact-address" href={`mailto:${email}`}>{email} <Icon name="external" size={18} /></a></div>
      <div className="resume-links">
        <a className="text-link" href={resumeLinks[0].url} target="_blank" rel="noopener noreferrer">View PDF <Icon name="external" size={16} /></a>
        {resumeLinks.map(item => <a className="btn" key={item.url} href={item.url} download>{item.label} <Icon name="download" size={18} /></a>)}
        {additionalResume && <a className="text-link" href={additionalResume} target="_blank" rel="noopener noreferrer">Additional résumé <Icon name="external" size={16} /></a>}
      </div>
    </section>
    {isAdmin && <div className="admin-profile">
      {error && <p role="status">{error}</p>}
      <button className="btn" onClick={() => setEditing(true)}>Edit home</button>
    </div>}
    {editing && <Suspense fallback={null}><HomeEditor open={editing} onClose={() => setEditing(false)} initial={current} onSave={save} /></Suspense>}
  </div>;
}
