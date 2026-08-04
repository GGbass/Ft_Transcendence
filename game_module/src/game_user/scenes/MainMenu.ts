import { GameObjects, Scene } from 'phaser';
import { EventBus } from '../../game_common/main/EventBus';
import { GameConstructData } from '@/game_server/network/MatchManager';
import { PlayerNetwork } from '../player/PlayerNetwork';
import { MatchData } from '@/game_common/network/Interfaces';

export class MainMenu extends Scene
{
    background: GameObjects.Image;
    title:      GameObjects.Text;
    config:     GameConstructData;
    network:    PlayerNetwork;

    constructor ()
    {
      super('MainMenu');
      this.config = this.registry.get("g_config");
      this.network = this.registry.get("g_network");
    }

    create ()
    {
        this.background = this.add.image(512, 384, 'background');
        this.title = this.add.text(512, 460, 'Main Menu', {
            fontFamily: 'Arial Black', fontSize: 38, color: '#ffffff',
            stroke: '#000000', strokeThickness: 8,
            align: 'center'
        }).setOrigin(0.5).setDepth(100);
        this.network.sock.emit("requestMatches");
        this.network.sock.once("matchList", (matches: MatchData[]) =>{
          this.network.sock.on("joinStatus", (status: number) => {
              if (status === 0)
              {
                this.network.sock.off("joinStatus");
                this.changeScene();
              }
            });
          this.network.sock.emit("joinMatch", matches[0].id);
        });
        EventBus.emit('current-scene-ready', this);
    }

    changeScene ()
    {
      const mapConfig = this.config.maps[0]; //placeholder for the cave map
      this.scene.start('GameScene', mapConfig);
    }
}
