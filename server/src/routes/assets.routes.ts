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
import { validateId } from '../middleware/validation.middleware';

const router = Router();

router.get('/cities', getAllCities);
router.get('/cities/list', getCitiesList);
router.get('/cities/history', getCityHistory);
router.get('/cities/:id', validateId, getCityById);

router.get('/', getAllAssets);
router.get('/history', getAssetHistory);
router.get('/:id', validateId, getAssetById);

export default router;



