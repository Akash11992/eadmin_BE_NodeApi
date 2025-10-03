const BaseException = require("./baseException");

class UnauthorizedException extends BaseException {
  constructor(message = "Unauthorized Access") {
    super(message, 401);
  }
}

module.exports = UnauthorizedException;