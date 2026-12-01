const isProductionEnv = () =>
  process.env.NODE_ENV === 'production' ||
  Boolean(process.env.RENDER) ||
  Boolean(process.env.PORT);

const getCookieOptions = (overrides = {}) => {
  const isProduction = isProductionEnv();
  return {
    path: '/',
    httpOnly: true,
    sameSite: isProduction ? 'none' : 'lax',
    secure: isProduction,
    ...overrides,
  };
};

const getClearCookieOptions = () => {
  const isProduction = isProductionEnv();
  return {
    path: '/',
    httpOnly: true,
    sameSite: isProduction ? 'none' : 'lax',
    secure: isProduction,
  };
};

module.exports = {
  isProductionEnv,
  getCookieOptions,
  getClearCookieOptions,
};
