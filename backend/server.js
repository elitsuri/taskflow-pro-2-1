const express = require('express');
const cors = require('cors');
const { Sequelize, DataTypes } = require('sequelize');

const app = express();
app.use(cors());
app.use(express.json());

const sequelize = new Sequelize(process.env.DATABASE_URL || 'postgres://appuser:apppass@localhost:5432/app_db');

const User = sequelize.define('User', {
    email: { type: DataTypes.STRING, unique: true, allowNull: false },
    fullName: DataTypes.STRING,
    hashedPassword: { type: DataTypes.STRING, allowNull: false },
    isActive: { type: DataTypes.BOOLEAN, defaultValue: true }
});

const Item = sequelize.define('Item', {
    title: { type: DataTypes.STRING, allowNull: false },
    description: DataTypes.TEXT
});

User.hasMany(Item, { foreignKey: 'ownerId' });
Item.belongsTo(User, { foreignKey: 'ownerId' });

app.get('/api/v1/items', async (req, res) => {
    const items = await Item.findAll();
    res.json(items);
});

app.post('/api/v1/items', async (req, res) => {
    const item = await Item.create(req.body);
    res.status(201).json(item);
});

app.get('/api/v1/items/:id', async (req, res) => {
    const item = await Item.findByPk(req.params.id);
    if (!item) return res.status(404).json({ error: 'Not found' });
    res.json(item);
});

app.delete('/api/v1/items/:id', async (req, res) => {
    await Item.destroy({ where: { id: req.params.id } });
    res.status(204).send();
});

sequelize.sync().then(() => {
    app.listen(8080, () => console.log('Server running on port 8080'));
});
