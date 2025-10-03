const database = require("../BaseModel")

const login = async (payload) => {
    return database.queryOne("CALL sp_LoginUser(?)", [
        payload.Email || payload,
    ]);
}
module.exports = login