const database = require("../BaseModel")
const { ROLE_ENUM } = require("../../../enum/userRole");

const getOutwardCourier = async (params, userDetails) => {
	const { uniqueNo = null, courieracccode = null, status = null, personalorofficial = null, startdate = null, enddate = null } = params;
	const role = userDetails.role_name;
	const roleOrEmpCode = (role === ROLE_ENUM.ADMIN || role === ROLE_ENUM.COURIER_SERVICE_ADMIN) ? null : userDetails.user_id;
	const create_by = (role === ROLE_ENUM.ADMIN || role === ROLE_ENUM.COURIER_SERVICE_ADMIN) ? null : userDetails.user_id;
	return database.queryOne(
		"CALL ambit_outward_courier_get_sp(?,?,?,?,?,?,?,?)",
		[
			uniqueNo,
			roleOrEmpCode,
			courieracccode,
			status,
			personalorofficial,
			startdate,
			enddate,
			create_by,
		]
	);

};

const getMissingAWBRecords = async (daysInterval) => {
	return database.queryOne('CALL ambit_get_missing_awb_records(?)', [daysInterval]);
};

const updateOutwardCourier = async (payload, userDetails) => {
	const {
		reference_no, emp_code, sender_name, sender_department,
		official_or_personal, courier_co_name, Air_way_bill_no,
		courier_Account_code, internal_courier_slip_no, type_of_courier,
		courier_type, intl_dom_loc, state, consignee_name,
		consignee_company_name, consignee_mobile_no, courier_weight,
		pincode, description, shipping_date, delivery_date,
		delivery_time, recipient_name, courier_status, status_desc,
		return_courier_airway_bill_no, reason, destination, is_active,
		action
	} = payload;
	const data = {
		company_id: userDetails.companyId, reference_no, emp_code, sender_name, sender_department,
		official_or_personal, courier_co_name, Air_way_bill_no,
		courier_Account_code, internal_courier_slip_no, type_of_courier,
		courier_type, intl_dom_loc, state, consignee_name,
		consignee_company_name, consignee_mobile_no, courier_weight,
		pincode, description, shipping_date, delivery_date,
		delivery_time, recipient_name, courier_status, status_desc,
		return_courier_airway_bill_no, reason, destination, is_active,
		action, created_by: userDetails.name  // Use the user_id from JWT payload
	};
	const sql1 = `CALL ambit_outward_courier_update_sp(?,?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;
	return database.query(sql1, [
		userDetails.companyId,             // p_company_id
		data.reference_no,                 // p_reference_no
		userDetails.user_id,               // p_user_Id
		data.emp_code,
		data.sender_name,                     // p_emp_code
		data.sender_department,            // p_sender_department
		data.official_or_personal,         // p_official_or_personal
		data.courier_co_name,              // p_courier_co_name
		data.Air_way_bill_no || null,              // p_Air_way_bill_no
		data.courier_Account_code,         // p_courier_Account_code
		data.internal_courier_slip_no,     // p_internal_courier_slip_no
		data.type_of_courier,              // p_type_of_courier
		data.courier_type,                 // p_courier_type
		data.intl_dom_loc,                 // p_intl_dom_loc
		data.state,                        // p_state
		data.consignee_name,               // p_consignee_name
		data.consignee_company_name,       // p_consignee_company_name
		data.consignee_mobile_no,          // p_consignee_mobile_no
		data.courier_weight,               // p_courier_weight
		data.pincode,                      // p_pincode
		data.description,                  // p_description
		data.shipping_date,                // p_shipping_date
		data.delivery_date,                // p_delivery_date
		data.delivery_time,                // p_delivery_time
		data.recipient_name,               // p_recipient_name
		data.courier_status,               // p_courier_status
		data.status_desc,                  // p_status_desc
		data.return_courier_airway_bill_no,// p_return_courier_airway_bill_no
		data.reason,                       // p_reason
		data.destination,                  // p_destination
		1,                    // p_is_active
		'u',                       // p_action
		userDetails.user_id                // p_created_by
	]);
};

const insertInsertRequestOutwardCouriers = async (
	params,
	userDetails
) => {
	const {
		emp_code,
		sender_name,
		sender_department,
		official_or_personal,
		consignee_mobile_no,
		consignee_name,
		pincode,
		destination,
		description,
		is_active,
		action,
	} = params;

	const query1 = `CALL ambit_outward_request_insert_sp(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`;
	return database.query(
		query1,
		[
			userDetails.companyId,
			userDetails.user_id,
			emp_code,
			sender_name,
			sender_department,
			official_or_personal,
			userDetails.name,
			consignee_mobile_no,
			consignee_name,
			pincode,
			destination,
			description,
			is_active,
			action,
			userDetails.user_id,
		],
	);
};

const insertOutwardCouriers = async (courierData, userDetails) => {
	const {
		emp_code,
		sender_name,
		sender_department,
		official_or_personal,
		courier_co_name,
		Air_way_bill_no,
		courier_Account_code,
		internal_courier_slip_no,
		type_of_courier,
		courier_type,
		intl_dom_loc,
		state,
		consignee_name,
		consignee_company_name,
		consignee_mobile_no,
		courier_weight,
		pincode,
		description,
		shipping_date,
		delivery_date,
		delivery_time,
		recipient_name,
		courier_status,
		status_desc,
		return_courier_airway_bill_no,
		reason,
		destination,
		is_active,
		action,
	} = courierData;

	return database.queryOne(
		`CALL ambit_outward_courier_insert_sp(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
		[
			userDetails.companyId,
			userDetails.user_id,
			emp_code,
			sender_name,
			sender_department,
			official_or_personal,
			courier_co_name,
			Air_way_bill_no || null,
			courier_Account_code,
			internal_courier_slip_no,
			type_of_courier,
			courier_type,
			intl_dom_loc,
			state,
			consignee_name,
			consignee_company_name,
			consignee_mobile_no,
			courier_weight,
			pincode,
			description,
			shipping_date,
			delivery_date,
			delivery_time,
			recipient_name,
			courier_status,
			status_desc,
			return_courier_airway_bill_no,
			reason,
			destination,
			is_active,
			action,
			userDetails.user_id,
			"No",
		]
	);
}

const AddAccCode = async (params) => {
	const { AccountNo, CompanyName } = params;
	return database.query(
		`CALL sp_insert_courier_company_code(?, ?)`,
		[AccountNo, CompanyName]
	);
};

const updateAccountCode = async (params, req) => {
	const { AccountNo, CompanyName } = params;
	const userDetails = req.user
	return database.query(
		`CALL sp_update_company_account_code(?, ?,?)`,
		[AccountNo, CompanyName, userDetails.user_id]
	);
};

const deleteAccountCodeModel = async (params) => {
	const { AccountNo, userDetails } = params;
	return database.query(
		`CALL sp_delete_company_account_code(?,?)`,
		[AccountNo, userDetails.user_id]
	);
};

const getAccountNoDropdowns = () => {
	return database.queryOne("CALL sp_getCompanyNameByAccountNo(NULL)");

}

const getCompanyNameByAccountNo = (accountNo) => {
	return database.query("CALL sp_getCompanyNameByAccountNo(?)", [
		accountNo,
	]);
	// return rows[1];
}
const deleteOutwardCouriers = (reference_no, deletedBy) => {
	return database.query("CALL DELETE_OUTWARD_COURIER_SP(?,?)", [
		reference_no,
		deletedBy])
}
module.exports = {
	getOutwardCourier,
	AddAccCode,
	insertInsertRequestOutwardCouriers,
	getMissingAWBRecords,
	updateOutwardCourier,
	updateAccountCode,
	deleteAccountCodeModel,
	getAccountNoDropdowns,
	getCompanyNameByAccountNo,
	insertOutwardCouriers,
	deleteOutwardCouriers
};
