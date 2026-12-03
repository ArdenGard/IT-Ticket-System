# IT Ticket System

A simple IT help desk for creating and managing support tickets. The web interface is available in English and Brazilian Portuguese.

## Features

- Create, list, search, update, and delete tickets
- Track ticket priority and status
- View ticket totals and resolution counts
- Switch the interface between English and Portuguese

## Requirements

- Python 3.10+
- PostgreSQL

## Setup

1. Clone the repository and enter the project directory:

   ```bash
   git clone https://github.com/ArdenGard/IT-Ticket-System.git
   cd IT-Ticket-System
   ```

2. Create and activate a virtual environment:

   ```bash
   python -m venv .venv
   source .venv/bin/activate
   ```

   On Windows, activate it with `.venv\Scripts\activate`.

3. Install dependencies:

   ```bash
   pip install -r requirements.txt
   ```

4. Configure the PostgreSQL connection in `database.py`. The default connection expects a database named `chamados_db` on `127.0.0.1:5433` and the `codespace` user.

5. Start the server:

   ```bash
   uvicorn main:app --reload
   ```

Open [http://127.0.0.1:8000](http://127.0.0.1:8000) to use the app. The API documentation is available at [http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs).

## API

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/chamados` | List tickets |
| `POST` | `/chamados` | Create a ticket |
| `PUT` | `/chamados/{id}` | Update a ticket status |
| `DELETE` | `/chamados/{id}` | Delete a ticket |
