from flask import Flask, request, jsonify
import requests
from Project import gen_ai_service

app = Flask(__name__)
class Context:
    def __init__(self, token):
        self._token = token
    def get_token(self):
        return self._token
    def get_json(self):
        return request.get_json()
    def get_headers(self):
        return request.headers
    def generate_token(self):
        return self._token

@app.route("/chat", methods=["POST"])
def chat():
    try:
        api_key = "0HR6Hdr-iB_bGo-qIhcI647OPtPPq9F8ekIDsoh0-b9X" 

        token_resp = requests.post(
            'https://iam.cloud.ibm.com/identity/token',
            data={"apikey": api_key, "grant_type": 'urn:ibm:params:oauth:grant-type:apikey'},
            headers={"Content-Type": "application/x-www-form-urlencoded"}
        )

        token_data = token_resp.json()
        if "access_token" not in token_data:
            return jsonify({"error": "Token request failed", "details": token_data}), 500

        access_token = token_data["access_token"]

        context = Context(access_token)

        generate, _ = gen_ai_service(context)
        response = generate(context)

        return jsonify(response["body"])

    except Exception as e:
        return jsonify({"error": str(e)}), 500

if __name__ == "__main__":
    app.run(port=5000)
