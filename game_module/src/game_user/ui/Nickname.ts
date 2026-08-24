
const DF_MAX_NICK_LENGTH = 16


export class NickNameBar
{
  private bar: Phaser.GameObjects.Text;
  private parent: Phaser.GameObjects.Sprite;
  private gapY: number;

  constructor(sprite: Phaser.GameObjects.Sprite, gapY: number, name: string)
  {
    this.parent = sprite;
    this.gapY = gapY;
    this.bar = sprite.scene.add.text(0, 0, name, {
      fontFamily: 'Arial',
      fontSize: '12px',
      color: '#fffdfd',
      stroke: '#030303',
      strokeThickness: 0,
      align: 'center'
    }).setOrigin(0.5);
  }

  update()
  {
    this.bar.setPosition(this.parent.x, this.parent.y - this.gapY); //needs to be limited in length
  }
}
