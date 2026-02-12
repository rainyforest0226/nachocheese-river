from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(title="NachoCheese River API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def root():
    return {"message": "Welcome to NachoCheese River API"}


@app.get("/api/health")
def health_check():
    return {"status": "ok"}


@app.get("/api/items")
def get_items():
    return {
        "items": [
            {"id": 1, "name": "Nacho", "description": "Crispy tortilla chips"},
            {"id": 2, "name": "Cheese", "description": "Melted cheddar goodness"},
            {"id": 3, "name": "River", "description": "A flowing stream of flavor"},
        ]
    }
