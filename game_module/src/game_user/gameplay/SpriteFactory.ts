import { GameObject, GameObjectType, GameObjectTypesArray } from "@/game_common/gameplay/GameObject";
import { PlayerConfig } from "@/game_common/gameplay/Player";
import { ObjectConstructData } from "@/game_common/utility/Constructors";
import { GameConstructData } from "@/game_server/network/MatchManager";
import { useInsertionEffect } from "react";
import { IAnimationModes } from "../player/Animator";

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
      sprite.anims.play(playerData.animModes.idle);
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
      player.animModes = {idle:''};
      for (const frame of player.frames)
      {
        this.cutFrames(player.atlas.label, frame);
        player.animModes[frame.type as keyof IAnimationModes] = frame.label;
      }
    })
    this.config.gameObjects.forEach((objData: ObjectConstructData) => {
      if (objData.atlas && objData.frames)
      {
        for (const frame of objData.frames)
        {
          this.cutFrames(objData.atlas.label, frame);
          objData.animModes[frame.type as keyof IAnimationModes] = frame.label;
        }
      }
    })
  }

  private cutFrames(label: string, frame: any)
  {
    this.scene.anims.create({
      key: frame.label,
      frames: this.scene.anims.generateFrameNames(label,{
          prefix: frame.prefix,
          suffix: ".png",
          start: 0,
          end: frame.numberFrames - 1
        }),
      frameRate: (frame.frameRate ?? 10),
      repeat: (frame.repeat ?? -1)
    });
  }

}
