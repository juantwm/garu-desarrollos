import { DevelopmentProjectPage } from './DevelopmentProjectPage';
import { elPeralEditorial } from '../data/projects/elPeralEditorial';
import { parseSourcePlan } from '../features/lot-map/sourcePlan';
import sourcePlan from '../features/lot-map/source-plans/vista-alta-el-peral.json';
import sourceDimensions from '../data/projects/dimensions/vista-alta-el-peral.json';
import { parseParcelDimensionCatalog } from '../features/lot-map/parcelDimensions';

const plan=parseSourcePlan(sourcePlan);
const dimensions=plan?parseParcelDimensionCatalog(sourceDimensions,plan):undefined;
export function ElPeralPage(){
  return <DevelopmentProjectPage project={elPeralEditorial.project} titleLines={elPeralEditorial.titleLines} hero={elPeralEditorial.hero} heroCopy={elPeralEditorial.heroCopy} overview={elPeralEditorial.overview} location={elPeralEditorial.location} plan={plan} dimensionCatalog={dimensions} inquiryAnchorId="consulta-el-peral" headingPrefix="el-peral" metaDescription={elPeralEditorial.metaDescription}/>;
}
