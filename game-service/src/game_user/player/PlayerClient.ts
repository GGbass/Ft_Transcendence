import * as Phaser from 'phaser';
import { PlayerController } from "./PlayerController";
import { CameraController } from './CameraFollower';
import { Player } from '@/game_common/gameobjects/Player';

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
