from pydantic import BaseModel, Field
from typing import List, Optional

class PlanRequest(BaseModel):
    city: str = Field(..., examples=["Istanbul"])
    country: Optional[str] = Field(default=None, examples=["Turkey"])
    district: Optional[str] = Field(default=None, examples=["Kadikoy"])
    start_date: Optional[str] = Field(default=None, examples=["2026-04-07"])
    intensity: str = Field(default="balanced", examples=["relaxed"])
    interests: List[str] = Field(default_factory=list, examples=[["museums", "historic"]])
    days: int = Field(1, ge=1, le=14)
    radius_m: int = Field(3000, ge=500, le=20000)
    ui_language: str = Field(default="tr", examples=["tr", "en"])

class Place(BaseModel):
    name: str
    lat: float
    lon: float
    kinds: Optional[str] = None
    opening_hours: Optional[str] = None
    score: Optional[float] = None
    is_landmark: bool = False


class RouteMetrics(BaseModel):
    distance_km: float
    estimated_walk_minutes: int
    estimated_visit_minutes: int
    estimated_total_minutes: int


class WeatherSummary(BaseModel):
    date: str
    label: str
    temp_max_c: float
    temp_min_c: float


class DayPlan(BaseModel):
    day: int
    places: List[Place]
    metrics: RouteMetrics
    weather: Optional[WeatherSummary] = None


class RouteOption(BaseModel):
    label: str
    route: List[Place]
    day_plans: List[DayPlan]
    metrics: RouteMetrics


class PlanResponse(BaseModel):
    start_date: Optional[str] = None
    intensity: str = "balanced"
    places: List[Place]
    unused_places: List[Place] = []
    route: List[Place]
    day_plans: List[DayPlan]
    metrics: RouteMetrics
    alternatives: List[RouteOption]
    weather: List[WeatherSummary]


class SavedPlanRequest(BaseModel):
    title: Optional[str] = None
    city: str
    interests: List[str]
    days: int
    radius_m: int
    route_label: str
    plan: PlanResponse


class SavedPlanSummary(BaseModel):
    id: int
    title: str
    city: str
    interests: List[str]
    days: int
    radius_m: int
    route_label: str
    created_at: str


class SavedPlan(SavedPlanSummary):
    plan: PlanResponse


class AuthRequest(BaseModel):
    name: Optional[str] = None
    email: str
    password: str = Field(..., min_length=6)


class UserResponse(BaseModel):
    id: int
    name: str
    email: str
    created_at: str
    has_password: bool = True


class GoogleAuthRequest(BaseModel):
    access_token: str


class AuthResponse(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"
    user: UserResponse


class RefreshTokenRequest(BaseModel):
    refresh_token: str


class ProfileUpdateRequest(BaseModel):
    name: str = Field(..., min_length=2)


class PasswordChangeRequest(BaseModel):
    current_password: str
    new_password: str = Field(..., min_length=6)


class FavoritePlaceRequest(BaseModel):
    name: str
    lat: float
    lon: float
    kinds: Optional[str] = None


class FavoritePlace(FavoritePlaceRequest):
    id: int
    created_at: str
