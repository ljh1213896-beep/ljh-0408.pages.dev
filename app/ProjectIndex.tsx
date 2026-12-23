import type { Project } from './projectData';

const lighting: Record<string, string> = {
  'salt-lake-habitat': '#77c8b1',
  'tidal-moon-library': '#a2c7f1',
  'myriad-formless': '#ff615c',
  'medieval-pirate': '#f0b769',
  'digital-nomad': '#c8da84',
  'autumn-market': '#fd9871',
  'experiments': '#d7aff4',
};

export function lightFor(project: Project) {
  return lighting[project.slug] || '#ed88b6';
}

export default function ProjectIndex({ projects, current, select }: {
  projects: Project[];
  current: number;
  select: (index: number) => void;
}) {
  return <nav className="project-index" aria-label="作品索引">
    {projects.map((project, i) =>
      <button type="button" key={project.slug} aria-current={current === i ? 'true' : undefined}
        aria-label={'切换至 ' + project.title} title={project.title} onClick={() => select(i)}>
        {project.no}
      </button>
    )}
  </nav>;
}
