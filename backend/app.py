from flask import Flask, request, jsonify
from models import db, Task
import random
from flask_cors import CORS

app = Flask(__name__)
app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///tasks.db"
app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False
db.init_app(app)
CORS(app)  # מאפשר ל-React לקרוא ל-API

with app.app_context():
    db.create_all()

# --- בעיות חבויות כאן ---
def maybe_fail():
    return random.choice([True, False])

@app.route("/api/tasks", methods=["GET"])
def get_tasks():
    if maybe_fail():
        return "Server error", 500  # בעיה מכוונת
    tasks = Task.query.all()
    return jsonify([{"id": t.id, "title": t.title, "done": t.done} for t in tasks])

@app.route("/api/tasks", methods=["POST"])
def add_task():
    data = request.json
    if maybe_fail():
        return jsonify({"error": "Cannot add task now"}), 500  # בעיה מכוונת
    new_task = Task(title=data["title"])
    db.session.add(new_task)
    db.session.commit()
    return jsonify({"id": new_task.id, "title": new_task.title, "done": new_task.done})

@app.route("/api/tasks/<int:id>", methods=["PUT"])
def toggle_task(id):
    task = Task.query.get(id)
    if not task:
        return "Not found", 404
    task.done = not task.done
    db.session.commit()
    return jsonify({"id": task.id, "title": task.title, "done": task.done})

@app.route("/api/tasks/<int:id>", methods=["DELETE"])
def delete_task(id):
    if maybe_fail():
        return "Cannot delete task now", 500  # בעיה מכוונת
    task = Task.query.get(id)
    if not task:
        return "Not found", 404
    db.session.delete(task)
    db.session.commit()
    return "Deleted", 200

if __name__ == "__main__":
    app.run(debug=True)