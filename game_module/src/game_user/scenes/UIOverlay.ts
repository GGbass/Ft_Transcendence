import { EPlayerActionTypes, IPlayerParams, IPlayerState, Player } from "@/game_common/gameobjects/Player";
import { DF_GAME_HEIGHT, DF_GAME_WIDTH } from "@/game_common/main/main";
import * as Phaser from 'phaser';
import { PlayerNetwork } from "../player/PlayerNetwork";
import { PlayerSimulation } from "../gameplay/PlayerSimulation";

const R_BAR_SIZE = {width: 0.125, height: 0.020};
const R_BAR_POSX_HP = 0.3930;
const R_BAR_POSX_END = 0.6040;
const R_EDGE_OFFSET = 15;
const R_ICON_POS = {x: 0.045, y: 0.057};
const R_ICON_SIZE = 0.031;
const R_TIMER_POS = 0.002;
const R_TIMER_SIZE = 0.046;
const R_TEXT_OFFSETX = 0.71;
const R_TEXT_OFFSETY = 0.03;
const F_MAX_LINES = 5;
const F_LINE_LENGTH = 41;
const COLOR_HEALTH = 0xc41d00;
const COLOR_ENERGY = 0xdb201;
const COLOR_FONT = 0xfad526;
const FONT_UI = "font_thaleahFat";
const textParams = {
  fontFamily: 'Arial',
  fontSize: '14px',
  color: '#fffdfd',
  stroke: '#030303',
  strokeThickness: 0,
  align: 'center'
};
const MINUTES_IN_SEC = 1 / 60;

interface UIElementPos
{
  x: number,
  y: number,
  width: number,
  height: number
}

interface IBar extends UIElementPos
{
  bar: Phaser.GameObjects.Graphics,
  text: Phaser.GameObjects.Text,
  color: number,
  fill: number,
  max: number
}

interface ITimer extends UIElementPos
{
  text: Phaser.GameObjects.BitmapText,
  time: number,
  min: number,
  sec: number
}

interface TextWindow extends UIElementPos
{
  text: Phaser.GameObjects.Text,
  lines: string[],
  maxLines: number,
  maxLength: number
}

export class UIScene extends Phaser.Scene
{
  network: PlayerNetwork;
  sim: PlayerSimulation;
  player: Player;
  state: IPlayerState;
  params: IPlayerParams;
  window: {w: number, h: number};
  health: IBar;
  energy: IBar;
  timer: ITimer;
  messages: TextWindow;

  constructor()
  {
    super('UIScene');
  }

  init(input: [Player, PlayerSimulation])
  {
    this.player = input[0];
    this.state = input[0].state;
    this.params = input[0].params;
    this.sim = input[1];
    this.window = {w: DF_GAME_WIDTH, h: DF_GAME_HEIGHT};
    this.network = this.registry.get("g_network");
    this.scene.bringToTop();
  }

  preload()
  {
    this.load.image('hud_timer', "assets/ui/hud_timer.png");
    this.load.image('hud_bars', "assets/ui/hud_bars.png");
    this.load.image("hud_icons", "assets/ui/hud_items.png");
    this.load.image("hud_message", "assets/ui/hud_message.png");
    this.load.atlas("icons", "assets/ui/icons.png",  "assets/ui/icons_atlas.json");
    this.load.bitmapFont(FONT_UI, "assets/ui/ThaleahFat.png", "assets/ui/ThaleahFat_atlas.xml");
  }

  create()
  {
    this.placeBars();
    this.placeIcons();
    this.placeTimer();
    this.placeMessageBoard();
    if (this.network)
      this.network.sock.on("announce", (msg: string) => this.updateMessages(msg));
    console.log("UI constructed");
  }

  update()
  {
    if (this.health.fill !== this.state.hp)
      this.fillBar(this.health, this.state.hp);
    const energy = Math.trunc(this.state.energy);
    if (this.energy.fill !== energy)
      this.fillBar(this.energy, energy);
    this.updateTimer();
  }

  private placeHUDElement(label: string): Phaser.GameObjects.Image
  {
    const image = this.add.image(this.window.w / 2, this.window.h / 2, label);
    const scale = this.window.w / image.width;
    image.setScale(scale);
    image.setSize(scale * image.width, scale * image.width);
    return image;
  }

  private placeTimer()
  {
    this.placeHUDElement("hud_timer");
    const pos = {x: this.window.w / 2, y: R_EDGE_OFFSET + R_TIMER_POS * this.window.h};
    const text = this.add.bitmapText(pos.x, pos.y, FONT_UI, "10:10", this.window.h * R_TIMER_SIZE).setTint(0x060845);
    text.setPosition(text.x - text.width / 1.7, text.y);
    this.timer = {x: text.x, y: text.y, width: text.width, height: text.height, text: text, time: 0, min: 0, sec: 0};
  }

  private updateTimer()
  {
    const time = this.sim.getTimeRemaining();
    if (this.timer.time !== time)
    {
      this.timer.time = time;
      this.timer.min = Math.trunc(time * MINUTES_IN_SEC);
      this.timer.sec = time % 60;
      const text = this.timer.min.toString().padStart(2, " ") + ':' + this.timer.sec.toString().padStart(2, "0");
      this.timer.text.setText(text);
    }
  }

  private placeMessageBoard()
  {
    this.placeHUDElement("hud_message");
    const lines = new Array<string>();
    lines.push("Sample text");
    lines.push("Hello there! General Kenobi! You are a bold one!");
    lines.push("You're probaly asking yourself, \"Did he fire five...\"");
    lines.push("Wait for me! On the third day look to the east.");
    lines.push("You're calling this a knife?! This is a knife!");
    const posX = R_TEXT_OFFSETX * this.window.w - R_EDGE_OFFSET;
    const posY = this.window.h * R_TEXT_OFFSETY + R_EDGE_OFFSET;
    const text = this.add.text(posX, posY, lines, {...textParams, align: 'left', fontSize: 16});
    text.setAlpha(0.8);
    this.messages = {text: text, lines: lines, maxLines: F_MAX_LINES, maxLength: F_LINE_LENGTH, x: text.x, y: text.y, height: text.height, width: text.width};
  }

  private updateMessages(msg: string)
  {
    if (msg.length > this.messages.maxLength)
      msg = msg.slice(0, this.messages.maxLength - 3) + "...";
    this.messages.lines.push(msg);
    if (this.messages.lines.length > this.messages.maxLines)
      this.messages.lines = this.messages.lines.slice(1);
    this.messages.text.setText(this.messages.lines);
  }

  private placeIcons()
  {
    this.placeHUDElement("hud_icons");
    const size = R_ICON_SIZE * this.window.h;
    let pos = {x: R_EDGE_OFFSET + R_ICON_POS.x * this.window.w, y: R_EDGE_OFFSET + R_ICON_POS.y * this.window.h};
    let iconList = ["sword", "special", "shield", "dash"];
    const keys = this.cache.json.get('keymap');
    const keyNames = ["ATTACK", "SPEACIAL", "SECONDARY", "DODGE"];
    if (this.player.config.moves[2].type === EPlayerActionTypes.ranged)
      iconList[2] = "bow";
    let image = this.add.image(pos.x + size * 1.5, pos.y - size, "icons", "blood");
    const scale = size / image.width;
    image.setScale(scale);
    image = this.add.image(pos.x + size * 3, pos.y - size, "icons", "energy_cost");
    image.setScale(scale);
    for (let i = 0; i < 4; i++)
    {
      let image = this.add.image(pos.x, pos.y, "icons", iconList[i]);
      const text = `${(keys[keyNames[i]] as string).slice(0, 2)}:`
      let textPosY = pos.y - size / 2;
      this.add.bitmapText(pos.x - size * 2, textPosY, FONT_UI, text, size).setTint(COLOR_FONT).setTint(COLOR_FONT);
      this.add.bitmapText(pos.x + size, textPosY, FONT_UI, this.player.config.moves[i].damage.toString(), size).setTint(COLOR_FONT);
      this.add.bitmapText(pos.x + size * 2.5, textPosY, FONT_UI, this.player.config.moves[i].cost.toString(), size).setTint(COLOR_FONT);
      image.setScale(scale);
      pos.y += size;
    }
  }

  private placeBars()
  {
    const barWidth = R_BAR_SIZE.width * this.window.w;
    const barHeight = R_BAR_SIZE.height * this.window.h;
    const barHpPosX = R_BAR_POSX_HP * this.window.w;
    const barEndPosX = R_BAR_POSX_END * this.window.w;
    const barPosY = this.window.h - R_EDGE_OFFSET - barHeight;
    const bar_energy = this.add.graphics();
    const bar_hp = this.add.graphics();
    const posHp: UIElementPos = {x: barHpPosX - barWidth / 2, y: barPosY, width: barWidth, height: barHeight};
    const posEnd: UIElementPos = {x: barEndPosX - barWidth / 2, y: barPosY, width: barWidth, height: barHeight};
    bar_hp.setPosition(posHp.x, posHp.y);
    bar_energy.setPosition(posEnd.x, posEnd.y);
    this.placeHUDElement("hud_bars");
    const textHp = this.add.text(barHpPosX, barPosY - barHeight / 2, "100/100", textParams);
    const textEne = this.add.text(barEndPosX, barPosY - barHeight / 2, "100/100", textParams);
    textHp.setPosition(textHp.x - textHp.width / 2, textHp.y + barHeight / 2);
    textEne.setPosition(textEne.x - textEne.width / 2, textEne.y + barHeight / 2);
    this.health = {bar: bar_hp, text: textHp, fill: 0, max: this.params.maxHP, color: COLOR_HEALTH, ...posHp};
    this.energy = {bar: bar_energy, text: textEne, fill: 0, max: this.params.maxEnergy, color: COLOR_ENERGY, ...posEnd};
    this.fillBar(this.health, this.state.hp);
    this.fillBar(this.energy, this.state.energy);
  }

  private fillBar(bar: IBar, fill: number)
  {
    bar.fill = fill;
    const fillPortion = bar.fill / bar.max;
    bar.bar.clear();
    bar.bar.fillStyle(0x000000, 1);
    bar.bar.fillRect(0, 0, bar.width, bar.height);
    bar.bar.fillStyle(bar.color, 1)
    bar.bar.fillRect(1, 1, Math.trunc((bar.width - 2) * fillPortion), bar.height - 2);
    let text: string = bar.fill.toString() + '/' + bar.max.toString();
    text = text.padStart(7, " ");
    bar.text.setText(text);
  }

}
