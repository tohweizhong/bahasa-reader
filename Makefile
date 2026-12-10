.PHONY: install backend frontend run

install: install-backend install-frontend

install-backend:
	@echo "Installing backend dependencies..."
	wz.env/bin/pip install -r backend/requirements.txt

install-frontend:
	@echo "Installing frontend dependencies..."
	npm --prefix frontend install

backend:
	@echo "Starting backend server on http://localhost:8000"
	wz.env/bin/uvicorn backend.main:app --host 0.0.0.0 --port 8000

frontend:
	@echo "Starting frontend server on http://localhost:3000"
	npm --prefix frontend start

run: backend frontend
