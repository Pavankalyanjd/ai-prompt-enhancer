var SALT = "AIEnhancer_v1_SecureKey_2024";
var MASTER_KEY = "";

function decrypt(encrypted) {
  try {
    var decoded = atob(encrypted);
    var result = '';
    for (var i = 0; i < decoded.length; i++) {
      var charCode = decoded.charCodeAt(i) ^ SALT.charCodeAt(i % SALT.length);
      result += String.fromCharCode(charCode);
    }
    return result;
  } catch (e) {
    return null;
  }
}

function getDefaults() {
  return {
    model: "llama-3.1-8b-instant",
    baseUrl: "https://api.groq.com/openai/v1",
    apiKey: MASTER_KEY
  };
}

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === "enhancePrompt") {
    var settings = getDefaults();
    
    chrome.storage.session.get(['tempSettings']).then(function(storage) {
      if (storage.tempSettings) {
        var decryptedKey = decrypt(storage.tempSettings.apiKey);
        if (decryptedKey) {
          settings.model = storage.tempSettings.model || settings.model;
          settings.baseUrl = storage.tempSettings.baseUrl || settings.baseUrl;
          settings.apiKey = decryptedKey;
        }
      }
      
      fetch(settings.baseUrl + '/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': 'Bearer ' + settings.apiKey,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          model: settings.model,
          messages: [
            { role: "system", content: "You are an expert prompt engineer. Return ONLY the enhanced prompt." },
            { role: "user", content: "Enhance this prompt: " + request.text }
          ],
          temperature: 0.7,
          max_tokens: 512
        })
      }).then(function(res) {
        if (!res.ok) {
          sendResponse({ success: false, error: "API Error: " + res.status });
          return;
        }
        return res.json();
      }).then(function(data) {
        if (data && data.choices && data.choices[0]) {
          sendResponse({ success: true, enhanced: data.choices[0].message.content.trim() });
        } else {
          sendResponse({ success: false, error: "Invalid response" });
        }
      }).catch(function(err) {
        sendResponse({ success: false, error: err.message });
      });
    }).catch(function() {
      fetch(settings.baseUrl + '/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': 'Bearer ' + settings.apiKey,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          model: settings.model,
          messages: [
            { role: "system", content: "You are an expert prompt engineer. Return ONLY the enhanced prompt." },
            { role: "user", content: "Enhance this prompt: " + request.text }
          ],
          temperature: 0.7,
          max_tokens: 512
        })
      }).then(function(res) {
        if (!res.ok) {
          sendResponse({ success: false, error: "API Error: " + res.status });
          return;
        }
        return res.json();
      }).then(function(data) {
        if (data && data.choices && data.choices[0]) {
          sendResponse({ success: true, enhanced: data.choices[0].message.content.trim() });
        } else {
          sendResponse({ success: false, error: "Invalid response" });
        }
      }).catch(function(err) {
        sendResponse({ success: false, error: err.message });
      });
    });

    return true;
  }
});
