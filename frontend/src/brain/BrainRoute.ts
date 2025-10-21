import {
  CheckHealthData,
  CheckHealthResult,
  GetBalanceData,
  GetTransactionHistoryData,
  RechargeFastagData,
  RechargeRequest,
  ValidateVehicleData,
  Vehicle,
} from "./data-contracts";

export namespace Brain {
  /**
   * @description Check health of application. Returns 200 when OK, 500 when not.
   * @name check_health
   * @summary Check Health
   * @request GET:/_healthz
   */
  export namespace check_health {
    export type RequestParams = {};
    export type RequestQuery = {};
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = CheckHealthData;
  }

  /**
   * @description Health check endpoint.
   * @tags dbtn/module:fastag_mock
   * @name check_health
   * @summary Check Health
   * @request GET:/routes/health
   */
  export namespace check_health {
    export type RequestParams = {};
    export type RequestQuery = {};
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = CheckHealthResult;
  }

  /**
   * @description Validates if a vehicle is registered with FASTag by checking the database.
   * @tags dbtn/module:fastag_mock
   * @name validate_vehicle
   * @summary Validate Vehicle
   * @request POST:/routes/validate-vehicle
   */
  export namespace validate_vehicle {
    export type RequestParams = {};
    export type RequestQuery = {};
    export type RequestBody = Vehicle;
    export type RequestHeaders = {};
    export type ResponseBody = ValidateVehicleData;
  }

  /**
   * @description Fetches FASTag balance. If vehicle not found, it's created dynamically.
   * @tags dbtn/module:fastag_mock
   * @name get_balance
   * @summary Get Balance
   * @request GET:/routes/balance/{vehicle_number}
   */
  export namespace get_balance {
    export type RequestParams = {
      /** Vehicle Number */
      vehicleNumber: string;
    };
    export type RequestQuery = {};
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = GetBalanceData;
  }

  /**
   * @description Retrieves the transaction history for a given vehicle number from the database.
   * @tags dbtn/module:fastag_mock
   * @name get_transaction_history
   * @summary Get Transaction History
   * @request GET:/routes/transactions/{vehicle_number}
   */
  export namespace get_transaction_history {
    export type RequestParams = {
      /** Vehicle Number */
      vehicleNumber: string;
    };
    export type RequestQuery = {};
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = GetTransactionHistoryData;
  }

  /**
   * @description Processes a FASTag recharge request for an existing or new account.
   * @tags dbtn/module:fastag_mock
   * @name recharge_fastag
   * @summary Recharge Fastag
   * @request POST:/routes/recharge
   */
  export namespace recharge_fastag {
    export type RequestParams = {};
    export type RequestQuery = {};
    export type RequestBody = RechargeRequest;
    export type RequestHeaders = {};
    export type ResponseBody = RechargeFastagData;
  }
}
