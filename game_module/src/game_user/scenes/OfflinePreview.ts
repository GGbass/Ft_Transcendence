import { Scene } from 'phaser';
import { GameConstructData, GameMap } from '../../game_common/utility/SharedConfig';
import { PlayerClient } from '../player/PlayerClient';
import { PlayerSimulation } from '../gameplay/PlayerSimulation';
import { SpriteFactory } from '../render/SpriteFactory';
import { GameObject } from '@/game_common/gameobjects/GameObject';
import { EntitySprite } from '../render/EntitySprite';
import { EPlayerActionTypes, Player } from '@/game_common/gameobjects/Player';
import { EventBus } from '@/game_common/main/EventBus';
import { EScenes } from '@/game_common/main/main';

export class OfflinePreview extends Scene
{
  player:     PlayerClient;
  map:        Phaser.Tilemaps.Tilemap;
  sim:        PlayerSimulation;
  spriteFactory:    SpriteFactory;
  private config:     GameConstructData;
  private mapConfig:  GameMap;

  constructor()
  {
    super(EScenes.offline);
  }

  init(mapConfig: GameMap)
  {
    this.config = this.registry.get("g_config");
    this.mapConfig = this.config.maps[0];
    this.spriteFactory = new SpriteFactory(this, this.config);
  }


  create()
  {
    this.sim = new PlayerSimulation(this.mapConfig, this.config, this.events);
    this.constructTilemap(this.mapConfig);
    this.events.once("worldConstructed", () => {
      const id = this.sim.offlineAddPlayer("water_priestess")!.id;
      this.reconcileSprites();
      const playerSprite = this.spriteFactory.getSprite(id);
      console.log("sprite", playerSprite);
      this.player = new PlayerClient(playerSprite!.sprite);
      this.player.localId = id;
      this.player.player = this.sim.getObjectMap().get(id) as Player;
      this.scene.launch('UIScene', [this.player.player, this.sim]);
      this.addListeners();
      this.sim.spawnPlayer(id, true);
      this.sim.start();
    })
    EventBus.emit('current-scene-ready', this);
  }


  update(time: number, delta: number): void
  {
    if (this.sim.isActive())
    {
      if (this.sim.update())
      {
        const input = this.sim.getInput();
        if (input)
          this.sim.addEvent(this.sim.getTick(), {type:"input", input: input});
      }
      this.reconcileSprites();
    }
  }

  reconcileSprites()
  {
    const gameObjects = this.sim.getObjectMap();
    gameObjects.forEach((obj:GameObject) => {
      let sprite: EntitySprite | undefined = obj.sprite;
      if (!sprite)
        sprite = this.spriteFactory.insert(obj);
      sprite.update();
    })
    const objectMap = this.sim.getObjectMap();
    this.spriteFactory.getSpriteMap().forEach((entity: EntitySprite, key: number) => {
      const current = objectMap.get(key);
      if (!current || current.sprite !== entity)
        this.spriteFactory.remove(key);
    })
  }

  private constructTilemap(mapConfig: GameMap)
  {
    const back = this.add.image(0, 0, mapConfig.background.label).setOrigin(0,0);
    back.setScale(this.game.canvas.width / back.width, this.game.canvas.height / back.height);
    this.map = this.make.tilemap({key: mapConfig.tileMap.label});
    const tileset = this.map.addTilesetImage('tileset', mapConfig.tileSet.label);
    this.map.createLayer('ground', tileset as Phaser.Tilemaps.Tileset);
  }

  private addListeners()
  {
    this.events.on("move", (dir: number) => this.sim.addInput({id: this.player.localId, x: dir}));
    this.events.on("jump", () => this.sim.addInput({id: this.player.localId, jump: true}));
    this.events.on("action", (type: EPlayerActionTypes) => this.sim.addInput({id: this.player.localId, action: type}));
  }
}
