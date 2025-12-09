// Реальный обновитель финансовых данных отключён.
// Экологические данные запрашиваются on-demand контроллером assets.controller.
export const startDataUpdater = () => {
  console.log('Data updater отключён: экологические данные обновляются по запросу');
};

export const stopDataUpdater = () => {
  console.log('Data updater: нет активного интервала');
};



