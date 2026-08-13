import { Scene } from 'phaser';
import { GameConstructData, GameMap } from '../../game_common/utility/SharedConfig';

export class OfflinePreview extends Scene
{
  private config: GameConstructData;

  constructor()
  {
    super('OfflinePreview');
  }

  create()
  {
    this.config = this.registry.get('g_config');
    const mapConfig = this.config.maps[0];

    this.constructTilemap(mapConfig);
    this.add.text(24, 24, 'Offline mode: backend disabled', {
      fontFamily: 'Arial',
      fontSize: '22px',
      color: '#ffffff',
      stroke: '#000000',
      strokeThickness: 5,
    });
  }

  private constructTilemap(mapConfig: GameMap)
  {
    const back = this.add.image(0, 0, mapConfig.background.label).setOrigin(0, 0);
    back.setScale(this.game.canvas.width / back.width, this.game.canvas.height / back.height);
    const map = this.make.tilemap({ key: mapConfig.tileMap.label });
    const tileset = map.addTilesetImage('tileset', mapConfig.tileSet.label);
    map.createLayer('ground', tileset as Phaser.Tilemaps.Tileset);
  }
}