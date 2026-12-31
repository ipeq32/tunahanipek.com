import { getTranslations } from 'next-intl/server';

import ProjectCard from '@/components/project/ProjectCard';
import type { Locale } from '@/i18n/request';
import type { ProjectDto } from '@/lib/project-mapper';

import { SectionHeading } from './SectionHeading';

type HomeProjectsProps = { locale: Locale; projects: ProjectDto[] };

/** Telefonda yana kaydırılır; altı kart alt alta sayfayı gereksiz uzatır. */
export async function HomeProjects({ locale, projects }: HomeProjectsProps) {
  if (projects.length === 0) return null;
  const [t, tProject] = await Promise.all([
    getTranslations({ locale, namespace: 'HomePage' }),
    getTranslations({ locale, namespace: 'Pages.Project' }),
  ]);

  return (
    <section className="space-y-5">
      <SectionHeading
        title={t('featuredProjects')}
        link={{ href: '/project', label: t('viewAll') }}
      />
      <ul className="-mx-4 flex snap-x snap-mandatory scroll-px-4 gap-4 overflow-x-auto px-4 pb-3 sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-6 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-3">
        {projects.map((project) => (
          <li
            key={project.id}
            className="w-[80%] shrink-0 snap-start sm:w-auto sm:shrink"
          >
            <ProjectCard
              project={project}
              visitLabel={tProject('visit')}
              technologiesLabel={tProject('technologies')}
              imageSizes="(max-width: 640px) 75vw, (max-width: 1024px) 50vw, 33vw"
            />
          </li>
        ))}
      </ul>
    </section>
  );
}
