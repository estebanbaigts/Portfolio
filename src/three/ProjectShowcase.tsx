import { AutomataGears } from './objects/AutomataGears';
import { ExpertiseStrata } from './objects/ExpertiseStrata';
import { FloatingObjects } from './objects/FloatingObjects';
import { GalleryRing } from './objects/GalleryRing';
import { OceanWindow } from './objects/OceanWindow';
import { LuxmeterLens } from './objects/LuxmeterLens';
import { PoterneGate } from './objects/PoterneGate';
import { Scene } from './objects/Scene';
import { SummitIsland } from './objects/SummitIsland';
import { VoidBlob } from './objects/VoidBlob';
import { YumiCompanion } from './objects/YumiCompanion';

/**
 * Every world after the name, each at its place along the journey (see
 * config/world.ts). Each is built when the camera approaches and hidden once
 * it is behind.
 */
export function ProjectShowcase() {
  return (
    <>
      <Scene place="about">
        <FloatingObjects />
      </Scene>
      <Scene place="summit">
        <SummitIsland />
      </Scene>
      <Scene place="automata">
        <AutomataGears />
      </Scene>
      <Scene place="void">
        <VoidBlob />
      </Scene>
      <Scene place="ocean">
        <OceanWindow />
      </Scene>
      <Scene place="yumi">
        <YumiCompanion />
      </Scene>
      <Scene place="luxmeter">
        <LuxmeterLens />
      </Scene>
      <Scene place="poterne">
        <PoterneGate />
      </Scene>
      <Scene place="gallery">
        <GalleryRing />
      </Scene>
      <Scene place="expertise">
        <ExpertiseStrata />
      </Scene>
    </>
  );
}
