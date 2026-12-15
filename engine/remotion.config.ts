// Canonical social master settings — knowledge/4-implementation/remotion-render-social.md
import {Config} from '@remotion/cli/config';

Config.setVideoImageFormat('png');
Config.setCodec('h264');
Config.setCrf(14);
Config.setPixelFormat('yuv420p');
Config.setColorSpace('bt709');
Config.setX264Preset('slow');
Config.setChromiumOpenGlRenderer('angle');
