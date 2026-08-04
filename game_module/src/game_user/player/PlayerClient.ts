import * as Phaser from 'phaser';
import { PlayerController } from "./PlayerController";
import { CameraController } from './CameraFollower';
import { PlayerNetwork } from './PlayerNetwork';
import { Player } from '@/game_common/gameplay/Player';

export interface IEntityStats
{
  speedBase: number,
  hp: number,
  canMove: boolean,
  facing: number
}

export interface IPlayerStats extends IEntityStats
{
  speedCurrent: number,
  isOnGround: boolean,
  groundContacts: number,
  jumpForce: number,
  canFly: boolean,
  airDamping: number,
  InputVelocity: number,
  isReady: boolean
}

export class PlayerClient
{
  scene: Phaser.Scene;
  controller: PlayerController;
  camera: CameraController;
  player: Player;
  localId: number;

  constructor (scene: Phaser.Scene)
  {
    this.scene = scene;
    this.controller = new PlayerController(scene, 'keymap');
    //this.camera = new CameraController(this.sprite, `${label}_data`);
    console.log("Player constructed");
  }

}
