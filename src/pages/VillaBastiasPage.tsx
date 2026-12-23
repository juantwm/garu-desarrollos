import { DevelopmentProjectPage } from './DevelopmentProjectPage';
import { villaBastiasEditorial, villaBastiasSections } from '../data/projects/villaBastiasEditorial';
import { parseSourcePlan } from '../features/lot-map/sourcePlan';
import sourcePlan from '../features/lot-map/source-plans/vista-alta-i.json';
import sourceDimensions from '../data/projects/dimensions/vista-alta-i.json';
import { parseParcelDimensionCatalog } from '../features/lot-map/parcelDimensions';

const plan=parseSourcePlan(sourcePlan);
const dimensions=plan?parseParcelDimensionCatalog(sourceDimensions,plan):undefined;
export function VillaBastiasPage(){
  return <DevelopmentProjectPage project={villaBastiasEditorial.project} titleLines={['Villa Bastías']} hero={villaBastiasEditorial.hero} heroCopy={villaBastiasEditorial.heroCopy} overview={villaBastiasSections.overview} location={villaBastiasSections.location} plan={plan} dimensionCatalog={dimensions} inquiryAnchorId="consulta-villa-bastias" headingPrefix="villa-bastias"/>;
}
