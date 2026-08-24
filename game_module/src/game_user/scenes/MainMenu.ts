import { GameObjects, Scene } from 'phaser';
import { EventBus } from '../../game_common/main/EventBus';
import { GameConstructData, GameMap } from '../../game_common/utility/SharedConfig';
import { PlayerNetwork } from '../player/PlayerNetwork';
import { MatchData } from '@/game_common/network/Interfaces';
import { EPlayerActionTypes, G_ActionAnimMap, G_AnimActionMap, PlayerConfig } from '@/game_common/gameobjects/Player';
import { ObjectConstructData } from '@/game_common/utility/Constructors';
import { IPlayerParams } from '@/game_common/gameobjects/Player';
import { IAttackProfile } from '@/game_common/gameobjects/PlayerActions';
import { IFrameData } from '@/game_common/animation/Animator';

export class MainMenu extends Scene
{
    background: GameObjects.Image;
    title:      GameObjects.Text;
    config:     GameConstructData;
    network:    PlayerNetwork;
    offlineMode: boolean;

    constructor ()
    {
      super('MainMenu');
    }

    preload()
    {
      this.config = this.cache.json.get("config");
      this.preloadTextures();
    }

    create ()
    {
      //some menu thing here, needs to show a list of possible games to join
      //once chosen loads GameScene with its config
      this.background = this.add.image(512, 384, 'background');
      this.title = this.add.text(512, 460, 'Main Menu', {
          fontFamily: 'Arial Black', fontSize: 38, color: '#ffffff',
          stroke: '#000000', strokeThickness: 8,
          align: 'center'
      }).setOrigin(0.5).setDepth(100);
      this.parseConfig();
      this.offlineMode = new URLSearchParams(window.location.search).get("mode") === "offline";
      if (this.offlineMode)
      {
        this.scene.start('OfflinePreview');
        return;
      }
      this.network = new PlayerNetwork(this.events);
      this.setNetwork(); //placeholder starting match with index 0
      this.registry.set("g_config", this.config);
      this.registry.set("g_network", this.network);
      EventBus.emit('current-scene-ready', this);
    }

    changeScene ()
    {
      const mapConfig = this.config.maps[0]; //placeholder for the cave map
      this.scene.start('GameScene', mapConfig);
    }

  private preloadTextures()
  {
    this.config.maps.forEach((map: GameMap) => {
      this.load.tilemapTiledJSON(map.tileMap.label, map.tileMap.fileName);
      this.load.json(map.tileMap.label, map.tileMap.fileName);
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
    this.load.start();
  }

  private parseConfig()
  {
    this.config.maps.forEach((map: GameMap) => {
      map.worldConfig = this.cache.json.get(map.tileMap.label);
    });
    this.config.characters.forEach((player: PlayerConfig) => {
      const playerConfig = this.cache.json.get(player.data.label);
      player.hitbox = playerConfig.gameplay.hitbox;
      player.frames = playerConfig.frames;
      player.params = playerConfig.gameplay.params as IPlayerParams;
      player.moves = playerConfig.gameplay.moves as IAttackProfile[];
      player.durations = new Array<number>(EPlayerActionTypes.dead + 1);
      player.frames.forEach((frame: IFrameData) => {
        const action = G_AnimActionMap.get(frame.type) as EPlayerActionTypes;
        player.durations[action] = frame.duration;
      })
    });
    this.config.gameObjects.forEach((obj: ObjectConstructData) => {
      obj = this.cache.json.get(obj.data.label);
    });
  }

  private setNetwork()
  {
    this.network.sock.emit("requestMatches");
    this.network.sock.once("matchList", (matches: MatchData[]) =>{
      this.network.sock.once("joinStatus", (status: number) => {
          if (status === 0)
          {
            this.network.sock.off("joinStatus");
            this.changeScene();
          }
        });
      this.network.sock.emit("joinMatch", matches[0].id);
    });
  }
}


export class MainMenu extends Scene
{
    background: GameObjects.Image;
    title:      GameObjects.Text;
    config:     GameConstructData;
    network:    PlayerNetwork;
    offlineMode: boolean;

    constructor ()
    {
      super('MainMenu');
    }

    preload()
    {
      this.config = this.cache.json.get("config");
      this.preloadTextures();
    }

    create ()
    {
      //some menu thing here, needs to see a list of possible games to join
      //once chosen loads GameScene with its config
      this.background = this.add.image(512, 384, 'background');
      this.title = this.add.text(512, 460, 'Main Menu', {
          fontFamily: 'Arial Black', fontSize: 38, color: '#ffffff',
          stroke: '#000000', strokeThickness: 8,
          align: 'center'
      }).setOrigin(0.5).setDepth(100);
      this.parseConfig();
      this.registry.set("g_config", this.config);



      this.network = new PlayerNetwork(this.events);
      this.setNetwork(); //placeholder starting match with index 0
      this.registry.set("g_network", this.network);
      EventBus.emit('current-scene-ready', this);
    }

    changeScene ()
    {
      const mapConfig = this.config.maps[0]; //placeholder for the cave map
      this.scene.start('GameScene', mapConfig);
    }

  private preloadTextures()
  {
    this.config.maps.forEach((map: GameMap) => {
      this.load.tilemapTiledJSON(map.tileMap.label, map.tileMap.fileName);
      this.load.json(map.tileMap.label, map.tileMap.fileName);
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
    this.load.start();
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

  private setNetwork()
  {
    this.network.sock.emit("requestMatches");
    this.network.sock.once("matchList", (matches: MatchData[]) =>{
      this.network.sock.once("joinStatus", (status: number) => {
          if (status === 0)
          {
            this.network.sock.off("joinStatus");
            this.changeScene();
          }
        });
      this.network.sock.emit("joinMatch", matches[0].id);
    });
  }
}
