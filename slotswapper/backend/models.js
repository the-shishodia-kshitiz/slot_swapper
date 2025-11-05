const { Sequelize, DataTypes } = require('sequelize');
const sequelize = new Sequelize({ dialect: 'sqlite', storage: 'database.sqlite', logging: false });
const bcrypt = require('bcrypt');

const User = sequelize.define('User', {
  name: DataTypes.STRING,
  email: { type: DataTypes.STRING, unique: true },
  passwordHash: DataTypes.STRING
});

const Event = sequelize.define('Event', {
  title: DataTypes.STRING,
  startTime: DataTypes.DATE,
  endTime: DataTypes.DATE,
  status: { type: DataTypes.STRING, defaultValue: 'BUSY' }
});

const SwapRequest = sequelize.define('SwapRequest', {
  fromUserId: DataTypes.INTEGER,
  toUserId: DataTypes.INTEGER,
  mySlotId: DataTypes.INTEGER,
  theirSlotId: DataTypes.INTEGER,
  status: { type: DataTypes.STRING, defaultValue: 'PENDING' }
});

// associations
User.hasMany(Event);
Event.belongsTo(User, {foreignKey:'userId'});

// include aliasing for swap request lookups
SwapRequest.belongsTo(Event, {as:'mySlot', foreignKey:'mySlotId'});
SwapRequest.belongsTo(Event, {as:'theirSlot', foreignKey:'theirSlotId'});

module.exports = { sequelize, Sequelize, User, Event, SwapRequest };