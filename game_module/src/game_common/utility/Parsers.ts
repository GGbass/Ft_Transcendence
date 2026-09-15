import { IAnimationModes, IFrameData } from "../animation/Animator";
import { EPlayerActionTypes, G_AnimActionMap, PlayerConfig } from "../gameobjects/Player";
import { ObjectConstructData } from "./Constructors";
import { GameMap } from "./SharedConfig";


export function parseMap(map: GameMap, readConfig: any)
{
  map.worldConfig = readConfig;
  map.title = readConfig.title;
}

export function parseCharacter(config: PlayerConfig, readConfig: any)
{
  Object.assign(config, readConfig);
  config.animModes = {idle:{label: '', numFrames: 0, duration: 0, ticksPerFrame: 1, inverseTPF: 1}};
  config.durations = new Array<number>(EPlayerActionTypes.dead + 1);
  config.frames.forEach((frame: IFrameData) =>
  {
    createAnimData(config.animModes, frame);
    const action = G_AnimActionMap.get(frame.type) as number;
    if (action !== undefined)
      config.durations[action as number] = frame.duration;
    if (action === EPlayerActionTypes.ranged)
      config.durations[EPlayerActionTypes.block] = frame.duration;
  });
}

export function parseGameObject(config: ObjectConstructData, readConfig: any)
{
  Object.assign(config, readConfig);
  if (config.frames)
  {
    config.animModes = {idle:{label: '', numFrames: 0, duration: 0, ticksPerFrame: 1, inverseTPF: 1}};
    config.frames.forEach((frame: IFrameData) => createAnimData(config.animModes, frame));
  }
}

export function createAnimData(animModes: IAnimationModes, frame: IFrameData)
{
  animModes[frame.type] = {
    label: frame.label,
    numFrames: frame.numberFrames,
    duration: frame.duration,
    ticksPerFrame: frame.duration / frame.numberFrames,
    inverseTPF: frame.numberFrames / frame.duration
  }
}

export function cutFrames(scene: Phaser.Scene, labelAtlas: string, frame: IFrameData)
{
  scene.anims.create({
    key: frame.label,
    frames: scene.anims.generateFrameNames(labelAtlas,
      {
        prefix: frame.prefix,
        suffix: ".png",
        start: 0,
        end: frame.numberFrames - 1
      }),
    frameRate: frame.duration / frame.numberFrames,
    repeat: -1
  });
}
