import { PlayerConfig } from '@/game_common/gameplay/Player';
import { ObjectConstructData } from '@/game_common/utility/Constructors';
import { GameConstructData, GameMap, PUBLIC_FOLDER } from '@/game_server/network/MatchManager';
import { Scene } from 'phaser';
import { PlayerNetwork } from '../player/PlayerNetwork';

export class Preloader extends Scene {

  config: GameConstructData;

  constructor() {
    super('Preloader');
  }

  init() {
    //  We loaded this image in our Boot Scene, so we can display it here
    this.add.image(512, 384, 'background');

    //  A simple progress bar. This is the outline of the bar.
    this.add.rectangle(512, 384, 468, 32).setStrokeStyle(1, 0xffffff);

    //  This is the progress bar itself. It will increase in size from the left based on the % of progress.
    const bar = this.add.rectangle(512 - 230, 384, 4, 28, 0xffffff);

    //  Use the 'progress' event emitted by the LoaderPlugin to update the loading bar
    this.load.on('progress', (progress: number) => {

      //  Update the progress bar (our bar is 464px wide, so 100% = 464px)
      bar.width = 4 + (460 * progress);

    });
  }

  preload() {
    //  Load the assets for the game - Replace with your own assets
    this.load.setPath(PUBLIC_FOLDER);
    this.load.json("config", PUBLIC_FOLDER + "/config/config.json");
    this.load.json('keymap', PUBLIC_FOLDER + "/config/keymap.json");
    this.config = this.cache.json.get("config") as GameConstructData;
    this.preloadTextures();
  }

  create() {
    //  When all the assets have loaded, it's often worth creating global objects here that the rest of the game can use.
    //  For example, you can define global animations here, so we can use them in other scenes.
    //  Move to the MainMenu. You could also swap this for a Scene Transition, such as a camera fade.
    this.parseConfig();
    const network = new PlayerNetwork(this.events);
    this.registry.set("g_config", this.config);
    this.registry.set("g_network", network);
    this.scene.start('MainMenu');
  }

  private preloadTextures()
  {
    this.config.maps.forEach((map: GameMap) => {
      this.load.tilemapTiledJSON(map.tileMap.label, map.tileMap.fileName);
      this.load.image(map.tileSet.label, map.tileSet.fileName);
      this.load.image(map.background.label, map.background.fileName);
    });
    this.events.emit("progress", 0.5);
    this.config.characters.forEach((player: PlayerConfig) => {
      this.load.json(player.data.label, player.data.fileName);
      this.load.atlas(player.atlas.label, player.image.fileName, player.atlas.fileName);
    });
    this.events.emit("progress", 0.7);
    this.config.gameObjects.forEach((obj: ObjectConstructData) =>{
      if (obj.data)
        this.load.json(obj.data.label, obj.data.fileName);
      if (obj.atlas)
        this.load.atlas(obj.atlas.label, obj.image.fileName, obj.atlas.fileName);
      else if (obj.image)
        this.load.image(obj.image.label, obj.image.fileName);
    });
    this.events.emit("progress", 1);
  }

  private parseConfig()
  {
    this.config.maps.forEach((map: GameMap) => {
      map.worldConfig = this.cache.json.get(map.tileMap.label);
    });
    this.config.characters.forEach((player: PlayerConfig) => {
      const playerConfig = this.cache.json.get(player.data.label);
      player.hitbox = playerConfig.gameplay.hitbox;
      player.stats = playerConfig.gameplay.stats;
      player.frames = playerConfig.frames;
    });
    this.config.gameObjects.forEach((obj: ObjectConstructData) => {
      obj = this.cache.json.get(obj.data.label);
    });
  }
}
