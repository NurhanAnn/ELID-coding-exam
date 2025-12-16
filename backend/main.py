from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from database import engine, SessionLocal
from models import Base, Device, Transaction
from sqlalchemy.orm import Session
from pydantic import BaseModel
import threading
import time
import random
import uuid
from datetime import datetime

app = FastAPI()

# Enable CORS for frontend communication
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

Base.metadata.create_all(bind=engine)

# Track active device threads
device_threads = {}
device_thread_stops = {}

# Sample usernames for random generation
SAMPLE_USERNAMES = [
    "john_doe", "jane_smith", "mike_wilson", "sarah_jones", "david_brown",
    "emma_davis", "chris_miller", "lisa_garcia", "robert_lee", "anna_taylor"
]

# Event types by device type
EVENT_TYPES = {
    "access_controller": ["access_granted", "access_denied", "door_opened", "door_closed"],
    "face_reader": ["face_match", "face_no_match", "face_detected", "multiple_faces"],
    "anpr": ["plate_read", "plate_recognized", "plate_unknown", "vehicle_detected"]
}

class DeviceCreate(BaseModel):
    name: str
    device_type: str
    ip_address: str

def device_worker(device_id: str, device_type: str):
    """
    Sub-process that simulates transaction creation for an active device.
    Runs until the device is deactivated.
    """
    db = SessionLocal()
    try:
        while not device_thread_stops.get(device_id, False):
            # Random interval between 2-8 seconds
            time.sleep(random.randint(2, 8))
            
            if device_thread_stops.get(device_id, False):
                break
            
            # Generate random transaction
            transaction = Transaction(
                transaction_id=str(uuid.uuid4()),
                device_id=device_id,
                timestamp=datetime.utcnow(),
                username=random.choice(SAMPLE_USERNAMES),
                event_type=random.choice(EVENT_TYPES.get(device_type, ["generic_event"])),
                message=f"Transaction generated at {datetime.utcnow().isoformat()}"
            )
            
            db.add(transaction)
            db.commit()
            
    except Exception as e:
        print(f"Error in device worker {device_id}: {e}")
    finally:
        db.close()

@app.post("/devices")
def create_device(device: DeviceCreate):
    """Create a new device with inactive status"""
    db = SessionLocal()
    try:
        # Validate device type
        if device.device_type not in ["access_controller", "face_reader", "anpr"]:
            raise HTTPException(status_code=400, detail="Invalid device type")
        
        new_device = Device(
            id=str(uuid.uuid4()),
            name=device.name,
            device_type=device.device_type,
            ip_address=device.ip_address,
            status="inactive",
            created_at=datetime.utcnow(),
            updated_at=datetime.utcnow()
        )
        
        db.add(new_device)
        db.commit()
        db.refresh(new_device)
        
        return {
            "id": new_device.id,
            "name": new_device.name,
            "device_type": new_device.device_type,
            "ip_address": new_device.ip_address,
            "status": new_device.status,
            "created_at": new_device.created_at.isoformat(),
            "updated_at": new_device.updated_at.isoformat()
        }
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        db.close()

@app.get("/devices")
def list_devices():
    """List all devices from database"""
    db = SessionLocal()
    try:
        devices = db.query(Device).all()
        return [{
            "id": d.id,
            "name": d.name,
            "device_type": d.device_type,
            "ip_address": d.ip_address,
            "status": d.status,
            "created_at": d.created_at.isoformat() if d.created_at else None,
            "updated_at": d.updated_at.isoformat() if d.updated_at else None
        } for d in devices]
    finally:
        db.close()

@app.post("/devices/{device_id}/activate")
def activate_device(device_id: str):
    """
    Activate a device by:
    1. Starting a sub-process (thread) for transaction generation
    2. Updating device status to 'active' in database
    """
    db = SessionLocal()
    try:
        device = db.query(Device).filter(Device.id == device_id).first()
        
        if not device:
            raise HTTPException(status_code=404, detail="Device not found")
        
        if device.status == "active":
            return {"status": "already_active", "message": "Device is already active"}
        
        # Start device worker thread
        if device_id not in device_threads or not device_threads[device_id].is_alive():
            device_thread_stops[device_id] = False
            thread = threading.Thread(
                target=device_worker,
                args=(device_id, device.device_type),
                daemon=True
            )
            device_threads[device_id] = thread
            thread.start()
        
        # Update device status
        device.status = "active"
        device.updated_at = datetime.utcnow()
        db.commit()
        
        return {
            "status": "activated",
            "device_id": device_id,
            "message": f"Device {device.name} has been activated"
        }
    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        db.close()

@app.post("/devices/{device_id}/deactivate")
def deactivate_device(device_id: str):
    """
    Deactivate a device by:
    1. Stopping the sub-process (thread)
    2. Updating device status to 'inactive' in database
    """
    db = SessionLocal()
    try:
        device = db.query(Device).filter(Device.id == device_id).first()
        
        if not device:
            raise HTTPException(status_code=404, detail="Device not found")
        
        if device.status == "inactive":
            return {"status": "already_inactive", "message": "Device is already inactive"}
        
        # Stop device worker thread
        if device_id in device_threads:
            device_thread_stops[device_id] = True
            # Give thread time to stop gracefully
            time.sleep(0.5)
        
        # Update device status
        device.status = "inactive"
        device.updated_at = datetime.utcnow()
        db.commit()
        
        return {
            "status": "deactivated",
            "device_id": device_id,
            "message": f"Device {device.name} has been deactivated"
        }
    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        db.close()

@app.get("/transactions")
def get_transactions():
    """Fetch all transactions from database"""
    db = SessionLocal()
    try:
        transactions = db.query(Transaction).order_by(Transaction.timestamp.desc()).all()
        return [{
            "transaction_id": t.transaction_id,
            "device_id": t.device_id,
            "timestamp": t.timestamp.isoformat() if t.timestamp else None,
            "username": t.username,
            "event_type": t.event_type,
            "message": t.message
        } for t in transactions]
    finally:
        db.close()

@app.on_event("shutdown")
def shutdown_event():
    """Stop all device threads on application shutdown"""
    for device_id in list(device_thread_stops.keys()):
        device_thread_stops[device_id] = True