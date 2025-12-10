import User from './User';
import UserSettings from './UserSettings';

UserSettings.belongsTo(User, { foreignKey: 'userId', as: 'user' });
User.hasOne(UserSettings, { foreignKey: 'userId', as: 'settings' });

export { User, UserSettings };

export default {
  User,
  UserSettings
};
