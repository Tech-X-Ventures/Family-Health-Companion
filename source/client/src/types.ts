import type { api, ApiResponse } from "./api";

export type State = ApiResponse<typeof api, "getState">;
export type Member = State["members"][number];
export type Medicine = State["medicines"][number];
export type DoseLog = State["todayLogs"][number];
export type VaccineRecord = State["vaccines"][number];
export type Appointment = State["appointments"][number];
export type Report = State["reports"][number];
export type Vital = State["vitals"][number];
