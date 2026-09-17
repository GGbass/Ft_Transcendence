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
import { DF_GAME_WIDTH, EScenes } from '@/game_common/main/main';


export class GameScene extends Scene
{
  player:             PlayerClient;
  network:            PlayerNetwork;
  sim:                PlayerSimulation;
  spriteFactory:      SpriteFactory;
  nickList:           Map<number, string>;
  scores:             Array<[string, number, number]>;
  private back:       Phaser.GameObjects.Image;
  private overlay:    Phaser.GameObjects.Image;
  private config:     GameConstructData;
  private mapConfig:  GameMap;

  constructor ()
  {
    super(EScenes.game);
    //some loading screen probably
  }

  preload()
  {
    this.load.image("lava_bottom", "assets/animation/objects/obstacles/lava_bottom.png");
    this.load.atlas("lava", "assets/animation/objects/obstacles/lava_long.png", "assets/animation/objects/obstacles/lava_long.json");
  }

  init(mapConfig: GameMap)
  {
    this.mapConfig = mapConfig;
    this.network = this.registry.get("g_network");
    this.config = this.registry.get("g_config");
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
        this.player = new PlayerClient(playerSprite!.sprite, this.overlay.getBounds());
        this.player.localId = id;
        this.player.player = this.sim.getObjectMap().get(id) as Player;
        this.addListeners();
        this.scene.launch(EScenes.UI, [this.player.player, this.sim, this]);
        this.expectUpdates();
      })
      this.network.sock.emit("playerReady");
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
    if (this.player)
    {
      const posCamera = this.player.camera.camera.midPoint;
      this.back.setPosition(posCamera.x - this.back.width / 2, posCamera.y - this.back.height / 2);
    }
  }

  destroy()
  {
    this.sim.destroy();
    this.player.destroy();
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
    this.network.sock.once("gameReady", (snap: Snapshot, nickList: [string, number][]) => {
      // console.log("game ready received");
      this.sim.importSnapshot(snap);
      this.reconcileSprites();
      this.nickList = new Map<number, string>(nickList.map(([playerId, localId]) => [localId, playerId]));
      this.setNicknames();
      this.scene.sleep(EScenes.mainMenu);
      this.sim.setTick(snap.tick);
      this.sim.start();
      this.network.sock.on("snapShot", (snapshot: Snapshot) => this.sim.setLastSnap(snapshot));
      this.network.sock.on("scores", (scores) => this.updateScores(scores));
      this.network.sock.on("disconnect", this.returnToMenu);
      this.events.on('resume', () => this.sim.refreshTimer());
    })
  }

  private constructTilemap(mapConfig: GameMap)
  {
    this.back =  this.add.image(0, 0, mapConfig.background.label).setOrigin(0,0);
    const scale = DF_GAME_WIDTH / this.back.width;
    this.back.setScale(scale);
    this.back.setSize(this.back.width * scale, this.back.height * scale);
    const pos = mapConfig.worldConfig.offset as Matter.Vector;
    const overlayScale = mapConfig.worldConfig.scale;
    this.overlay = this.add.image(pos.x * overlayScale, pos.y * overlayScale, this.mapConfig.mapImage.label);
    this.overlay.setScale(overlayScale).setOrigin(0,0);
    this.overlay.setSize(this.overlay.width * overlayScale, this.overlay.height * overlayScale);
    const decorObjects = this.mapConfig.worldConfig.decor;
    decorObjects.forEach((item: any) => this.placeDecorItem(item, this.mapConfig.worldConfig.scale));
  }

  private addListeners()
  {
    this.events.on("move", (dir: number) =>
      this.sim.addInput({id: this.player.localId, x: dir}));
    this.events.on("jump", () => this.sim.addInput({id: this.player.localId, jump: true}));
    this.events.on("action", (type: EPlayerActionTypes) => this.sim.addInput({id: this.player.localId, action: type}));
  }

    private placeDecorItem(item: any, scale: number)
  {
    item.x *= scale;
    item.y *= scale;
    if (item.type === 'anim')
    {
      const sprite = this.add.sprite(item.x, item.y, "");
      this.anims.play(item.label, sprite);
      sprite.setScale(scale);
    }
    if (item.type === "image")
    {
      this.add.image(item.x, item.y, item.label).setScale(scale);
    }
  }

  private setNicknames()
  {
    const maxLength = this.config.server.maxNickLength ?? 8;
    this.nickList.forEach((nick: string, id: number) => {
      if (nick.length > maxLength)
      {
        nick = nick.slice(0, maxLength - 1) + '.';
        this.nickList.set(id, nick);
      }
      const sprite = this.spriteFactory.getSprite(id);
      if (!sprite)
        return ;
      sprite.nick?.setNick(nick);
    })
    const scores = Array.from(this.nickList.values(), (nick: string) => [nick, 0, 0]);
    this.events.emit("scores", scores);
  }

  private updateScores(scores: [number, number, number][])
  {
    const table = scores.map((item: [number, number, number]) => [this.nickList.get(item[0]), item[1], item[2]]);
    this.events.emit("scores", table);
  }

  private returnToMenu()
  {
    this.scene.wake(EScenes.mainMenu).bringToTop();
    this.scene.stop(EScenes.UI);
    this.scene.stop(EScenes.game);
  }
}
