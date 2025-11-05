# backend/api/calendly_integration.py
from fastapi import HTTPException
from pydantic import BaseModel
from typing import List, Dict, Any
from datetime import datetime, timedelta
import uuid
import random

# ──────────────────────────────
# MOCK DATA (No API keys needed)
# ──────────────────────────────
class Patient(BaseModel):
    name: str
    email: str
    phone: str

class BookingRequest(BaseModel):
    appointment_type: str
    date: str
    start_time: str
    patient: Patient
    reason: str

# Doctor works Mon–Fri, 9 AM – 5 PM
WORKING_HOURS = {"start": "09:00", "end": "17:00"}
APPOINTMENT_DURATIONS = {
    "consultation": 30,
    "followup": 15,
    "physical": 45,
    "special": 60
}

# Pre-booked slots (conflict detection)
BOOKED_SLOTS = [
    {"date": "2024-01-15", "start": "09:30", "end": "10:00"},
    {"date": "2024-01-17", "start": "14:00", "end": "14:30"},
    {"date": "2024-01-18", "start": "11:00", "end": "11:45"},
]

def _generate_slots(date: str, duration: int) -> List[Dict]:
    slots = []
    start = datetime.strptime(f"{date} 09:00", "%Y-%m-%d %H:%M")
    end = datetime.strptime(f"{date} 17:00", "%Y-%m-%d %H:%M")
    while start + timedelta(minutes=duration) <= end:
        slot = {
            "start_time": start.strftime("%H:%M"),
            "end_time": (start + timedelta(minutes=duration)).strftime("%H:%M"),
            "available": True
        }
        # Mark booked
        for b in BOOKED_SLOTS:
            if b["date"] == date and b["start"] == slot["start_time"]:
                slot["available"] = False
        slots.append(slot)
        start += timedelta(minutes=30)
    return slots

# ──────────────────────────────
# PUBLIC ENDPOINTS
# ──────────────────────────────
async def get_available_slots(date: str, appointment_type: str) -> Dict[str, Any]:
    if appointment_type not in APPOINTMENT_DURATIONS:
        raise HTTPException(400, "Invalid appointment_type")
    if not date or len(date) != 10:
        raise HTTPException(400, "Invalid date format (use YYYY-MM-DD)")

    duration = APPOINTMENT_DURATIONS[appointment_type]
    slots = _generate_slots(date, duration)

    return {
        "date": date,
        "available_slots": slots
    }

async def book_appointment(req: BookingRequest) -> Dict[str, Any]:
    duration = APPOINTMENT_DURATIONS[req.appointment_type]
    end_time = (datetime.strptime(f"{req.date} {req.start_time}", "%Y-%m-%d %H:%M") +
                timedelta(minutes=duration)).strftime("%H:%M")

    # Conflict check
    for b in BOOKED_SLOTS:
        if b["date"] == req.date and b["start"] == req.start_time:
            raise HTTPException(409, "Slot no longer available")

    # Success: Add to mock DB
    booking_id = f"APPT-{uuid.uuid4().hex[:8].upper()}"
    code = "".join(random.choices("ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789", k=6))

    BOOKED_SLOTS.append({
        "date": req.date,
        "start": req.start_time,
        "end": end_time
    })

    return {
        "booking_id": booking_id,
        "status": "confirmed",
        "confirmation_code": code,
        "details": {
            "date": req.date,
            "time": f"{req.start_time} – {end_time}",
            "type": req.appointment_type.replace("consultation", "General Consultation")
                                          .replace("followup", "Follow-up")
                                          .replace("physical", "Physical Exam")
                                          .replace("special", "Specialist Consultation"),
            "patient": req.patient.name,
            "email": req.patient.email
        }
    }