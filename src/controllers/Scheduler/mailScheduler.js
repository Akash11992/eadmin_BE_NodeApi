const {mysqlPool} = require("../../../config/db");

exports.updateSchedulerTableStatus = async (req, res, next) => {
  console.log(req.body, "ambit");

  try {
    if (!req.body || (Array.isArray(req.body) && req.body.length === 0)) {
      return res.status(400).send({
        message: "Provide required fields or log list is missing"
      });
    }

    const requestData = Array.isArray(req.body) ? req.body : [req.body];

    for (let obj of requestData) {
      let message = "";
      console.log(obj, "obj");

      if (!obj.scheduler_rule_id) {
        message += "scheduler_rule_id";
      }

      if (message !== "") {
        return res.status(400).json({
          message: message + " field might be missing in one of the objects!"
        });
      }
    }

    for (let obj of requestData) {
      await mysqlPool.query("CALL sp_update_scheduler(?,?)", [obj.email_status_id, obj.scheduler_rule_id]);
    }

    return res.status(200).json({
      message: "Email Status updated!",
      success: true,
      error: false
    });
  } catch (err) {
    console.log("err...", err);
    return res.status(500).send({
      message: err.message
    });
  }
};
