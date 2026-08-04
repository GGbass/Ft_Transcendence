export interface IFrameData
{
  label: string,
  numberFrames: number,
  type: keyof IAnimationModes,
  prefix: string,
  frameRate?: number,
  repeat?: number
}

export interface IAnimationModes
{
  idle: string,
  walk?: string,
  jump?: string,
  fall?: string,
  attack1?: string,
  attack2?: string,
  hit?: string,
  dead?: string
}

export interface IAnimationState
{
  type: keyof IAnimationModes,
  end: number,
  repeat: boolean
}


export class Animator
{
  scene: Phaser.Scene;
  anims: Phaser.Animations.AnimationState;
  modes: IAnimationModes = {idle: ''};
  modeCurrent: keyof IAnimationModes;

  constructor (scene: Phaser.Scene, anims: Phaser.Animations.AnimationState, label: string)
  {
    this.scene = scene;
    this.anims = anims;
    const metaData = this.scene.cache.json.get(`${label}_data`);
    const frames = metaData.frames as IFrameData[];
    for (const frame of frames)
    {
      this.scene.anims.create({
        key: frame.label,
        frames: this.scene.anims.generateFrameNames(`${label}_atlas`,{
            prefix: frame.prefix,
            suffix: ".png",
            start: 0,
            end: frame.numberFrames - 1
          }),
        frameRate: (frame.frameRate ?? 10),
        repeat: (frame.repeat ?? -1),
      });
      this.modes[frame.type] = frame.label;
    }
    this.playAnim('idle');
  }

  playAnim(type: keyof IAnimationModes, ignoreIfPlaying?: boolean): boolean
  {
    if (this.modes[type])
    {
      this.modeCurrent = type;
      this.anims.play(this.modes[type], ignoreIfPlaying);
      return true;
    }
    return false;
  }
}
