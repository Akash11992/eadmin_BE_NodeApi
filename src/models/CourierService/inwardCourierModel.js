const { ROLE_ENUM } = require("../../../enum/userRole");
const database = require("../BaseModel")

const insertInwardCourierService = async (courierData, userDetails) => {
	const {
		empId,
		shipper_name,
		department,
		shipping_date,
		time,
		consigneeName,
		consignee_company_name,
		pincode,
		location,
		mobile_no,
		courier_co_name,
		type_of_parcel,
		courier_type,
		return_courier_airway_bill_no,
		reverse_pickup_tokenno,
		received_name,
		received_by,
		consignment_no,
		no_of_letters,
		discription,
	} = courierData;
	return database.query(
		`CALL AMBIT_INSERT_INWARD_COURIER_SERVICE_SP(?,?,?, ?,?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
		[
			userDetails.companyId,
			empId,
			shipper_name,
			department,
			shipping_date,
			time,
			consigneeName,
			consignee_company_name,
			pincode,
			location,
			mobile_no,
			courier_co_name,
			type_of_parcel,
			courier_type,
			return_courier_airway_bill_no,
			reverse_pickup_tokenno,
			received_name,
			received_by,
			consignment_no,
			no_of_letters,
			discription,
			userDetails.user_id,
			"No",
		]
	);

}

const getInwardCourier = async (params, userDetails) => {
	const { uniqueNo = null, pincode = null, department = null, couriertype = null, startdate = null, enddate = null, status = null } = params;
	const role = userDetails.role_name;
	const roleOrEmpCode = (role === ROLE_ENUM.ADMIN || role === ROLE_ENUM.COURIER_SERVICE_ADMIN) ? null : userDetails.user_id;
	const create_by = (role === ROLE_ENUM.ADMIN || role === ROLE_ENUM.COURIER_SERVICE_ADMIN) ? null : userDetails.user_id;
	return database.queryOne(
		'CALL AMBIT_INWARD_COURIER_SERVICE_REPORT_SP(?, ?, ?, ?, ?, ?, ?, ?,?)',
		[uniqueNo, pincode, department, couriertype, startdate, enddate, roleOrEmpCode, status, create_by]
	);

};

const getDepartment = async () => {
	return database.queryOne('CALL sp_get_departments_dropdown()');
};

const getLocation = async () => {
	return database.queryOne('CALL sp_get_source_supply_master()');
};

async function deleteInwardCouriers(reference_no, deletedBy) {
	return database.query("CALL DELETE_INWARD_COURIER_SP(?, ?)", [
		reference_no,
		deletedBy
	]);

}
async function updateInwardCouriers(reference_no) {
	return database.query("CALL sp_inward_update_status_delivered(?)", [
		reference_no,
	]);
}
async function courierCompanyName() {
	return database.query("CALL ambit_get_courier_company_name()");
}
const updateInwardCourierServices = async (payload, userDetails) => {
	const {
	  reference_no,
	  shipper_name,
	  empId,
	  department,
	  shipping_date,
	  time,
	  consigneeName,
	  consignee_company_name,
	  pincode,
	  location,
	  mobile_no,
	  courier_co_name,
	  type_of_parcel,
	  courier_type,
	  reverse_pickup_tokenno,
	  return_courier_airway_bill_no,
	  received_name,
	  received_by,
	  consignment_no,
	  status,
	  no_of_letters,
	  discription,
	} = payload;
  
	return database.query(
	  `CALL sp_update_inward_courier_service(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
	  [
		userDetails.companyId,
		reference_no ?? null,
		shipper_name ?? null,
		empId ?? null,
		department ?? null,
		shipping_date ?? null,
		time ?? null,
		consigneeName ?? null,
		consignee_company_name ?? null,
		pincode ?? null,
		location ?? null,
		mobile_no ?? null,
		courier_co_name ?? null,
		type_of_parcel ?? null,
		courier_type ?? null,
		reverse_pickup_tokenno ?? null,
		return_courier_airway_bill_no ?? null,
		received_name ?? null,
		received_by ?? null,
		consignment_no ?? null,
		status ?? null,
		no_of_letters ?? null,
		discription ?? null,
		userDetails.user_id,
	  ]
	);
  };
module.exports = {
	insertInwardCourierService,
	getInwardCourier,
	getDepartment,
	getLocation,
	deleteInwardCouriers,
	updateInwardCouriers,
	courierCompanyName,updateInwardCourierServices
};