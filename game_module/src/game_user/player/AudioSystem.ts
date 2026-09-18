const tempSettings: Phaser.Types.Sound.SoundConfig = {
        source: {
            x: 0,
            y: 0,
            refDistance: 200,
            rolloffFactor: 1
        }
    }

export interface ISoundProfile
{
  hit: string,
  attack?: string,
  special?: string,
  secondary?: string,
  dash?: string
}

export class AudioSystem
{
  soundModes:   ISoundProfile;
  sounds:       Map<keyof ISoundProfile, Phaser.Sound.WebAudioSound>;
  soundCurrent: Phaser.Sound.WebAudioSound | undefined;
  scene:        Phaser.Scene;


  constructor(scene: Phaser.Scene, profile: ISoundProfile)
  {
    this.scene = scene;
    this.soundModes = profile;
    this.sounds = new Map<keyof ISoundProfile, Phaser.Sound.WebAudioSound>();
    for (const [key, value] of Object.entries(this.soundModes))
    {
      const sound = this.scene.sound.add(value, tempSettings) as Phaser.Sound.WebAudioSound;
      this.sounds.set(key as keyof ISoundProfile, sound);
    }
    console.log("after construction", this.sounds, profile);
  }

  play(soundKey: keyof ISoundProfile)
  {
    if (!this.soundModes[soundKey])
      return ;
    if (this.soundCurrent)
      this.soundCurrent.stop();
    this.soundCurrent = this.sounds.get(soundKey);
    if (!this.soundCurrent)
      return ;
    this.soundCurrent.once("complete", () => this.soundCurrent = undefined);
    console.log("playing sound", this.soundCurrent);
    this.soundCurrent.play();
  }

  update(x: number, y: number)
  {
    if (!this.soundCurrent)
      return ;
    this.soundCurrent.x = x;
    this.soundCurrent.y = y;
  }

  destroy()
  {
    this.sounds.forEach((sound) => sound.destroy());
  }

}
