import { IPlayerParams, IPlayerState, Player } from "@/game_common/gameobjects/Player";
import { DF_GAME_HEIGHT, DF_GAME_WIDTH } from "@/game_common/main/main";
import { IsZero } from "@/game_common/utility/Maths";
import * as Phaser from 'phaser';
import { PlayerNetwork } from "../player/PlayerNetwork";

const DF_BAR_WIDTH = 0.2;
const DF_BAR_HEIGHT = 0.015;
const DF_BAR_IMAGE_SHARE = 0.9;
const DF_TEXT_WIDTH = 0.32;
const DF_HUD_HEIHGT = 0.15;
const DF_BORDER_GAP = 20;
const DF_COLOR_HEALTH = 0xff0000;
const DF_COLOR_ENDURANCE = 0x00ff00;


interface UIElementPos
{
  x: number,
  y: number,
  width: number,
  height: number
}

interface Bar extends UIElementPos
{
  bar: Phaser.GameObjects.Graphics,
  overlay: Phaser.GameObjects.Image,
  fill: number
}

interface TextWindow extends UIElementPos
{
  overlay: Phaser.GameObjects.Image,
  text: Phaser.GameObjects.BitmapText
}

interface Portrait extends UIElementPos
{
  overlay: Phaser.GameObjects.Image,
  face: Phaser.GameObjects.Image
}


export class UIScene extends Phaser.Scene
{
  network: PlayerNetwork;
  player: Player;
  state: IPlayerState;
  params: IPlayerParams;
  HUD: UIElementPos;
  portrait: Portrait;
  health: Bar;
  endurance: Bar;
  messages: TextWindow;

  constructor()
  {
    super('UIScene');
  }

  init(player: Player)
  {
    this.player = player;
    this.state = player.state;
    this.params = player.params;
    this.network = this.registry.get("g_network");
    this.scene.bringToTop();
  }

  preload()
  {
    this.load.image('box_bar', "assets/ui/line-bar-transparent.png");
    this.load.image('box_message', "assets/ui/dialogue-box-transparent.png");
    this.load.image('box_portrait', "assets/ui/rounded-bar-transparent.png");
    this.load.bitmapFont('font_dungeon', "assets/ui/DungeonBitMapXML.png", "assets/ui/DungeonBitMapXML.xml")
  }

  create()
  {
    const barWidth = DF_BAR_WIDTH * DF_GAME_WIDTH;
    const barHeight = DF_BAR_HEIGHT * DF_GAME_HEIGHT;
    const hudHeight = DF_HUD_HEIHGT * DF_GAME_HEIGHT;
    const textWidth = DF_TEXT_WIDTH * DF_GAME_WIDTH;
    const textHeight = hudHeight - 2 * DF_BORDER_GAP;
    const bottomHeight = DF_GAME_HEIGHT - DF_BORDER_GAP;
    const barElement: UIElementPos = {x: DF_GAME_WIDTH / 2, y: bottomHeight - barHeight, width: barWidth, height: barHeight};
    const textElement: UIElementPos = {x: DF_GAME_WIDTH - textWidth / 2 - DF_BORDER_GAP, y: bottomHeight - textHeight / 2, width: textWidth, height: textHeight};
    this.placeHUD();
    this.placeBars(barElement);
    this.placeMessage(textElement);
    this.placePortrait();
    this.network.sock.on("announce", (message: string) => {
      console.log("message received");
      this.messages.text.setText(message)
    });
    console.log("UI constructed");
  }

  update()
  {
    const fill = this.state.hp / this.params.maxHP;
    if (!IsZero(this.health.fill - fill))
      this.fillBar(this.health.bar, this.health, DF_COLOR_HEALTH, fill);
  }

  private placeImage(params: UIElementPos, label: string): Phaser.GameObjects.Image
  {
    const image = this.add.image(params.x, params.y, label);
    const scale = params.width / image.width;
    image.setScale(scale);
    image.setSize(scale * image.width, scale * image.width);
    return image;
  }

  private placeMessage(pos: UIElementPos)
  {
    const image = this.placeImage(pos, 'box_message');
    console.log("message pos", pos);
    const textPosX = pos.x - (pos.width * 0.8) / 2;
    const textPosY = pos.y - (pos.height * 0.7) / 2;
    const text = this.add.bitmapText(textPosX , textPosY, "font_dungeon", "", 24, 1);
    this.messages = {text: text, overlay: image, ...pos};
  }

  private placePortrait()
  {
    const height = DF_GAME_HEIGHT * DF_HUD_HEIHGT - 2 * DF_BORDER_GAP;
    const width = height;
    const posX = (DF_GAME_WIDTH - width - this.health.width) / 2 - DF_BORDER_GAP;
    const posY = DF_GAME_HEIGHT - height / 2;
    const pos = {x: posX, y: posY, width: width, height: height};
    const faceImage = this.anims.get(this.player.config.animModes["idle"].label).getFrameAt(0);
    const face = this.add.image(pos.x, pos.y, faceImage.textureKey, faceImage.textureFrame);
    face.setScale(width / face.width * 5);
    face.setPosition(face.x, face.y - face.height / 2);
    console.log("face", face);
    const overlay = this.placeImage(pos, 'box_portrait');
    this.portrait = {face: face, overlay: overlay, ...pos};
  }

  private placeHUD()
  {
    const hud = this.add.graphics();
    const hudPosY = DF_GAME_HEIGHT * (1 - DF_HUD_HEIHGT);
    hud.fillStyle(0x653982, 1)
    hud.fillRect(0, 0, DF_GAME_WIDTH, DF_GAME_HEIGHT * DF_HUD_HEIHGT);
    hud.setPosition(0, hudPosY);
  }
  private placeBars(pos: UIElementPos)
  {
    const posHP:UIElementPos = {...pos, y: pos.y - 2 * pos.height};
    const bar_endurance = this.add.graphics();
    const bar_hp = this.add.graphics();
    const overlay_hp = this.placeImage(posHP, "box_bar");
    const overlay_endurance = this.placeImage(pos, "box_bar");
    pos.width *= DF_BAR_IMAGE_SHARE;
    posHP.width *= DF_BAR_IMAGE_SHARE;
    this.fillBar(bar_hp, posHP, DF_COLOR_HEALTH, 1);
    bar_hp.setPosition(posHP.x - posHP.width / 2, posHP.y - (1 - DF_BAR_IMAGE_SHARE) * posHP.height);
    this.fillBar(bar_endurance, pos, DF_COLOR_ENDURANCE, 1);
    bar_endurance.setPosition(pos.x - pos.width / 2, pos.y - (1 - DF_BAR_IMAGE_SHARE) * pos.height);
    this.endurance = {bar: bar_endurance, overlay: overlay_endurance, fill: 1, ...pos};
    this.health = {bar: bar_hp, overlay: overlay_hp, fill: 1, ...pos};
  }

  private fillBar(bar: Phaser.GameObjects.Graphics, pos: UIElementPos, color: number, fill: number)
  {
    bar.clear();
    bar.fillStyle(0x000000, 1);
    bar.fillRect(0, 0, pos.width, pos.height);
    bar.fillStyle(color, 1)
    bar.fillRect(1, 1, Math.trunc((pos.width - 2) * fill), pos.height - 2);
  }
}
