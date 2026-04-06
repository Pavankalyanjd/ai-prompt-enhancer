var TEMPLATES = [
  { keyword: "code", name: "Code", template: "You are an expert programmer.\nTask: " },
  { keyword: "write", name: "Write", template: "Write content:\n1. Intro\n2. Details\n3. Conclusion\n\nTopic: " },
  { keyword: "summarize", name: "Summarize", template: "Summarize:\n1. Main points\n2. Key takeaways\n\nText: " },
  { keyword: "review", name: "Review", template: "Review:\n1. Assessment\n2. Strengths\n3. Improvements\n\nContent: " },
  { keyword: "brainstorm", name: "Brainstorm", template: "Brainstorm ideas:\n1. \n2. \n\nChallenge: " },
  { keyword: "email", name: "Email", template: "Write email:\n1. Subject\n2. Body\n\nPurpose: " }
];

var enhanceButton = null;
var activeInput = null;

function createEnhanceButton() {
  enhanceButton = document.createElement('div');
  enhanceButton.className = 'promptboost-enhance-btn';
  enhanceButton.innerHTML = '<span class="icon">✨</span><span class="text">Enhance</span>';
  enhanceButton.addEventListener('mousedown', handleEnhanceClick);
  document.body.appendChild(enhanceButton);
}

function positionButton() {
  if (!enhanceButton) return;
  
  var input = findChatInput();
  if (!input) {
    enhanceButton.style.display = 'none';
    activeInput = null;
    return;
  }
  
  activeInput = input;
  var rect = input.getBoundingClientRect();
  var scrollTop = window.pageYOffset || document.documentElement.scrollTop;
  var btnWidth = 100;
  
  enhanceButton.style.top = (rect.top + scrollTop - 42) + 'px';
  enhanceButton.style.left = (rect.right - btnWidth) + 'px';
  enhanceButton.style.display = 'flex';
}

function findChatInput() {
  var selectors = [
    'div[contenteditable="true"]#prompt-textarea',
    'div#prompt-textarea',
    'div[contenteditable="true"][data-id="prompt-textarea"]',
    '[contenteditable="true"][data-id="prompt-textarea"]',
    'div[contenteditable="true"]'
  ];
  
  for (var i = 0; i < selectors.length; i++) {
    var el = document.querySelector(selectors[i]);
    if (el && isVisible(el)) {
      return el;
    }
  }
  
  var editables = document.querySelectorAll('div[contenteditable="true"]');
  for (var j = 0; j < editables.length; j++) {
    var div = editables[j];
    if (isVisible(div) && div.offsetWidth > 200) {
      return div;
    }
  }
  
  var textareas = document.querySelectorAll('textarea');
  for (var k = 0; k < textareas.length; k++) {
    if (isVisible(textareas[k])) {
      return textareas[k];
    }
  }
  
  return null;
}

function isVisible(el) {
  if (!el) return false;
  var rect = el.getBoundingClientRect();
  return (
    rect.width > 50 &&
    rect.height > 20 &&
    rect.top >= 0 &&
    rect.top < window.innerHeight - 50 &&
    window.getComputedStyle(el).display !== 'none' &&
    window.getComputedStyle(el).visibility !== 'hidden'
  );
}

function getInputText(input) {
  if (input.tagName === 'TEXTAREA') {
    return input.value;
  }
  return input.innerText || input.textContent || '';
}

function setInputText(input, text) {
  if (input.tagName === 'TEXTAREA') {
    input.value = text;
  } else {
    input.innerText = text;
    input.textContent = text;
  }
  input.dispatchEvent(new Event('input', { bubbles: true }));
  input.dispatchEvent(new Event('change', { bubbles: true }));
}

function handleEnhanceClick(e) {
  e.preventDefault();
  
  var input = findChatInput();
  if (!input) {
    showStatus('No input');
    setTimeout(resetButton, 2000);
    return;
  }
  
  var text = getInputText(input);
  
  if (!text.trim()) {
    showStatus('Enter text');
    setTimeout(resetButton, 1500);
    return;
  }
  
  showStatus('Working...');
  enhanceButton.classList.add('loading');
  
  chrome.runtime.sendMessage(
    { action: "enhancePrompt", text: text },
    function(response) {
      enhanceButton.classList.remove('loading');
      
      if (chrome.runtime.lastError) {
        showStatus('Error');
        setTimeout(resetButton, 2000);
        return;
      }
      
      if (response && response.success) {
        setInputText(input, response.enhanced);
        input.focus();
        showStatus('Done!');
      } else {
        showStatus('Failed');
      }
      
      setTimeout(resetButton, 2000);
    }
  );
}

function showStatus(text) {
  if (enhanceButton) {
    enhanceButton.querySelector('.text').textContent = text;
  }
}

function resetButton() {
  if (enhanceButton) {
    enhanceButton.querySelector('.text').textContent = 'Enhance';
  }
}

function showTemplatePanel(input) {
  var existing = document.querySelector('.promptboost-templates');
  if (existing) existing.remove();
  
  var rect = input.getBoundingClientRect();
  var panel = document.createElement('div');
  panel.className = 'promptboost-templates';
  panel.innerHTML = '<div class="promptboost-templates-header"><span>Templates</span><button class="close">x</button></div><div class="promptboost-templates-list"></div>';
  
  var list = panel.querySelector('.promptboost-templates-list');
  
  TEMPLATES.forEach(function(tpl) {
    var item = document.createElement('div');
    item.className = 'template-item';
    item.innerHTML = '<strong>' + tpl.name + '</strong><code>//' + tpl.keyword + '</code>';
    item.addEventListener('click', function() {
      var text = getInputText(input);
      setInputText(input, text + tpl.template);
      panel.remove();
    });
    list.appendChild(item);
  });
  
  panel.querySelector('.close').addEventListener('click', function() {
    panel.remove();
  });
  
  document.addEventListener('click', function closePanel(e) {
    if (!panel.contains(e.target) && e.target !== input) {
      panel.remove();
      document.removeEventListener('click', closePanel);
    }
  });
  
  panel.style.left = rect.left + 'px';
  panel.style.top = (rect.bottom + window.pageYOffset + 5) + 'px';
  panel.style.zIndex = '9999999';
  document.body.appendChild(panel);
}

function init() {
  createEnhanceButton();
  setTimeout(positionButton, 1500);
  
  window.addEventListener('scroll', positionButton, true);
  window.addEventListener('resize', positionButton);
  
  document.addEventListener('focusin', function(e) {
    var el = e.target;
    if ((el.tagName === 'TEXTAREA' || el.getAttribute('contenteditable') === 'true') && isVisible(el)) {
      positionButton();
    }
  });
  
  document.addEventListener('input', function(e) {
    var el = e.target;
    if (el.tagName === 'TEXTAREA' || el.getAttribute('contenteditable') === 'true') {
      var text = getInputText(el);
      if (text.includes('//')) {
        showTemplatePanel(el);
      }
      if (isVisible(el)) {
        positionButton();
      }
    }
  });
  
  document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') {
      var panel = document.querySelector('.promptboost-templates');
      if (panel) panel.remove();
    }
  });
  
  var observer = new MutationObserver(function() {
    setTimeout(positionButton, 500);
  });
  observer.observe(document.body, { childList: true, subtree: true });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
