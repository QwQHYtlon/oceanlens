import { ArrowRight } from 'lucide-react';
import Button from '../Button/Button';
import SectionTitle from '../SectionTitle/SectionTitle';
import SpeciesCard from '../SpeciesCard/SpeciesCard';
import { speciesData } from '../../data/speciesData';
import { getSpecies3DModel } from '../../data/species3D';

const FEATURED_SPECIES_IDS = [
  'whale-shark',
  'manta-ray',
  'orca',
  'turtle',
  'jellyfish',
  'coral',
];

const featuredSpecies = FEATURED_SPECIES_IDS.map((id) =>
  speciesData.find((species) => species.id === id),
).filter(Boolean);
const modeledCount = speciesData.filter((species) => getSpecies3DModel(species.id)).length;

const FeaturedSpecies = () => {
  return (
    <section className="home-species" id="species" aria-label="精選海洋生物">
      <div className="container">
        <div className="home-section-head">
          <SectionTitle
            eyebrow="Featured species"
            title="精選海洋生物"
            subtitle={`從 ${speciesData.length} 種海洋生物中挑選 ${featuredSpecies.length} 種不同的生命形態。點進任一物種，就能旋轉、縮放並近距離觀察牠。`}
            align="left"
          />
          <Button to="/species" variant="secondary" size="medium" className="home-section-head__action">
            查看全部 {speciesData.length} 種
            <ArrowRight size={16} aria-hidden="true" />
          </Button>
        </div>

        <div className="home-species__grid">
          {featuredSpecies.map((species) => (
            <SpeciesCard key={species.id} species={species} />
          ))}
        </div>

        <p className="home-species__note">
          OceanLens 圖鑑收錄 {speciesData.length} 種海洋生物，其中 {modeledCount} 種備有可旋轉的 3D 模型。
        </p>
      </div>
    </section>
  );
};

export default FeaturedSpecies;
