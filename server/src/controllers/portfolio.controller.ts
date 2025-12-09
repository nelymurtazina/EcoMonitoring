import { Request, Response } from 'express';
import { Portfolio, Asset } from '../models';
import PortfolioModel from '../models/Portfolio';

export const getUserPortfolio = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      res.status(401).json({ error: 'Пользователь не авторизован' });
      return;
    }

    const portfolioItems = await Portfolio.findAll({
      where: { userId },
      include: [
        {
          model: Asset,
          as: 'asset',
          attributes: ['id', 'symbol', 'name', 'type', 'currentPrice', 'change24h']
        }
      ],
      order: [['createdAt', 'DESC']]
    });

    const totalValue = portfolioItems.reduce((sum, item) => {
      const portfolioItem = item as PortfolioModel & { asset: Asset };
      if (!portfolioItem.asset) return sum;
      const asset = portfolioItem.asset as Asset;
      const value = parseFloat(portfolioItem.quantity.toString()) * parseFloat(asset.currentPrice.toString());
      return sum + value;
    }, 0);

    const totalChange = portfolioItems.reduce((sum, item) => {
      const portfolioItem = item as PortfolioModel & { asset: Asset };
      if (!portfolioItem.asset) return sum;
      const asset = portfolioItem.asset as Asset;
      const value = parseFloat(portfolioItem.quantity.toString()) * parseFloat(asset.currentPrice.toString());
      const changePercent = parseFloat(asset.change24h.toString());
      return sum + (value * changePercent / 100);
    }, 0);

    res.json({
      items: portfolioItems,
      totalValue,
      totalChange,
      totalChangePercent: totalValue > 0 ? (totalChange / totalValue) * 100 : 0
    });
    return;
  } catch (error) {
    console.error('Ошибка при получении портфеля:', error);
    res.status(500).json({ error: 'Ошибка при получении портфеля' });
    return;
  }
};

export const addToPortfolio = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      res.status(401).json({ error: 'Пользователь не авторизован' });
      return;
    }

    const { assetId, quantity } = req.body;

    const asset = await Asset.findByPk(assetId);
    if (!asset) {
      res.status(404).json({ error: 'Актив не найден' });
      return;
    }

    const existingItem = await Portfolio.findOne({
      where: { userId, assetId }
    });

    if (existingItem) {
      const newQuantity = parseFloat(existingItem.quantity.toString()) + parseFloat(quantity.toString());
      await existingItem.update({ quantity: newQuantity });
      res.json({
        message: 'Количество актива обновлено в портфеле',
        portfolioItem: existingItem
      });
      return;
    }

    const portfolioItem = await Portfolio.create({
      userId,
      assetId,
      quantity
    });

    res.status(201).json({
      message: 'Актив добавлен в портфель',
      portfolioItem
    });
    return;
  } catch (error) {
    console.error('Ошибка при добавлении в портфель:', error);
    res.status(500).json({ error: 'Ошибка при добавлении актива в портфель' });
    return;
  }
};

export const removeFromPortfolio = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      res.status(401).json({ error: 'Пользователь не авторизован' });
      return;
    }

    const { id } = req.params;

    const portfolioItem = await Portfolio.findOne({
      where: { id, userId }
    });

    if (!portfolioItem) {
      res.status(404).json({ error: 'Запись в портфеле не найдена' });
      return;
    }

    await portfolioItem.destroy();

    res.json({ message: 'Актив удален из портфеля' });
    return;
  } catch (error) {
    console.error('Ошибка при удалении из портфеля:', error);
    res.status(500).json({ error: 'Ошибка при удалении актива из портфеля' });
    return;
  }
};

