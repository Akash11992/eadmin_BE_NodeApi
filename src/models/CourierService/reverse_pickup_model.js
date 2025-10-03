const database = require("../BaseModel")

const insert_reverse_pickup_details = async (req) => {
	return database.query("CALL E_ADMIN_INSERT_REVERSE_PICKUP_DOMESTIC_DETAILS(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)",
		[
			req.body.reverse_id,
			req.body.user_id,
			req.body.company_id,
			req.body.Request_type,
			req.body.request_P_I,
			req.body.official_personal,
			req.body.behalf_of,
			req.body.account_no,
			req.body.weight_of_shipment,
			req.body.no_of_box,
			req.body.mode_of_transport,
			req.body.point_of_contact,
			req.body.account_no_2,
			req.body.pickup_address,
			req.body.delievery_address
		]
	);

}
const insert_international_pickup_details = async (req) => {

	const shiper_details = JSON.stringify(req.body.p_shiper_details);
	const consigner_details = JSON.stringify(req.body.p_consigner_details);
	return database.query("CALL EA_ADMIN_INSERT_INTERNATIONAL_REVERSE_PICKUP(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)",
		[
			req.body.travel_id,
			req.body.user_id,
			req.body.company_id,
			req.body.official_personal,
			req.body.behalf,
			req.body.pickup_account,
			req.body.value,
			req.body.weight,
			req.body.no_of_box,
			req.body.dimension,
			req.body.contents,
			req.body.special_instruction,
			req.body.po_no,
			req.body.insurance,
			shiper_details,
			consigner_details
		]
	);

}
const get_all_international_pickup_details = async (req) => {
	return database.query("CALL EA_ADMIN_GET_ALL_INTERNATIONAL_DOMESTIC_DETAILS(?,?,?,?,?)",
		[
			req.body.p_rolewise,
			req.body.p_user_id,
			req.body.p_filter,
			req.body.p_from_date || null,
			req.body.p_to_date || null,
		]
	);

}
const get_id_international_pickup_details = async (req) => {
	return database.query("CALL EA_ADMIN_GET_BY_ID_DOM_INTERNATIONAL(?)",
		[
			req.body.token_id
		]
	);

}
const delete_id_international_pickup_details = async (req) => {
	return database.query("CALL EA_ADMIN_DELETE_DOM_INTERNATIONAL(?)",
		[
			req.body.token_id
		]
	);

}
module.exports = {
	insert_reverse_pickup_details,
	insert_international_pickup_details,
	get_all_international_pickup_details,
	get_id_international_pickup_details,
	delete_id_international_pickup_details
}