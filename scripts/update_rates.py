import json
import os
import urllib.request
from datetime import datetime, timezone

PROJECT_ID = "guru-jewellers-pro"
GOLD_MARKUP = 1.09    # Indian duty + GST + local margin (~9%)
SILVER_MARKUP = 1.09
TROY_OUNCE_TO_GRAM = 31.1034768

def request_json(url, method="GET", data=None, headers=None):
    hdrs = {"User-Agent": "Mozilla/5.0"}
    if headers:
        hdrs.update(headers)
    body = json.dumps(data).encode("utf-8") if data is not None else None
    if body is not None:
        hdrs["Content-Type"] = "application/json"
    req = urllib.request.Request(url, data=body, headers=hdrs, method=method)
    with urllib.request.urlopen(req, timeout=20) as res:
        return json.loads(res.read().decode("utf-8"))

def main():
    # 1. Fetch live spot prices (USD/oz) & USD->INR
    gold_usd = request_json("https://api.gold-api.com/price/XAU")["price"]
    silver_usd = request_json("https://api.gold-api.com/price/XAG")["price"]
    usd_inr = request_json("https://open.er-api.com/v6/latest/USD")["rates"]["INR"]

    gold_24k = round(((gold_usd * usd_inr) / TROY_OUNCE_TO_GRAM) * GOLD_MARKUP, 2)
    gold_22k = round(gold_24k * 0.916, 2)
    silver = round(((silver_usd * usd_inr) / TROY_OUNCE_TO_GRAM) * SILVER_MARKUP, 2)

    print(f"Live Rates (INR/g) -> 24K: {gold_24k}, 22K: {gold_22k}, Silver: {silver}")

    # 2. Sign in as ratebot via Firebase Auth REST API
    api_key = os.environ["FIREBASE_API_KEY"]
    auth_url = f"https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key={api_key}"
    auth_res = request_json(auth_url, method="POST", data={
        "email": os.environ["RATEBOT_EMAIL"],
        "password": os.environ["RATEBOT_PASSWORD"],
        "returnSecureToken": True
    })
    id_token = auth_res["idToken"]

    # 3. Update Firestore rates/current
    now_iso = datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
    fs_url = (
        f"https://firestore.googleapis.com/v1/projects/{PROJECT_ID}/databases/(default)/documents/rates/current"
        "?updateMask.fieldPaths=gold24k&updateMask.fieldPaths=gold22k"
        "&updateMask.fieldPaths=silver&updateMask.fieldPaths=updatedAt&updateMask.fieldPaths=updatedBy"
    )
    payload = {
        "fields": {
            "gold24k": {"doubleValue": gold_24k},
            "gold22k": {"doubleValue": gold_22k},
            "silver": {"doubleValue": silver},
            "updatedAt": {"timestampValue": now_iso},
            "updatedBy": {"stringValue": "auto-market-sync"}
        }
    }
    request_json(fs_url, method="PATCH", data=payload, headers={"Authorization": f"Bearer {id_token}"})
    print("Firestore rates/current updated successfully!")

if __name__ == "__main__":
    main()
