import { PlayerClient } from '../player/PlayerClient';
import { Scene } from 'phaser';
import { PlayerNetwork } from '../player/PlayerNetwork';
import { PlayerInput } from '../../game_common/network/Interfaces';
import { PlayerSimulation } from '../gameplay/PlayerSimulation';
import { GameConstructData, GameMap } from '../../game_common/utility/SharedConfig';
import { Snapshot } from '@/game_common/gameplay/Simulation';
import { Player } from '@/game_common/gameplay/Player';
import { GameObject } from '@/game_common/gameplay/GameObject';
import { SpriteFactory } from '../gameplay/SpriteFactory';




export class GameScene extends Scene
{
	player:     PlayerClient;
  map:        Phaser.Tilemaps.Tilemap;
  network:    PlayerNetwork;
  sim:        PlayerSimulation;
  factory:    SpriteFactory;
  spriteObj:  Map<Phaser.GameObjects.Sprite, number>;
  private config:     GameConstructData;
  private mapConfig:  GameMap;

  constructor ()
  {
    super('GameScene');
    //some loading screen probably
  }

  init(mapConfig: GameMap)
  {
    this.mapConfig = mapConfig;
    this.network = this.registry.get("g_network");
    this.config = this.registry.get("g_config");
    this.network.setEvents(this.events);
    this.factory = new SpriteFactory(this, this.config);
    this.spriteObj = new Map<Phaser.GameObjects.Sprite, number>();
  }

  create()
  {
    this.sim = new PlayerSimulation(this.mapConfig, this.config, this.events);
    this.constructTilemap(this.mapConfig);
    this.player = new PlayerClient(this);
    this.events.once("worldConstructed", () => {
      this.network.sock.once("playerReady", (snap: Snapshot, id: number) => {
        this.sim.importSnapshot(0, snap);
        this.player.localId = id;
        this.player.player = this.sim.getObjectMap().get(id) as Player;
        this.network.sock.emit("playerReady");
        this.addListeners();
      })
      this.expectUpdates();
      this.selectHero();
    })
  }

	update(time: number, delta: number): void
  {
    if (this.sim.isActive())
    {
      this.sim.reconcile();
      const currentInput = this.sim.getInputCurrent();
      if (currentInput)
        this.sim.applyInput(currentInput);
      this.sim.update();
      this.reconcileSprites();
    }
  }

  changeScene ()
  {
    this.scene.start('GameOver');
  }

  selectHero()
  {
    //should be a selection menu in UI
    this.network.sock.emit("selectHero", "wizard");
  }

  reconcileSprites()
  {
    const gameObjects = this.sim.getObjectMap();
    gameObjects.forEach((obj:GameObject) => {
      let sprite = obj.sprite;
      if (!sprite)
        sprite = this.addSprite(obj);
      this.updateSprite(obj);
    })
    const objectMap = this.sim.getObjectMap();
    this.factory.getSpriteMap().forEach((sprite: Phaser.GameObjects.Sprite, key: number) => {
      if (!objectMap.has(key))
        this.removeSprite(sprite);
    })
  }

  updateSprite(obj: GameObject)
  {
    const sprite = obj.sprite as Phaser.GameObjects.Sprite;
    if (!sprite)
      return ;
    if (obj.body)
      sprite.setPosition(obj.body.position.x, obj.body.position.y);
    //animations here too
  }

  private expectUpdates()
  {
    this.network.sock.once("gameReady", (tick: number) => {
      this.sim.setTick(tick);
      this.sim.start();
      this.network.sock.on("snapShot", (tick: number, snapshot: Snapshot) => this.sim.setLastSnap(tick, snapshot));
      this.network.sock.on("gamePause", (tick: number, isPaused: boolean) => {
        if (isPaused)
          this.sim.pause();
        else
          this.sim.unpause()});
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
    this.events.on("move", (dir: number) => this.executeInput({id: this.player.localId, x: dir}));
    this.events.on("jump", () => this.executeInput({id: this.player.localId, jump: true}));
    this.events.on("attack", (type: number) => this.executeInput({id: this.player.localId, action: type}));
  }

  private executeInput(input: PlayerInput)
  {
    const tick = this.sim.getTick();
    this.sim.saveInput(tick, input);
    this.sim.applyInput(input);
    this.network.sock.emit("input", tick, input);
  }

  private addSprite(obj: GameObject): Phaser.GameObjects.Sprite
  {
    const sprite = this.factory.insert(obj.id, obj.type, obj.label);
    this.spriteObj.set(sprite, obj.id);
    obj.sprite = sprite;
    return sprite;
  }

  private removeSprite(sprite: Phaser.GameObjects.Sprite)
  {
    this.spriteObj.delete(sprite);
    const objId = this.spriteObj.get(sprite);
    if (objId !== undefined)
      this.factory.remove(objId);
  }
}
