import projectRecords from './projects.json';

export type Project = {
  slug: string;
  title: string;
  category: string;
  status: string;
  summary: string;
  problem: string;
  solution: string;
  features: string[];
  tech: string[];
  limitations: string;
  repoUrl: string;
  liveUrl?: string;
  preview?: string;
  previewAlt?: string;
  evidence?: { label: string; url: string };
};

export const benchmark = {
  source: 'https://github.com/5uhaeb/phishing-url-detector/blob/main/backend/models/evaluation.json',
  urls: 84212,
  domains: 60767,
  metrics: [
    { name: 'Accuracy', baseline: 79.32, retrained: 92.46 },
    { name: 'Precision', baseline: 91.42, retrained: 95.91 },
    { name: 'Recall', baseline: 75.70, retrained: 92.49 },
    { name: 'F1 score', baseline: 82.82, retrained: 94.17 },
  ],
  falsePositiveRate: 7.60,
} as const;

export const projects: Project[] = projectRecords;

export const featuredProjects = ['linkguard', 'taskflow', 'watchparty'].map(slug => projects.find(project => project.slug === slug)!);

export function isCuratedProject(repoUrl: unknown, title: unknown): boolean {
  const repo = typeof repoUrl === 'string' ? repoUrl.trim().replace(/\/$/, '').toLowerCase() : '';
  const name = typeof title === 'string' ? title.trim().toLowerCase() : '';
  return projects.some(project => project.repoUrl.toLowerCase() === repo || project.title.toLowerCase() === name);
}
