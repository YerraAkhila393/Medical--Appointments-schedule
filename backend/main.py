from fastapi import FastAPI
from pydantic import BaseModel
from datetime import datetime, timedelta
import random

app = FastAPI()

DURATIONS = {"consultation": 30, "followup": 15, "physical": 45, "special": 60}
BOOKED = ["2024-01-17T10:30:00", "2024-01-18T14:00:00"]

class Patient(BaseModel):
    name: str
    email: str
    phone: str

class Booking(BaseModel):
    appointment_type: str
    date: str
    start_time: str
    patient: Patient
    reason: str = ""

@app.get("/api/calendly/availability")
async def availability(date: str, appointment_type: str):
    duration = DURATIONS.get(appointment_type, 30)
    slots = []
    start = datetime.strptime(f"{date} 09:00", "%Y-%m-%d %H:%M")
    end = start.replace(hour=17)

    while start < end:
        st = start.strftime("%H:%M")
        et = (start + timedelta(minutes=duration)).strftime("%H:%M")
        booked = f"{date}T{st}:00" in BOOKED
        slots.append({
            "start_time": st,
            "end_time": et,
            "available": not booked and random.random() > 0.2
        })
        start += timedelta(minutes=30)

    return {"date": date, "available_slots": slots}

@app.post("/api/calendly/book")
async def book(booking: Booking):
    code = f"APT-{booking.date[-2:]}{random.randint(100,999)}"
    BOOKED.append(f"{booking.date}T{booking.start_time}:00")
    return {
        "booking_id": code,
        "status": "confirmed",
        "confirmation_code": code,
        "details": {
            "type": booking.appointment_type.replace("consultation", "General Consultation"),
            "date": booking.date,
            "time": f"{booking.start_time} – {booking.patient.email}"
        }
    }