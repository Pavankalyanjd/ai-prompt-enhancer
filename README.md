# AI Prompt Enhancer

A **free** alternative to Prompt Sloth with unlimited enhancements using free AI APIs (Groq, OpenAI, Google AI).

## Features

- ✨ **One-Click Enhancement** - Enhance prompts directly in any AI chat
- 📝 **Template System** - Type `//` to access quick templates
- 🔒 **Encrypted API Storage** - Your API key is securely encrypted
- 💬 **Works Everywhere** - ChatGPT, Claude, Gemini, Perplexity, etc.

## Installation (For Non-Developers)

### Step 1: Open Chrome Extensions
1. Open Google Chrome
2. In the address bar, type: `chrome://extensions`
3. Press Enter

### Step 2: Enable Developer Mode
1. Look for a toggle called **"Developer mode"** in the top right corner
2. Turn it ON (slide it to the right)

### Step 3: Load the Extension
1. Click the button **"Load unpacked"** (top left)
2. A folder window will open
3. Find and select the `promptboost-extension` folder on your computer
4. Click "Select Folder" or "OK"

### Step 4: Pin the Extension
1. Look at the top right of your Chrome browser (next to the address bar)
2. Click the **puzzle piece icon** (Extensions)
3. Find "AI Prompt Enhancer" and click the **pin icon** to keep it visible

## Setup

1. Click the extension icon
2. Configure your API settings (see table below)
3. Enter your **API key** from the link provided
4. Your key is encrypted and saved

### Model Configuration

| Provider | Model | Base URL | Get API Key |
|----------|-------|----------|-------------|
| Groq (Recommended) | llama-3.1-8b-instant | `https://api.groq.com/openai/v1` | [console.groq.com/keys](https://console.groq.com/keys) |
| Groq | llama-3.3-70b-versatile | `https://api.groq.com/openai/v1` | [console.groq.com/keys](https://console.groq.com/keys) |
| Groq | mixtral-8x7b-32768 | `https://api.groq.com/openai/v1` | [console.groq.com/keys](https://console.groq.com/keys) |
| OpenAI | gpt-4o-mini | `https://api.openai.com/v1` | [platform.openai.com/api-keys](https://platform.openai.com/api-keys) |
| OpenAI | gpt-4o | `https://api.openai.com/v1` | [platform.openai.com/api-keys](https://platform.openai.com/api-keys) |
| Google AI | gemini-1.5-flash | `https://generativelanguage.googleapis.com/v1` | [aistudio.google.com/app/apikey](https://aistudio.google.com/app/apikey) |
| Google AI | gemini-1.5-pro | `https://generativelanguage.googleapis.com/v1` | [aistudio.google.com/app/apikey](https://aistudio.google.com/app/apikey) |

> **Tip**: Groq offers free API keys with generous limits - recommended for beginners!

## How to Use

### In Any AI Chat:
1. Go to ChatGPT, Claude, Gemini, etc.
2. Click on the textarea
3. **✨ Enhance** button appears above the input
4. Type your prompt
5. Click **Enhance**
6. Your prompt is upgraded automatically!

### Quick Templates:
- Type `//` in any textarea
- Template panel appears
- Click to insert template

## Security

- API key is encrypted using XOR encryption
- Stored locally in your browser
- Never sent anywhere except your chosen API provider

## File Structure

```
promptboost-extension/
├── manifest.json
├── content-script.js      # Chat interface enhancement
├── content-script.css
├── popup/
│   ├── popup.html
│   ├── popup.css
│   └── popup.js
└── icons/
```

## License

Free for personal use!
