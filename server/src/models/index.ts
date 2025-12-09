import User from './User';
import Asset from './Asset';
import Portfolio from './Portfolio';
import AssetPrice from './AssetPrice';
import UserSettings from './UserSettings';

Portfolio.belongsTo(User, { foreignKey: 'userId', as: 'user' });
Portfolio.belongsTo(Asset, { foreignKey: 'assetId', as: 'asset' });
User.hasMany(Portfolio, { foreignKey: 'userId', as: 'portfolios' });
Asset.hasMany(Portfolio, { foreignKey: 'assetId', as: 'portfolios' });

AssetPrice.belongsTo(Asset, { foreignKey: 'assetId', as: 'asset' });
Asset.hasMany(AssetPrice, { foreignKey: 'assetId', as: 'prices' });

UserSettings.belongsTo(User, { foreignKey: 'userId', as: 'user' });
User.hasOne(UserSettings, { foreignKey: 'userId', as: 'settings' });

export { User, Asset, Portfolio, AssetPrice, UserSettings };

export default {
  User,
  Asset,
  Portfolio,
  AssetPrice,
  UserSettings
};
