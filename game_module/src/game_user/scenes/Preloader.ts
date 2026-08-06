import { Scene } from 'phaser';
import { EventBus } from '@/game_common/main/EventBus';

export class Preloader extends Scene {


  constructor() {
    super('Preloader');
  }

  init() {
    //  A simple progress bar. This is the outline of the bar.
    this.add.rectangle(512, 384, 468, 32).setStrokeStyle(1, 0xffffff);

    //  This is the progress bar itself. It will increase in size from the left based on the % of progress.
    const bar = this.add.rectangle(512 - 230, 384, 4, 28, 0xffffff);

    //  Use the 'progress' event emitted by the LoaderPlugin to update the loading bar
    this.load.on('progress', (progress: number) => {
      bar.width = 4 + (460 * progress);
    });
  }

  preload() {
    //  Load the config first, then queue the rest once config is available.
    this.load.json('keymap', '/config/keymap.json');
    this.load.json('config', '/config/config.json');
  }

  create() {
    //  When all the assets have loaded, it's often worth creating global objects here that the rest of the game can use.
    //  For example, you can define global animations here, so we can use them in other scenes.
    this.scene.start('MainMenu');
    EventBus.emit('current-scene-ready');
  }
}
