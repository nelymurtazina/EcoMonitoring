import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';
import User from './User';

interface UserSettingsAttributes {
  id: number;
  userId: number;
  refreshInterval: number;
  notifications: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

interface UserSettingsCreationAttributes extends Optional<UserSettingsAttributes, 'id' | 'createdAt' | 'updatedAt'> {}

class UserSettings extends Model<UserSettingsAttributes, UserSettingsCreationAttributes> implements UserSettingsAttributes {
  public id!: number;
  public userId!: number;
  public refreshInterval!: number;
  public notifications!: boolean;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

UserSettings.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true
    },
    userId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      unique: true,
      references: {
        model: User,
        key: 'id'
      },
      onDelete: 'CASCADE'
    },
    refreshInterval: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 30000, 
      validate: {
        min: 10000 
      }
    },
    notifications: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true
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
    tableName: 'user_settings',
    timestamps: true
  }
);

export default UserSettings;

