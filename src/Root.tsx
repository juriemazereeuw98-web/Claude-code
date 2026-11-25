import { Composition } from 'remotion';
import { Shot01 } from './shots/Shot01';
import { Shot04 } from './shots/Shot04';
import { Shot08 } from './shots/Shot08';
import { Shot11 } from './shots/Shot11';
const V = { fps: 30, width: 1080, height: 1920 };
export const Root = () => (<>
  <Composition id="Shot01" component={Shot01} durationInFrames={105} {...V} />
  <Composition id="Shot04" component={Shot04} durationInFrames={120} {...V} />
  <Composition id="Shot08" component={Shot08} durationInFrames={165} {...V} />
  <Composition id="Shot11" component={Shot11} durationInFrames={180} {...V} />
</>);
