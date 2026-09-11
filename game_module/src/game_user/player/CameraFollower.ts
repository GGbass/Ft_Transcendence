import { DF_GAME_HEIGHT, DF_GAME_WIDTH } from "@/game_common/main/main";


export class CameraController
{
  sprite: Phaser.GameObjects.Sprite;
  camera: Phaser.Cameras.Scene2D.Camera;

  constructor (sprite: Phaser.GameObjects.Sprite)
  {
    const config = {size: {height: 1600,width: 900}, deadzone: {height: 0, width: 120 }, lerp: 0.7};
    this.sprite = sprite;
    this.camera = sprite.scene.cameras.main.startFollow(sprite, true, config.lerp);
    // this.camera.setBounds(0, 0, DF_GAME_WIDTH, DF_GAME_HEIGHT);
    this.camera.setZoom(1.5);
    this.camera.setDeadzone(config.deadzone.width, config.deadzone.height);
  }
}
