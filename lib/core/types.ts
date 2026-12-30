export type Role = "owner" | "family" | "guest";
export type DeviceType = "light" | "ac" | "thermostat" | "plug" | "camera" | "lock" | "speaker" | "curtain" | "sensor";
export type AlarmMode = "disarmed" | "home" | "away";

export interface DeviceState {
  on?: boolean;
  brightness?: number; // 0-100
  color?: string; // #rrggbb
  target?: number; // °C set point
  mode?: "cool" | "heat" | "auto";
  volume?: number; // 0-100
  position?: number; // curtain: % open
  locked?: boolean;
  recording?: boolean;
  motion?: boolean;
  temperature?: number; // measured °C
}
export interface Schedule { id: string; time: string; on: boolean }
export interface Device {
  id: string; name: string; type: DeviceType; roomId: string;
  online: boolean; state: DeviceState; watts: number;
  battery?: number; signal: number; lastSeen: number;
  schedules: Schedule[]; streamUrl?: string;
  waiting?: boolean; // added, but the hardware has not reported yet
}
export interface Room { id: string; name: string; motionLights: boolean; nightOff: boolean }
export type Trigger =
  | { type: "manual" }
  | { type: "time"; at: string }
  | { type: "motion"; roomId: string }
  | { type: "temperature"; above: number };
export interface Action { deviceType: DeviceType; roomId?: string; patch: DeviceState }
export interface Automation {
  id: string; name: string; description: string; enabled: boolean;
  trigger: Trigger; actions: Action[]; alarm?: AlarmMode; lastRun?: number;
}
export interface SecurityLog { id: string; at: number; level: "info" | "warning" | "critical"; message: string; actor: string }
export interface Notification { id: string; at: number; level: "info" | "warning" | "critical"; title: string; body: string; read: boolean }
export interface EnergyDay { date: string; hours: number[]; solarHours: number[]; byDevice: Record<string, number> }
export interface HomeState {
  home?: { name: string; sample: boolean }; // unset until the owner runs setup
  rooms: Room[]; devices: Device[]; automations: Automation[];
  alarm: AlarmMode; emergency: boolean;
  logs: SecurityLog[]; notifications: Notification[];
  energy: EnergyDay[]; // oldest first, last entry is today
}
export type Command =
  | { type: "device.set"; id: string; patch: DeviceState }
  | { type: "device.add"; name: string; deviceType: DeviceType; roomId: string }
  | { type: "device.remove"; id: string }
  | { type: "device.move"; id: string; roomId: string }
  | { type: "schedule.add"; id: string; time: string; on: boolean }
  | { type: "schedule.remove"; id: string; scheduleId: string }
  | { type: "home.setup"; name: string; rooms: string[]; keepSamples: boolean }
  | { type: "room.add"; name: string }
  | { type: "room.rename"; id: string; name: string }
  | { type: "room.remove"; id: string }
  | { type: "room.set"; id: string; patch: Partial<Pick<Room, "motionLights" | "nightOff">> }
  | { type: "scene.run"; id: string }
  | { type: "automation.save"; automation: Automation }
  | { type: "automation.remove"; id: string }
  | { type: "alarm.set"; mode: AlarmMode }
  | { type: "emergency.set"; active: boolean }
  | { type: "notifications.read" };

export interface DeviceWrite { id: string; patch: DeviceState }
export interface Actor { name: string; role: Role }
