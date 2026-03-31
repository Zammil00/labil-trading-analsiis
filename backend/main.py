from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
import asyncio
import random
import json
import time
from datetime import datetime

app = FastAPI(title="Gold Scalping Analyzer API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class ConnectionManager:
    def __init__(self):
        self.active_connections: list[WebSocket] = []

    async def connect(self, websocket: WebSocket):
        await websocket.accept()
        self.active_connections.append(websocket)

    def disconnect(self, websocket: WebSocket):
        self.active_connections.remove(websocket)

    async def broadcast(self, message: str):
        for connection in self.active_connections:
            try:
                await connection.send_text(message)
            except WebSocketDisconnect:
                self.disconnect(connection)

manager = ConnectionManager()

# Variables to simulate price movement
current_price = 2150.0

@app.get("/")
def read_root():
    return {"status": "ok", "message": "Gold Scalping API is running."}

@app.websocket("/ws/market-data")
async def websocket_endpoint(websocket: WebSocket):
    await manager.connect(websocket)
    try:
        while True:
            # Wait for client message if needed, or simply stream data
            await websocket.receive_text()
    except WebSocketDisconnect:
        manager.disconnect(websocket)

async def simulate_market_data():
    global current_price
    while True:
        # Simulate tick movement
        change = random.uniform(-0.5, 0.5)
        current_price += change
        
        tick = {
            "symbol": "XAUUSD",
            "price": round(current_price, 2),
            "timestamp": int(time.time() * 1000) # milliseconds
        }
        await manager.broadcast(json.dumps(tick))
        await asyncio.sleep(1) # 1 update per second

@app.on_event("startup")
async def startup_event():
    # Start the market simulation task in background
    asyncio.create_task(simulate_market_data())

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
