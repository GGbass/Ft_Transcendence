const FONT_SIZE = 0.20;


export class MenuButton
{
  image: Phaser.GameObjects.Image;
  text: Phaser.GameObjects.BitmapText;
  center: {x: number, y: number};
  private isVisible: boolean;
  callback?: () => void;
  private boundCallback?: () => void;

  constructor (scene: Phaser.Scene, label: string, font: string, fontColor: number, width: number)
  {
    this.image = scene.add.image(0, -1000, label).setInteractive();
    const scale = width / this.image.width;
    this.image.setScale(width / this.image.width);
    this.image.width *= scale;
    this.image.height *= scale;
    this.center = {x: 0, y: -1000};
    this.text = scene.add.bitmapText(0, -1000, font, "aaaaaaaaaa", this.image.height * FONT_SIZE);
    this.text.setTint(fontColor);
    this.isVisible = true;
  }

  setPosition(x: number, y: number)
  {
    this.center = {x: x, y: y};
    this.image.setPosition(x, y);
    this.text.setPosition(x - this.text.width / 2, y - this.text.height / 2);
  }

  setText(text: string)
  {
    const normalized = text.normalize('NFC');
    this.text.setText(normalized);
    this.text.setPosition(this.center.x - this.text.width / 2, this.text.y);
  }

  setVisible(isVisible: boolean)
  {
    if (this.isVisible === isVisible)
      return ;
    this.isVisible = isVisible;
    if (isVisible)
      this.center.y -= 1000;
    else
      this.center.y += 1000;
    this.setPosition(this.center.x, this.center.y);
  }

  setCallback(callback: () => void, context?: any)
  {
    if (this.boundCallback)
      this.image.off("pointerdown", this.boundCallback);
    this.callback = callback;
    this.boundCallback = callback.bind(context);
    this.image.on("pointerdown", this.boundCallback);
  }

  destroy()
  {
    if (this.boundCallback)
      this.image.off("pointerdown", this.boundCallback);
    this.image?.destroy();
    this.text?.destroy();
  }
}
