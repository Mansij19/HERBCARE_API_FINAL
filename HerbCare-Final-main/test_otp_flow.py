# ============================================================
# test_otp_flow.py — E2E OTP Authentication Test
# ============================================================

import httpx
import sqlite3
import time

BASE_URL = "http://127.0.0.1:8000"
DB_PATH = "plant_advisor.db"
TEST_EMAIL = "test_user_mansi@example.com"
TEST_NAME = "Mansi Jain E2E"
TEST_PASSWORD = "secure_password_123"

def query_db(query, params=(), one=False):
    """Utility to query the SQLite database directly."""
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    cursor = conn.cursor()
    cursor.execute(query, params)
    rows = cursor.fetchall()
    conn.close()
    if not rows:
        return None
    return rows[0] if one else rows

def run_test():
    print("⏳ Starting E2E OTP Authentication and Hashing test...")
    time.sleep(1) # wait a moment for DB/Server readiness

    # 1. Register User
    print("\nStep 1: Registering new inactive user...")
    register_payload = {
        "full_name": TEST_NAME,
        "email": TEST_EMAIL,
        "password": TEST_PASSWORD
    }
    
    try:
        response = httpx.post(f"{BASE_URL}/api/auth/register", json=register_payload, timeout=5)
    except Exception as e:
        print(f"❌ Connection to backend failed: {e}")
        print("Please ensure the FastAPI backend is running on http://127.0.0.1:8000")
        return False
        
    if response.status_code != 200:
        print(f"❌ Registration failed with status {response.status_code}: {response.text}")
        return False
        
    data = response.json()
    print(f"✅ Registration response received: {data}")
    assert data["status"] == "otp_sent"
    assert data["email"] == TEST_EMAIL

    # 2. Extract OTP from DB
    print("\nStep 2: Programmatically extracting OTP from database...")
    user_record = query_db("SELECT * FROM users WHERE email = ?", (TEST_EMAIL,), one=True)
    if not user_record:
        print("❌ User record not found in SQLite database!")
        return False
        
    db_otp = user_record["otp"]
    db_is_active = user_record["is_active"]
    print(f"✅ Retrieved OTP from DB: '{db_otp}' (length: {len(db_otp)})")
    print(f"✅ User active state in DB before verification: {db_is_active} (Expected: 0)")
    assert len(db_otp) == 6
    assert db_is_active == 0

    # 3. Verify OTP
    print("\nStep 3: Verifying OTP to activate account...")
    verify_payload = {
        "email": TEST_EMAIL,
        "otp": db_otp
    }
    response = httpx.post(f"{BASE_URL}/api/auth/verify-otp", json=verify_payload, timeout=5)
    if response.status_code != 200:
        print(f"❌ OTP verification failed with status {response.status_code}: {response.text}")
        return False
        
    verify_data = response.json()
    print("✅ OTP Verification successful! Standard Token Payload received:")
    print(f"🔑 Access Token: {verify_data['access_token'][:30]}...")
    print(f"👤 User: {verify_data['user']}")
    assert "access_token" in verify_data
    assert verify_data["user"]["email"] == TEST_EMAIL
    assert verify_data["user"]["is_active"] is True

    # 4. Check DB active state again
    user_record = query_db("SELECT * FROM users WHERE email = ?", (TEST_EMAIL,), one=True)
    assert user_record["is_active"] == 1
    assert user_record["otp"] is None
    print(f"✅ User active state in DB after verification: {user_record['is_active']} (Expected: 1)")
    print("✅ OTP metadata cleared successfully in database.")

    # 5. Authenticate via Login
    print("\nStep 4: Authenticating via Login endpoint...")
    login_payload = {
        "email": TEST_EMAIL,
        "password": TEST_PASSWORD
    }
    response = httpx.post(f"{BASE_URL}/api/auth/login", json=login_payload, timeout=5)
    if response.status_code != 200:
        print(f"❌ Login failed with status {response.status_code}: {response.text}")
        return False
        
    login_data = response.json()
    print("✅ Login successful! Standard Token Payload received:")
    print(f"🔑 Login Access Token: {login_data['access_token'][:30]}...")
    assert "access_token" in login_data

    print("\n🎉 ALL E2E OTP AUTHENTICATION TESTS PASSED SUCCESSFULLY! 🎉")
    return True

if __name__ == "__main__":
    run_test()
