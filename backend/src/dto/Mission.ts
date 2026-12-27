import type { MissionCategory } from "../schemas/missionSchema.ts";
import  { MissionDTOProps } from "../schemas/missionSchema.ts";
import type { MissionStatus } from "../schemas/missionSchema.ts";



export class MissionDTO {
  private _id: number;
  private _name: string;
  private _description: string;
  private _FkUserId: number;
  private _timer: number | null;
  private _preconditions: string | null;
  private _location: string | null;
  private _lat: number | null;
  private _lng: number | null;
  private _category: MissionCategory;
  private _isVisible: boolean;
  private _status: MissionStatus;
  private _moderationReason: string | null;
  private _createdAt: Date | null;
  private _updatedAt: Date | null;

  constructor(props: MissionDTOProps) {
    this._id = props.id;
    this._name = props.name;
    this._description = props.description;
    this._FkUserId = props.FkUserId;
    this._timer = props.timer ?? null;
    this._preconditions = props.preconditions ?? null;
    this._location = props.location ?? null;
    this._lat = props.lat ?? null;
    this._lng = props.lng ?? null;
    this._category = props.category ?? "other";
    this._isVisible = props.isVisible ?? true;
    this._status = props.status ?? "active";
    this._moderationReason = props.moderationReason ?? null;
    this._createdAt = props.createdAt ?? null;
    this._updatedAt = props.updatedAt ?? null;
  }

  get id(): number {
    return this._id;
  }
  set id(value: number) {
    this._id = value;
  }

  get name(): string {
    return this._name;
  }
  set name(value: string) {
    this._name = value;
  }

  get description(): string {
    return this._description;
  }
  set description(value: string) {
    this._description = value;
  }

  get FkUserId(): number {
    return this._FkUserId;
  }
  set FkUserId(value: number) {
    this._FkUserId = value;
  }

  get timer(): number | null {
    return this._timer;
  }
  set timer(value: number | null) {
    this._timer = value;
  }

  get preconditions(): string | null {
    return this._preconditions;
  }
  set preconditions(value: string | null) {
    this._preconditions = value;
  }

  get location(): string | null {
    return this._location;
  }
  set location(value: string | null) {
    this._location = value;
  }

  get lat(): number | null {
    return this._lat;
  }
  set lat(value: number | null) {
    this._lat = value;
  }

  get lng(): number | null {
    return this._lng;
  }
  set lng(value: number | null) {
    this._lng = value;
  }

  get category(): MissionCategory {
    return this._category;
  }
  set category(value: MissionCategory) {
    this._category = value;
  }

  get isVisible(): boolean {
    return this._isVisible;
  }
  set isVisible(value: boolean) {
    this._isVisible = value;
  }

  get status(): MissionStatus {
    return this._status;
  }
  set status(value: MissionStatus) {
    this._status = value;
  }

  get moderationReason(): string | null {
    return this._moderationReason;
  }
  set moderationReason(value: string | null) {
    this._moderationReason = value;
  }

  get createdAt(): Date | null {
    return this._createdAt;
  }
  set createdAt(value: Date | null) {
    this._createdAt = value;
  }

  get updatedAt(): Date | null {
    return this._updatedAt;
  }
  set updatedAt(value: Date | null) {
    this._updatedAt = value;
  }

  toJSON() {
    return {
      id: this._id,
      name: this._name,
      description: this._description,
      FkUserId: this._FkUserId,
      timer: this._timer,
      preconditions: this._preconditions,
      location: this._location,
      lat: this._lat,
      lng: this._lng,
      category: this._category,
      isVisible: this._isVisible,
      status: this._status,
      moderationReason: this._moderationReason,
      createdAt: this._createdAt,
      updatedAt: this._updatedAt,
    };
  }
}