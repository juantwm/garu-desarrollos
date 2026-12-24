import type { ProjectSlug, ProjectSummary } from '../../types/project';

export const VISTA_ALTA_I: ProjectSummary = {
  id: 'vista-alta-i',
  name: 'Vista Alta Villa Bastías',
  location: 'Villa Bastías, Tupungato, Mendoza',
  summary:
    'Un loteo residencial planificado en Villa Bastías con entorno tranquilo, trazado ordenado y parcelas orientadas al paisaje del Valle de Uco.',
};

export const VISTA_ALTA_EL_PERAL: ProjectSummary = {
  id: 'vista-alta-el-peral',
  name: 'Vista Alta El Peral',
  location: 'El Peral, Tupungato, Mendoza',
  summary:
    'Un desarrollo pensado para quienes buscan paisaje abierto, serenidad y proyección residencial en una de las zonas más valoradas de Tupungato.',
};

export const PROJECTS_LIST: ReadonlyArray<ProjectSummary> = [
  VISTA_ALTA_I,
  VISTA_ALTA_EL_PERAL,
];

export const PROJECTS_BY_SLUG: Readonly<Record<ProjectSlug, ProjectSummary>> = {
  'vista-alta-i': VISTA_ALTA_I,
  'vista-alta-el-peral': VISTA_ALTA_EL_PERAL,
};

export function getProjectBySlug(slug: ProjectSlug): ProjectSummary {
  return PROJECTS_BY_SLUG[slug];
}
