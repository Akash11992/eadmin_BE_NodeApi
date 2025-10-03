// const asyncHandler = (fn) => (req, res, next) => {
//   Promise.resolve(fn(req, res, next)).catch(next);
// };

const asyncHandler= (fn) => async (req, res, next) => {
  try {
    const result = await fn(req, res, next);
    if (!res.headersSent && result !== undefined) {
      res.json(result);
    }
  } catch (err) {
    next(err);
  }
}


const autoWrapRoutes = (router) => {
  
  const methodsToWrap = ['get', 'post', 'put', 'delete', 'patch'];

  methodsToWrap.forEach((method) => {
    const original = router[method];

    router[method] = function (path, ...handlers) {
      const wrappedHandlers = handlers.map((fn) => {
        const isAsync = typeof fn === 'function' && fn.constructor.name === 'AsyncFunction';

        // Auto-wrap async functions with autoResponder (error handling + return formatting)
        return isAsync ? asyncHandler(fn) : fn;
      });

      return original.call(this, path, ...wrappedHandlers);
    };
  });

  return router;
};

module.exports = autoWrapRoutes;
