import { useState } from 'react';

export default function ProjectPreview({ project }) {
  const [failed, setFailed] = useState(false);
  if (!project.preview) return null;
  return <div className="work-preview">
    {failed ? <p>Preview unavailable</p> : <img
      src={project.preview.endsWith('.jpg') ? `/previews/${project.preview}` : `/previews/${project.preview}-960.webp`}
      srcSet={project.preview.endsWith('.jpg') ? undefined : `/previews/${project.preview}-480.webp 480w, /previews/${project.preview}-960.webp 960w`}
      sizes="(max-width: 700px) calc(100vw - 40px), (max-width: 1100px) 46vw, 550px"
      width="960" height="600" loading="lazy" decoding="async"
      alt={project.previewAlt} onError={() => setFailed(true)}
    />}
  </div>;
}
