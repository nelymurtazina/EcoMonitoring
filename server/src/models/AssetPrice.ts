import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';
import Asset from './Asset';

interface AssetPriceAttributes {
  id: number;
  assetId: number;
  price: number;
  timestamp: Date;
  createdAt?: Date;
  updatedAt?: Date;
}

interface AssetPriceCreationAttributes extends Optional<AssetPriceAttributes, 'id' | 'createdAt' | 'updatedAt'> {}

class AssetPrice extends Model<AssetPriceAttributes, AssetPriceCreationAttributes> implements AssetPriceAttributes {
  public id!: number;
  public assetId!: number;
  public price!: number;
  public timestamp!: Date;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

AssetPrice.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true
    },
    assetId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: Asset,
        key: 'id'
      },
      onDelete: 'CASCADE'
    },
    price: {
      type: DataTypes.DECIMAL(15, 4),
      allowNull: false
    },
    timestamp: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW
    },
    createdAt: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW
    },
    updatedAt: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW
    }
  },
  {
    sequelize,
    tableName: 'asset_prices',
    timestamps: true,
    indexes: [
      {
        fields: ['assetId', 'timestamp']
      }
    ]
  }
);

export default AssetPrice;

