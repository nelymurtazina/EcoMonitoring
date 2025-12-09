import { Request, Response, NextFunction } from 'express';
import { body, param, query, validationResult } from 'express-validator';

export const handleValidationErrors = (req: Request, res: Response, next: NextFunction): void => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({ errors: errors.array() });
    return;
  }
  next();
  return;
};

// Валидация регистрации
export const validateRegister = [
  body('email')
    .isEmail()
    .withMessage('Некорректный email')
    .normalizeEmail(),
  body('password')
    .isLength({ min: 6 })
    .withMessage('Пароль должен быть не менее 6 символов')
    .matches(/[A-Za-z]/)
    .withMessage('Пароль должен содержать буквы')
    .matches(/[0-9]/)
    .withMessage('Пароль должен содержать цифры'),
  handleValidationErrors
];

// Валидация входа
export const validateLogin = [
  body('email')
    .isEmail()
    .withMessage('Некорректный email')
    .normalizeEmail(),
  body('password')
    .notEmpty()
    .withMessage('Пароль обязателен'),
  handleValidationErrors
];

// Валидация добавления в портфель
export const validateAddToPortfolio = [
  body('assetId')
    .isInt({ min: 1 })
    .withMessage('assetId должен быть положительным числом'),
  body('quantity')
    .isFloat({ min: 0 })
    .withMessage('Количество должно быть неотрицательным числом'),
  handleValidationErrors
];

// Валидация ID в параметрах
export const validateId = [
  param('id')
    .isInt({ min: 1 })
    .withMessage('ID должен быть положительным числом'),
  handleValidationErrors
];

// Валидация истории активов
export const validateAssetHistory = [
  query('assetId')
    .optional()
    .isInt({ min: 1 })
    .withMessage('assetId должен быть положительным числом'),
  query('from')
    .optional()
    .isISO8601()
    .withMessage('from должен быть валидной датой (ISO 8601)'),
  query('to')
    .optional()
    .isISO8601()
    .withMessage('to должен быть валидной датой (ISO 8601)'),
  handleValidationErrors
];

