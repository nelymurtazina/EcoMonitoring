import { Router } from 'express';
import { 
  getAllAssets, 
  getAssetById, 
  getAssetHistory,
  getAllCities,
  getCityById,
  getCityHistory,
  getCitiesList
} from '../controllers/assets.controller';
import { validateId, validateAssetHistory } from '../middleware/validation.middleware';

const router = Router();

// Новые маршруты для работы с городами
router.get('/cities', getAllCities);
router.get('/cities/list', getCitiesList);
router.get('/cities/history', getCityHistory); // Должен быть ПЕРЕД /cities/:id
router.get('/cities/:id', validateId, getCityById);

// Старые маршруты для обратной совместимости
router.get('/', getAllAssets);
router.get('/history', validateAssetHistory, getAssetHistory);
router.get('/:id', validateId, getAssetById);

export default router;



