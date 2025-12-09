import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';

interface AssetAttributes {
  id: number;
  symbol: string;
  name: string;
  type: 'stock' | 'crypto' | 'currency';
  currentPrice: number;
  change24h: number;
  createdAt?: Date;
  updatedAt?: Date;
}

interface AssetCreationAttributes extends Optional<AssetAttributes, 'id' | 'createdAt' | 'updatedAt'> {}

class Asset extends Model<AssetAttributes, AssetCreationAttributes> implements AssetAttributes {
  public id!: number;
  public symbol!: string;
  public name!: string;
  public type!: 'stock' | 'crypto' | 'currency';
  public currentPrice!: number;
  public change24h!: number;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

Asset.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true
    },
    symbol: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false
    },
    type: {
      type: DataTypes.ENUM('stock', 'crypto', 'currency'),
      allowNull: false
    },
    currentPrice: {
      type: DataTypes.DECIMAL(15, 4),
      allowNull: false,
      defaultValue: 0
    },
    change24h: {
      type: DataTypes.DECIMAL(10, 4),
      allowNull: false,
      defaultValue: 0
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
    tableName: 'assets',
    timestamps: true
  }
);

export default Asset;



