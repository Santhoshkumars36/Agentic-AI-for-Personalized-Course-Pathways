const XMLHttpRequest = require("xmlhttprequest").XMLHttpRequest;

const API_KEY = "cpd-apikey-IBMid-69100113RK-2025-08-03T15:16:13Z";

function getToken(errorCallback, loadCallback) {
  const req = new XMLHttpRequest();
  req.addEventListener("load", loadCallback);
  req.addEventListener("error", errorCallback);
  req.open("POST", "https://iam.cloud.ibm.com/identity/token");
  req.setRequestHeader("Content-Type", "application/x-www-form-urlencoded");
  req.setRequestHeader("Accept", "application/json");
  req.send(
    "grant_type=urn:ibm:params:oauth:grant-type:apikey&apikey=" + API_KEY
  );
}

function apiPost(scoring_url, token, payload, loadCallback, errorCallback) {
  const oReq = new XMLHttpRequest();
  oReq.addEventListener("load", loadCallback);
  oReq.addEventListener("error", errorCallback);
  oReq.open("POST", scoring_url);
  oReq.setRequestHeader("Accept", "application/json");
  oReq.setRequestHeader("Authorization", "Bearer " + token);
  oReq.setRequestHeader("Content-Type", "application/json;charset=UTF-8");
  oReq.send(payload);
}

getToken(
  (err) => {
    console.error("An error occurred submitting the token request.", err);
  },
  function () {
    let tokenResponse;
    try {
      tokenResponse = JSON.parse(this.responseText || "{}");
    } catch (ex) {
      console.error(
        "Failed to parse token response as JSON:",
        ex,
        "Raw response:",
        this.responseText
      );
      return; // cannot proceed without a valid token
    }

    if (!tokenResponse.access_token) {
      console.error("No access token found in token response:", tokenResponse);
      return;
    }

    const payload = JSON.stringify({
      messages: [{ content: "", role: "" }],
    });

    const scoring_url =
      "https://eu-gb.ml.cloud.ibm.com/ml/v4/deployments/999e6858-73eb-4e1e-8855-867558bcc86b/ai_service_stream?version=2021-05-01";

    apiPost(
      scoring_url,
      tokenResponse.access_token,
      payload,
      function () {
        let parsedPostResponse;
        try {
          parsedPostResponse = JSON.parse(this.responseText || "{}");
        } catch (ex) {
          console.error(
            "Failed to parse scoring response as JSON:",
            ex,
            "Raw response:",
            this.responseText
          );
          return;
        }
        console.log("Scoring response");
        console.log(parsedPostResponse);
      },
      function (error) {
        console.error("Error during scoring request:", error);
      }
    );
  }
);
