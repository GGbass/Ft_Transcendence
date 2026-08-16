import { GameObjectType, GameObjectTypesArray } from "@/game_common/gameobjects/GameObject";
import { PlayerConfig } from "@/game_common/gameobjects/Player";
import { ObjectConstructData } from "@/game_common/utility/Constructors";
import { GameConstructData } from "@/game_common/utility/SharedConfig";
import { IAnimationData, IFrameData, IAnimationModes } from "@/game_common/animation/Animator";

type Sprite = Phaser.GameObjects.Sprite;

export class SpriteFactory
{
  private scene: Phaser.Scene;
  private config: GameConstructData;
  private constructors: Map<number, Map<string, ObjectConstructData>>;
  private spriteMap: Map<number, Sprite>;

  constructor(scene: Phaser.Scene, config: GameConstructData)
  {
    this.scene = scene;
    this.config = config;
    this.createFrames();
    this.spriteMap = new Map<number, Sprite>();
    this.constructors = new Map<number, Map<string, ObjectConstructData>>();
    for (const type of GameObjectTypesArray){
      this.constructors.set(type, new Map<string, ObjectConstructData>());
    }
    this.config.gameObjects.forEach((objectConfig: ObjectConstructData) =>
      this.constructors.get(objectConfig.type)?.set(objectConfig.label, objectConfig));
  }

  insert(id: number, type: GameObjectType, label: string): Phaser.GameObjects.Sprite
  {
    if (type === GameObjectType.player)
    {
      const playerData = this.config.characters.find((player: PlayerConfig) => player.label === label) as PlayerConfig;
      const sprite = this.scene.add.sprite(-100, -100, playerData.image.label);
      sprite.anims.play(playerData.animModes.idle.label);
      return sprite;
    }
    const objData = this.constructors.get(type)?.get(label);
    const sprite = this.scene.add.sprite(-100, -100, objData!.image.label);
    this.spriteMap.set(id, sprite);
    return sprite;
  }

  remove(id: number)
  {
    const sprite = this.spriteMap.get(id);
    if (!sprite)
      return ;
    sprite.destroy();// should go into a pool instead
    this.spriteMap.delete(id);
  }

  getSprite(id: number): Sprite | undefined
  {
    return this.spriteMap.get(id);
  }

  getSpriteMap()
  {
    return this.spriteMap;
  }

  private createFrames()
  {
    this.config.characters.forEach((player: PlayerConfig) => {
      player.animModes = {idle:{label: '', numFrames: 0, duration: 0, ticksPerFrame: 1, inverseTPF: 1}};
      for (const frame of player.frames)
      {
        var animData = this.cutFrames(player.atlas.label, frame);
        player.animModes[frame.type as keyof IAnimationModes] = animData;
      }
    })
    this.config.gameObjects.forEach((objData: ObjectConstructData) => {
      if (objData.atlas && objData.frames)
      {
        objData.animModes = {idle:{label: '', numFrames: 0, duration: 0, ticksPerFrame: 1, inverseTPF: 1}};
        for (const frame of objData.frames as IFrameData[])
        {
          var animData = this.cutFrames(objData.atlas.label, frame);
          objData.animModes[frame.type as keyof IAnimationModes] = animData;
        }
      }
    })
  }

  private cutFrames(label: string, frame: IFrameData): IAnimationData
  {
      this.scene.anims.create({
      key: frame.label,
      frames: this.scene.anims.generateFrameNames(label,{
          prefix: frame.prefix,
          suffix: ".png",
          start: 0,
          end: frame.numberFrames - 1
        }),
      frameRate: 1,
      repeat: -1
    });
    const animData: IAnimationData = {
      label: frame.label,
      numFrames: frame.numberFrames,
      duration: frame.duration,
      ticksPerFrame: frame.duration / frame.numberFrames,
      inverseTPF: frame.numberFrames / frame.duration
    }
    return animData;
  }

}
