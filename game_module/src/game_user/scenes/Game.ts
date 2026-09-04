import { PlayerClient } from '../player/PlayerClient';
import { Scene } from 'phaser';
import { PlayerNetwork } from '../player/PlayerNetwork';
import { PlayerSimulation } from '../gameplay/PlayerSimulation';
import { GameConstructData, GameMap } from '../../game_common/utility/SharedConfig';
import { Snapshot } from '@/game_common/gameplay/Simulation';
import { EPlayerActionTypes, Player } from '@/game_common/gameobjects/Player';
import { GameObject } from '@/game_common/gameobjects/GameObject';
import { SpriteFactory } from '../render/SpriteFactory';
import { EntitySprite } from '../render/EntitySprite';
import { EventBus } from '@/game_common/main/EventBus';




export class GameScene extends Scene
{
  player:     PlayerClient;
  map:        Phaser.Tilemaps.Tilemap;
  network:    PlayerNetwork;
  sim:        PlayerSimulation;
  spriteFactory:    SpriteFactory;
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
    this.spriteFactory = new SpriteFactory(this, this.config);
  }

  create()
  {
    this.sim = new PlayerSimulation(this.mapConfig, this.config, this.events);
    this.constructTilemap(this.mapConfig);
    this.events.once("worldConstructed", () => {
      this.network.sock.once("playerReady", (snap: Snapshot, id: number) => {
        this.sim.importSnapshot(snap);
        this.reconcileSprites();
        const playerSprite = this.spriteFactory.getSprite(id);
        console.log("sprite", playerSprite);
        this.player = new PlayerClient(playerSprite!.sprite);
        this.player.localId = id;
        this.player.player = this.sim.getObjectMap().get(id) as Player;
        this.scene.launch('UIScene', [this.player.player, this.sim]);
        this.network.sock.emit("playerReady");
        this.addListeners();
      })
      this.expectUpdates();
      this.selectHero();
    })
    EventBus.emit('current-scene-ready', this);
  }

	update(time: number, delta: number): void
  {
    if (this.sim.isActive())
    {
      this.sim.reconcile();
      if (this.sim.update())
      {
        const input = this.sim.getInput();
        if (input)
        {
          this.network.sock.emit("input", this.sim.getTick(), input);
          this.sim.addEvent(this.sim.getTick(), {type:"input", input: input});
        }
      }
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
    console.log("selecting hero");
    const heroId = Math.trunc(Math.random() * this.config.characters.length);
    this.network.sock.emit("selectHero", this.config.characters[heroId].label);
  }

  reconcileSprites()
  {
    const gameObjects = this.sim.getObjectMap();
    gameObjects.forEach((obj:GameObject) => {
      let sprite: EntitySprite | undefined = obj.sprite;
      if (!sprite)
      {
        this.spriteFactory.remove(obj.id);
        sprite = this.spriteFactory.insert(obj);
      }
      sprite.update();
    })
    this.spriteFactory.getSpriteMap().forEach((entity: EntitySprite, key: number) => {
      const parent = gameObjects.get(key);
      if (!parent || parent.sprite !== entity)
        this.spriteFactory.remove(key);
    })
  }

  private expectUpdates()
  {
    this.network.sock.once("gameReady", (tick: number) => {
      console.log("game ready received", tick);
      this.sim.setTick(tick);
      this.sim.start();
      this.network.sock.on("snapShot", (snapshot: Snapshot) => this.sim.setLastSnap(snapshot));
      this.events.on('resume', () => this.sim.refreshTimer());
      // this.network.sock.on("gamePause", (tick: number, isPaused: boolean) => {
      //   if (isPaused)
      //     this.sim.pause();
      //   else
      //     this.sim.unpause()});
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
