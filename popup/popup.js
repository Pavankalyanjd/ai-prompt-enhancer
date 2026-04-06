const templates = [
  { name: "Code", desc: "Programming", template: "You are an expert programmer. Write clean code:\n1. Best practices\n2. Comments\n3. Error handling\n4. Production-ready\n\nTask: " },
  { name: "Write", desc: "Content", template: "Write content:\n1. Compelling intro\n2. Clear headings\n3. Examples\n4. Conclusion\n\nTopic: " },
  { name: "Summarize", desc: "TL;DR", template: "Summarize:\n1. Main points\n2. Key takeaways\n3. Action items\n\nText: " },
  { name: "Review", desc: "Feedback", template: "Review:\n1. Assessment\n2. Strengths\n3. Improvements\n4. Recommendations\n\nContent: " },
  { name: "Brainstorm", desc: "Ideas", template: "Brainstorm:\n1. 10+ ideas\n2. Practical options\n3. Why each works\n4. Next steps\n\nChallenge: " },
  { name: "Email", desc: "Professional", template: "Email:\n1. Subject\n2. Clear points\n3. Tone\n4. Call-to-action\n\nPurpose: " }
];

let currentEnhancedPrompt = "";
const SALT = "AIEnhancer_v1_SecureKey_2024";

function encrypt(text) {
  var result = '';
  for (var i = 0; i < text.length; i++) {
    var charCode = text.charCodeAt(i) ^ SALT.charCodeAt(i % SALT.length);
    result += String.fromCharCode(charCode);
  }
  return btoa(result);
}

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

function showToast(message, isError) {
  var toast = document.querySelector(".toast");
  if (!toast) {
    toast = document.createElement("div");
    toast.className = "toast";
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.className = "toast" + (isError ? " error" : "");
  toast.classList.add("show");
  setTimeout(function() { toast.classList.remove("show"); }, 3000);
}

document.addEventListener("DOMContentLoaded", function() {
  var promptInput = document.getElementById("promptInput");
  var enhanceBtn = document.getElementById("enhanceBtn");
  var btnText = enhanceBtn.querySelector(".btn-text");
  var copyBtn = document.getElementById("copyBtn");
  var outputSection = document.getElementById("outputSection");
  var enhancedPromptEl = document.getElementById("enhancedPrompt");
  var loadingSection = document.getElementById("loadingSection");
  var modelSelect = document.getElementById("modelSelect");
  var apiKeyInput = document.getElementById("apiKeyInput");
  var baseUrlInput = document.getElementById("baseUrlInput");
  var saveBtn = document.getElementById("saveBtn");
  var saveStatus = document.getElementById("saveStatus");
  var toggleVisibility = document.getElementById("toggleVisibility");
  var templateGrid = document.getElementById("templateGrid");

  chrome.storage.session.get(['tempSettings']).then(function(result) {
    if (result.tempSettings) {
      var settings = result.tempSettings;
      if (settings.model) modelSelect.value = settings.model;
      if (settings.baseUrl) baseUrlInput.value = settings.baseUrl;
      if (settings.apiKey) {
        var decrypted = decrypt(settings.apiKey);
        if (decrypted) {
          apiKeyInput.value = decrypted;
          apiKeyInput.type = 'password';
        }
      }
    }
  });

  templates.forEach(function(template) {
    var card = document.createElement("div");
    card.className = "template-card";
    card.innerHTML = "<h4>" + template.name + "</h4><p>" + template.desc + "</p>";
    card.addEventListener("click", function() {
      promptInput.value = template.template;
      promptInput.focus();
    });
    templateGrid.appendChild(card);
  });

  toggleVisibility.addEventListener("click", function() {
    if (apiKeyInput.type === 'password') {
      apiKeyInput.type = 'text';
      toggleVisibility.textContent = "👁️";
    } else {
      apiKeyInput.type = 'password';
      toggleVisibility.textContent = "👁️";
    }
  });

  saveBtn.addEventListener("click", function() {
    var apiKey = apiKeyInput.value.trim();
    var baseUrl = baseUrlInput.value.trim();
    var model = modelSelect.value;

    if (!apiKey) {
      showToast("Enter API key!", true);
      return;
    }

    if (!baseUrl) {
      showToast("Enter Base URL!", true);
      return;
    }

    var encryptedKey = encrypt(apiKey);
    var settings = {
      model: model,
      baseUrl: baseUrl,
      apiKey: encryptedKey
    };

    chrome.storage.session.set({ tempSettings: settings }).then(function() {
      saveStatus.textContent = "✓ Saved (session)";
      setTimeout(function() { saveStatus.textContent = ""; }, 2000);
    });
  });

  enhanceBtn.addEventListener("click", function() {
    var input = promptInput.value.trim();

    if (!input) {
      showToast("Enter a prompt first!", true);
      return;
    }

    enhanceBtn.disabled = true;
    btnText.textContent = "Enhancing...";
    loadingSection.style.display = "flex";
    outputSection.style.display = "none";

    chrome.runtime.sendMessage(
      { action: "enhancePrompt", text: input },
      function(response) {
        enhanceBtn.disabled = false;
        btnText.textContent = "Enhance Prompt";
        loadingSection.style.display = "none";

        if (chrome.runtime.lastError) {
          showToast("Extension error", true);
          return;
        }

        if (!response) {
          showToast("No response", true);
          return;
        }

        if (response.success) {
          currentEnhancedPrompt = response.enhanced;
          enhancedPromptEl.textContent = currentEnhancedPrompt;
          outputSection.style.display = "block";
          showToast("Prompt enhanced!");
        } else {
          showToast(response.error || "Enhancement failed", true);
        }
      }
    );
  });

  copyBtn.addEventListener("click", function() {
    if (!currentEnhancedPrompt) return;
    navigator.clipboard.writeText(currentEnhancedPrompt).then(function() {
      showToast("Copied!");
    }).catch(function() {
      showToast("Failed to copy", true);
    });
  });

  promptInput.addEventListener("keydown", function(e) {
    if (e.key === "Enter" && e.ctrlKey) {
      enhanceBtn.click();
    }
  });
});
