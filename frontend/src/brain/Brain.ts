import {
  CheckHealthData,
  CheckHealthResult,
  GetBalanceData,
  GetBalanceError,
  GetBalanceParams,
  GetTransactionHistoryData,
  GetTransactionHistoryError,
  GetTransactionHistoryParams,
  RechargeFastagData,
  RechargeFastagError,
  RechargeRequest,
  ValidateVehicleData,
  ValidateVehicleError,
  Vehicle,
} from "./data-contracts";
import { ContentType, HttpClient, RequestParams } from "./http-client";

export class Brain<SecurityDataType = unknown> extends HttpClient<SecurityDataType> {
  /**
   * @description Check health of application. Returns 200 when OK, 500 when not.
   *
   * @name check_health
   * @summary Check Health
   * @request GET:/_healthz
   */
  check_health = (params: RequestParams = {}) =>
    this.request<CheckHealthData, any>({
      path: `/_healthz`,
      method: "GET",
      ...params,
    });

  /**
   * @description Health check endpoint.
   *
   * @tags dbtn/module:fastag_mock
   * @name check_health
   * @summary Check Health
   * @request GET:/routes/health
   */
  check_health = (params: RequestParams = {}) =>
    this.request<CheckHealthResult, any>({
      path: `/routes/health`,
      method: "GET",
      ...params,
    });

  /**
   * @description Validates if a vehicle is registered with FASTag by checking the database.
   *
   * @tags dbtn/module:fastag_mock
   * @name validate_vehicle
   * @summary Validate Vehicle
   * @request POST:/routes/validate-vehicle
   */
  validate_vehicle = (data: Vehicle, params: RequestParams = {}) =>
    this.request<ValidateVehicleData, ValidateVehicleError>({
      path: `/routes/validate-vehicle`,
      method: "POST",
      body: data,
      type: ContentType.Json,
      ...params,
    });

  /**
   * @description Fetches FASTag balance. If vehicle not found, it's created dynamically.
   *
   * @tags dbtn/module:fastag_mock
   * @name get_balance
   * @summary Get Balance
   * @request GET:/routes/balance/{vehicle_number}
   */
  get_balance = ({ vehicleNumber, ...query }: GetBalanceParams, params: RequestParams = {}) =>
    this.request<GetBalanceData, GetBalanceError>({
      path: `/routes/balance/${vehicleNumber}`,
      method: "GET",
      ...params,
    });

  /**
   * @description Retrieves the transaction history for a given vehicle number from the database.
   *
   * @tags dbtn/module:fastag_mock
   * @name get_transaction_history
   * @summary Get Transaction History
   * @request GET:/routes/transactions/{vehicle_number}
   */
  get_transaction_history = ({ vehicleNumber, ...query }: GetTransactionHistoryParams, params: RequestParams = {}) =>
    this.request<GetTransactionHistoryData, GetTransactionHistoryError>({
      path: `/routes/transactions/${vehicleNumber}`,
      method: "GET",
      ...params,
    });

  /**
   * @description Processes a FASTag recharge request for an existing or new account.
   *
   * @tags dbtn/module:fastag_mock
   * @name recharge_fastag
   * @summary Recharge Fastag
   * @request POST:/routes/recharge
   */
  recharge_fastag = (data: RechargeRequest, params: RequestParams = {}) =>
    this.request<RechargeFastagData, RechargeFastagError>({
      path: `/routes/recharge`,
      method: "POST",
      body: data,
      type: ContentType.Json,
      ...params,
    });
}
