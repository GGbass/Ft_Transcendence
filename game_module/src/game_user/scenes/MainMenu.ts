import { Scene } from 'phaser';
import { GameConstructData, GameMap } from '../../game_common/utility/SharedConfig';
import { PlayerNetwork } from '../player/PlayerNetwork';
import { EPlayerActionTypes, G_AnimActionMap, PlayerConfig } from '@/game_common/gameobjects/Player';
import { ObjectConstructData } from '@/game_common/utility/Constructors';
import { IPlayerParams } from '@/game_common/gameobjects/Player';
import { IAttackProfile } from '@/game_common/gameobjects/PlayerActions';
import { IFrameData } from '@/game_common/animation/Animator';
import { DF_GAME_HEIGHT, DF_GAME_WIDTH, EScenes } from '@/game_common/main/main';
import { UI } from './Preloader';
import { TextBoard } from '../ui/TextBoard';
import { DF_TEXT_PARAMS, TextWindow } from './UIOverlay';
import { MenuGrid } from '../ui/MenuGrid';
import { MenuButton } from '../ui/Button';
import { EPlayerGameStatus, IPlayerGameParams } from '@/game_common/network/Interfaces';
import { IDialogue, IDialogueEnglish, IDictionaries } from '../ui/Dictionary';

const MM_MAX_MSGS = 7;
const MM_MAX_MSG_LENGTH = 50;
const MM_MSG_POS_X = 0.38;
const MM_MSG_POS_Y = 0.23;
const MM_MSGB_SIZE = 0.25;
const MM_HERO_WIDTH = 0.1;
const MM_HERO_POS_X = 0.6;
const MM_EDGE_GAP = 10;
const MM_FINDG_SIZE = 0.3;
const serverURL = "http://localhost:3000";
const username = "Master Kenobi"

interface IMenuOptions
{
  hero: number,
  map: number,
  heroPos: {x: number, y: number},
  mapPos: {x: number, y: number},
  menu: EActiveMenu,
  status: IPlayerGameParams
}

enum EActiveMenu
{
  hero,
  map,
  start,
  reconnect,
  none
}

export class MainMenu extends Scene
{
  config:       GameConstructData;
  network:      PlayerNetwork;
  messages:     TextWindow;
  gridHero:     MenuGrid;
  gridMap:      MenuGrid;
  buttonFind:   MenuButton;
  buttonLeave: MenuButton;
  options:      IMenuOptions;
  dialogue:     IDialogue;
  window: {w: number, h: number, halfW: number, halfH: number};
  connectionAttempts: number;

  constructor ()
  {
    super(EScenes.mainMenu);
    this.window = {w: DF_GAME_WIDTH, h: DF_GAME_HEIGHT, halfW: DF_GAME_WIDTH / 2, halfH: DF_GAME_HEIGHT / 2};
    this.connectionAttempts = 1;
    // get language setting
    const language = "ENGLISH";
    this.dialogue = IDictionaries[language];
    this.options = {hero: -1, map: -1, heroPos: {x: -100, y: -100}, mapPos: {x: -100, y: -100}, menu: EActiveMenu.none, status: {state: EPlayerGameStatus.offline}};
  }

  preload()
  {
    this.config = this.cache.json.get("config");
    this.preloadTextures();
  }

  create ()
  {
    this.parseConfig();
    const background = this.add.image(0, 0, this.config.maps[0].background.label).setOrigin(0,0);
    background.setScale(this.window.w / background.width, this.window.h / background.height);
    this.registry.set("g_config", this.config);
    const offlineMode = new URLSearchParams(window.location.search).get("mode") === "offline";
    if (offlineMode)
    {
      this.scene.start(EScenes.offline);
      return;
    }
    this.placeMessageBoard();
    this.createMenus();
    this.connectToServer();
    this.registry.set("g_network", this.network);
  }

  update(time: number, delta: number): void
  {
    let menu = EActiveMenu.start;
    if (this.options.hero < 0)
      menu = EActiveMenu.hero;
    else if (this.options.map < 0)
      menu = EActiveMenu.map;
    if (this.options.status.state === EPlayerGameStatus.game)
      menu = EActiveMenu.reconnect;
    this.setMenu(menu);
  }

  startGame ()
  {
    this.scene.launch(EScenes.game, this.config.maps[this.options.map]);
    this.scene.bringToTop();
  }

  log(msg: string)
  {
    this.messages?.board.push(msg);
  }

  setMenu(menu: EActiveMenu)
  {
    if (this.options.menu === menu)
      return ;
    this.options.menu = menu;
    this.gridHero.setVisible(false);
    this.gridMap.setVisible(false);
    this.buttonFind.setVisible(false);
    this.buttonLeave.setVisible(false);
    switch(menu)
    {
      case EActiveMenu.hero:
        this.gridHero.setVisible(true);
        break ;
      case EActiveMenu.map:
        this.gridMap.setVisible(true);
        break ;
      case EActiveMenu.start:
        this.buttonFind.setVisible(true);
        break ;
      case EActiveMenu.reconnect:
        this.buttonFind.setVisible(true);
        this.buttonLeave.setVisible(true);
    }
  }

  private createMenus()
  {
    this.gridMap = new MenuGrid(this, UI.compass, this.window.w * MM_HERO_WIDTH,
      {x:3, y: 1}, {x: this.window.halfW, y: this.window.h * MM_HERO_POS_X});
    this.gridMap.setTitles(Array.from(this.config.maps, (map) => map.title), 20);
    this.gridHero = new MenuGrid(this, UI.portrait, this.window.w * MM_HERO_WIDTH,
      {x:6, y: 1}, {x: this.window.halfW, y: this.window.h * MM_HERO_POS_X});
    this.gridHero.setTitles(Array.from(this.config.characters, (hero) => hero.title), 20);
    const anims = this.config.characters.map((hero) => this.anims.get(hero.animModes["idle"].label));
    const offsets: {x: number, y: number}[] = this.config.characters.map((hero) => ({x: hero.hitbox.xOffset, y: hero.hitbox.yOffset}));
    this.gridHero.setSprites(anims, 2, offsets);
    this.gridHero.setCallbackOnClick(this.callbackHeroSelect, this);
    this.gridMap.setCallbackOnClick(this.callbackMapSelect, this);
    this.gridHero.toggle();
    this.gridMap.toggle();
    const heroSize = this.gridHero.getSize();
    const mapSize = this.gridMap.getSize();
    const heroPos = {x: this.window.w - heroSize.x / 2 - MM_EDGE_GAP, y: MM_EDGE_GAP + heroSize.y / 2};
    const mapPos = {x: mapSize.x / 2 + MM_EDGE_GAP, y: MM_EDGE_GAP + mapSize.y / 2};
    this.options.heroPos = heroPos;
    this.options.mapPos = mapPos;
    this.buttonFind = new MenuButton(this, UI.find_game, UI.font, UI.color_aux, this.window.w * MM_FINDG_SIZE);
    this.buttonFind.setPosition(this.window.halfW, this.window.h * MM_HERO_POS_X);
    this.buttonFind.setCallback(this.callbackFindButton, this);
    this.buttonFind.setText(this.dialogue.OFFLINE);
    this.buttonLeave = new MenuButton(this, UI.find_game, UI.font, UI.color_aux, this.window.w * MM_FINDG_SIZE);
    const cancelPos = { x: this.buttonFind.center.x,
                        y: this.buttonFind.center.y + this.buttonFind.image.height + MM_EDGE_GAP};
    this.buttonLeave.setPosition(cancelPos.x, cancelPos.y);
    this.buttonLeave.setText(this.dialogue.LEAVE);
    this.buttonLeave.setCallback(this.callbackLeaveButton, this);
  }

  private callbackHeroSelect(index: number)
  {
    if (this.options.hero === index)
      this.options.hero = -1;
    else
      this.options.hero = index;
    this.gridHero.toggle();
    this.gridHero.stealItem(index, this.options.heroPos);
    this.setMenu(EActiveMenu.none);
  }

  private callbackMapSelect(index: number)
  {
    if (this.options.map === index)
      this.options.map = -1;
    else
      this.options.map = index;
    this.gridMap.toggle();
    this.gridMap.stealItem(index, this.options.mapPos);
    this.setMenu(EActiveMenu.none);
  }

  private callbackFindButton()
  {
    if (this.options.status.state === EPlayerGameStatus.offline)
      return ;
    if (this.options.status.state === EPlayerGameStatus.game
      || this.options.status.state === EPlayerGameStatus.ready)
    {
      this.setStatus(EPlayerGameStatus.queue);
      this.findGame();
      return ;
    }
    if (this.options.status.state === EPlayerGameStatus.queue)
    {
      this.network.sock.emit("leaveMatch");
      this.setStatus(EPlayerGameStatus.ready);
      this.log(this.dialogue.MSG_SEARCH_CANCELLED);
    }
  }

  private callbackLeaveButton()
  {
    this.network.sock.emit("leaveMatch");
    this.setStatus(EPlayerGameStatus.ready);
    this.setMenu(EActiveMenu.start);
    this.log(this.dialogue.MSG_GAME_ABANDONDED);
  }

  private connectToServer()
  {
    this.network = new PlayerNetwork();
    this.network.setCallback("reconnect_attempt", this.callbackConnectionFail, this);
    this.network.setCallback("open", () => {
      this.requestStatus();
      this.log(this.dialogue.MSG_CONNECTION_SUCCESS);
    }, this);
    this.network.setCallback("close", this.callbackConnectionLost, this);
    this.log(this.dialogue.MSG_CONNECTING);
    this.network.connect(serverURL);
  }

  private requestStatus()
  {
    this.network.sock.on("playerStatus", (status) => {
      this.setStatus(status.state);
      this.setSelectedItems(status.map, status.hero);
    });
    this.network.sock.emit("requestStatus");
  }

  private findGame()
  {
    this.network.sock.once("joinStatus", (status: number) => {
        if (status === 0)
        {
          this.log(this.dialogue.MSG_MATCH_FOUND);
          this.log(this.dialogue.MSG_AWAITING_PLAYERS);
          this.setStatus(EPlayerGameStatus.queue);
          this.startGame();
        }
    });
    const gameParams = {map: this.config.maps[this.options.map].label,
                        hero: this.config.characters[this.options.hero].label};
    this.network.sock.emit("joinMatch", gameParams.map, gameParams.hero);
    const gameTitles = {map: this.config.maps[this.options.map].title,
                        hero: this.config.characters[this.options.hero].title};
    this.log(this.dialogue.MSG_SEARCHING_FOR + `:\n${gameTitles.map} - ${gameTitles.hero}`);
  }

  private setStatus(status: EPlayerGameStatus)
  {
    this.options.status.state = status;
    switch(status)
    {
      case EPlayerGameStatus.offline:
        this.buttonFind.setText(this.dialogue.OFFLINE);
        this.setMenusInteractive(true);
        break ;
      case EPlayerGameStatus.game:
        this.buttonFind.setText(this.dialogue.RECONNECT);
        this.setMenusInteractive(false);
        break ;
      case EPlayerGameStatus.queue:
          this.buttonFind.setText(this.dialogue.CANCEL_SEARCH);
          this.setMenusInteractive(false);
        break ;
      case EPlayerGameStatus.ready:
        this.buttonFind.setText(this.dialogue.FIND_GAME);
        this.setMenusInteractive(true);
    }
  }

  private setMenusInteractive(isInteractive: boolean)
  {
    this.gridHero.setInteractive(isInteractive);
    this.gridMap.setInteractive(isInteractive);
  }

  private callbackConnectionFail()
  {
    this.connectionAttempts++;
    this.log(`${this.dialogue.MSG_CONNECTION_ATTMT}: ${this.connectionAttempts}`);
  }

  private callbackConnectionLost()
  {
    this.log(this.dialogue.MSG_CONNECTION_FAILED);
    this.log(this.dialogue.MSG_CONNECTING);
    this.setStatus(EPlayerGameStatus.offline);
    this.network.connect(serverURL);
  }

  private setSelectedItems(mapLabel?: string, heroLabel?: string)
  {
    let heroIndex: number = this.options.hero;
    let mapIndex: number = this.options.map;
    if (heroLabel !== undefined)
      heroIndex = this.config.characters.findIndex((hero) => hero.label === heroLabel);
    if (mapLabel !== undefined)
      mapIndex = this.config.maps.findIndex((map) => map.label === mapLabel);
    this.options.hero = heroIndex;
    this.options.map = mapIndex;
    if (heroIndex > -1)
      this.gridHero.stealItem(heroIndex, this.options.heroPos);
    if (heroIndex > -1)
      this.gridMap.stealItem(mapIndex, this.options.mapPos);
  }

  private placeMessageBoard()
  {
    const image = this.add.image(this.window.halfW, this.window.h * MM_MSG_POS_Y, UI.message_board);
    const scale = this.window.w * MM_MSGB_SIZE / image.width;
    image.setScale(scale);
    image.setSize(image.width * scale, image.height * scale);
    const offset = {x: image.width * MM_MSG_POS_X, y: image.height * MM_MSG_POS_Y};
    const board = new TextBoard(this, image.x - offset.x, image.y - offset.y,
      MM_MAX_MSGS, MM_MAX_MSG_LENGTH, {...DF_TEXT_PARAMS, fontSize: 18, align: 'left'});
    board.push(`${this.dialogue.MSG_WELCOME}, ${username}!`);
    this.messages = {board: board, image: image, x: offset.x, y: offset.y, width: image.width, height: image.height};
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
      if (obj.atlas && !this.cache.atlas.has(obj.atlas.label))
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
      const mapfound = this.cache.json.get(map.tileMap.label);
      map.worldConfig = mapfound;
      map.title = mapfound.title;
    });
    this.config.characters.forEach((player: PlayerConfig) => {
      const playerConfig = this.cache.json.get(player.data.label);
      player.title = playerConfig.title;
      player.hitbox = playerConfig.gameplay.hitbox;
      player.frames = playerConfig.frames;
      player.animModes = {idle:{label: '', numFrames: 0, duration: 0, ticksPerFrame: 1, inverseTPF: 1}};
      const idleFrame = player.frames.find((frame: IFrameData) => frame.type === 'idle');
      if (idleFrame)
      {
        this.anims.create({
          key: idleFrame.label,
          frames: this.anims.generateFrameNames(player.atlas.label, {
            prefix: idleFrame.prefix,
            suffix: ".png",
            start: 0,
            end: idleFrame.numberFrames - 1
          }),
          frameRate: 1,
          repeat: -1
        });
        player.animModes.idle = {
          label: idleFrame.label,
          numFrames: idleFrame.numberFrames,
          duration: idleFrame.duration,
          ticksPerFrame: idleFrame.duration / idleFrame.numberFrames,
          inverseTPF: idleFrame.numberFrames / idleFrame.duration
        };
      }
      player.params = playerConfig.gameplay.params as IPlayerParams;
      player.moves = playerConfig.gameplay.moves as IAttackProfile[];
      player.durations = new Array<number>(EPlayerActionTypes.dead + 1);
      player.frames.forEach((frame: IFrameData) => {
        const action = G_AnimActionMap.get(frame.type) as EPlayerActionTypes;
        player.durations[action] = frame.duration;
        if (action === EPlayerActionTypes.ranged)
          player.durations[EPlayerActionTypes.block] = frame.duration;
      })
    });
    this.config.gameObjects.forEach((obj: ObjectConstructData) => {
      const objConfig = this.cache.json.get(obj.data.label);
      obj.frames = objConfig.frames;
      obj.hitbox = objConfig.hitbox;
      obj.speed = objConfig.speed;
      obj.typePickup = objConfig.typePickup;
      obj.effect = objConfig.effect;
      if (obj.data.label === "platform_1")
        console.log("constructor fo r platform", obj);
    });
  }
}
