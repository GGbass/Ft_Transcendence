import { GameObject, IObjectState } from "@/game_common/gameobjects/GameObject";
import { Body } from "matter-js";

const DF_HP_BAR_WIDTH = 30;
const DF_HP_BAR_HEIGHT = 8;


export class HealthBar
{
  private bar: Phaser.GameObjects.Graphics;
  private parent: Phaser.GameObjects.Sprite;
  private maxHP: number;
  private width: number;
  private halfWidth: number;
  private height: number;
  private gapY: number;
  state: IObjectState;

  constructor(sprite: Phaser.GameObjects.Sprite, gapY: number, target: GameObject)
  {
    this.parent = sprite;
    this.state = target.state;
    this.maxHP = this.state.hp;
    this.width = this.maxHP / 2;
    this.halfWidth = ((target.body as Body).bounds.max.x - (target.body as Body).bounds.min.x - this.width) / 2;
    this.height = DF_HP_BAR_HEIGHT;
    this.gapY = gapY;
    this.bar = sprite.scene.add.graphics();
  }

  update()
  {
    const fill = this.state.hp / this.maxHP;

    this.bar.clear();
    this.bar.fillStyle(0x000000, 0.5);
    this.bar.fillRect(0, 0, this.width, this.height);
    this.bar.fillStyle(0xff0000, 0.7)
    this.bar.fillRect(1, 1, (this.width - 2) * fill, this.height - 2);
    this.bar.setPosition(this.parent.x - this.halfWidth, this.parent.y - this.gapY);
  }

  destroy()
  {
    this.bar.destroy();
  }
}
