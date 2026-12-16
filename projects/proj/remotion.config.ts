import { Config } from "@remotion/cli/config";

Config.setRspack(true);
Config.setVideoImageFormat("jpeg");
Config.setOverwriteOutput(true);
Config.setChromiumOpenGlRenderer("angle");
// Use a Chrome that is already installed when one is given (machines that cannot download Remotion's own):
// BLOCKY_BROWSER=/path/to/chrome-headless-shell
if (process.env.BLOCKY_BROWSER) Config.setBrowserExecutable(process.env.BLOCKY_BROWSER);
