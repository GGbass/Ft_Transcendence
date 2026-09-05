import { GameObject, GameObjectType } from "@/game_common/gameobjects/GameObject";
import { HealthBar } from "../ui/HealthBar";
import Matter, { Body } from "matter-js";
import { Animator } from "@/game_common/animation/Animator";
import { NickNameBar } from "../ui/Nickname";
import { Hitbox } from "@/game_common/utility/Constructors";
import { Player } from "@/game_common/gameobjects/Player";


export const DF_CHAR_SCALE = 2;
const DEBUG_MODE = false;

export class EntitySprite
{
  id: number;
  sprite: Phaser.GameObjects.Sprite;
  parent: GameObject;
  scene: Phaser.Scene;
  offset: Matter.Vector;
  facing: number;
  body?: Body;
  health?: HealthBar;
  animator?: Animator;
  nick?: NickNameBar;
  debugHitbox: Phaser.GameObjects.RenderTexture;
  debugBoxes: Phaser.GameObjects.RenderTexture[];

  constructor(sprite: Phaser.GameObjects.Sprite, parent: GameObject, hitbox: Hitbox)
  {
    this.sprite = sprite;
    this.parent = parent;
    this.id = parent.id;
    this.scene = sprite.scene;
    this.body = parent.body;
    this.animator = parent.animator;
    this.facing = 1;
    this.sprite.setScale(DF_CHAR_SCALE, DF_CHAR_SCALE);
    this.offset = {x:hitbox.xOffset, y: hitbox.yOffset};
    //debug
    if (DEBUG_MODE)
    {
      this.debugHitbox = this.scene.add.renderTexture(0,0, hitbox.width, hitbox.height);
      this.debugHitbox.fill(0xff0000, 0.3); // Fill with red color
      this.debugHitbox.render();
    }
    if (parent.type === GameObjectType.player)
    {
      const attackBodies = parent.controller.attack.bodies;
      if (DEBUG_MODE)
      {
        this.debugBoxes = new Array<Phaser.GameObjects.RenderTexture>();
        this.debugBoxes.push(this.scene.add.renderTexture(0,0, parent.config.moves[0].box.width, parent.config.moves[0].box.height));
        this.debugBoxes[0].fill(0x0000ff, 0.3);
        this.debugBoxes[0].render();
        this.debugBoxes.push(this.scene.add.renderTexture(0,0, parent.config.moves[1].box.width, parent.config.moves[1].box.height));
        this.debugBoxes[1].fill(0x00ff00, 0.3);
        this.debugBoxes[1].render();
      }
    }
  }

  update()
  {
    if (this.body)
    {
      var pos = Matter.Vector.add(this.body.position, this.offset);
      this.sprite.setPosition(pos.x, pos.y);
      //debug
      if (DEBUG_MODE)
        this.debugHitbox.setPosition(this.body.position.x, this.body.position.y);
      if (this.parent.type === GameObjectType.player)
      {
        pos = this.parent.controller.attack.bodies[0].position;
        if (DEBUG_MODE)
          this.debugBoxes[0].setPosition(pos.x, pos.y);
        pos = this.parent.controller.attack.bodies[1].position;
        if (DEBUG_MODE)
          this.debugBoxes[1].setPosition(pos.x, pos.y);
      }
    }
    if (this.facing !== this.parent.state.facing)
    {
      this.facing = this.parent.state.facing;
      this.sprite.setScale(this.facing * DF_CHAR_SCALE, this.sprite.scaleY);
    }
    this.health?.update();
    this.nick?.update();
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
    this.debugHitbox?.destroy();
    this.debugBoxes?.forEach((box) => box.destroy());
    this.nick?.destroy();
    this.health?.destroy();
    this.parent.sprite = undefined;
  }
}
