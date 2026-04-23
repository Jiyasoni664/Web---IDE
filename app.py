from flask import Flask, render_template, request, redirect, session, jsonify
import sqlite3
import subprocess
from models import init_db

app = Flask(__name__)
app.secret_key = "secret123"

init_db()

# DB connection
def get_db():
    return sqlite3.connect("database.db")

# ---------------- AUTH ----------------

@app.route("/", methods=["GET", "POST"])
def login():
    if request.method == "POST":
        username = request.form["username"]
        password = request.form["password"]

        conn = get_db()
        cursor = conn.cursor()
        cursor.execute("SELECT * FROM users WHERE username=? AND password=?", (username, password))
        user = cursor.fetchone()
        conn.close()

        if user:
            session["user"] = username
            return redirect("/dashboard")
        else:
            return "Invalid Credentials"

    return render_template("login.html")


@app.route("/signup", methods=["GET", "POST"])
def signup():
    if request.method == "POST":
        username = request.form["username"]
        password = request.form["password"]

        conn = get_db()
        cursor = conn.cursor()

        try:
            cursor.execute("INSERT INTO users (username, password) VALUES (?, ?)", (username, password))
            conn.commit()
        except:
            return "User already exists"

        conn.close()
        return redirect("/")

    return render_template("signup.html")


@app.route("/dashboard")
def dashboard():
    if "user" not in session:
        return redirect("/")
    return render_template("dashboard.html", user=session["user"])


@app.route("/logout")
def logout():
    session.pop("user", None)
    return redirect("/")


# ---------------- CODE EXECUTION ----------------

@app.route("/run", methods=["POST"])
def run_code():
    code = request.json.get("code")

    try:
        result = subprocess.run(
            ["python", "-c", code],
            capture_output=True,
            text=True,
            timeout=5
        )

        output = result.stdout + result.stderr

    except Exception as e:
        output = str(e)

    return jsonify({"output": output})


# ---------------- RUN ----------------
if __name__ == "__main__":
    app.run(debug=True)