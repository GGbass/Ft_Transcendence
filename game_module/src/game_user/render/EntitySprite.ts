import { GameObject } from "@/game_common/gameobjects/GameObject";
import { HealthBar } from "../ui/HealthBar";
import { Body } from "matter-js";
import { Animator } from "@/game_common/animation/Animator";


export class EntitySprite
{
  id: number;
  sprite: Phaser.GameObjects.Sprite;
  parent: GameObject;
  scene: Phaser.Scene;
  body?: Body;
  health?: HealthBar;
  animator?: Animator;
  name?: string; //shoul be another class

  constructor(sprite: Phaser.GameObjects.Sprite, parent: GameObject)
  {
    this.sprite = sprite;
    this.parent = parent;
    this.id = parent.id;
    this.scene = sprite.scene;
    this.body = parent.body;
    this.animator = parent.animator;
  }

  update()
  {
    if (this.body)
      this.sprite.setPosition(this.body.position.x, this.body.position.y);
    if (this.sprite.scaleX !== this.parent.state.facing)
      this.sprite.setScale(this.parent.state.facing, this.sprite.scaleY);
    if (this.health)
      this.health.update();
    if (this.animator)
    {
      const state: {label: string, frame: number} = this.parent.animator.getState();
      const frame = this.scene.anims.get(state.label).getFrameAt(state.frame);
      this.sprite.setFrame(frame.frame);
    }
  }

  destroy()
  {
    this.sprite.destroy();
    this.health?.destroy();
  }
}
